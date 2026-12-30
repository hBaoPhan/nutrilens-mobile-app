package com.nutrilens.ar

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.RectF
import android.net.Uri
import android.opengl.GLES20
import android.opengl.GLSurfaceView
import android.opengl.Matrix
import android.os.Build
import android.util.Log
import android.view.Surface
import android.view.View
import android.view.WindowManager
import android.widget.FrameLayout
import com.google.ar.core.Anchor
import com.google.ar.core.ArCoreApk
import com.google.ar.core.Config
import com.google.ar.core.Frame
import com.google.ar.core.Plane
import com.google.ar.core.Pose
import com.google.ar.core.Session
import com.google.ar.core.TrackingState
import com.google.ar.core.exceptions.NotYetAvailableException
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.Promise
import expo.modules.kotlin.viewevent.EventDispatcher
import expo.modules.kotlin.views.ExpoView
import java.io.File
import java.io.FileOutputStream
import java.util.concurrent.atomic.AtomicBoolean
import java.util.concurrent.atomic.AtomicReference
import javax.microedition.khronos.egl.EGLConfig
import javax.microedition.khronos.opengles.GL10
import kotlin.math.abs
import kotlin.math.asin
import kotlin.math.max
import kotlin.math.min
import kotlin.math.round
import kotlin.math.sqrt

/**
 * Android ARCore live camera & horizontal table-plane tracking view matching the
 * exact JS contract of iOS `NutriLensArView.swift`:
 *  - Emits throttled 10Hz `onTrackingUpdate` telemetry (`trackingState`, `planeDetected`,
 *    `distanceCm`, `tiltDeg`, `hasLidarDepth`, `mode`: `AR_CORE_DEPTH` | `AR_PLANE_ONLY`)
 *  - Captures synchronized RGB JPEG + optional 16-bit millimeter PNG Depth + camera
 *    intrinsics + OpenCV-space horizontal table plane via `captureArFrame()`
 *  - Renders 3D-projected table reticle ring & spatial nutrition callouts on a crisp Canvas overlay
 */
@SuppressLint("ViewConstructor")
class NutriLensArView(
  context: Context,
  appContext: AppContext
) : ExpoView(context, appContext), GLSurfaceView.Renderer {

  override val shouldUseAndroidLayout: Boolean = true

  private val onTrackingUpdate by EventDispatcher<Map<String, Any?>>()

  private val container = FrameLayout(context)
  private val glSurfaceView = GLSurfaceView(context)
  private val hudOverlay = ArHudOverlayView(context)
  private val backgroundRenderer = ArBackgroundRenderer()

  @Volatile private var session: Session? = null
  @Volatile private var depthSupported: Boolean = false
  @Volatile private var torchEnabled: Boolean = false
  @Volatile private var showPlaneGrid: Boolean = true
  @Volatile private var viewportWidth: Int = 0
  @Volatile private var viewportHeight: Int = 0
  @Volatile private var viewportDirty: Boolean = false
  @Volatile private var lastEmitNanos: Long = 0L

  @Volatile private var latestPlanePose: Pose? = null
  @Volatile private var latestCenterHitPose: Pose? = null

  private val isSessionRunning = AtomicBoolean(false)
  private val installRequested = AtomicBoolean(false)
  private val pendingCapturePromise = AtomicReference<Promise?>(null)
  private val pendingCalloutRequest = AtomicReference<List<Map<String, Any?>>?>(null)
  private val anchoredCallouts = mutableListOf<AnchoredCallout>()

  private data class AnchoredCallout(
    val anchor: Anchor,
    val label: String,
    val sublabel: String,
    val liftMeters: Float
  )

  private data class ProjectedCallout(
    val x: Float,
    val y: Float,
    val label: String,
    val sublabel: String
  )

  init {
    glSurfaceView.preserveEGLContextOnPause = true
    glSurfaceView.setEGLContextClientVersion(2)
    glSurfaceView.setEGLConfigChooser(8, 8, 8, 8, 16, 0)
    glSurfaceView.setRenderer(this)
    glSurfaceView.renderMode = GLSurfaceView.RENDERMODE_CONTINUOUSLY

    container.layoutParams = LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT)
    val matchParams = FrameLayout.LayoutParams(
      FrameLayout.LayoutParams.MATCH_PARENT,
      FrameLayout.LayoutParams.MATCH_PARENT
    )
    container.addView(glSurfaceView, matchParams)
    container.addView(hudOverlay, matchParams)
    addView(container)
  }

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    ensureAndResumeSession()
  }

  override fun onDetachedFromWindow() {
    pauseSession()
    super.onDetachedFromWindow()
  }

  fun setTorchEnabled(enabled: Boolean) {
    torchEnabled = enabled
    val currentSession = session ?: return
    glSurfaceView.queueEvent {
      try {
        val cfg = currentSession.config
        cfg.flashMode = if (enabled) Config.FlashMode.TORCH else Config.FlashMode.OFF
        currentSession.configure(cfg)
      } catch (e: Throwable) {
        Log.w(TAG, "Torch configuration skipped: ${e.message}")
      }
    }
  }

  fun setShowPlaneGrid(visible: Boolean) {
    showPlaneGrid = visible
    hudOverlay.post {
      hudOverlay.showPlaneIndicator = visible
      hudOverlay.invalidate()
    }
  }

  fun captureArFrame(promise: Promise) {
    if (session == null || !isSessionRunning.get()) {
      promise.reject("AR_NOT_READY", "ARCore session is not running yet", null)
      return
    }
    val previous = pendingCapturePromise.getAndSet(promise)
    previous?.reject("AR_CAPTURE_SUPERSEDED", "Superseded by a newer AR capture request", null)
  }

  fun setAnchoredCallouts(items: List<Map<String, Any?>>) {
    pendingCalloutRequest.set(items)
  }

  fun clearCallouts() {
    pendingCalloutRequest.set(emptyList())
    glSurfaceView.queueEvent {
      clearAnchoredCalloutsOnGlThread()
    }
    hudOverlay.post {
      hudOverlay.projectedCallouts = emptyList()
      hudOverlay.invalidate()
    }
  }

  fun cleanup() {
    pauseSession()
    val pending = pendingCapturePromise.getAndSet(null)
    pending?.reject("AR_VIEW_DESTROYED", "ARCore view was destroyed", null)
    try {
      clearAnchoredCalloutsOnGlThread()
      session?.close()
    } catch (_: Throwable) {
      // Ignore cleanup errors
    } finally {
      session = null
    }
  }

  private fun ensureAndResumeSession() {
    val activity = appContext.currentActivity
    try {
      if (session == null) {
        if (activity != null) {
          val installStatus = ArCoreApk.getInstance()
            .requestInstall(activity, !installRequested.get())
          if (installStatus == ArCoreApk.InstallStatus.INSTALL_REQUESTED) {
            installRequested.set(true)
            return
          }
        }

        val arSession = Session(context)
        val config = Config(arSession).apply {
          planeFindingMode = Config.PlaneFindingMode.HORIZONTAL
          updateMode = Config.UpdateMode.LATEST_CAMERA_IMAGE
          focusMode = Config.FocusMode.AUTO
          flashMode = if (torchEnabled) Config.FlashMode.TORCH else Config.FlashMode.OFF
          val supportsDepth = arSession.isDepthModeSupported(Config.DepthMode.AUTOMATIC)
          depthSupported = supportsDepth
          depthMode = if (supportsDepth) Config.DepthMode.AUTOMATIC else Config.DepthMode.DISABLED
        }
        arSession.configure(config)
        session = arSession
      }

      session?.resume()
      isSessionRunning.set(true)
      glSurfaceView.onResume()
      viewportDirty = true
    } catch (e: Throwable) {
      Log.w(TAG, "Failed to start ARCore session: ${e.message}")
      isSessionRunning.set(false)
    }
  }

  private fun pauseSession() {
    isSessionRunning.set(false)
    try {
      glSurfaceView.onPause()
    } catch (_: Throwable) {
    }
    try {
      session?.pause()
    } catch (_: Throwable) {
    }
  }

  // MARK: - GLSurfaceView.Renderer

  override fun onSurfaceCreated(gl: GL10?, config: EGLConfig?) {
    GLES20.glClearColor(0f, 0f, 0f, 1f)
    backgroundRenderer.createOnGlThread()
    try {
      session?.setCameraTextureName(backgroundRenderer.textureId)
    } catch (e: Throwable) {
      Log.w(TAG, "setCameraTextureName deferred: ${e.message}")
    }
  }

  override fun onSurfaceChanged(gl: GL10?, width: Int, height: Int) {
    GLES20.glViewport(0, 0, width, height)
    viewportWidth = width
    viewportHeight = height
    viewportDirty = true
  }

  override fun onDrawFrame(gl: GL10?) {
    GLES20.glClear(GLES20.GL_COLOR_BUFFER_BIT or GLES20.GL_DEPTH_BUFFER_BIT)

    val currentSession = session ?: return
    if (!isSessionRunning.get()) return

    try {
      if (backgroundRenderer.textureId != -1) {
        currentSession.setCameraTextureName(backgroundRenderer.textureId)
      }
      if (viewportDirty && viewportWidth > 0 && viewportHeight > 0) {
        currentSession.setDisplayGeometry(getDisplayRotation(), viewportWidth, viewportHeight)
        viewportDirty = false
      }

      val frame = currentSession.update()
      backgroundRenderer.draw(frame)

      // Handle queued 3D callout anchor creation
      val queuedCallouts = pendingCalloutRequest.getAndSet(null)
      if (queuedCallouts != null) {
        createAnchoredCalloutsOnGlThread(frame, queuedCallouts)
      }

      // Handle queued synchronized RGB + Depth + Intrinsics + Plane capture
      val capturePromise = pendingCapturePromise.getAndSet(null)
      if (capturePromise != null) {
        executeSynchronizedCapture(frame, capturePromise)
      }

      // Emit throttled 10Hz telemetry & update 2D-projected HUD overlay
      val now = System.nanoTime()
      if (now - lastEmitNanos >= 100_000_000L) {
        lastEmitNanos = now
        processTrackingAndOverlay(frame)
      }
    } catch (e: Throwable) {
      Log.w(TAG, "ARCore drawFrame warning: ${e.message}")
    }
  }

  private fun processTrackingAndOverlay(frame: Frame) {
    val camera = frame.camera
    val trackingStateStr = when (camera.trackingState) {
      TrackingState.TRACKING -> "NORMAL"
      TrackingState.PAUSED -> "LIMITED"
      TrackingState.STOPPED -> "NOT_AVAILABLE"
    }

    var planeDetected = false
    var distanceCm: Double? = null
    var reticleScreenX: Float? = null
    var reticleScreenY: Float? = null

    val vw = viewportWidth.toFloat()
    val vh = viewportHeight.toFloat()

    if (camera.trackingState == TrackingState.TRACKING && vw > 0f && vh > 0f) {
      val hits = frame.hitTest(vw / 2f, vh / 2f)
      val planeHit = hits.firstOrNull { hit ->
        val trackable = hit.trackable
        trackable is Plane &&
          trackable.type == Plane.Type.HORIZONTAL_UPWARD_FACING &&
          trackable.trackingState == TrackingState.TRACKING &&
          trackable.isPoseInPolygon(hit.hitPose)
      }

      if (planeHit != null) {
        planeDetected = true
        val hitPose = planeHit.hitPose
        latestCenterHitPose = hitPose
        val plane = planeHit.trackable as Plane
        latestPlanePose = plane.centerPose

        val camPose = camera.pose
        val dx = hitPose.tx() - camPose.tx()
        val dy = hitPose.ty() - camPose.ty()
        val dz = hitPose.tz() - camPose.tz()
        distanceCm = sqrt((dx * dx + dy * dy + dz * dz).toDouble()) * 100.0
        reticleScreenX = vw / 2f
        reticleScreenY = vh / 2f
      }
    }

    // Camera downward pitch angle relative to horizontal (0 deg = horizontal, 90 deg = top-down)
    val zAxis = camera.pose.zAxis // Camera forward is -zAxis in ARCore world space
    val forwardY = -zAxis[1].toDouble()
    val clampedY = max(-1.0, min(1.0, -forwardY))
    val tiltDeg = abs(asin(clampedY) * 180.0 / Math.PI)

    val hasDepthNow = depthSupported && hasUsableDepthImage(frame)

    // Project 3D anchored nutrition callouts to 2D screen coordinates
    val projected = projectCalloutsToScreen(frame, vw, vh)

    hudOverlay.post {
      hudOverlay.planeLocked = planeDetected
      hudOverlay.reticleX = reticleScreenX
      hudOverlay.reticleY = reticleScreenY
      hudOverlay.projectedCallouts = projected
      hudOverlay.invalidate()
    }

    val payload = mutableMapOf<String, Any?>(
      "trackingState" to trackingStateStr,
      "planeDetected" to planeDetected,
      "distanceCm" to distanceCm?.let { round(it * 10.0) / 10.0 },
      "tiltDeg" to (round(tiltDeg * 10.0) / 10.0),
      "hasLidarDepth" to hasDepthNow,
      "mode" to if (hasDepthNow) "AR_CORE_DEPTH" else "AR_PLANE_ONLY"
    )
    post {
      onTrackingUpdate(payload)
    }
  }

  private fun hasUsableDepthImage(frame: Frame): Boolean {
    return try {
      frame.acquireDepthImage16Bits().use { img -> img.width > 0 && img.height > 0 }
    } catch (_: NotYetAvailableException) {
      false
    } catch (_: Throwable) {
      false
    }
  }

  // MARK: - Synchronized RGB + ARCore Depth + Intrinsics + Table Plane Capture

  private fun executeSynchronizedCapture(frame: Frame, promise: Promise) {
    try {
      val ts = System.currentTimeMillis()
      val cacheDir = context.cacheDir

      val rgbFile = File(cacheDir, "nutrilens_ar_rgb_$ts.jpg")
      var imgWidth = 0
      var imgHeight = 0

      frame.acquireCameraImage().use { cpuImage ->
        imgWidth = cpuImage.width
        imgHeight = cpuImage.height
        val jpegBytes = ArBackgroundRenderer.yuv420888ToJpeg(cpuImage, quality = 88)
        FileOutputStream(rgbFile).use { it.write(jpegBytes) }
      }

      // Optional ARCore Depth API 16-bit lossless grayscale millimeter PNG
      var depthUri: String? = null
      var hasDepth = false
      if (depthSupported) {
        try {
          frame.acquireDepthImage16Bits().use { depthImg ->
            val pngBytes = ArBackgroundRenderer.encodeDepth16ToUint16Png(depthImg)
            val depthFile = File(cacheDir, "nutrilens_ar_depth_$ts.png")
            FileOutputStream(depthFile).use { it.write(pngBytes) }
            depthUri = Uri.fromFile(depthFile).toString()
            hasDepth = true
          }
        } catch (_: NotYetAvailableException) {
          // Depth map still warming up; gracefully fall back to Tier 2A/2B plane estimation
        } catch (e: Throwable) {
          Log.w(TAG, "ARCore depth capture skipped: ${e.message}")
        }
      }

      // Exact camera intrinsics aligned with `acquireCameraImage()`
      val intr = frame.camera.imageIntrinsics
      val focal = intr.focalLength
      val principal = intr.principalPoint
      val dims = intr.imageDimensions
      val intrW = if (dims[0] > 0) dims[0] else imgWidth
      val intrH = if (dims[1] > 0) dims[1] else imgHeight

      val intrinsicsMap = mapOf<String, Any>(
        "fx" to focal[0].toDouble(),
        "fy" to focal[1].toDouble(),
        "cx" to principal[0].toDouble(),
        "cy" to principal[1].toDouble(),
        "width" to intrW,
        "height" to intrH
      )

      // Convert horizontal table plane from ARCore camera space (+Y up, -Z forward)
      // to OpenCV pinhole camera space (+Y down, +Z forward): (x, -y, -z)
      var tablePlaneMap: Map<String, Any>? = null
      var distanceToCenter: Double? = null

      val planePose = latestPlanePose
      if (planePose != null) {
        val camFromPlane = frame.camera.pose.inverse().compose(planePose)
        val pCvX = camFromPlane.tx().toDouble()
        val pCvY = -camFromPlane.ty().toDouble()
        val pCvZ = -camFromPlane.tz().toDouble()

        val nAr = camFromPlane.yAxis
        val nLen = sqrt((nAr[0] * nAr[0] + nAr[1] * nAr[1] + nAr[2] * nAr[2]).toDouble())
          .coerceAtLeast(1e-6)
        var nCvX = nAr[0].toDouble() / nLen
        var nCvY = -nAr[1].toDouble() / nLen
        var nCvZ = -nAr[2].toDouble() / nLen
        if (nCvZ > 0.0) {
          nCvX = -nCvX
          nCvY = -nCvY
          nCvZ = -nCvZ
        }
        val distMeters = abs(-(nCvX * pCvX + nCvY * pCvY + nCvZ * pCvZ))

        tablePlaneMap = mapOf(
          "normal" to listOf(nCvX, nCvY, nCvZ),
          "distanceMeters" to max(0.08, distMeters)
        )

        val centerHit = latestCenterHitPose
        if (centerHit != null) {
          val camPose = frame.camera.pose
          val dx = centerHit.tx() - camPose.tx()
          val dy = centerHit.ty() - camPose.ty()
          val dz = centerHit.tz() - camPose.tz()
          distanceToCenter = sqrt((dx * dx + dy * dy + dz * dz).toDouble())
        }
      }

      val zAxis = frame.camera.pose.zAxis
      val forwardY = -zAxis[1].toDouble()
      val tiltDeg = abs(asin(max(-1.0, min(1.0, -forwardY))) * 180.0 / Math.PI)

      val arMetadata = mutableMapOf<String, Any>(
        "mode" to if (hasDepth) "AR_CORE_DEPTH" else "AR_PLANE_ONLY",
        "intrinsics" to intrinsicsMap,
        "depthScaleMeters" to 0.001,
        "tiltDeg" to (round(tiltDeg * 10.0) / 10.0)
      )
      if (tablePlaneMap != null) {
        arMetadata["tablePlane"] = tablePlaneMap
      }
      if (distanceToCenter != null) {
        arMetadata["distanceToCenterMeters"] = round(distanceToCenter * 1000.0) / 1000.0
      }

      val result = mutableMapOf<String, Any>(
        "imageUri" to Uri.fromFile(rgbFile).toString(),
        "width" to imgWidth,
        "height" to imgHeight,
        "arMetadata" to arMetadata
      )
      if (depthUri != null) {
        result["depthMapUri"] = depthUri
      }

      promise.resolve(result)
    } catch (e: Throwable) {
      promise.reject("AR_CAPTURE_FAILED", e.message ?: "Failed to capture ARCore frame", e)
    }
  }

  // MARK: - 3D Spatial Nutrition Callouts Anchored on Table Plane

  private fun createAnchoredCalloutsOnGlThread(frame: Frame, items: List<Map<String, Any?>>) {
    clearAnchoredCalloutsOnGlThread()
    val currentSession = session ?: return
    if (items.isEmpty() || viewportWidth <= 0 || viewportHeight <= 0) return

    items.forEachIndexed { idx, item ->
      val label = (item["label"] as? String) ?: "Món ăn"
      val sublabel = (item["sublabel"] as? String) ?: ""
      val normX = (item["centerX"] as? Number)?.toFloat() ?: 0.5f
      val normY = (item["centerY"] as? Number)?.toFloat() ?: 0.5f

      val sx = normX.coerceIn(0.1f, 0.9f) * viewportWidth
      val sy = normY.coerceIn(0.1f, 0.9f) * viewportHeight

      val hit = frame.hitTest(sx, sy).firstOrNull { h ->
        val t = h.trackable
        t is Plane && t.type == Plane.Type.HORIZONTAL_UPWARD_FACING
      }

      val anchorPose = hit?.hitPose ?: latestCenterHitPose ?: return@forEachIndexed
      try {
        val anchor = currentSession.createAnchor(anchorPose)
        anchoredCallouts.add(
          AnchoredCallout(
            anchor = anchor,
            label = label,
            sublabel = sublabel,
            liftMeters = 0.05f + idx * 0.025f
          )
        )
      } catch (_: Throwable) {
      }
    }
  }

  private fun clearAnchoredCalloutsOnGlThread() {
    for (callout in anchoredCallouts) {
      try {
        callout.anchor.detach()
      } catch (_: Throwable) {
      }
    }
    anchoredCallouts.clear()
  }

  private fun projectCalloutsToScreen(frame: Frame, vw: Float, vh: Float): List<ProjectedCallout> {
    if (anchoredCallouts.isEmpty() || vw <= 0f || vh <= 0f) return emptyList()
    val projMatrix = FloatArray(16)
    val viewMatrix = FloatArray(16)
    val vpMatrix = FloatArray(16)
    frame.camera.getProjectionMatrix(projMatrix, 0, 0.05f, 20f)
    frame.camera.getViewMatrix(viewMatrix, 0)
    Matrix.multiplyMM(vpMatrix, 0, projMatrix, 0, viewMatrix, 0)

    val out = mutableListOf<ProjectedCallout>()
    val worldPt = FloatArray(4)
    val clipPt = FloatArray(4)

    for (item in anchoredCallouts) {
      if (item.anchor.trackingState != TrackingState.TRACKING) continue
      val pose = item.anchor.pose
      worldPt[0] = pose.tx()
      worldPt[1] = pose.ty() + item.liftMeters
      worldPt[2] = pose.tz()
      worldPt[3] = 1f
      Matrix.multiplyMV(clipPt, 0, vpMatrix, 0, worldPt, 0)
      if (clipPt[3] <= 0.01f) continue

      val ndcX = clipPt[0] / clipPt[3]
      val ndcY = clipPt[1] / clipPt[3]
      if (ndcX < -1.1f || ndcX > 1.1f || ndcY < -1.1f || ndcY > 1.1f) continue

      val screenX = (ndcX + 1f) * 0.5f * vw
      val screenY = (1f - ndcY) * 0.5f * vh
      out.add(ProjectedCallout(screenX, screenY, item.label, item.sublabel))
    }
    return out
  }

  @Suppress("DEPRECATION")
  private fun getDisplayRotation(): Int {
    return try {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
        display?.rotation ?: Surface.ROTATION_0
      } else {
        val wm = context.getSystemService(Context.WINDOW_SERVICE) as? WindowManager
        wm?.defaultDisplay?.rotation ?: Surface.ROTATION_0
      }
    } catch (_: Throwable) {
      Surface.ROTATION_0
    }
  }

  /**
   * Transparent Canvas overlay rendering the locked 3D plane focus ring and
   * projected Vietnamese spatial nutrition callout pills with crisp typography.
   */
  private inner class ArHudOverlayView(context: Context) : View(context) {
    var showPlaneIndicator: Boolean = true
    var planeLocked: Boolean = false
    var reticleX: Float? = null
    var reticleY: Float? = null
    var projectedCallouts: List<ProjectedCallout> = emptyList()

    private val density = resources.displayMetrics.density

    private val ringPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
      style = Paint.Style.STROKE
      strokeWidth = 3f * density
      color = Color.argb(230, 16, 185, 129) // Emerald lock ring
    }
    private val ringFillPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
      style = Paint.Style.FILL
      color = Color.argb(38, 16, 185, 129)
    }
    private val pillBgPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
      style = Paint.Style.FILL
      color = Color.argb(220, 15, 23, 42)
    }
    private val pillBorderPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
      style = Paint.Style.STROKE
      strokeWidth = 1.2f * density
      color = Color.argb(140, 243, 115, 64)
    }
    private val titlePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
      color = Color.WHITE
      textSize = 13f * density
      isFakeBoldText = true
      textAlign = Paint.Align.CENTER
    }
    private val subPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
      color = Color.rgb(148, 163, 184)
      textSize = 11f * density
      textAlign = Paint.Align.CENTER
    }

    override fun onDraw(canvas: Canvas) {
      super.onDraw(canvas)

      if (showPlaneIndicator && planeLocked) {
        val cx = reticleX
        val cy = reticleY
        if (cx != null && cy != null) {
          val radius = 26f * density
          canvas.drawCircle(cx, cy, radius, ringFillPaint)
          canvas.drawCircle(cx, cy, radius, ringPaint)
        }
      }

      for (c in projectedCallouts) {
        val titleW = titlePaint.measureText(c.label)
        val subW = if (c.sublabel.isNotEmpty()) subPaint.measureText(c.sublabel) else 0f
        val padX = 12f * density
        val padY = 8f * density
        val boxW = max(titleW, subW) + padX * 2
        val boxH = if (c.sublabel.isNotEmpty()) 44f * density else 28f * density

        val rect = RectF(
          c.x - boxW / 2f,
          c.y - boxH / 2f,
          c.x + boxW / 2f,
          c.y + boxH / 2f
        )
        val corner = 10f * density
        canvas.drawRoundRect(rect, corner, corner, pillBgPaint)
        canvas.drawRoundRect(rect, corner, corner, pillBorderPaint)

        if (c.sublabel.isNotEmpty()) {
          canvas.drawText(c.label, c.x, rect.top + padY + 11f * density, titlePaint)
          canvas.drawText(c.sublabel, c.x, rect.bottom - padY, subPaint)
        } else {
          canvas.drawText(c.label, c.x, rect.centerY() + 4.5f * density, titlePaint)
        }
      }
    }
  }

  companion object {
    private const val TAG = "NutriLensArView"
  }
}

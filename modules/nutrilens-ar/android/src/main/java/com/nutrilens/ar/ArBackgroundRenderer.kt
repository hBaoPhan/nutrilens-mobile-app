package com.nutrilens.ar

import android.graphics.ImageFormat
import android.graphics.Rect
import android.graphics.YuvImage
import android.media.Image
import android.opengl.GLES11Ext
import android.opengl.GLES20
import com.google.ar.core.Coordinates2d
import com.google.ar.core.Frame
import java.io.ByteArrayOutputStream
import java.io.DataOutputStream
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.nio.FloatBuffer
import java.util.zip.CRC32
import java.util.zip.Deflater

/**
 * Lightweight OpenGL ES 2.0 full-screen camera background renderer for ARCore
 * plus pure-Kotlin RGB JPEG & 16-bit lossless grayscale millimeter PNG encoders
 * aligned 1:1 with `ai-service/app/volumetric_estimator.py`.
 */
internal class ArBackgroundRenderer {

  var textureId: Int = -1
    private set

  private var programId: Int = 0
  private var posAttr: Int = -1
  private var texAttr: Int = -1
  private var texUniform: Int = -1
  private var hasTransformedUvs: Boolean = false

  private val quadCoords: FloatBuffer = ByteBuffer
    .allocateDirect(QUAD_COORDS.size * 4)
    .order(ByteOrder.nativeOrder())
    .asFloatBuffer()
    .apply {
      put(QUAD_COORDS)
      position(0)
    }

  private val quadTexCoords: FloatBuffer = ByteBuffer
    .allocateDirect(8 * 4)
    .order(ByteOrder.nativeOrder())
    .asFloatBuffer()
    .apply {
      put(floatArrayOf(0f, 1f, 0f, 0f, 1f, 1f, 1f, 0f))
      position(0)
    }

  fun createOnGlThread() {
    val textures = IntArray(1)
    GLES20.glGenTextures(1, textures, 0)
    textureId = textures[0]

    val target = GLES11Ext.GL_TEXTURE_EXTERNAL_OES
    GLES20.glBindTexture(target, textureId)
    GLES20.glTexParameteri(target, GLES20.GL_TEXTURE_WRAP_S, GLES20.GL_CLAMP_TO_EDGE)
    GLES20.glTexParameteri(target, GLES20.GL_TEXTURE_WRAP_T, GLES20.GL_CLAMP_TO_EDGE)
    GLES20.glTexParameteri(target, GLES20.GL_TEXTURE_MIN_FILTER, GLES20.GL_LINEAR)
    GLES20.glTexParameteri(target, GLES20.GL_TEXTURE_MAG_FILTER, GLES20.GL_LINEAR)

    val vertexShader = compileShader(GLES20.GL_VERTEX_SHADER, VERTEX_SHADER)
    val fragmentShader = compileShader(GLES20.GL_FRAGMENT_SHADER, FRAGMENT_SHADER)

    programId = GLES20.glCreateProgram()
    GLES20.glAttachShader(programId, vertexShader)
    GLES20.glAttachShader(programId, fragmentShader)
    GLES20.glLinkProgram(programId)

    posAttr = GLES20.glGetAttribLocation(programId, "a_Position")
    texAttr = GLES20.glGetAttribLocation(programId, "a_TexCoord")
    texUniform = GLES20.glGetUniformLocation(programId, "sTexture")
    hasTransformedUvs = false
  }

  fun draw(frame: Frame) {
    if (programId == 0 || textureId == -1) return

    if (!hasTransformedUvs || frame.hasDisplayGeometryChanged()) {
      quadCoords.position(0)
      quadTexCoords.position(0)
      frame.transformCoordinates2d(
        Coordinates2d.OPENGL_NORMALIZED_DEVICE_COORDINATES,
        quadCoords,
        Coordinates2d.TEXTURE_NORMALIZED,
        quadTexCoords
      )
      hasTransformedUvs = true
    }

    if (frame.timestamp == 0L) return

    GLES20.glDisable(GLES20.GL_DEPTH_TEST)
    GLES20.glDepthMask(false)

    GLES20.glUseProgram(programId)
    GLES20.glActiveTexture(GLES20.GL_TEXTURE0)
    GLES20.glBindTexture(GLES11Ext.GL_TEXTURE_EXTERNAL_OES, textureId)
    GLES20.glUniform1i(texUniform, 0)

    quadCoords.position(0)
    quadTexCoords.position(0)
    GLES20.glVertexAttribPointer(posAttr, 2, GLES20.GL_FLOAT, false, 0, quadCoords)
    GLES20.glVertexAttribPointer(texAttr, 2, GLES20.GL_FLOAT, false, 0, quadTexCoords)

    GLES20.glEnableVertexAttribArray(posAttr)
    GLES20.glEnableVertexAttribArray(texAttr)
    GLES20.glDrawArrays(GLES20.GL_TRIANGLE_STRIP, 0, 4)
    GLES20.glDisableVertexAttribArray(posAttr)
    GLES20.glDisableVertexAttribArray(texAttr)

    GLES20.glDepthMask(true)
    GLES20.glEnable(GLES20.GL_DEPTH_TEST)
  }

  private fun compileShader(type: Int, source: String): Int {
    val shader = GLES20.glCreateShader(type)
    GLES20.glShaderSource(shader, source)
    GLES20.glCompileShader(shader)
    return shader
  }

  companion object {
    private val QUAD_COORDS = floatArrayOf(
      -1.0f, -1.0f,
      -1.0f, +1.0f,
      +1.0f, -1.0f,
      +1.0f, +1.0f
    )

    private const val VERTEX_SHADER = """
      attribute vec4 a_Position;
      attribute vec2 a_TexCoord;
      varying vec2 v_TexCoord;
      void main() {
        gl_Position = a_Position;
        v_TexCoord = a_TexCoord;
      }
    """

    private const val FRAGMENT_SHADER = """
      #extension GL_OES_EGL_image_external : require
      precision mediump float;
      varying vec2 v_TexCoord;
      uniform samplerExternalOES sTexture;
      void main() {
        gl_FragColor = texture2D(sTexture, v_TexCoord);
      }
    """

    /**
     * Converts ARCore CPU `YUV_420_888` image to JPEG bytes in native sensor orientation
     * so camera intrinsics `(fx, fy, cx, cy)` and 16-bit depth align 1:1 with pixels.
     */
    fun yuv420888ToJpeg(image: Image, quality: Int = 88): ByteArray {
      val width = image.width
      val height = image.height
      val nv21 = ByteArray(width * height * 3 / 2)

      val yPlane = image.planes[0]
      val uPlane = image.planes[1]
      val vPlane = image.planes[2]

      val yBuf = yPlane.buffer
      val yRowStride = yPlane.rowStride
      val yPixelStride = yPlane.pixelStride
      var outOffset = 0

      if (yPixelStride == 1 && yRowStride == width) {
        yBuf.position(0)
        yBuf.get(nv21, 0, width * height)
        outOffset = width * height
      } else {
        for (row in 0 until height) {
          val rowBase = row * yRowStride
          for (col in 0 until width) {
            nv21[outOffset++] = yBuf.get(rowBase + col * yPixelStride)
          }
        }
      }

      val uBuf = uPlane.buffer
      val vBuf = vPlane.buffer
      val chromaHeight = height / 2
      val chromaWidth = width / 2
      val uRowStride = uPlane.rowStride
      val uPixelStride = uPlane.pixelStride
      val vRowStride = vPlane.rowStride
      val vPixelStride = vPlane.pixelStride

      for (row in 0 until chromaHeight) {
        val uRowBase = row * uRowStride
        val vRowBase = row * vRowStride
        for (col in 0 until chromaWidth) {
          // NV21 interleaves V then U
          nv21[outOffset++] = vBuf.get(vRowBase + col * vPixelStride)
          nv21[outOffset++] = uBuf.get(uRowBase + col * uPixelStride)
        }
      }

      val yuvImage = YuvImage(nv21, ImageFormat.NV21, width, height, null)
      val out = ByteArrayOutputStream()
      yuvImage.compressToJpeg(Rect(0, 0, width, height), quality, out)
      return out.toByteArray()
    }

    /**
     * Encodes an ARCore `DEPTH16` millimeter depth image into a standard lossless
     * 16-bit grayscale PNG (colorType=0, bitDepth=16, big-endian) readable directly
     * by OpenCV `cv2.imread(..., cv2.IMREAD_UNCHANGED)` on `ai-service`.
     */
    fun encodeDepth16ToUint16Png(depthImage: Image): ByteArray {
      val width = depthImage.width
      val height = depthImage.height
      val plane = depthImage.planes[0]
      val buffer = plane.buffer.order(ByteOrder.LITTLE_ENDIAN)
      val rowStride = plane.rowStride
      val pixelStride = plane.pixelStride

      // Raw PNG scanlines: 1 filter byte (0 = None) + width * 2 bytes (big-endian uint16 mm)
      val rawRowBytes = 1 + width * 2
      val rawData = ByteArray(rawRowBytes * height)

      for (y in 0 until height) {
        val dstRow = y * rawRowBytes
        rawData[dstRow] = 0 // Filter type: None
        val srcRow = y * rowStride
        for (x in 0 until width) {
          val sample = buffer.getShort(srcRow + x * pixelStride).toInt() and 0xFFFF
          // ARCore DEPTH16 stores millimeters in bits 0..12 (max 8191 mm); bits 13..15 are confidence
          val depthMm = sample and 0x1FFF
          val clampedMm = if (depthMm in 50..5000) depthMm else 0
          val dstIdx = dstRow + 1 + x * 2
          rawData[dstIdx] = ((clampedMm ushr 8) and 0xFF).toByte()
          rawData[dstIdx + 1] = (clampedMm and 0xFF).toByte()
        }
      }

      val compressed = zlibCompress(rawData)
      val pngOut = ByteArrayOutputStream(compressed.size + 64)
      val dos = DataOutputStream(pngOut)

      // PNG signature
      dos.write(byteArrayOf(137.toByte(), 80, 78, 71, 13, 10, 26, 10))

      // IHDR chunk: width, height, bitDepth=16, colorType=0 (Grayscale), comp=0, filter=0, interlace=0
      val ihdr = ByteArrayOutputStream(13)
      DataOutputStream(ihdr).use {
        it.writeInt(width)
        it.writeInt(height)
        it.writeByte(16)
        it.writeByte(0)
        it.writeByte(0)
        it.writeByte(0)
        it.writeByte(0)
      }
      writePngChunk(dos, "IHDR", ihdr.toByteArray())
      writePngChunk(dos, "IDAT", compressed)
      writePngChunk(dos, "IEND", ByteArray(0))
      dos.flush()
      return pngOut.toByteArray()
    }

    private fun zlibCompress(data: ByteArray): ByteArray {
      val deflater = Deflater(Deflater.BEST_SPEED)
      deflater.setInput(data)
      deflater.finish()
      val out = ByteArrayOutputStream(data.size / 2)
      val buf = ByteArray(8192)
      while (!deflater.finished()) {
        val count = deflater.deflate(buf)
        if (count > 0) out.write(buf, 0, count)
      }
      deflater.end()
      return out.toByteArray()
    }

    private fun writePngChunk(dos: DataOutputStream, type: String, data: ByteArray) {
      val typeBytes = type.toByteArray(Charsets.US_ASCII)
      dos.writeInt(data.size)
      dos.write(typeBytes)
      if (data.isNotEmpty()) {
        dos.write(data)
      }
      val crc = CRC32()
      crc.update(typeBytes)
      if (data.isNotEmpty()) {
        crc.update(data)
      }
      dos.writeInt(crc.value.toInt())
    }
  }
}

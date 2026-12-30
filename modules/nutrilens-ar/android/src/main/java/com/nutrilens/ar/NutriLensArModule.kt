package com.nutrilens.ar

import com.google.ar.core.ArCoreApk
import com.google.ar.core.Config
import com.google.ar.core.Session
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/**
 * Expo native module exposing Google ARCore (Plane Tracking + ARCore Depth API)
 * under the unified `NutriLensAr` contract shared with iOS ARKit (`NutriLensArModule.swift`).
 */
class NutriLensArModule : Module() {

  override fun definition() = ModuleDefinition {
    Name("NutriLensAr")

    Function("isSupported") {
      val context = appContext.reactContext ?: return@Function false
      return@Function try {
        val availability = ArCoreApk.getInstance().checkAvailability(context)
        availability.isSupported || availability.isTransient
      } catch (_: Throwable) {
        false
      }
    }

    Function("supportsLidarDepth") {
      val context = appContext.reactContext ?: return@Function false
      return@Function try {
        val availability = ArCoreApk.getInstance().checkAvailability(context)
        if (!availability.isSupported) return@Function false
        val probeSession = Session(context)
        val supported = probeSession.isDepthModeSupported(Config.DepthMode.AUTOMATIC)
        probeSession.close()
        supported
      } catch (_: Throwable) {
        false
      }
    }

    View(NutriLensArView::class) {
      Events("onTrackingUpdate")

      Prop("torchEnabled") { view: NutriLensArView, enabled: Boolean ->
        view.setTorchEnabled(enabled)
      }

      Prop("showPlaneGrid") { view: NutriLensArView, visible: Boolean ->
        view.setShowPlaneGrid(visible)
      }

      OnViewDestroys { view: NutriLensArView ->
        view.cleanup()
      }

      AsyncFunction("captureArFrame") { view: NutriLensArView, promise: Promise ->
        view.captureArFrame(promise)
      }

      AsyncFunction("setAnchoredCallouts") { view: NutriLensArView, items: List<Map<String, Any?>> ->
        view.setAnchoredCallouts(items)
      }

      AsyncFunction("clearCallouts") { view: NutriLensArView ->
        view.clearCallouts()
      }
    }
  }
}

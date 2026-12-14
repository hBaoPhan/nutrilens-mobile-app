import ExpoModulesCore
import ARKit

public class NutriLensArModule: Module {
  public func definition() -> ModuleDefinition {
    Name("NutriLensAr")

    Function("isSupported") { () -> Bool in
      return ARWorldTrackingConfiguration.isSupported
    }

    Function("supportsLidarDepth") { () -> Bool in
      if #available(iOS 14.0, *) {
        return ARWorldTrackingConfiguration.supportsFrameSemantics(.sceneDepth)
      }
      return false
    }

    View(NutriLensArView.self) {
      Events("onTrackingUpdate")

      Prop("torchEnabled") { (view: NutriLensArView, enabled: Bool) in
        view.setTorchEnabled(enabled)
      }

      Prop("showPlaneGrid") { (view: NutriLensArView, visible: Bool) in
        view.setShowPlaneGrid(visible)
      }

      AsyncFunction("captureArFrame") { (view: NutriLensArView) -> [String: Any] in
        return try view.captureArFrame()
      }

      AsyncFunction("setAnchoredCallouts") { (view: NutriLensArView, items: [[String: Any]]) in
        view.setAnchoredCallouts(items)
      }

      AsyncFunction("clearCallouts") { (view: NutriLensArView) in
        view.clearCallouts()
      }
    }
  }
}

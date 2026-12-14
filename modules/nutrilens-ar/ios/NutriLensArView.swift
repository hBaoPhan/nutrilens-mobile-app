import ExpoModulesCore
import ARKit
import SceneKit
import UIKit
import CoreImage
import AVFoundation

public final class NutriLensArView: ExpoView, ARSCNViewDelegate, ARSessionDelegate {
  private let arView = ARSCNView(frame: .zero)
  private let ciContext = CIContext(options: [.useSoftwareRenderer: false])
  private let onTrackingUpdate = EventDispatcher()

  private var planeNodes: [UUID: SCNNode] = [:]
  private var calloutNodes: [SCNNode] = []
  private var reticleNode: SCNNode?
  private var showPlaneGrid: Bool = true
  private var lastEmitTime: TimeInterval = 0
  private var latestPlaneAnchor: ARPlaneAnchor?
  private var latestCenterHitWorld: simd_float3?

  required init(appContext: AppContext? = nil) {
    super.init(appContext: appContext)
    clipsToBounds = true
    setupArView()
  }

  public override func layoutSubviews() {
    super.layoutSubviews()
    arView.frame = bounds
  }

  public override func didMoveToWindow() {
    super.didMoveToWindow()
    if window != nil {
      startSession()
    } else {
      arView.session.pause()
    }
  }

  private func setupArView() {
    arView.delegate = self
    arView.session.delegate = self
    arView.automaticallyUpdatesLighting = true
    arView.antialiasingMode = .multisampling2X
    addSubview(arView)
    setup3DReticle()
  }

  private func setup3DReticle() {
    let ring = SCNTorus(ringRadius: 0.055, pipeRadius: 0.0025)
    let mat = SCNMaterial()
    mat.diffuse.contents = UIColor(red: 0.06, green: 0.72, blue: 0.51, alpha: 0.92)
    mat.emission.contents = UIColor(red: 0.06, green: 0.72, blue: 0.51, alpha: 0.45)
    ring.materials = [mat]

    let node = SCNNode(geometry: ring)
    node.isHidden = true
    arView.scene.rootNode.addChildNode(node)
    reticleNode = node
  }

  private func startSession() {
    guard ARWorldTrackingConfiguration.isSupported else { return }
    let config = ARWorldTrackingConfiguration()
    config.planeDetection = [.horizontal]
    config.environmentTexturing = .automatic
    if #available(iOS 14.0, *), ARWorldTrackingConfiguration.supportsFrameSemantics(.sceneDepth) {
      config.frameSemantics.insert(.sceneDepth)
    }
    arView.session.run(config, options: [.resetTracking, .removeExistingAnchors])
  }

  public func setTorchEnabled(_ enabled: Bool) {
    guard let device = AVCaptureDevice.default(for: .video), device.hasTorch else { return }
    do {
      try device.lockForConfiguration()
      device.torchMode = enabled ? .on : .off
      device.unlockForConfiguration()
    } catch {
      // Ignore torch hardware errors gracefully
    }
  }

  public func setShowPlaneGrid(_ visible: Bool) {
    showPlaneGrid = visible
    for (_, node) in planeNodes {
      node.isHidden = !visible
    }
  }

  // MARK: - ARSCNViewDelegate (Horizontal Table Plane Visualization)

  public func renderer(_ renderer: SCNSceneRenderer, didAdd node: SCNNode, for anchor: ARAnchor) {
    guard let planeAnchor = anchor as? ARPlaneAnchor else { return }
    let planeNode = createPlaneVisualizationNode(for: planeAnchor)
    planeNode.isHidden = !showPlaneGrid
    node.addChildNode(planeNode)
    planeNodes[planeAnchor.identifier] = planeNode
    if latestPlaneAnchor == nil {
      latestPlaneAnchor = planeAnchor
    }
  }

  public func renderer(_ renderer: SCNSceneRenderer, didUpdate node: SCNNode, for anchor: ARAnchor) {
    guard let planeAnchor = anchor as? ARPlaneAnchor,
          let existing = planeNodes[planeAnchor.identifier],
          let planeGeo = existing.geometry as? SCNPlane else { return }
    if #available(iOS 16.0, *) {
      planeGeo.width = CGFloat(planeAnchor.planeExtent.width)
      planeGeo.height = CGFloat(planeAnchor.planeExtent.height)
    } else {
      planeGeo.width = CGFloat(planeAnchor.extent.x)
      planeGeo.height = CGFloat(planeAnchor.extent.z)
    }
    existing.simdPosition = simd_float3(planeAnchor.center.x, 0, planeAnchor.center.z)
  }

  public func renderer(_ renderer: SCNSceneRenderer, didRemove node: SCNNode, for anchor: ARAnchor) {
    planeNodes.removeValue(forKey: anchor.identifier)
    if latestPlaneAnchor?.identifier == anchor.identifier {
      latestPlaneAnchor = nil
    }
  }

  private func createPlaneVisualizationNode(for anchor: ARPlaneAnchor) -> SCNNode {
    let w: CGFloat
    let h: CGFloat
    if #available(iOS 16.0, *) {
      w = CGFloat(anchor.planeExtent.width)
      h = CGFloat(anchor.planeExtent.height)
    } else {
      w = CGFloat(anchor.extent.x)
      h = CGFloat(anchor.extent.z)
    }
    let plane = SCNPlane(width: max(0.05, w), height: max(0.05, h))
    let mat = SCNMaterial()
    mat.diffuse.contents = UIColor(red: 0.06, green: 0.72, blue: 0.51, alpha: 0.16)
    mat.isDoubleSided = true
    plane.materials = [mat]

    let node = SCNNode(geometry: plane)
    node.eulerAngles.x = -.pi / 2
    node.simdPosition = simd_float3(anchor.center.x, 0, anchor.center.z)
    return node
  }

  // MARK: - ARSessionDelegate (Throttled 10Hz Telemetry + 3D Reticle Snap)

  public func session(_ session: ARSession, didUpdate frame: ARFrame) {
    let now = frame.timestamp
    guard now - lastEmitTime >= 0.10 else { return }
    lastEmitTime = now

    let centerPoint = CGPoint(x: arView.bounds.midX, y: arView.bounds.midY)
    var planeDetected = false
    var distanceCm: Double? = nil

    if let query = arView.raycastQuery(from: centerPoint, allowing: .estimatedPlane, alignment: .horizontal),
       let hit = arView.session.raycast(query).first {
      planeDetected = true
      let hitPos = simd_float3(hit.worldTransform.columns.3.x, hit.worldTransform.columns.3.y, hit.worldTransform.columns.3.z)
      latestCenterHitWorld = hitPos
      if let planeAnchor = hit.anchor as? ARPlaneAnchor {
        latestPlaneAnchor = planeAnchor
      }
      let camPos = simd_float3(frame.camera.transform.columns.3.x, frame.camera.transform.columns.3.y, frame.camera.transform.columns.3.z)
      distanceCm = Double(simd_distance(camPos, hitPos) * 100.0)

      DispatchQueue.main.async { [weak self] in
        self?.reticleNode?.isHidden = false
        self?.reticleNode?.simdPosition = hitPos
      }
    } else {
      DispatchQueue.main.async { [weak self] in
        self?.reticleNode?.isHidden = true
      }
    }

    // Camera downward pitch angle relative to horizontal (0 deg = horizontal, 90 deg = straight top-down)
    let forward = simd_float3(-frame.camera.transform.columns.2.x, -frame.camera.transform.columns.2.y, -frame.camera.transform.columns.2.z)
    let clampedY = max(-1.0, min(1.0, Double(-forward.y)))
    let tiltDeg = abs(asin(clampedY) * 180.0 / .pi)

    var hasLidarDepth = false
    if #available(iOS 14.0, *) {
      hasLidarDepth = frame.sceneDepth?.depthMap != nil
    }

    let trackingStateStr: String
    switch frame.camera.trackingState {
    case .normal:
      trackingStateStr = "NORMAL"
    case .limited:
      trackingStateStr = "LIMITED"
    case .notAvailable:
      trackingStateStr = "NOT_AVAILABLE"
    }

    onTrackingUpdate([
      "trackingState": trackingStateStr,
      "planeDetected": planeDetected,
      "distanceCm": distanceCm as Any,
      "tiltDeg": round(tiltDeg * 10.0) / 10.0,
      "hasLidarDepth": hasLidarDepth,
      "mode": hasLidarDepth ? "AR_LIDAR_DEPTH" : "AR_PLANE_ONLY"
    ])
  }

  // MARK: - Synchronized RGB + LiDAR Depth + Intrinsics + Table Plane Capture

  public func captureArFrame() throws -> [String: Any] {
    guard let frame = arView.session.currentFrame else {
      throw NSError(domain: "NutriLensAr", code: 1001, userInfo: [NSLocalizedDescriptionKey: "ARSession has no active frame yet"])
    }

    let pixelBuffer = frame.capturedImage
    let imgWidth = CVPixelBufferGetWidth(pixelBuffer)
    let imgHeight = CVPixelBufferGetHeight(pixelBuffer)

    // Encode native-sensor-orientation JPEG so intrinsics & LiDAR depth align 1-to-1
    let ciImage = CIImage(cvPixelBuffer: pixelBuffer)
    guard let cgImage = ciContext.createCGImage(ciImage, from: CGRect(x: 0, y: 0, width: imgWidth, height: imgHeight)) else {
      throw NSError(domain: "NutriLensAr", code: 1002, userInfo: [NSLocalizedDescriptionKey: "Failed to convert ARFrame RGB image"])
    }
    let uiImage = UIImage(cgImage: cgImage)
    guard let jpegData = uiImage.jpegData(compressionQuality: 0.88) else {
      throw NSError(domain: "NutriLensAr", code: 1003, userInfo: [NSLocalizedDescriptionKey: "Failed to encode JPEG"])
    }

    let tmpDir = FileManager.default.temporaryDirectory
    let ts = Int(Date().timeIntervalSince1970 * 1000)
    let rgbUrl = tmpDir.appendingPathComponent("nutrilens_ar_rgb_\(ts).jpg")
    try jpegData.write(to: rgbUrl)

    // Optional iPhone Pro LiDAR 16-bit millimeter PNG depth map
    var depthUri: String? = nil
    var hasLidarDepth = false
    if #available(iOS 14.0, *), let sceneDepth = frame.sceneDepth {
      if let depthPng = encodeDepthBufferToUint16Png(sceneDepth.depthMap) {
        let depthUrl = tmpDir.appendingPathComponent("nutrilens_ar_depth_\(ts).png")
        try depthPng.write(to: depthUrl)
        depthUri = depthUrl.absoluteString
        hasLidarDepth = true
      }
    }

    // Extract exact camera intrinsics (fx, fy, cx, cy)
    let K = frame.camera.intrinsics
    let intrinsics: [String: Any] = [
      "fx": Double(K.columns.0.x),
      "fy": Double(K.columns.1.y),
      "cx": Double(K.columns.2.x),
      "cy": Double(K.columns.2.y),
      "width": imgWidth,
      "height": imgHeight
    ]

    // Convert detected horizontal table plane from ARKit camera space (+Y up, -Z forward)
    // to OpenCV pinhole camera space (+Y down, +Z forward): (x, -y, -z)
    var tablePlanePayload: [String: Any]? = nil
    var distanceToCenter: Double? = nil

    if let planeAnchor = latestPlaneAnchor {
      let camFromPlane = simd_mul(frame.camera.transform.inverse, planeAnchor.transform)
      let pAr = simd_float3(camFromPlane.columns.3.x, camFromPlane.columns.3.y, camFromPlane.columns.3.z)
      let nAr = simd_normalize(simd_float3(camFromPlane.columns.1.x, camFromPlane.columns.1.y, camFromPlane.columns.1.z))

      let pCv = simd_float3(pAr.x, -pAr.y, -pAr.z)
      var nCv = simd_float3(nAr.x, -nAr.y, -nAr.z)
      if nCv.z > 0 { nCv = -nCv }
      let distMeters = abs(Double(-simd_dot(nCv, pCv)))

      tablePlanePayload = [
        "normal": [Double(nCv.x), Double(nCv.y), Double(nCv.z)],
        "distanceMeters": max(0.08, distMeters)
      ]
      if let hitWorld = latestCenterHitWorld {
        let camPos = simd_float3(frame.camera.transform.columns.3.x, frame.camera.transform.columns.3.y, frame.camera.transform.columns.3.z)
        distanceToCenter = Double(simd_distance(camPos, hitWorld))
      }
    }

    let forward = simd_float3(-frame.camera.transform.columns.2.x, -frame.camera.transform.columns.2.y, -frame.camera.transform.columns.2.z)
    let tiltDeg = abs(asin(max(-1.0, min(1.0, Double(-forward.y)))) * 180.0 / .pi)

    var arMetadata: [String: Any] = [
      "mode": hasLidarDepth ? "AR_LIDAR_DEPTH" : "AR_PLANE_ONLY",
      "intrinsics": intrinsics,
      "depthScaleMeters": 0.001,
      "tiltDeg": round(tiltDeg * 10.0) / 10.0
    ]
    if let plane = tablePlanePayload {
      arMetadata["tablePlane"] = plane
    }
    if let dist = distanceToCenter {
      arMetadata["distanceToCenterMeters"] = round(dist * 1000.0) / 1000.0
    }

    var result: [String: Any] = [
      "imageUri": rgbUrl.absoluteString,
      "width": imgWidth,
      "height": imgHeight,
      "arMetadata": arMetadata
    ]
    if let dUri = depthUri {
      result["depthMapUri"] = dUri
    }
    return result
  }

  /// Converts ARKit Float32 depth map (meters) into a 16-bit lossless grayscale PNG (millimeters)
  private func encodeDepthBufferToUint16Png(_ depthBuffer: CVPixelBuffer) -> Data? {
    CVPixelBufferLockBaseAddress(depthBuffer, .readOnly)
    defer { CVPixelBufferUnlockBaseAddress(depthBuffer, .readOnly) }

    let width = CVPixelBufferGetWidth(depthBuffer)
    let height = CVPixelBufferGetHeight(depthBuffer)
    let rowFloats = CVPixelBufferGetBytesPerRow(depthBuffer) / MemoryLayout<Float32>.stride
    guard let basePtr = CVPixelBufferGetBaseAddress(depthBuffer)?.assumingMemoryBound(to: Float32.self) else {
      return nil
    }

    var u16Pixels = [UInt16](repeating: 0, count: width * height)
    for y in 0..<height {
      let srcRow = y * rowFloats
      let dstRow = y * width
      for x in 0..<width {
        let meters = basePtr[srcRow + x]
        if meters.isFinite && meters > 0.05 && meters < 5.0 {
          let mm = min(65535.0, max(0.0, Double(meters) * 1000.0))
          u16Pixels[dstRow + x] = UInt16(mm.rounded()).bigEndian
        }
      }
    }

    let byteCount = u16Pixels.count * MemoryLayout<UInt16>.size
    let rawData = u16Pixels.withUnsafeBytes { Data($0) }
    guard let provider = CGDataProvider(data: rawData as CFData) else { return nil }

    let colorSpace = CGColorSpaceCreateDeviceGray()
    let bitmapInfo = CGBitmapInfo(rawValue: CGImageAlphaInfo.none.rawValue | CGBitmapInfo.byteOrder16Big.rawValue)
    guard let cgImg = CGImage(
      width: width,
      height: height,
      bitsPerComponent: 16,
      bitsPerPixel: 16,
      bytesPerRow: width * 2,
      space: colorSpace,
      bitmapInfo: bitmapInfo,
      provider: provider,
      decode: nil,
      shouldInterpolate: false,
      intent: .defaultIntent
    ) else {
      return nil
    }

    return UIImage(cgImage: cgImg).pngData()
  }

  // MARK: - 3D Spatial Nutrition Callouts Anchored on Real Dish

  public func setAnchoredCallouts(_ items: [[String: Any]]) {
    DispatchQueue.main.async { [weak self] in
      guard let self = self else { return }
      self.clearCalloutsInternal()

      for (idx, item) in items.enumerated() {
        let label = (item["label"] as? String) ?? "Food"
        let sublabel = (item["sublabel"] as? String) ?? ""
        let normX = (item["centerX"] as? Double) ?? 0.5
        let normY = (item["centerY"] as? Double) ?? 0.5

        let viewPt = CGPoint(x: CGFloat(normX) * self.arView.bounds.width, y: CGFloat(normY) * self.arView.bounds.height)
        var anchorPos = self.latestCenterHitWorld ?? simd_float3(0, 0, -0.4)
        if let query = self.arView.raycastQuery(from: viewPt, allowing: .estimatedPlane, alignment: .horizontal),
           let hit = self.arView.session.raycast(query).first {
          anchorPos = simd_float3(hit.worldTransform.columns.3.x, hit.worldTransform.columns.3.y, hit.worldTransform.columns.3.z)
        }

        // Lift slightly above dish surface to avoid clipping
        anchorPos.y += 0.06 + Float(idx) * 0.025
        let node = self.makeBillboardLabelNode(title: label, subtitle: sublabel)
        node.simdPosition = anchorPos
        self.arView.scene.rootNode.addChildNode(node)
        self.calloutNodes.append(node)
      }
    }
  }

  public func clearCallouts() {
    DispatchQueue.main.async { [weak self] in
      self?.clearCalloutsInternal()
    }
  }

  private func clearCalloutsInternal() {
    for node in calloutNodes {
      node.removeFromParentNode()
    }
    calloutNodes.removeAll()
  }

  private func makeBillboardLabelNode(title: String, subtitle: String) -> SCNNode {
    let text = subtitle.isEmpty ? title : "\(title)\n\(subtitle)"
    let scnText = SCNText(string: text, extrusionDepth: 0.5)
    scnText.font = UIFont.boldSystemFont(ofSize: 8)
    scnText.flatness = 0.2
    scnText.alignmentMode = CATextLayerAlignmentMode.center.rawValue

    let textMat = SCNMaterial()
    textMat.diffuse.contents = UIColor.white
    textMat.emission.contents = UIColor.white
    scnText.materials = [textMat]

    let textNode = SCNNode(geometry: scnText)
    let (minVec, maxVec) = scnText.boundingBox
    let dx = (maxVec.x - minVec.x) / 2.0
    let dy = (maxVec.y - minVec.y) / 2.0
    textNode.pivot = SCNMatrix4MakeTranslation(minVec.x + dx, minVec.y + dy, 0)
    textNode.scale = SCNVector3(0.0022, 0.0022, 0.0022)

    let bgWidth = CGFloat(maxVec.x - minVec.x) * 0.0022 + 0.022
    let bgHeight = CGFloat(maxVec.y - minVec.y) * 0.0022 + 0.014
    let bgPlane = SCNPlane(width: max(0.08, bgWidth), height: max(0.032, bgHeight))
    bgPlane.cornerRadius = 0.008
    let bgMat = SCNMaterial()
    bgMat.diffuse.contents = UIColor(red: 0.05, green: 0.09, blue: 0.16, alpha: 0.85)
    bgPlane.materials = [bgMat]

    let container = SCNNode(geometry: bgPlane)
    textNode.position = SCNVector3(0, 0, 0.002)
    container.addChildNode(textNode)

    let billboard = SCNBillboardConstraint()
    billboard.freeAxes = [.X, .Y]
    container.constraints = [billboard]
    return container
  }
}

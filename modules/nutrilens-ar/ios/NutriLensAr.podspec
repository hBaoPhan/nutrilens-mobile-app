require 'json'

Pod::Spec.new do |s|
  s.name           = 'NutriLensAr'
  s.version        = '1.0.0'
  s.summary        = 'Native iOS ARKit + LiDAR Scene Depth volumetric scanner module for NutriLens'
  s.description    = 'Provides real horizontal plane tracking, camera intrinsics, 16-bit millimeter LiDAR depth capture, and 3D anchored food callouts.'
  s.homepage       = 'https://github.com/hBaoPhan/nutrilens-mobile-app'
  s.license        = 'MIT'
  s.author         = 'NutriLens Team'
  s.source         = { :git => 'https://github.com/hBaoPhan/nutrilens-mobile-app.git', :tag => s.version.to_s }
  s.platforms      = { :ios => '15.1' }
  s.swift_version  = '5.9'

  s.dependency 'ExpoModulesCore'
  s.frameworks = 'ARKit', 'SceneKit', 'CoreImage', 'UIKit', 'AVFoundation'

  s.source_files = 'ios/**/*.{h,m,mm,swift}'
end

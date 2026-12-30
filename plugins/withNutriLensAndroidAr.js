const { withAndroidManifest, AndroidConfig } = require('@expo/config-plugins');

/**
 * Expo Config Plugin that configures AndroidManifest.xml for Google ARCore
 * ("optional" mode so the APK installs cleanly on all Android devices and
 * activates ARCore Plane Tracking / Depth API on ARCore-certified hardware).
 */
function withNutriLensAndroidAr(config) {
  return withAndroidManifest(config, (modConfig) => {
    const manifest = modConfig.modResults.manifest;

    if (!Array.isArray(manifest['uses-feature'])) {
      manifest['uses-feature'] = [];
    }

    const ensureFeature = (name, required) => {
      const existing = manifest['uses-feature'].find(
        (item) => item?.$?.['android:name'] === name
      );
      if (existing) {
        existing.$['android:required'] = String(required);
      } else {
        manifest['uses-feature'].push({
          $: {
            'android:name': name,
            'android:required': String(required),
          },
        });
      }
    };

    ensureFeature('android.hardware.camera', false);
    ensureFeature('android.hardware.camera.ar', false);

    const mainApplication = AndroidConfig.Manifest.getMainApplicationOrThrow(
      modConfig.modResults
    );
    AndroidConfig.Manifest.addMetaDataItemToMainApplication(
      mainApplication,
      'com.google.ar.core',
      'optional'
    );

    return modConfig;
  });
}

module.exports = withNutriLensAndroidAr;

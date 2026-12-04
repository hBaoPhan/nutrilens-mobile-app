import { Platform } from 'react-native';

export function getDevicePlatformLabel() {
  switch (Platform.OS) {
    case 'android':
      return 'Android';
    case 'ios':
      return 'iOS';
    case 'web':
      return 'Web';
    default:
      return 'Mobile';
  }
}

export function getDeviceNameLabel() {
  const platform = getDevicePlatformLabel();
  const version = Platform.Version ? ` ${Platform.Version}` : '';
  return `NutriLens RN (${platform}${version})`.slice(0, 100);
}

export function getDeviceHeaders() {
  return {
    'X-Device-Name': getDeviceNameLabel(),
    'X-Device-Platform': getDevicePlatformLabel(),
  };
}

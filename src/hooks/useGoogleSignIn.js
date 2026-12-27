import { useEffect, useCallback, useRef } from 'react';
import { Platform } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';

try {
  WebBrowser.maybeCompleteAuthSession();
} catch {
  // Ignore outside browser/native runtime (e.g., Jest)
}

function getGoogleClientConfig() {
  const env = typeof process !== 'undefined' && process.env ? process.env : {};
  const webClientId = String(env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || '').trim();
  const iosClientId = String(env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || '').trim();
  const androidClientId = String(env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID || '').trim();

  const isConfigured =
    Platform.OS === 'web'
      ? Boolean(webClientId)
      : Platform.OS === 'ios'
        ? Boolean(iosClientId || webClientId)
        : Boolean(androidClientId || webClientId);

  return {
    webClientId: webClientId || 'unconfigured-web-client-id.apps.googleusercontent.com',
    iosClientId: iosClientId || webClientId || 'unconfigured-ios-client-id.apps.googleusercontent.com',
    androidClientId:
      androidClientId || webClientId || 'unconfigured-android-client-id.apps.googleusercontent.com',
    isConfigured,
  };
}

/**
 * Wraps Expo AuthSession Google ID Token flow across Web, iOS, and Android.
 * Always passes the signed Google ID Token to backend POST /api/v1/auth/google
 * for server-side RS256 JWKS verification.
 */
export function useGoogleSignIn({ onIdToken, onError }) {
  const config = getGoogleClientConfig();
  const handledTokenRef = useRef(null);

  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    webClientId: config.webClientId,
    iosClientId: config.iosClientId,
    androidClientId: config.androidClientId,
    selectAccount: true,
  });

  useEffect(() => {
    if (!response) return;

    if (response.type === 'success') {
      const idToken = response.params?.id_token || response.authentication?.idToken;
      if (idToken && handledTokenRef.current !== idToken) {
        handledTokenRef.current = idToken;
        if (onIdToken) onIdToken(idToken);
      } else if (!idToken && onError) {
        onError('Google không trả về mã xác thực ID Token.');
      }
    } else if (response.type === 'error' && onError) {
      onError(
        response.error?.message || 'Đăng nhập Google thất bại. Vui lòng thử lại.'
      );
    }
  }, [response, onIdToken, onError]);

  const signInWithGoogle = useCallback(async () => {
    if (!config.isConfigured) {
      const msg =
        'Chưa cấu hình Google Client ID (EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID / IOS / ANDROID trong mobile-app/.env.local).';
      if (onError) onError(msg);
      return;
    }
    handledTokenRef.current = null;
    if (promptAsync) {
      await promptAsync();
    }
  }, [config.isConfigured, promptAsync, onError]);

  return {
    isConfigured: config.isConfigured,
    isReady: Boolean(request),
    signInWithGoogle,
  };
}

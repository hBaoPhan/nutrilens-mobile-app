import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useGoogleSignIn } from '../../hooks/useGoogleSignIn';
import { authStyles } from '../../styles/auth.styles';

const OTP_DIGITS = [0, 1, 2, 3, 4, 5];

function formatCountdownMMSS(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function GoogleLogoSvg() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24">
      <Path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65z"
      />
      <Path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3a7.2 7.2 0 0 1-10.72-3.78H1.35v3.09A12 12 0 0 0 12 24z"
      />
      <Path
        fill="#FBBC05"
        d="M5.34 14.31a7.22 7.22 0 0 1 0-4.62V6.6H1.35a12 12 0 0 0 0 10.8l3.99-3.09z"
      />
      <Path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.35 6.6l3.99 3.09A7.18 7.18 0 0 1 12 4.75z"
      />
    </Svg>
  );
}

export function AuthScreen({ onOpenWizard }) {
  const { colors, isDark, toggleTheme } = useTheme();
  const {
    login,
    requestRegistrationOtp,
    verifyRegistrationOtp,
    loginWithGoogle,
  } = useAuth();

  const [authTab, setAuthTab] = useState('LOGIN');

  // Login fields
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Register + OTP fields
  const [regFullName, setRegFullName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);

  const [otpStepActive, setOtpStepActive] = useState(false);
  const [pendingEmail, setPendingEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpExpiresLeft, setOtpExpiresLeft] = useState(300);
  const [resendCooldownLeft, setResendCooldownLeft] = useState(0);

  const [formError, setFormError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);

  const otpInputRef = useRef(null);

  const handleGoogleIdToken = useCallback(
    async (idToken) => {
      setFormError('');
      setInfoMessage('');
      setGoogleSubmitting(true);
      try {
        await loginWithGoogle(idToken);
      } catch (err) {
        setFormError(err?.message || 'Đăng nhập bằng Google thất bại.');
      } finally {
        setGoogleSubmitting(false);
      }
    },
    [loginWithGoogle]
  );

  const handleGoogleError = useCallback((message) => {
    setFormError(message || 'Không thể kết nối Google OAuth.');
  }, []);

  const { signInWithGoogle } = useGoogleSignIn({
    onIdToken: handleGoogleIdToken,
    onError: handleGoogleError,
  });

  // Countdown timers for OTP expiry & resend cooldown
  useEffect(() => {
    if (!otpStepActive) return undefined;
    const interval = setInterval(() => {
      setOtpExpiresLeft((prev) => (prev > 0 ? prev - 1 : 0));
      setResendCooldownLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [otpStepActive]);

  const handleSwitchTab = (nextTab) => {
    setFormError('');
    setInfoMessage('');
    setOtpStepActive(false);
    setOtpCode('');
    setAuthTab(nextTab);
  };

  const handleLogin = async () => {
    setFormError('');
    setInfoMessage('');
    if (!loginUsername.trim() || !loginPassword) {
      setFormError('Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.');
      return;
    }

    setSubmitting(true);
    try {
      await login(loginUsername, loginPassword);
      setLoginPassword('');
    } catch (err) {
      setFormError(err?.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestOtp = async () => {
    setFormError('');
    setInfoMessage('');

    const cleanFullName = regFullName.trim();
    const cleanUser = regUsername.trim();
    const cleanEmail = regEmail.trim().toLowerCase();

    if (cleanFullName.length < 2) {
      setFormError('Vui lòng nhập họ và tên (tối thiểu 2 ký tự).');
      return;
    }
    if (cleanUser.length < 3) {
      setFormError('Tên đăng nhập phải có ít nhất 3 ký tự.');
      return;
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setFormError('Vui lòng nhập email hợp lệ để nhận mã xác thực OTP.');
      return;
    }
    if (regPassword.length < 6) {
      setFormError('Mật khẩu phải có ít nhất 6 ký tự.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await requestRegistrationOtp({
        username: cleanUser,
        password: regPassword,
        fullName: cleanFullName,
        email: cleanEmail,
      });
      setPendingEmail(res?.email || cleanEmail);
      setOtpCode('');
      setOtpExpiresLeft(Number(res?.expiresInSeconds) || 300);
      setResendCooldownLeft(Number(res?.resendCooldownSeconds) || 60);
      setInfoMessage(
        res?.message || 'Mã OTP 6 chữ số đã được gửi tới email của bạn.'
      );
      setOtpStepActive(true);
    } catch (err) {
      setFormError(err?.message || 'Không thể gửi mã OTP. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async () => {
    setFormError('');
    const digits = otpCode.replace(/\D/g, '').slice(0, 6);
    if (digits.length !== 6) {
      setFormError('Vui lòng nhập đủ 6 chữ số mã OTP đã gửi về email.');
      return;
    }

    setSubmitting(true);
    try {
      await verifyRegistrationOtp({
        email: pendingEmail || regEmail.trim().toLowerCase(),
        otpCode: digits,
      });
      setRegPassword('');
      setOtpCode('');
      setOtpStepActive(false);
      if (onOpenWizard) onOpenWizard();
    } catch (err) {
      setFormError(err?.message || 'Xác thực OTP thất bại. Vui lòng kiểm tra mã.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGooglePress = async () => {
    setFormError('');
    setInfoMessage('');
    try {
      await signInWithGoogle();
    } catch (err) {
      setFormError(err?.message || 'Không thể mở cửa sổ đăng nhập Google.');
    }
  };

  const isBusy = submitting || googleSubmitting;
  const inputShellTheme = {
    backgroundColor: colors.cardMuted,
    borderColor: colors.border,
  };

  return (
    <SafeAreaView
      style={[authStyles.safeArea, { backgroundColor: colors.background }]}
    >
      <KeyboardAvoidingView
        style={authStyles.keyboardWrap}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={authStyles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={authStyles.innerShell}>
            {/* Brand Hero */}
            <View style={authStyles.brandHeader}>
              <View
                style={[
                  authStyles.brandEmblem,
                  { backgroundColor: colors.surfaceInverse },
                ]}
              >
                <Ionicons name="scan" size={28} color={colors.primary} />
              </View>
              <Text style={[authStyles.brandTitle, { color: colors.text }]}>
                NutriLens
              </Text>
              <Text
                style={[authStyles.brandSubtitle, { color: colors.textMuted }]}
              >
                Định lượng dinh dưỡng chuẩn y khoa và gợi ý thực đơn cá nhân hóa
              </Text>
            </View>

            {/* Login / Register Segmented Switcher (hidden during OTP step) */}
            {!otpStepActive && (
              <View
                style={[
                  authStyles.switcherWrap,
                  {
                    backgroundColor: colors.cardMuted,
                    borderColor: colors.border,
                  },
                ]}
              >
                <TouchableOpacity
                  testID="tab-login"
                  style={[
                    authStyles.switcherTab,
                    authTab === 'LOGIN' && {
                      backgroundColor: colors.surfaceInverse,
                    },
                  ]}
                  onPress={() => handleSwitchTab('LOGIN')}
                  activeOpacity={0.75}
                >
                  <Text
                    style={[
                      authStyles.switcherTabText,
                      {
                        color:
                          authTab === 'LOGIN'
                            ? colors.textInverse
                            : colors.textMuted,
                      },
                    ]}
                  >
                    Đăng Nhập
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  testID="tab-register"
                  style={[
                    authStyles.switcherTab,
                    authTab === 'REGISTER' && {
                      backgroundColor: colors.surfaceInverse,
                    },
                  ]}
                  onPress={() => handleSwitchTab('REGISTER')}
                  activeOpacity={0.75}
                >
                  <Text
                    style={[
                      authStyles.switcherTabText,
                      {
                        color:
                          authTab === 'REGISTER'
                            ? colors.textInverse
                            : colors.textMuted,
                      },
                    ]}
                  >
                    Đăng Ký
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Main Card */}
            <View
              style={[
                authStyles.card,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              {formError ? (
                <View
                  testID="profile-error-banner"
                  style={[
                    authStyles.errorBanner,
                    {
                      backgroundColor: colors.dangerLight,
                      borderColor: colors.danger,
                    },
                  ]}
                >
                  <Ionicons
                    name="alert-circle"
                    size={18}
                    color={colors.danger}
                  />
                  <Text
                    style={[
                      authStyles.errorBannerText,
                      { color: colors.danger },
                    ]}
                  >
                    {formError}
                  </Text>
                </View>
              ) : null}

              {infoMessage && !formError ? (
                <View
                  testID="auth-info-banner"
                  style={[
                    authStyles.infoBanner,
                    { backgroundColor: colors.successBg },
                  ]}
                >
                  <Ionicons
                    name="checkmark-circle"
                    size={18}
                    color={colors.success}
                  />
                  <Text
                    style={[
                      authStyles.infoBannerText,
                      { color: colors.success },
                    ]}
                  >
                    {infoMessage}
                  </Text>
                </View>
              ) : null}

              {/* MODE 1: LOGIN */}
              {!otpStepActive && authTab === 'LOGIN' && (
                <View>
                  <Text
                    style={[authStyles.cardHeading, { color: colors.text }]}
                  >
                    Chào mừng trở lại
                  </Text>
                  <Text
                    style={[
                      authStyles.cardSubheading,
                      { color: colors.textMuted },
                    ]}
                  >
                    Đăng nhập bằng tài khoản NutriLens hoặc Google của bạn.
                  </Text>

                  <View style={authStyles.fieldGroup}>
                    <Text
                      style={[
                        authStyles.fieldLabel,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Tên đăng nhập
                    </Text>
                    <View style={[authStyles.inputShell, inputShellTheme]}>
                      <Ionicons
                        name="person-outline"
                        size={18}
                        color={colors.textMuted}
                      />
                      <TextInput
                        testID="input-login-username"
                        style={[authStyles.textInput, { color: colors.text }]}
                        placeholder="Nhập tên đăng nhập"
                        placeholderTextColor={colors.textLight}
                        value={loginUsername}
                        onChangeText={setLoginUsername}
                        autoCapitalize="none"
                        autoCorrect={false}
                      />
                    </View>
                  </View>

                  <View style={authStyles.fieldGroup}>
                    <Text
                      style={[
                        authStyles.fieldLabel,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Mật khẩu
                    </Text>
                    <View style={[authStyles.inputShell, inputShellTheme]}>
                      <Ionicons
                        name="lock-closed-outline"
                        size={18}
                        color={colors.textMuted}
                      />
                      <TextInput
                        testID="input-login-password"
                        style={[authStyles.textInput, { color: colors.text }]}
                        placeholder="••••••••"
                        placeholderTextColor={colors.textLight}
                        value={loginPassword}
                        onChangeText={setLoginPassword}
                        secureTextEntry={!showLoginPassword}
                      />
                      <TouchableOpacity
                        testID="btn-toggle-login-password"
                        style={authStyles.eyeBtn}
                        onPress={() => setShowLoginPassword((v) => !v)}
                        accessibilityLabel="Hiện hoặc ẩn mật khẩu"
                      >
                        <Ionicons
                          name={
                            showLoginPassword ? 'eye-off-outline' : 'eye-outline'
                          }
                          size={19}
                          color={colors.textMuted}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>

                  <TouchableOpacity
                    testID="btn-submit-login"
                    style={[
                      authStyles.primaryBtn,
                      { backgroundColor: colors.primary },
                      isBusy && authStyles.primaryBtnDisabled,
                    ]}
                    onPress={handleLogin}
                    activeOpacity={0.8}
                    disabled={isBusy}
                  >
                    {submitting ? (
                      <ActivityIndicator color="#FFFFFF" size="small" />
                    ) : (
                      <Text style={authStyles.primaryBtnText}>Đăng Nhập</Text>
                    )}
                  </TouchableOpacity>

                  <View style={authStyles.dividerRow}>
                    <View
                      style={[
                        authStyles.dividerLine,
                        { backgroundColor: colors.borderLight },
                      ]}
                    />
                    <Text
                      style={[
                        authStyles.dividerText,
                        { color: colors.textLight },
                      ]}
                    >
                      hoặc tiếp tục với
                    </Text>
                    <View
                      style={[
                        authStyles.dividerLine,
                        { backgroundColor: colors.borderLight },
                      ]}
                    />
                  </View>

                  <TouchableOpacity
                    testID="btn-google-signin"
                    style={[
                      authStyles.googleBtn,
                      {
                        backgroundColor: colors.card,
                        borderColor: colors.border,
                      },
                      isBusy && authStyles.primaryBtnDisabled,
                    ]}
                    onPress={handleGooglePress}
                    activeOpacity={0.8}
                    disabled={isBusy}
                  >
                    {googleSubmitting ? (
                      <ActivityIndicator color={colors.text} size="small" />
                    ) : (
                      <>
                        <GoogleLogoSvg />
                        <Text
                          style={[
                            authStyles.googleBtnText,
                            { color: colors.text },
                          ]}
                        >
                          Tiếp tục với Google
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              )}

              {/* MODE 2A: REGISTER FORM (STEP 1 -> REQUEST EMAIL OTP) */}
              {!otpStepActive && authTab === 'REGISTER' && (
                <View>
                  <Text
                    style={[authStyles.cardHeading, { color: colors.text }]}
                  >
                    Tạo tài khoản mới
                  </Text>
                  <Text
                    style={[
                      authStyles.cardSubheading,
                      { color: colors.textMuted },
                    ]}
                  >
                    Xác thực email bằng mã OTP 6 chữ số để bảo vệ dữ liệu sức khỏe của bạn.
                  </Text>

                  <View style={authStyles.fieldGroup}>
                    <Text
                      style={[
                        authStyles.fieldLabel,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Họ và tên
                    </Text>
                    <View style={[authStyles.inputShell, inputShellTheme]}>
                      <Ionicons
                        name="id-card-outline"
                        size={18}
                        color={colors.textMuted}
                      />
                      <TextInput
                        testID="input-reg-fullname"
                        style={[authStyles.textInput, { color: colors.text }]}
                        placeholder="VD: Nguyễn Văn A"
                        placeholderTextColor={colors.textLight}
                        value={regFullName}
                        onChangeText={setRegFullName}
                      />
                    </View>
                  </View>

                  <View style={authStyles.fieldGroup}>
                    <Text
                      style={[
                        authStyles.fieldLabel,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Tên đăng nhập
                    </Text>
                    <View style={[authStyles.inputShell, inputShellTheme]}>
                      <Ionicons
                        name="at-outline"
                        size={18}
                        color={colors.textMuted}
                      />
                      <TextInput
                        testID="input-reg-username"
                        style={[authStyles.textInput, { color: colors.text }]}
                        placeholder="VD: nguyen_van_a"
                        placeholderTextColor={colors.textLight}
                        value={regUsername}
                        onChangeText={setRegUsername}
                        autoCapitalize="none"
                        autoCorrect={false}
                      />
                    </View>
                  </View>

                  <View style={authStyles.fieldGroup}>
                    <Text
                      style={[
                        authStyles.fieldLabel,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Email xác thực
                    </Text>
                    <View style={[authStyles.inputShell, inputShellTheme]}>
                      <Ionicons
                        name="mail-outline"
                        size={18}
                        color={colors.textMuted}
                      />
                      <TextInput
                        testID="input-reg-email"
                        style={[authStyles.textInput, { color: colors.text }]}
                        placeholder="VD: a.nguyen@gmail.com"
                        placeholderTextColor={colors.textLight}
                        value={regEmail}
                        onChangeText={setRegEmail}
                        autoCapitalize="none"
                        keyboardType="email-address"
                        autoCorrect={false}
                      />
                    </View>
                    <Text
                      style={[
                        authStyles.fieldHint,
                        { color: colors.textMuted },
                      ]}
                    >
                      Mã OTP 6 chữ số sẽ được gửi qua email này để hoàn tất đăng ký.
                    </Text>
                  </View>

                  <View style={authStyles.fieldGroup}>
                    <Text
                      style={[
                        authStyles.fieldLabel,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Mật khẩu
                    </Text>
                    <View style={[authStyles.inputShell, inputShellTheme]}>
                      <Ionicons
                        name="lock-closed-outline"
                        size={18}
                        color={colors.textMuted}
                      />
                      <TextInput
                        testID="input-reg-password"
                        style={[authStyles.textInput, { color: colors.text }]}
                        placeholder="Tối thiểu 6 ký tự"
                        placeholderTextColor={colors.textLight}
                        value={regPassword}
                        onChangeText={setRegPassword}
                        secureTextEntry={!showRegPassword}
                      />
                      <TouchableOpacity
                        testID="btn-toggle-reg-password"
                        style={authStyles.eyeBtn}
                        onPress={() => setShowRegPassword((v) => !v)}
                        accessibilityLabel="Hiện hoặc ẩn mật khẩu"
                      >
                        <Ionicons
                          name={
                            showRegPassword ? 'eye-off-outline' : 'eye-outline'
                          }
                          size={19}
                          color={colors.textMuted}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>

                  <TouchableOpacity
                    testID="btn-submit-register"
                    style={[
                      authStyles.primaryBtn,
                      { backgroundColor: colors.primary },
                      isBusy && authStyles.primaryBtnDisabled,
                    ]}
                    onPress={handleRequestOtp}
                    activeOpacity={0.8}
                    disabled={isBusy}
                  >
                    {submitting ? (
                      <ActivityIndicator color="#FFFFFF" size="small" />
                    ) : (
                      <>
                        <Text style={authStyles.primaryBtnText}>
                          Gửi Mã Xác Thực OTP
                        </Text>
                        <Ionicons
                          name="arrow-forward"
                          size={17}
                          color="#FFFFFF"
                        />
                      </>
                    )}
                  </TouchableOpacity>

                  <View style={authStyles.dividerRow}>
                    <View
                      style={[
                        authStyles.dividerLine,
                        { backgroundColor: colors.borderLight },
                      ]}
                    />
                    <Text
                      style={[
                        authStyles.dividerText,
                        { color: colors.textLight },
                      ]}
                    >
                      hoặc đăng ký nhanh
                    </Text>
                    <View
                      style={[
                        authStyles.dividerLine,
                        { backgroundColor: colors.borderLight },
                      ]}
                    />
                  </View>

                  <TouchableOpacity
                    testID="btn-google-signin"
                    style={[
                      authStyles.googleBtn,
                      {
                        backgroundColor: colors.card,
                        borderColor: colors.border,
                      },
                      isBusy && authStyles.primaryBtnDisabled,
                    ]}
                    onPress={handleGooglePress}
                    activeOpacity={0.8}
                    disabled={isBusy}
                  >
                    {googleSubmitting ? (
                      <ActivityIndicator color={colors.text} size="small" />
                    ) : (
                      <>
                        <GoogleLogoSvg />
                        <Text
                          style={[
                            authStyles.googleBtnText,
                            { color: colors.text },
                          ]}
                        >
                          Đăng ký bằng Google
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              )}

              {/* MODE 2B: 6-DIGIT EMAIL OTP VERIFICATION */}
              {otpStepActive && (
                <View testID="auth-otp-step">
                  <TouchableOpacity
                    testID="btn-otp-back"
                    style={authStyles.otpBackRow}
                    onPress={() => {
                      setOtpStepActive(false);
                      setFormError('');
                      setInfoMessage('');
                    }}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name="arrow-back"
                      size={16}
                      color={colors.textSecondary}
                    />
                    <Text
                      style={[
                        authStyles.otpBackText,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Sửa thông tin đăng ký
                    </Text>
                  </TouchableOpacity>

                  <View style={authStyles.otpHeroWrap}>
                    <View
                      style={[
                        authStyles.otpIconCircle,
                        { backgroundColor: colors.primarySoft },
                      ]}
                    >
                      <Ionicons
                        name="mail-open-outline"
                        size={26}
                        color={colors.primary}
                      />
                    </View>
                    <Text
                      style={[authStyles.cardHeading, { color: colors.text }]}
                    >
                      Nhập Mã Xác Thực OTP
                    </Text>
                    <Text
                      style={[
                        authStyles.cardSubheading,
                        { color: colors.textMuted, textAlign: 'center', marginBottom: 0 },
                      ]}
                    >
                      Nhập mã 6 chữ số đã gửi tới{' '}
                      <Text
                        style={[
                          authStyles.otpEmailHighlight,
                          { color: colors.text },
                        ]}
                      >
                        {pendingEmail}
                      </Text>
                    </Text>
                  </View>

                  {/* 6-Box Visual OTP Input backed by single AutoFill-capable TextInput */}
                  <TouchableOpacity
                    activeOpacity={1}
                    onPress={() => otpInputRef.current?.focus()}
                    style={authStyles.otpBoxesWrap}
                  >
                    <View style={authStyles.otpBoxesRow}>
                      {OTP_DIGITS.map((idx) => {
                        const char = otpCode[idx] || '';
                        const isFocusedBox =
                          idx === Math.min(otpCode.length, 5);
                        return (
                          <View
                            key={idx}
                            testID={`otp-digit-box-${idx}`}
                            style={[
                              authStyles.otpBox,
                              {
                                backgroundColor: colors.cardMuted,
                                borderColor: colors.border,
                              },
                              char && {
                                borderColor: colors.surfaceInverse,
                              },
                              isFocusedBox && {
                                borderColor: colors.primary,
                                backgroundColor: colors.primarySoft,
                              },
                            ]}
                          >
                            <Text
                              style={[
                                authStyles.otpDigitText,
                                { color: colors.text },
                              ]}
                            >
                              {char}
                            </Text>
                          </View>
                        );
                      })}
                    </View>
                    <TextInput
                      ref={otpInputRef}
                      testID="input-otp-code"
                      style={authStyles.otpHiddenInput}
                      value={otpCode}
                      onChangeText={(val) =>
                        setOtpCode(String(val || '').replace(/\D/g, '').slice(0, 6))
                      }
                      keyboardType="number-pad"
                      maxLength={6}
                      textContentType="oneTimeCode"
                      autoComplete="sms-otp"
                      caretHidden
                    />
                  </TouchableOpacity>

                  <View style={authStyles.otpMetaRow}>
                    <View style={authStyles.otpExpiryPill}>
                      <Ionicons
                        name="time-outline"
                        size={15}
                        color={
                          otpExpiresLeft > 0 ? colors.textMuted : colors.danger
                        }
                      />
                      <Text
                        testID="otp-expiry-text"
                        style={[
                          authStyles.otpExpiryText,
                          {
                            color:
                              otpExpiresLeft > 0
                                ? colors.textMuted
                                : colors.danger,
                          },
                        ]}
                      >
                        {otpExpiresLeft > 0
                          ? `Hết hạn sau ${formatCountdownMMSS(otpExpiresLeft)}`
                          : 'Mã OTP đã hết hạn'}
                      </Text>
                    </View>

                    <TouchableOpacity
                      testID="btn-resend-otp"
                      style={authStyles.otpResendBtn}
                      onPress={handleRequestOtp}
                      disabled={resendCooldownLeft > 0 || isBusy}
                    >
                      <Text
                        style={[
                          authStyles.otpResendText,
                          {
                            color:
                              resendCooldownLeft > 0
                                ? colors.textLight
                                : colors.primary,
                          },
                        ]}
                      >
                        {resendCooldownLeft > 0
                          ? `Gửi lại (${resendCooldownLeft}s)`
                          : 'Gửi lại mã'}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <TouchableOpacity
                    testID="btn-verify-otp"
                    style={[
                      authStyles.primaryBtn,
                      { backgroundColor: colors.success },
                      (otpCode.length !== 6 || isBusy) &&
                        authStyles.primaryBtnDisabled,
                    ]}
                    onPress={handleVerifyOtp}
                    activeOpacity={0.8}
                    disabled={otpCode.length !== 6 || isBusy}
                  >
                    {submitting ? (
                      <ActivityIndicator color="#FFFFFF" size="small" />
                    ) : (
                      <>
                        <Text style={authStyles.primaryBtnText}>
                          Xác Thực & Hoàn Tất Đăng Ký
                        </Text>
                        <Ionicons
                          name="checkmark-circle-outline"
                          size={18}
                          color="#FFFFFF"
                        />
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* Compact Theme Toggle Pill */}
            <View style={authStyles.footerRow}>
              <TouchableOpacity
                testID="auth-btn-toggle-theme"
                style={[
                  authStyles.footerThemeBtn,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
                onPress={toggleTheme}
                activeOpacity={0.75}
              >
                <Ionicons
                  name={isDark ? 'moon' : 'sunny'}
                  size={15}
                  color={colors.primary}
                />
                <Text
                  style={[
                    authStyles.footerThemeText,
                    { color: colors.textSecondary },
                  ]}
                >
                  {isDark ? 'Chế độ Tối' : 'Chế độ Sáng'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

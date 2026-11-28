import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useConfig } from '../context/ConfigContext';
import { authService } from '../services/authService';
import {
  HEALTH_CONDITIONS,
  FOOD_ALLERGIES,
  parseCodeCsv,
  toggleCodeInCsv,
  formatHealthSummaryVn,
} from '../utils/clinicalHealth';
import { profileStyles } from '../styles/profile.styles';
import { commonStyles } from '../styles/common.styles';
import { COLORS } from '../styles/theme';

const ACTIVITY_OPTIONS = [
  { id: 'SEDENTARY', label: 'Ít' },
  { id: 'LIGHT', label: 'Nhẹ' },
  { id: 'MODERATE', label: 'Vừa' },
  { id: 'ACTIVE', label: 'Nặng' },
];

const GOAL_OPTIONS = [
  { id: 'LOSE_WEIGHT', label: 'Giảm cân' },
  { id: 'MAINTAIN', label: 'Duy trì' },
  { id: 'GAIN_WEIGHT', label: 'Tăng cân' },
];

export function ProfileScreen({ onOpenWizard }) {
  const { user, isAuthenticated, login, register, updateProfile, logout } = useAuth();
  const { serverIp, serverPort, aiCustomUrl, updateConfig, getBaseUrl, getAiServiceUrl } =
    useConfig();

  // Auth mode
  const [authTab, setAuthTab] = useState('LOGIN');
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register inputs
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regFullName, setRegFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');

  // Biometric & clinical health state synced from user
  const [weightKg, setWeightKg] = useState(String(user.weightKg || 65));
  const [heightCm, setHeightCm] = useState(String(user.heightCm || 170));
  const [dailyCalorieGoal, setDailyCalorieGoal] = useState(
    String(user.dailyCalorieGoal || 2000)
  );
  const [age, setAge] = useState(String(user.age || 25));
  const [gender, setGender] = useState(user.gender || 'MALE');
  const [fitnessGoal, setFitnessGoal] = useState(user.fitnessGoal || 'MAINTAIN');
  const [activityLevel, setActivityLevel] = useState(user.activityLevel || 'SEDENTARY');
  const [healthConditions, setHealthConditions] = useState(user.healthConditions || '');
  const [allergies, setAllergies] = useState(user.allergies || '');

  // Network config state
  const [cfgIp, setCfgIp] = useState(serverIp);
  const [cfgPort, setCfgPort] = useState(String(serverPort));
  const [cfgAiUrl, setCfgAiUrl] = useState(aiCustomUrl);
  const [pingResult, setPingResult] = useState(null);
  const [isPinging, setIsPinging] = useState(false);

  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setWeightKg(String(user.weightKg || 65));
    setHeightCm(String(user.heightCm || 170));
    setDailyCalorieGoal(String(user.dailyCalorieGoal || 2000));
    setAge(String(user.age || 25));
    setGender(user.gender || 'MALE');
    setFitnessGoal(user.fitnessGoal || 'MAINTAIN');
    setActivityLevel(user.activityLevel || 'SEDENTARY');
    setHealthConditions(user.healthConditions || '');
    setAllergies(user.allergies || '');
  }, [user]);

  useEffect(() => {
    setCfgIp(serverIp);
    setCfgPort(String(serverPort));
    setCfgAiUrl(aiCustomUrl);
  }, [serverIp, serverPort, aiCustomUrl]);

  const handleLogin = async () => {
    setFormError('');
    if (!loginUsername.trim() || !loginPassword) {
      setFormError('Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.');
      return;
    }

    setLoading(true);
    try {
      await login(loginUsername, loginPassword);
      setLoginPassword('');
      Alert.alert('Thành công', 'Đăng nhập thành công!');
    } catch (err) {
      setFormError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    setFormError('');
    if (regUsername.trim().length < 3 || regPassword.length < 6) {
      setFormError('Tên đăng nhập tối thiểu 3 ký tự và mật khẩu tối thiểu 6 ký tự.');
      return;
    }

    setLoading(true);
    try {
      await register({
        username: regUsername,
        password: regPassword,
        fullName: regFullName || regUsername,
        email: regEmail,
        weightKg,
      });
      setRegPassword('');
      Alert.alert('Thành công', 'Tạo tài khoản thành công!');
      if (onOpenWizard) onOpenWizard();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async () => {
    setFormError('');
    setLoading(true);
    try {
      await updateProfile({
        weightKg,
        heightCm,
        dailyCalorieGoal,
        gender,
        age,
        fitnessGoal,
        activityLevel,
        healthConditions,
        allergies,
      });
      Alert.alert('Thành công', 'Đã cập nhật hồ sơ thể trạng & sức khỏe!');
    } catch (err) {
      setFormError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveNetworkConfig = async () => {
    await updateConfig({
      ip: cfgIp,
      port: parseInt(cfgPort, 10),
      aiCustomUrl: cfgAiUrl,
    });
    setPingResult(null);
    Alert.alert(
      'Đã lưu cấu hình mạng',
      `API Gateway: ${getBaseUrl()}\nAI Vision/Chat: ${getAiServiceUrl()}`
    );
  };

  const handlePingServer = async () => {
    await updateConfig({
      ip: cfgIp,
      port: parseInt(cfgPort, 10),
      aiCustomUrl: cfgAiUrl,
    });
    setIsPinging(true);
    setPingResult(null);
    const result = await authService.pingServer();
    setPingResult(result);
    setIsPinging(false);
  };

  const activeConditions = parseCodeCsv(healthConditions);
  const activeAllergies = parseCodeCsv(allergies);
  const healthSummary = formatHealthSummaryVn(healthConditions, allergies);

  return (
    <SafeAreaView style={commonStyles.safeArea}>
      <ScrollView
        contentContainerStyle={commonStyles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {!isAuthenticated ? (
          <View>
            <View style={profileStyles.profileHeaderCard}>
              <View style={profileStyles.avatarContainer}>
                <Ionicons name="key" size={32} color={COLORS.primary} />
              </View>
              <Text style={profileStyles.profileName}>Tài Khoản & Xác Thực</Text>
              <Text style={profileStyles.profileEmail}>
                Đăng nhập để đồng bộ dinh dưỡng, nước uống và trợ lý AI cá nhân hóa
              </Text>
            </View>

            <View style={profileStyles.authSwitcher}>
              <TouchableOpacity
                testID="tab-login"
                style={[
                  profileStyles.authTab,
                  authTab === 'LOGIN' && profileStyles.authTabActive,
                ]}
                onPress={() => {
                  setFormError('');
                  setAuthTab('LOGIN');
                }}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    profileStyles.authTabText,
                    authTab === 'LOGIN' && profileStyles.authTabTextActive,
                  ]}
                >
                  🔑 Đăng Nhập
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                testID="tab-register"
                style={[
                  profileStyles.authTab,
                  authTab === 'REGISTER' && profileStyles.authTabActive,
                ]}
                onPress={() => {
                  setFormError('');
                  setAuthTab('REGISTER');
                }}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    profileStyles.authTabText,
                    authTab === 'REGISTER' && profileStyles.authTabTextActive,
                  ]}
                >
                  📝 Đăng Ký
                </Text>
              </TouchableOpacity>
            </View>

            {formError ? (
              <View testID="profile-error-banner" style={profileStyles.errorBanner}>
                <Text style={profileStyles.errorBannerText}>{formError}</Text>
              </View>
            ) : null}

            {authTab === 'LOGIN' ? (
              <View style={profileStyles.formCard}>
                <Text style={profileStyles.formTitle}>Đăng Nhập Tài Khoản</Text>

                <View style={commonStyles.inputGroup}>
                  <Text style={commonStyles.inputLabel}>Tên đăng nhập</Text>
                  <TextInput
                    testID="input-login-username"
                    style={commonStyles.input}
                    placeholder="VD: user1"
                    placeholderTextColor={COLORS.textLight}
                    value={loginUsername}
                    onChangeText={setLoginUsername}
                    autoCapitalize="none"
                  />
                </View>

                <View style={commonStyles.inputGroup}>
                  <Text style={commonStyles.inputLabel}>Mật khẩu</Text>
                  <TextInput
                    testID="input-login-password"
                    style={commonStyles.input}
                    placeholder="••••••••"
                    placeholderTextColor={COLORS.textLight}
                    value={loginPassword}
                    onChangeText={setLoginPassword}
                    secureTextEntry
                  />
                </View>

                <TouchableOpacity
                  testID="btn-submit-login"
                  style={profileStyles.saveBtn}
                  onPress={handleLogin}
                  activeOpacity={0.8}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" size="small" />
                  ) : (
                    <Text style={profileStyles.saveBtnText}>Đăng Nhập</Text>
                  )}
                </TouchableOpacity>
              </View>
            ) : (
              <View style={profileStyles.formCard}>
                <Text style={profileStyles.formTitle}>Đăng Ký Tài Khoản Mới</Text>

                <View style={commonStyles.inputGroup}>
                  <Text style={commonStyles.inputLabel}>Tên đăng nhập</Text>
                  <TextInput
                    testID="input-reg-username"
                    style={commonStyles.input}
                    placeholder="VD: nguyen_van_a"
                    placeholderTextColor={COLORS.textLight}
                    value={regUsername}
                    onChangeText={setRegUsername}
                    autoCapitalize="none"
                  />
                </View>

                <View style={commonStyles.inputGroup}>
                  <Text style={commonStyles.inputLabel}>Mật khẩu</Text>
                  <TextInput
                    testID="input-reg-password"
                    style={commonStyles.input}
                    placeholder="Tối thiểu 6 ký tự"
                    placeholderTextColor={COLORS.textLight}
                    value={regPassword}
                    onChangeText={setRegPassword}
                    secureTextEntry
                  />
                </View>

                <View style={commonStyles.inputGroup}>
                  <Text style={commonStyles.inputLabel}>Họ và tên</Text>
                  <TextInput
                    testID="input-reg-fullname"
                    style={commonStyles.input}
                    placeholder="VD: Nguyễn Văn A"
                    placeholderTextColor={COLORS.textLight}
                    value={regFullName}
                    onChangeText={setRegFullName}
                  />
                </View>

                <View style={commonStyles.inputGroup}>
                  <Text style={commonStyles.inputLabel}>Email</Text>
                  <TextInput
                    testID="input-reg-email"
                    style={commonStyles.input}
                    placeholder="VD: a.nguyen@nutrilens.vn"
                    placeholderTextColor={COLORS.textLight}
                    value={regEmail}
                    onChangeText={setRegEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                  />
                </View>

                <TouchableOpacity
                  testID="btn-submit-register"
                  style={profileStyles.saveBtn}
                  onPress={handleRegister}
                  activeOpacity={0.8}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" size="small" />
                  ) : (
                    <Text style={profileStyles.saveBtnText}>Tạo Tài Khoản</Text>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </View>
        ) : (
          <View>
            <View style={profileStyles.profileHeaderCard}>
              <View style={profileStyles.avatarContainer}>
                <Text style={profileStyles.avatarEmoji}>
                  {user.gender === 'FEMALE' ? '👩‍🦰' : '🧑‍💻'}
                </Text>
              </View>
              <Text style={profileStyles.profileName}>
                {user.fullName || user.username}
              </Text>
              <Text style={profileStyles.profileEmail}>
                @{user.username} {user.email ? `• ${user.email}` : ''}
              </Text>
              <View style={profileStyles.roleBadge}>
                <Text style={profileStyles.roleBadgeText}>{user.role || 'ROLE_USER'}</Text>
              </View>

              {healthSummary ? (
                <View testID="health-summary-banner" style={profileStyles.healthSummaryBanner}>
                  <Text style={profileStyles.healthSummaryText}>{healthSummary}</Text>
                </View>
              ) : null}

              {onOpenWizard ? (
                <TouchableOpacity
                  testID="btn-open-wizard"
                  style={profileStyles.wizardLaunchBtn}
                  onPress={onOpenWizard}
                  activeOpacity={0.8}
                >
                  <Ionicons name="sparkles" size={16} color={COLORS.primaryDark} />
                  <Text style={profileStyles.wizardLaunchText}>
                    Thiết Lập Chỉ Số BMR / TDEE (5 Bước)
                  </Text>
                </TouchableOpacity>
              ) : null}
            </View>

            {formError ? (
              <View testID="profile-error-banner" style={profileStyles.errorBanner}>
                <Text style={profileStyles.errorBannerText}>{formError}</Text>
              </View>
            ) : null}

            {/* Biometrics Form */}
            <View style={profileStyles.formCard}>
              <Text style={profileStyles.formTitle}>Chỉ Số Thể Trạng & Mục Tiêu</Text>

              <View style={profileStyles.rowInputs}>
                <View style={[commonStyles.inputGroup, profileStyles.rowInputHalf]}>
                  <Text style={commonStyles.inputLabel}>Cân nặng (kg)</Text>
                  <TextInput
                    testID="input-weight"
                    style={commonStyles.input}
                    value={weightKg}
                    onChangeText={setWeightKg}
                    keyboardType="numeric"
                  />
                </View>

                <View style={[commonStyles.inputGroup, profileStyles.rowInputHalf]}>
                  <Text style={commonStyles.inputLabel}>Chiều cao (cm)</Text>
                  <TextInput
                    testID="input-height"
                    style={commonStyles.input}
                    value={heightCm}
                    onChangeText={setHeightCm}
                    keyboardType="numeric"
                  />
                </View>
              </View>

              <View style={profileStyles.rowInputs}>
                <View style={[commonStyles.inputGroup, profileStyles.rowInputHalf]}>
                  <Text style={commonStyles.inputLabel}>Tuổi</Text>
                  <TextInput
                    testID="input-age"
                    style={commonStyles.input}
                    value={age}
                    onChangeText={setAge}
                    keyboardType="numeric"
                  />
                </View>

                <View style={[commonStyles.inputGroup, profileStyles.rowInputHalf]}>
                  <Text style={commonStyles.inputLabel}>Mục tiêu Calo/ngày</Text>
                  <TextInput
                    testID="input-calorie-goal"
                    style={commonStyles.input}
                    value={dailyCalorieGoal}
                    onChangeText={setDailyCalorieGoal}
                    keyboardType="numeric"
                  />
                </View>
              </View>

              {/* Gender */}
              <View style={commonStyles.inputGroup}>
                <Text style={commonStyles.inputLabel}>Giới tính</Text>
                <View style={profileStyles.choiceRow}>
                  {[
                    { id: 'MALE', label: 'Nam 👨' },
                    { id: 'FEMALE', label: 'Nữ 👩' },
                  ].map((g) => (
                    <TouchableOpacity
                      key={g.id}
                      style={[
                        profileStyles.choicePill,
                        gender === g.id && profileStyles.choicePillActive,
                      ]}
                      onPress={() => setGender(g.id)}
                    >
                      <Text
                        style={[
                          profileStyles.choicePillText,
                          gender === g.id && profileStyles.choicePillTextActive,
                        ]}
                      >
                        {g.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Activity Level */}
              <View style={commonStyles.inputGroup}>
                <Text style={commonStyles.inputLabel}>Mức độ vận động</Text>
                <View style={profileStyles.choiceRow}>
                  {ACTIVITY_OPTIONS.map((act) => (
                    <TouchableOpacity
                      key={act.id}
                      style={[
                        profileStyles.choicePill,
                        activityLevel === act.id && profileStyles.choicePillActive,
                      ]}
                      onPress={() => setActivityLevel(act.id)}
                    >
                      <Text
                        style={[
                          profileStyles.choicePillText,
                          activityLevel === act.id && profileStyles.choicePillTextActive,
                        ]}
                      >
                        {act.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Fitness Goal */}
              <View style={commonStyles.inputGroup}>
                <Text style={commonStyles.inputLabel}>Mục tiêu dinh dưỡng</Text>
                <View style={profileStyles.choiceRow}>
                  {GOAL_OPTIONS.map((g) => (
                    <TouchableOpacity
                      key={g.id}
                      style={[
                        profileStyles.choicePill,
                        fitnessGoal === g.id && profileStyles.choicePillActive,
                      ]}
                      onPress={() => setFitnessGoal(g.id)}
                    >
                      <Text
                        style={[
                          profileStyles.choicePillText,
                          fitnessGoal === g.id && profileStyles.choicePillTextActive,
                        ]}
                      >
                        {g.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>

            {/* Clinical Health Conditions & Allergies Card */}
            <View style={profileStyles.formCard}>
              <Text style={profileStyles.formTitle}>Bệnh Lý Nền & Dị Ứng Thực Phẩm</Text>
              <Text style={profileStyles.formSubtitle}>
                Dữ liệu được dùng để cảnh báo tự động khi quét món ăn và cá nhân hóa tư vấn AI.
              </Text>

              <View style={commonStyles.inputGroup}>
                <Text style={commonStyles.inputLabel}>Bệnh lý cần lưu ý</Text>
                <View style={profileStyles.chipWrap}>
                  {HEALTH_CONDITIONS.map((item) => {
                    const active = activeConditions.includes(item.code);
                    return (
                      <TouchableOpacity
                        key={item.code}
                        testID={`chip-condition-${item.code}`}
                        style={[
                          profileStyles.healthChip,
                          active && profileStyles.healthChipActive,
                        ]}
                        onPress={() =>
                          setHealthConditions((prev) => toggleCodeInCsv(prev, item.code))
                        }
                        activeOpacity={0.7}
                      >
                        <Text
                          style={[
                            profileStyles.healthChipText,
                            active && profileStyles.healthChipTextActive,
                          ]}
                        >
                          {active ? `✓ ${item.label}` : item.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <View style={commonStyles.inputGroup}>
                <Text style={commonStyles.inputLabel}>Dị ứng thực phẩm</Text>
                <View style={profileStyles.chipWrap}>
                  {FOOD_ALLERGIES.map((item) => {
                    const active = activeAllergies.includes(item.code);
                    return (
                      <TouchableOpacity
                        key={item.code}
                        testID={`chip-allergy-${item.code}`}
                        style={[
                          profileStyles.healthChip,
                          active && profileStyles.allergyChipActive,
                        ]}
                        onPress={() =>
                          setAllergies((prev) => toggleCodeInCsv(prev, item.code))
                        }
                        activeOpacity={0.7}
                      >
                        <Text
                          style={[
                            profileStyles.healthChipText,
                            active && profileStyles.allergyChipTextActive,
                          ]}
                        >
                          {active ? `✓ ${item.label}` : item.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <TouchableOpacity
                testID="btn-save-profile"
                style={profileStyles.saveBtn}
                onPress={handleUpdateProfile}
                activeOpacity={0.8}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={profileStyles.saveBtnText}>Lưu Hồ Sơ & Sức Khỏe</Text>
                )}
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              testID="btn-logout"
              style={profileStyles.logoutBtn}
              onPress={logout}
              activeOpacity={0.8}
            >
              <Text style={profileStyles.logoutBtnText}>Đăng Xuất Tài Khoản</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Unified API Gateway & LAN Network Configuration */}
        <View style={profileStyles.networkCard}>
          <View style={profileStyles.networkHeader}>
            <Ionicons name="server" size={20} color={COLORS.primary} />
            <Text style={profileStyles.networkTitle}>Cấu Hình API Gateway (LAN / Cloud)</Text>
          </View>
          <Text style={profileStyles.networkSubtitle}>
            Mọi dịch vụ (Auth, Nutrition, Meal, Water, AI Vision & Chatbot) đều định tuyến qua cổng API Gateway duy nhất (:8080).
          </Text>

          <View style={profileStyles.networkUrlPreview}>
            <Text style={profileStyles.networkUrlText}>
              Gateway: {getBaseUrl()}
              {'\n'}AI Route: {getAiServiceUrl()}
            </Text>
          </View>

          <View style={profileStyles.rowInputs}>
            <View style={[commonStyles.inputGroup, { flex: 2 }]}>
              <Text style={commonStyles.inputLabel}>Host / Domain</Text>
              <TextInput
                testID="input-server-ip"
                style={commonStyles.input}
                value={cfgIp}
                onChangeText={setCfgIp}
                placeholder="VD: 172.20.10.6"
                autoCapitalize="none"
              />
            </View>
            <View style={[commonStyles.inputGroup, { flex: 1 }]}>
              <Text style={commonStyles.inputLabel}>Cổng</Text>
              <TextInput
                testID="input-server-port"
                style={commonStyles.input}
                value={cfgPort}
                onChangeText={setCfgPort}
                keyboardType="numeric"
              />
            </View>
          </View>

          <View style={commonStyles.inputGroup}>
            <Text style={commonStyles.inputLabel}>Custom AI Service URL (tùy chọn)</Text>
            <TextInput
              testID="input-ai-custom-url"
              style={commonStyles.input}
              value={cfgAiUrl}
              onChangeText={setCfgAiUrl}
              placeholder="Để trống để dùng chung API Gateway (:8080)"
              autoCapitalize="none"
            />
          </View>

          <View style={profileStyles.networkActionsRow}>
            <TouchableOpacity
              testID="btn-ping-server"
              style={profileStyles.pingBtn}
              onPress={handlePingServer}
              activeOpacity={0.8}
              disabled={isPinging}
            >
              {isPinging ? (
                <ActivityIndicator color={COLORS.primary} size="small" />
              ) : (
                <Text style={profileStyles.pingBtnText}>📡 Kiểm Tra Kết Nối</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              testID="btn-save-network"
              style={profileStyles.networkSaveBtn}
              onPress={handleSaveNetworkConfig}
              activeOpacity={0.8}
            >
              <Text style={profileStyles.saveBtnText}>Lưu Mạng</Text>
            </TouchableOpacity>
          </View>

          {pingResult ? (
            <View
              testID="ping-status-box"
              style={[
                profileStyles.pingStatusBox,
                pingResult.ok ? profileStyles.pingStatusOk : profileStyles.pingStatusFail,
              ]}
            >
              <Text
                style={
                  pingResult.ok
                    ? profileStyles.pingStatusTextOk
                    : profileStyles.pingStatusTextFail
                }
              >
                {pingResult.ok ? '🟢 ' : '🔴 '}
                {pingResult.message}
              </Text>
            </View>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

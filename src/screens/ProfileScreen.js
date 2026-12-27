import React, { useState, useEffect, useMemo } from 'react';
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
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useNutrition } from '../context/NutritionContext';
import {
  HEALTH_CONDITIONS,
  FOOD_ALLERGIES,
  parseCodeCsv,
  toggleCodeInCsv,
  formatHealthSummaryVn,
} from '../utils/clinicalHealth';
import {
  calculateBMR,
  calculateTDEE,
  calculateDailyCalorieTarget,
  calculateDailyMacroTargets,
  calculateDailyWaterGoalMl,
} from '../utils/biometricsCalculator';
import { computeActivityStreak } from '../utils/streakCalculator';
import { StreakFlameBadge } from '../components/common/StreakFlameBadge';
import { AccountEditModal } from '../components/profile/AccountEditModal';
import { ChangePasswordModal } from '../components/profile/ChangePasswordModal';
import { profileStyles } from '../styles/profile.styles';
import { commonStyles } from '../styles/common.styles';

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

function getInitials(name, username) {
  const src = String(name || username || 'NL').trim();
  const parts = src.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return src.slice(0, 2).toUpperCase();
}

export function ProfileScreen({ onOpenWizard }) {
  const { colors, isDark, toggleTheme } = useTheme();
  const {
    user,
    isAuthenticated,
    login,
    register,
    updateProfile,
    updateAccountInfo,
    changePassword,
    logout,
  } = useAuth();
  const { allMealLogs } = useNutrition();

  const [authTab, setAuthTab] = useState('LOGIN');
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regFullName, setRegFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');

  const [weightKg, setWeightKg] = useState(String(user.weightKg || 65));
  const [heightCm, setHeightCm] = useState(String(user.heightCm || 170));
  const [age, setAge] = useState(String(user.age || 25));
  const [gender, setGender] = useState(user.gender || 'MALE');
  const [fitnessGoal, setFitnessGoal] = useState(user.fitnessGoal || 'MAINTAIN');
  const [activityLevel, setActivityLevel] = useState(
    user.activityLevel || 'SEDENTARY'
  );
  const [healthConditions, setHealthConditions] = useState(
    user.healthConditions || ''
  );
  const [allergies, setAllergies] = useState(user.allergies || '');

  const [isEditingBiometrics, setIsEditingBiometrics] = useState(false);
  const [isEditingHealth, setIsEditingHealth] = useState(false);
  const [accountModalVisible, setAccountModalVisible] = useState(false);
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);

  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setWeightKg(String(user.weightKg || 65));
    setHeightCm(String(user.heightCm || 170));
    setAge(String(user.age || 25));
    setGender(user.gender || 'MALE');
    setFitnessGoal(user.fitnessGoal || 'MAINTAIN');
    setActivityLevel(user.activityLevel || 'SEDENTARY');
    setHealthConditions(user.healthConditions || '');
    setAllergies(user.allergies || '');
  }, [user]);

  const streak = useMemo(
    () =>
      isAuthenticated
        ? computeActivityStreak(allMealLogs)
        : { streakDays: 0, isActiveToday: false },
    [allMealLogs, isAuthenticated]
  );

  const nutritionTargets = useMemo(() => {
    const w = parseFloat(weightKg) || 65;
    const h = parseFloat(heightCm) || 170;
    const a = parseInt(age, 10) || 25;
    const bmr = calculateBMR(w, h, a, gender);
    const tdee = calculateTDEE(w, h, a, gender, activityLevel);
    const goalKcal = calculateDailyCalorieTarget(
      w,
      h,
      a,
      gender,
      activityLevel,
      fitnessGoal
    );
    const macros = calculateDailyMacroTargets({
      dailyGoalKcal: goalKcal,
      weightKg: w,
      activityLevel,
      fitnessGoal,
      healthConditionsCsv: healthConditions,
    });
    const waterGoalMl = calculateDailyWaterGoalMl(w, activityLevel);
    return { bmr, tdee, goalKcal, macros, waterGoalMl };
  }, [
    weightKg,
    heightCm,
    age,
    gender,
    activityLevel,
    fitnessGoal,
    healthConditions,
  ]);

  const goalLabel = useMemo(() => {
    const found = GOAL_OPTIONS.find((g) => g.id === fitnessGoal);
    return found ? found.label : 'Duy trì';
  }, [fitnessGoal]);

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
      setFormError(
        'Tên đăng nhập tối thiểu 3 ký tự và mật khẩu tối thiểu 6 ký tự.'
      );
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
      if (onOpenWizard) {
        onOpenWizard();
      } else {
        Alert.alert('Thành công', 'Tạo tài khoản thành công!');
      }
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
        dailyCalorieGoal: nutritionTargets.goalKcal,
        gender,
        age,
        fitnessGoal,
        activityLevel,
        healthConditions,
        allergies,
      });
      setIsEditingBiometrics(false);
      setIsEditingHealth(false);
      Alert.alert('Thành công', 'Đã cập nhật hồ sơ thể trạng & sức khỏe!');
    } catch (err) {
      setFormError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelQuickEdit = () => {
    setWeightKg(String(user.weightKg || 65));
    setHeightCm(String(user.heightCm || 170));
    setAge(String(user.age || 25));
    setGender(user.gender || 'MALE');
    setFitnessGoal(user.fitnessGoal || 'MAINTAIN');
    setActivityLevel(user.activityLevel || 'SEDENTARY');
    setFormError('');
    setIsEditingBiometrics(false);
  };

  const handleCancelHealthEdit = () => {
    setHealthConditions(user.healthConditions || '');
    setAllergies(user.allergies || '');
    setFormError('');
    setIsEditingHealth(false);
  };

  const handleConfirmLogout = () => {
    Alert.alert(
      'Xác nhận đăng xuất',
      'Bạn có chắc chắn muốn đăng xuất khỏi tài khoản hiện tại?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Đăng xuất',
          style: 'destructive',
          onPress: () => logout(),
        },
      ]
    );
  };

  const activeConditions = parseCodeCsv(healthConditions);
  const activeAllergies = parseCodeCsv(allergies);
  const selectedConditionItems = HEALTH_CONDITIONS.filter((item) =>
    activeConditions.includes(item.code)
  );
  const selectedAllergyItems = FOOD_ALLERGIES.filter((item) =>
    activeAllergies.includes(item.code)
  );
  const healthSummary = formatHealthSummaryVn(healthConditions, allergies);

  const inputThemeStyle = {
    backgroundColor: colors.cardMuted,
    color: colors.text,
    borderColor: colors.border,
  };

  return (
    <SafeAreaView
      style={[commonStyles.safeArea, { backgroundColor: colors.background }]}
    >
      <ScrollView
        contentContainerStyle={[
          commonStyles.scrollContent,
          profileStyles.scrollContentWithFabClearance,
        ]}
        showsVerticalScrollIndicator={false}
      >
        {!isAuthenticated ? (
          <View>
            <View
              style={[
                profileStyles.profileHeaderCard,
                profileStyles.profileHeaderGuest,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View
                style={[
                  profileStyles.avatarContainer,
                  { backgroundColor: colors.surfaceInverse, marginBottom: 10 },
                ]}
              >
                <Ionicons name="person" size={28} color={colors.textInverse} />
              </View>
              <Text style={[profileStyles.profileName, { color: colors.text }]}>
                Tài Khoản NutriLens
              </Text>
              <Text
                style={[
                  profileStyles.profileEmail,
                  { color: colors.textMuted, textAlign: 'center' },
                ]}
              >
                Đăng nhập để lưu nhật ký dinh dưỡng, chuỗi ngày hoạt động và tư vấn cá nhân hóa
              </Text>
            </View>

            <View
              style={[
                profileStyles.authSwitcher,
                { backgroundColor: colors.cardMuted },
              ]}
            >
              <TouchableOpacity
                testID="tab-login"
                style={[
                  profileStyles.authTab,
                  authTab === 'LOGIN' && {
                    backgroundColor: colors.surfaceInverse,
                  },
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
                  profileStyles.authTab,
                  authTab === 'REGISTER' && {
                    backgroundColor: colors.surfaceInverse,
                  },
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

            {formError ? (
              <View
                testID="profile-error-banner"
                style={[
                  profileStyles.errorBanner,
                  { backgroundColor: colors.dangerLight },
                ]}
              >
                <Text
                  style={[
                    profileStyles.errorBannerText,
                    { color: colors.danger },
                  ]}
                >
                  {formError}
                </Text>
              </View>
            ) : null}

            {authTab === 'LOGIN' ? (
              <View
                style={[
                  profileStyles.formCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Text style={[profileStyles.formTitle, { color: colors.text }]}>
                  Đăng Nhập Tài Khoản
                </Text>

                <View style={commonStyles.inputGroup}>
                  <Text
                    style={[
                      commonStyles.inputLabel,
                      { color: colors.textSecondary },
                    ]}
                  >
                    Tên đăng nhập
                  </Text>
                  <TextInput
                    testID="input-login-username"
                    style={[commonStyles.input, inputThemeStyle]}
                    placeholder="Nhập tên đăng nhập"
                    placeholderTextColor={colors.textLight}
                    value={loginUsername}
                    onChangeText={setLoginUsername}
                    autoCapitalize="none"
                  />
                </View>

                <View style={commonStyles.inputGroup}>
                  <Text
                    style={[
                      commonStyles.inputLabel,
                      { color: colors.textSecondary },
                    ]}
                  >
                    Mật khẩu
                  </Text>
                  <TextInput
                    testID="input-login-password"
                    style={[commonStyles.input, inputThemeStyle]}
                    placeholder="••••••••"
                    placeholderTextColor={colors.textLight}
                    value={loginPassword}
                    onChangeText={setLoginPassword}
                    secureTextEntry
                  />
                </View>

                <TouchableOpacity
                  testID="btn-submit-login"
                  style={[
                    profileStyles.saveBtn,
                    { backgroundColor: colors.primary },
                  ]}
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
              <View
                style={[
                  profileStyles.formCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Text style={[profileStyles.formTitle, { color: colors.text }]}>
                  Đăng Ký Tài Khoản Mới
                </Text>

                <View style={commonStyles.inputGroup}>
                  <Text
                    style={[
                      commonStyles.inputLabel,
                      { color: colors.textSecondary },
                    ]}
                  >
                    Tên đăng nhập
                  </Text>
                  <TextInput
                    testID="input-reg-username"
                    style={[commonStyles.input, inputThemeStyle]}
                    placeholder="VD: nguyen_van_a"
                    placeholderTextColor={colors.textLight}
                    value={regUsername}
                    onChangeText={setRegUsername}
                    autoCapitalize="none"
                  />
                </View>

                <View style={commonStyles.inputGroup}>
                  <Text
                    style={[
                      commonStyles.inputLabel,
                      { color: colors.textSecondary },
                    ]}
                  >
                    Mật khẩu
                  </Text>
                  <TextInput
                    testID="input-reg-password"
                    style={[commonStyles.input, inputThemeStyle]}
                    placeholder="Tối thiểu 6 ký tự"
                    placeholderTextColor={colors.textLight}
                    value={regPassword}
                    onChangeText={setRegPassword}
                    secureTextEntry
                  />
                </View>

                <View style={commonStyles.inputGroup}>
                  <Text
                    style={[
                      commonStyles.inputLabel,
                      { color: colors.textSecondary },
                    ]}
                  >
                    Họ và tên
                  </Text>
                  <TextInput
                    testID="input-reg-fullname"
                    style={[commonStyles.input, inputThemeStyle]}
                    placeholder="VD: Nguyễn Văn A"
                    placeholderTextColor={colors.textLight}
                    value={regFullName}
                    onChangeText={setRegFullName}
                  />
                </View>

                <View style={commonStyles.inputGroup}>
                  <Text
                    style={[
                      commonStyles.inputLabel,
                      { color: colors.textSecondary },
                    ]}
                  >
                    Email
                  </Text>
                  <TextInput
                    testID="input-reg-email"
                    style={[commonStyles.input, inputThemeStyle]}
                    placeholder="VD: a.nguyen@nutrilen.app"
                    placeholderTextColor={colors.textLight}
                    value={regEmail}
                    onChangeText={setRegEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                  />
                </View>

                <TouchableOpacity
                  testID="btn-submit-register"
                  style={[
                    profileStyles.saveBtn,
                    { backgroundColor: colors.primary },
                  ]}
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
            {/* 1. Compact Profile Identity Card + Account Actions */}
            <View
              style={[
                profileStyles.profileHeaderCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View style={profileStyles.profileIdentityRow}>
                <View
                  style={[
                    profileStyles.avatarContainer,
                    { backgroundColor: colors.surfaceInverse },
                  ]}
                >
                  <Text
                    style={[
                      profileStyles.avatarInitials,
                      { color: colors.textInverse },
                    ]}
                  >
                    {getInitials(user.fullName, user.username)}
                  </Text>
                </View>
                <View style={profileStyles.profileIdentityCol}>
                  <Text
                    style={[profileStyles.profileName, { color: colors.text }]}
                    numberOfLines={1}
                  >
                    {user.fullName || user.username}
                  </Text>
                  <Text
                    style={[
                      profileStyles.profileEmail,
                      { color: colors.textMuted },
                    ]}
                    numberOfLines={1}
                  >
                    @{user.username}
                    {user.email ? ` • ${user.email}` : ''}
                  </Text>
                  <View style={profileStyles.headerStreakWrap}>
                    <StreakFlameBadge
                      testID="profile-streak-flame"
                      streakDays={streak.streakDays}
                      isActiveToday={streak.isActiveToday}
                      showLabel
                    />
                  </View>
                </View>
              </View>

              {healthSummary ? (
                <View
                  testID="health-summary-banner"
                  style={[
                    profileStyles.healthSummaryBanner,
                    { backgroundColor: colors.warningBg },
                  ]}
                >
                  <Text
                    style={[
                      profileStyles.healthSummaryText,
                      { color: colors.warning },
                    ]}
                  >
                    {healthSummary}
                  </Text>
                </View>
              ) : null}

              <View style={profileStyles.accountActionsRow}>
                <TouchableOpacity
                  testID="btn-open-account-edit"
                  style={[
                    profileStyles.accountActionBtn,
                    {
                      backgroundColor: colors.cardMuted,
                      borderColor: colors.border,
                    },
                  ]}
                  onPress={() => setAccountModalVisible(true)}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name="create-outline"
                    size={16}
                    color={colors.text}
                  />
                  <Text
                    style={[
                      profileStyles.accountActionText,
                      { color: colors.text },
                    ]}
                  >
                    Sửa Tài Khoản
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  testID="btn-open-change-password"
                  style={[
                    profileStyles.accountActionBtn,
                    {
                      backgroundColor: colors.cardMuted,
                      borderColor: colors.border,
                    },
                  ]}
                  onPress={() => setPasswordModalVisible(true)}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name="lock-closed-outline"
                    size={16}
                    color={colors.text}
                  />
                  <Text
                    style={[
                      profileStyles.accountActionText,
                      { color: colors.text },
                    ]}
                  >
                    Đổi Mật Khẩu
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {formError ? (
              <View
                testID="profile-error-banner"
                style={[
                  profileStyles.errorBanner,
                  { backgroundColor: colors.dangerLight },
                ]}
              >
                <Text
                  style={[
                    profileStyles.errorBannerText,
                    { color: colors.danger },
                  ]}
                >
                  {formError}
                </Text>
              </View>
            ) : null}

            {/* 2. Nutrition Targets + Fast 1-Tap "Sửa Thông Tin" Card */}
            <View
              testID="profile-nutrition-targets-card"
              style={[
                profileStyles.formCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View style={profileStyles.cardHeaderRow}>
                <Text
                  style={[
                    profileStyles.formTitleInline,
                    { color: colors.text },
                  ]}
                  numberOfLines={1}
                >
                  Chỉ Số & Mục Tiêu
                </Text>
                <View
                  style={[
                    profileStyles.goalBadgePill,
                    { backgroundColor: colors.successBg },
                  ]}
                >
                  <Text
                    style={[
                      profileStyles.goalTagText,
                      { color: colors.success },
                    ]}
                  >
                    {goalLabel}
                  </Text>
                </View>
              </View>

              {!isEditingBiometrics ? (
                <View>
                  <View style={profileStyles.targetsRowsWrap}>
                    {/* Row 1: Primary daily targets (Calories & Water) */}
                    <View style={profileStyles.targetsRow}>
                      <View
                        style={[
                          profileStyles.targetMetricBox,
                          { backgroundColor: colors.cardMuted },
                        ]}
                      >
                        <Text
                          style={[
                            profileStyles.targetMetricLabel,
                            { color: colors.textMuted },
                          ]}
                        >
                          Mục tiêu Calo
                        </Text>
                        <Text
                          style={[
                            profileStyles.targetMetricValue,
                            { color: colors.primary },
                          ]}
                          numberOfLines={1}
                          adjustsFontSizeToFit
                        >
                          {nutritionTargets.goalKcal.toLocaleString()} kcal
                        </Text>
                      </View>
                      <View
                        style={[
                          profileStyles.targetMetricBox,
                          { backgroundColor: colors.cardMuted },
                        ]}
                      >
                        <Text
                          style={[
                            profileStyles.targetMetricLabel,
                            { color: colors.textMuted },
                          ]}
                        >
                          Mục tiêu Nước
                        </Text>
                        <Text
                          style={[
                            profileStyles.targetMetricValue,
                            { color: colors.water },
                          ]}
                          numberOfLines={1}
                          adjustsFontSizeToFit
                        >
                          {nutritionTargets.waterGoalMl.toLocaleString()} ml
                        </Text>
                      </View>
                    </View>

                    {/* Row 2: Metabolic baseline & body biometrics */}
                    <View style={profileStyles.targetsRow}>
                      <View
                        style={[
                          profileStyles.targetMetricBox,
                          { backgroundColor: colors.cardMuted },
                        ]}
                      >
                        <Text
                          style={[
                            profileStyles.targetMetricLabel,
                            { color: colors.textMuted },
                          ]}
                        >
                          BMR / TDEE
                        </Text>
                        <Text
                          style={[
                            profileStyles.targetMetricValue,
                            { color: colors.text },
                          ]}
                          numberOfLines={1}
                          adjustsFontSizeToFit
                        >
                          {nutritionTargets.bmr.toLocaleString()} /{' '}
                          {nutritionTargets.tdee.toLocaleString()}
                        </Text>
                      </View>
                      <View
                        style={[
                          profileStyles.targetMetricBox,
                          { backgroundColor: colors.cardMuted },
                        ]}
                      >
                        <Text
                          style={[
                            profileStyles.targetMetricLabel,
                            { color: colors.textMuted },
                          ]}
                        >
                          Thể trạng
                        </Text>
                        <Text
                          style={[
                            profileStyles.targetMetricValueCompact,
                            { color: colors.text },
                          ]}
                          numberOfLines={1}
                          adjustsFontSizeToFit
                        >
                          {weightKg}kg • {heightCm}cm • {age}t
                        </Text>
                      </View>
                    </View>
                  </View>

                  <View style={profileStyles.targetMacroRow}>
                    <View
                      style={[
                        profileStyles.targetMacroPill,
                        { backgroundColor: colors.proteinBg },
                      ]}
                    >
                      <Text
                        style={[
                          profileStyles.targetMacroLabel,
                          { color: colors.protein },
                        ]}
                      >
                        Đạm
                      </Text>
                      <Text
                        style={[
                          profileStyles.targetMacroValue,
                          { color: colors.protein },
                        ]}
                      >
                        {nutritionTargets.macros.proteinG}g
                      </Text>
                    </View>
                    <View
                      style={[
                        profileStyles.targetMacroPill,
                        { backgroundColor: colors.carbsBg },
                      ]}
                    >
                      <Text
                        style={[
                          profileStyles.targetMacroLabel,
                          { color: colors.carbs },
                        ]}
                      >
                        Tinh bột
                      </Text>
                      <Text
                        style={[
                          profileStyles.targetMacroValue,
                          { color: colors.carbs },
                        ]}
                      >
                        {nutritionTargets.macros.carbsG}g
                      </Text>
                    </View>
                    <View
                      style={[
                        profileStyles.targetMacroPill,
                        { backgroundColor: colors.fatBg },
                      ]}
                    >
                      <Text
                        style={[
                          profileStyles.targetMacroLabel,
                          { color: colors.fat },
                        ]}
                      >
                        Chất béo
                      </Text>
                      <Text
                        style={[
                          profileStyles.targetMacroValue,
                          { color: colors.fat },
                        ]}
                      >
                        {nutritionTargets.macros.fatG}g
                      </Text>
                    </View>
                  </View>

                  {/* Fast 1-Tap "Sửa Thông Tin" Button (replaces 5-step wizard on Profile) */}
                  <TouchableOpacity
                    testID="btn-quick-edit-biometrics"
                    style={[
                      profileStyles.quickEditBtn,
                      { backgroundColor: colors.surfaceInverse },
                    ]}
                    onPress={() => setIsEditingBiometrics(true)}
                    activeOpacity={0.8}
                  >
                    <Ionicons
                      name="create-outline"
                      size={17}
                      color={colors.textInverse}
                    />
                    <Text
                      style={[
                        profileStyles.quickEditBtnText,
                        { color: colors.textInverse },
                      ]}
                    >
                      Sửa Thông Tin
                    </Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View testID="profile-quick-edit-form">
                  <View style={profileStyles.rowInputs}>
                    <View
                      style={[
                        commonStyles.inputGroup,
                        profileStyles.rowInputHalf,
                      ]}
                    >
                      <Text
                        style={[
                          commonStyles.inputLabel,
                          { color: colors.textSecondary },
                        ]}
                      >
                        Cân nặng (kg)
                      </Text>
                      <TextInput
                        testID="input-weight"
                        style={[commonStyles.input, inputThemeStyle]}
                        value={weightKg}
                        onChangeText={setWeightKg}
                        keyboardType="numeric"
                      />
                    </View>

                    <View
                      style={[
                        commonStyles.inputGroup,
                        profileStyles.rowInputHalf,
                      ]}
                    >
                      <Text
                        style={[
                          commonStyles.inputLabel,
                          { color: colors.textSecondary },
                        ]}
                      >
                        Chiều cao (cm)
                      </Text>
                      <TextInput
                        testID="input-height"
                        style={[commonStyles.input, inputThemeStyle]}
                        value={heightCm}
                        onChangeText={setHeightCm}
                        keyboardType="numeric"
                      />
                    </View>
                  </View>

                  <View style={profileStyles.rowInputs}>
                    <View
                      style={[
                        commonStyles.inputGroup,
                        profileStyles.rowInputHalf,
                      ]}
                    >
                      <Text
                        style={[
                          commonStyles.inputLabel,
                          { color: colors.textSecondary },
                        ]}
                      >
                        Tuổi
                      </Text>
                      <TextInput
                        testID="input-age"
                        style={[commonStyles.input, inputThemeStyle]}
                        value={age}
                        onChangeText={setAge}
                        keyboardType="numeric"
                      />
                    </View>

                    <View
                      style={[
                        commonStyles.inputGroup,
                        profileStyles.rowInputHalf,
                      ]}
                    >
                      <Text
                        style={[
                          commonStyles.inputLabel,
                          { color: colors.textSecondary },
                        ]}
                      >
                        Mục tiêu Calo
                      </Text>
                      <View
                        testID="auto-calorie-goal-preview"
                        style={[
                          profileStyles.readonlyMetricField,
                          {
                            backgroundColor: colors.cardMuted,
                            borderColor: colors.border,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            profileStyles.readonlyMetricValue,
                            { color: colors.primary },
                          ]}
                          numberOfLines={1}
                          adjustsFontSizeToFit
                        >
                          {nutritionTargets.goalKcal.toLocaleString()} kcal
                        </Text>
                        <Ionicons
                          name="calculator-outline"
                          size={16}
                          color={colors.textMuted}
                        />
                      </View>
                    </View>
                  </View>

                  <View style={commonStyles.inputGroup}>
                    <Text
                      style={[
                        commonStyles.inputLabel,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Giới tính
                    </Text>
                    <View style={profileStyles.choiceRow}>
                      {[
                        { id: 'MALE', label: 'Nam' },
                        { id: 'FEMALE', label: 'Nữ' },
                      ].map((g) => (
                        <TouchableOpacity
                          key={g.id}
                          style={[
                            profileStyles.choicePill,
                            {
                              backgroundColor: colors.cardMuted,
                              borderColor: colors.border,
                            },
                            gender === g.id && {
                              backgroundColor: colors.surfaceInverse,
                              borderColor: colors.surfaceInverse,
                            },
                          ]}
                          onPress={() => setGender(g.id)}
                        >
                          <Text
                            style={[
                              profileStyles.choicePillText,
                              {
                                color:
                                  gender === g.id
                                    ? colors.textInverse
                                    : colors.textSecondary,
                              },
                            ]}
                          >
                            {g.label}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>

                  <View style={commonStyles.inputGroup}>
                    <Text
                      style={[
                        commonStyles.inputLabel,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Mức độ vận động
                    </Text>
                    <View style={profileStyles.choiceRow}>
                      {ACTIVITY_OPTIONS.map((act) => (
                        <TouchableOpacity
                          key={act.id}
                          style={[
                            profileStyles.choicePill,
                            {
                              backgroundColor: colors.cardMuted,
                              borderColor: colors.border,
                            },
                            activityLevel === act.id && {
                              backgroundColor: colors.surfaceInverse,
                              borderColor: colors.surfaceInverse,
                            },
                          ]}
                          onPress={() => setActivityLevel(act.id)}
                        >
                          <Text
                            style={[
                              profileStyles.choicePillText,
                              {
                                color:
                                  activityLevel === act.id
                                    ? colors.textInverse
                                    : colors.textSecondary,
                              },
                            ]}
                          >
                            {act.label}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>

                  <View style={commonStyles.inputGroup}>
                    <Text
                      style={[
                        commonStyles.inputLabel,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Mục tiêu dinh dưỡng
                    </Text>
                    <View style={profileStyles.choiceRow}>
                      {GOAL_OPTIONS.map((g) => (
                        <TouchableOpacity
                          key={g.id}
                          style={[
                            profileStyles.choicePill,
                            {
                              backgroundColor: colors.cardMuted,
                              borderColor: colors.border,
                            },
                            fitnessGoal === g.id && {
                              backgroundColor: colors.primary,
                              borderColor: colors.primary,
                            },
                          ]}
                          onPress={() => setFitnessGoal(g.id)}
                        >
                          <Text
                            style={[
                              profileStyles.choicePillText,
                              {
                                color:
                                  fitnessGoal === g.id
                                    ? colors.textWhite
                                    : colors.textSecondary,
                              },
                            ]}
                          >
                            {g.label}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>

                  <View style={profileStyles.quickEditActionsRow}>
                    <TouchableOpacity
                      testID="btn-cancel-quick-edit"
                      style={[
                        profileStyles.modalCancelBtn,
                        { backgroundColor: colors.cardMuted },
                      ]}
                      onPress={handleCancelQuickEdit}
                      disabled={loading}
                    >
                      <Text
                        style={[
                          profileStyles.modalCancelBtnText,
                          { color: colors.textSecondary },
                        ]}
                      >
                        Hủy
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      testID="btn-save-biometrics-quick"
                      style={[
                        profileStyles.modalConfirmBtn,
                        { backgroundColor: colors.success },
                      ]}
                      onPress={handleUpdateProfile}
                      disabled={loading}
                    >
                      {loading ? (
                        <ActivityIndicator color="#FFFFFF" size="small" />
                      ) : (
                        <Text style={profileStyles.saveBtnText}>
                          ✓ Lưu Thay Đổi
                        </Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>

            {/* 3. Clinical Health Conditions & Allergies Guardrails */}
            <View
              testID="profile-health-card"
              style={[
                profileStyles.formCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Text style={[profileStyles.formTitle, { color: colors.text }]}>
                Bệnh Lý Nền & Dị Ứng Thực Phẩm
              </Text>
              <Text
                style={[
                  profileStyles.formSubtitle,
                  { color: colors.textMuted },
                ]}
              >
                Dữ liệu giúp cảnh báo tự động khi quét món ăn và tư vấn thực đơn an toàn hơn.
              </Text>

              {!isEditingHealth ? (
                <View>
                  <View style={profileStyles.healthSummarySection}>
                    <View
                      style={[
                        profileStyles.healthSummaryGroup,
                        { backgroundColor: colors.cardMuted },
                      ]}
                    >
                      <Text
                        style={[
                          profileStyles.healthSummaryGroupLabel,
                          { color: colors.textMuted },
                        ]}
                      >
                        Bệnh lý cần lưu ý
                      </Text>
                      {selectedConditionItems.length > 0 ? (
                        <View style={profileStyles.summaryTagRow}>
                          {selectedConditionItems.map((item) => (
                            <View
                              key={item.code}
                              style={[
                                profileStyles.summaryTagPill,
                                {
                                  backgroundColor: colors.primarySoft,
                                  borderColor: colors.primary,
                                },
                              ]}
                            >
                              <Text
                                style={[
                                  profileStyles.summaryTagText,
                                  { color: colors.primary },
                                ]}
                              >
                                {item.label}
                              </Text>
                            </View>
                          ))}
                        </View>
                      ) : (
                        <Text
                          style={[
                            profileStyles.healthSummaryEmptyText,
                            { color: colors.textLight },
                          ]}
                        >
                          Chưa ghi nhận bệnh lý nền
                        </Text>
                      )}
                    </View>

                    <View
                      style={[
                        profileStyles.healthSummaryGroup,
                        { backgroundColor: colors.cardMuted },
                      ]}
                    >
                      <Text
                        style={[
                          profileStyles.healthSummaryGroupLabel,
                          { color: colors.textMuted },
                        ]}
                      >
                        Dị ứng thực phẩm
                      </Text>
                      {selectedAllergyItems.length > 0 ? (
                        <View style={profileStyles.summaryTagRow}>
                          {selectedAllergyItems.map((item) => (
                            <View
                              key={item.code}
                              style={[
                                profileStyles.summaryTagPill,
                                {
                                  backgroundColor: colors.dangerLight,
                                  borderColor: colors.danger,
                                },
                              ]}
                            >
                              <Text
                                style={[
                                  profileStyles.summaryTagText,
                                  { color: colors.danger },
                                ]}
                              >
                                {item.label}
                              </Text>
                            </View>
                          ))}
                        </View>
                      ) : (
                        <Text
                          style={[
                            profileStyles.healthSummaryEmptyText,
                            { color: colors.textLight },
                          ]}
                        >
                          Chưa ghi nhận dị ứng thực phẩm
                        </Text>
                      )}
                    </View>
                  </View>

                  <TouchableOpacity
                    testID="btn-edit-health"
                    style={[
                      profileStyles.quickEditBtn,
                      { backgroundColor: colors.surfaceInverse },
                    ]}
                    onPress={() => setIsEditingHealth(true)}
                    activeOpacity={0.8}
                  >
                    <Ionicons
                      name="create-outline"
                      size={17}
                      color={colors.textInverse}
                    />
                    <Text
                      style={[
                        profileStyles.quickEditBtnText,
                        { color: colors.textInverse },
                      ]}
                    >
                      Sửa Bệnh Lý & Dị Ứng
                    </Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View testID="profile-health-edit-form">
                  <View style={commonStyles.inputGroup}>
                    <Text
                      style={[
                        commonStyles.inputLabel,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Bệnh lý cần lưu ý
                    </Text>
                    <View style={profileStyles.chipWrap}>
                      {HEALTH_CONDITIONS.map((item) => {
                        const active = activeConditions.includes(item.code);
                        return (
                          <TouchableOpacity
                            key={item.code}
                            testID={`chip-condition-${item.code}`}
                            style={[
                              profileStyles.healthChip,
                              {
                                backgroundColor: colors.cardMuted,
                                borderColor: colors.border,
                              },
                              active && {
                                backgroundColor: colors.primarySoft,
                                borderColor: colors.primary,
                              },
                            ]}
                            onPress={() =>
                              setHealthConditions((prev) =>
                                toggleCodeInCsv(prev, item.code)
                              )
                            }
                            activeOpacity={0.7}
                          >
                            <Text
                              style={[
                                profileStyles.healthChipText,
                                {
                                  color: active
                                    ? colors.primary
                                    : colors.textSecondary,
                                },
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
                    <Text
                      style={[
                        commonStyles.inputLabel,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Dị ứng thực phẩm
                    </Text>
                    <View style={profileStyles.chipWrap}>
                      {FOOD_ALLERGIES.map((item) => {
                        const active = activeAllergies.includes(item.code);
                        return (
                          <TouchableOpacity
                            key={item.code}
                            testID={`chip-allergy-${item.code}`}
                            style={[
                              profileStyles.healthChip,
                              {
                                backgroundColor: colors.cardMuted,
                                borderColor: colors.border,
                              },
                              active && {
                                backgroundColor: colors.dangerLight,
                                borderColor: colors.danger,
                              },
                            ]}
                            onPress={() =>
                              setAllergies((prev) =>
                                toggleCodeInCsv(prev, item.code)
                              )
                            }
                            activeOpacity={0.7}
                          >
                            <Text
                              style={[
                                profileStyles.healthChipText,
                                {
                                  color: active
                                    ? colors.danger
                                    : colors.textSecondary,
                                },
                              ]}
                            >
                              {active ? `✓ ${item.label}` : item.label}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>

                  <View style={profileStyles.quickEditActionsRow}>
                    <TouchableOpacity
                      testID="btn-cancel-health-edit"
                      style={[
                        profileStyles.modalCancelBtn,
                        { backgroundColor: colors.cardMuted },
                      ]}
                      onPress={handleCancelHealthEdit}
                      disabled={loading}
                    >
                      <Text
                        style={[
                          profileStyles.modalCancelBtnText,
                          { color: colors.textSecondary },
                        ]}
                      >
                        Hủy
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      testID="btn-save-profile"
                      style={[
                        profileStyles.modalConfirmBtn,
                        { backgroundColor: colors.success },
                      ]}
                      onPress={handleUpdateProfile}
                      activeOpacity={0.8}
                      disabled={loading}
                    >
                      {loading ? (
                        <ActivityIndicator color="#FFFFFF" size="small" />
                      ) : (
                        <Text style={profileStyles.saveBtnText}>
                          ✓ Lưu Sức Khỏe
                        </Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>

            {/* 4. Settings & Account Card (Theme Switch + Logout) */}
            <View
              testID="profile-settings-card"
              style={[
                profileStyles.formCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Text style={[profileStyles.formTitle, { color: colors.text }]}>
                Cài Đặt & Tài Khoản
              </Text>

              <View style={profileStyles.themeToggleRow}>
                <View style={profileStyles.themeToggleLeft}>
                  <Ionicons
                    name={isDark ? 'moon' : 'sunny'}
                    size={17}
                    color={colors.primary}
                  />
                  <Text
                    style={[
                      profileStyles.themeToggleLabel,
                      { color: colors.text },
                    ]}
                  >
                    Giao diện hiển thị
                  </Text>
                </View>
                <TouchableOpacity
                  testID="btn-toggle-theme"
                  style={[
                    profileStyles.themeToggleBtn,
                    {
                      backgroundColor: colors.cardMuted,
                      borderColor: colors.border,
                    },
                  ]}
                  onPress={toggleTheme}
                  activeOpacity={0.75}
                >
                  <Text
                    style={[
                      profileStyles.themeToggleBtnText,
                      { color: colors.text },
                    ]}
                  >
                    {isDark ? 'Chế độ Tối' : 'Chế độ Sáng'}
                  </Text>
                </TouchableOpacity>
              </View>

              <View
                style={[
                  profileStyles.settingsDivider,
                  { backgroundColor: colors.borderLight },
                ]}
              />

              <TouchableOpacity
                testID="btn-logout"
                style={[
                  profileStyles.logoutBtn,
                  { backgroundColor: colors.dangerLight },
                ]}
                onPress={handleConfirmLogout}
                activeOpacity={0.8}
              >
                <Text
                  style={[profileStyles.logoutBtnText, { color: colors.danger }]}
                >
                  Đăng Xuất Tài Khoản
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Account Info Edit Modal */}
      <AccountEditModal
        visible={accountModalVisible}
        user={user}
        onSave={async (payload) => {
          await updateAccountInfo(payload);
          Alert.alert('Thành công', 'Đã cập nhật thông tin tài khoản!');
        }}
        onClose={() => setAccountModalVisible(false)}
      />

      {/* Change Password Modal */}
      <ChangePasswordModal
        visible={passwordModalVisible}
        onSubmit={async (payload) => {
          await changePassword(payload);
          Alert.alert('Thành công', 'Đổi mật khẩu thành công!');
        }}
        onClose={() => setPasswordModalVisible(false)}
      />
    </SafeAreaView>
  );
}

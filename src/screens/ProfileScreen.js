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
  calculateDailyMacroTargets,
  calculateDailyWaterGoalMl,
} from '../utils/biometricsCalculator';
import { computeActivityStreak } from '../utils/streakCalculator';
import { StreakFlameBadge } from '../components/common/StreakFlameBadge';
import { AccountEditModal } from '../components/profile/AccountEditModal';
import { ChangePasswordModal } from '../components/profile/ChangePasswordModal';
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
  const [dailyCalorieGoal, setDailyCalorieGoal] = useState(
    String(user.dailyCalorieGoal || 2000)
  );
  const [age, setAge] = useState(String(user.age || 25));
  const [gender, setGender] = useState(user.gender || 'MALE');
  const [fitnessGoal, setFitnessGoal] = useState(user.fitnessGoal || 'MAINTAIN');
  const [activityLevel, setActivityLevel] = useState(user.activityLevel || 'SEDENTARY');
  const [healthConditions, setHealthConditions] = useState(user.healthConditions || '');
  const [allergies, setAllergies] = useState(user.allergies || '');

  const [accountModalVisible, setAccountModalVisible] = useState(false);
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);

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
    const goalKcal = parseInt(dailyCalorieGoal, 10) || 2000;
    const bmr = calculateBMR(w, h, a, gender);
    const tdee = calculateTDEE(w, h, a, gender, activityLevel);
    const macros = calculateDailyMacroTargets({
      dailyGoalKcal: goalKcal,
      weightKg: w,
      activityLevel,
      fitnessGoal,
      healthConditionsCsv: healthConditions,
    });
    const waterGoalMl = calculateDailyWaterGoalMl(w, activityLevel);
    return { bmr, tdee, goalKcal, macros, waterGoalMl };
  }, [weightKg, heightCm, age, gender, activityLevel, fitnessGoal, dailyCalorieGoal, healthConditions]);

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
                <Ionicons name="person" size={32} color={COLORS.primary} />
              </View>
              <Text style={profileStyles.profileName}>Tài Khoản NutriLens</Text>
              <Text style={profileStyles.profileEmail}>
                Đăng nhập để lưu nhật ký dinh dưỡng, chuỗi ngày hoạt động và tư vấn cá nhân hóa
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
                  Đăng Nhập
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
                  Đăng Ký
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
                    placeholder="Nhập tên đăng nhập"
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
                    placeholder="VD: a.nguyen@nutrilen.app"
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
            {/* Cleaned-Up Profile Header + Activity Streak Flame */}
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

              <View style={profileStyles.headerStreakWrap}>
                <StreakFlameBadge
                  testID="profile-streak-flame"
                  streakDays={streak.streakDays}
                  isActiveToday={streak.isActiveToday}
                  showLabel
                />
              </View>

              {healthSummary ? (
                <View testID="health-summary-banner" style={profileStyles.healthSummaryBanner}>
                  <Text style={profileStyles.healthSummaryText}>{healthSummary}</Text>
                </View>
              ) : null}

              {/* Account Edit & Change Password Quick Actions */}
              <View style={profileStyles.accountActionsRow}>
                <TouchableOpacity
                  testID="btn-open-account-edit"
                  style={profileStyles.accountActionBtn}
                  onPress={() => setAccountModalVisible(true)}
                  activeOpacity={0.8}
                >
                  <Ionicons name="create-outline" size={16} color={COLORS.primaryDark} />
                  <Text style={profileStyles.accountActionText}>Sửa Tài Khoản</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  testID="btn-open-change-password"
                  style={profileStyles.accountActionBtn}
                  onPress={() => setPasswordModalVisible(true)}
                  activeOpacity={0.8}
                >
                  <Ionicons name="lock-closed-outline" size={16} color={COLORS.primaryDark} />
                  <Text style={profileStyles.accountActionText}>Đổi Mật Khẩu</Text>
                </TouchableOpacity>
              </View>

              {onOpenWizard ? (
                <TouchableOpacity
                  testID="btn-open-wizard"
                  style={profileStyles.wizardLaunchBtn}
                  onPress={onOpenWizard}
                  activeOpacity={0.8}
                >
                  <Ionicons name="sparkles" size={16} color={COLORS.primaryDark} />
                  <Text style={profileStyles.wizardLaunchText}>
                    Thiết Lập Chỉ Số Cơ Thể (5 Bước)
                  </Text>
                </TouchableOpacity>
              ) : null}
            </View>

            {/* Nutrition Targets Summary Card (matches Unity f11e101) */}
            <View testID="profile-nutrition-targets-card" style={profileStyles.formCard}>
              <Text style={profileStyles.formTitle}>Mục Tiêu Dinh Dưỡng Hàng Ngày</Text>
              <View style={profileStyles.targetsGrid}>
                <View style={profileStyles.targetMetricBox}>
                  <Text style={profileStyles.targetMetricLabel}>Chuyển hóa BMR</Text>
                  <Text style={[profileStyles.targetMetricValue, { color: COLORS.protein }]}>
                    {nutritionTargets.bmr.toLocaleString()} kcal
                  </Text>
                </View>
                <View style={profileStyles.targetMetricBox}>
                  <Text style={profileStyles.targetMetricLabel}>Tiêu hao TDEE</Text>
                  <Text style={[profileStyles.targetMetricValue, { color: COLORS.wizardPurple }]}>
                    {nutritionTargets.tdee.toLocaleString()} kcal
                  </Text>
                </View>
                <View style={profileStyles.targetMetricBox}>
                  <Text style={profileStyles.targetMetricLabel}>Mục tiêu Calo</Text>
                  <Text style={[profileStyles.targetMetricValue, { color: COLORS.primaryDark }]}>
                    {nutritionTargets.goalKcal.toLocaleString()} kcal
                  </Text>
                </View>
                <View style={profileStyles.targetMetricBox}>
                  <Text style={profileStyles.targetMetricLabel}>Mục tiêu Nước</Text>
                  <Text style={[profileStyles.targetMetricValue, { color: COLORS.waterDark }]}>
                    {nutritionTargets.waterGoalMl.toLocaleString()} ml
                  </Text>
                </View>
              </View>

              <View style={profileStyles.targetMacroRow}>
                <View style={[profileStyles.targetMacroPill, { backgroundColor: COLORS.proteinBg }]}>
                  <Text style={[profileStyles.targetMacroText, { color: COLORS.protein }]}>
                    Đạm {nutritionTargets.macros.proteinG}g
                  </Text>
                </View>
                <View style={[profileStyles.targetMacroPill, { backgroundColor: COLORS.carbsBg }]}>
                  <Text style={[profileStyles.targetMacroText, { color: COLORS.carbs }]}>
                    Tinh bột {nutritionTargets.macros.carbsG}g
                  </Text>
                </View>
                <View style={[profileStyles.targetMacroPill, { backgroundColor: COLORS.fatBg }]}>
                  <Text style={[profileStyles.targetMacroText, { color: COLORS.fat }]}>
                    Chất béo {nutritionTargets.macros.fatG}g
                  </Text>
                </View>
              </View>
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
                Dữ liệu giúp cảnh báo tự động khi quét món ăn và tư vấn thực đơn an toàn hơn.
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
              onPress={handleConfirmLogout}
              activeOpacity={0.8}
            >
              <Text style={profileStyles.logoutBtnText}>Đăng Xuất Tài Khoản</Text>
            </TouchableOpacity>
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

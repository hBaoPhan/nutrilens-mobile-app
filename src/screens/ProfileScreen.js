import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useConfig } from '../context/ConfigContext';
import { profileStyles } from '../styles/profile.styles';
import { commonStyles } from '../styles/common.styles';
import { COLORS } from '../styles/theme';

export function ProfileScreen() {
  const { user, isAuthenticated, login, register, updateProfile, logout } = useAuth();
  const { serverIp, serverPort, aiPort, aiCustomUrl, updateConfig, getBaseUrl, getAiServiceUrl } =
    useConfig();

  // Auth Mode State (0 = Login, 1 = Register)
  const [authTab, setAuthTab] = useState('LOGIN'); // 'LOGIN' | 'REGISTER'
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register Fields
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regFullName, setRegFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');

  // Biometric Editing State
  const [fullName, setFullName] = useState(user.fullName || '');
  const [weightKg, setWeightKg] = useState(String(user.weightKg || 65));
  const [heightCm, setHeightCm] = useState(String(user.heightCm || 170));
  const [dailyCalorieGoal, setDailyCalorieGoal] = useState(
    String(user.dailyCalorieGoal || 2000)
  );
  const [age, setAge] = useState(String(user.age || 25));
  const [gender, setGender] = useState(user.gender || 'MALE');
  const [fitnessGoal, setFitnessGoal] = useState(user.fitnessGoal || 'MAINTAIN');
  const [activityLevel, setActivityLevel] = useState(
    user.activityLevel || 'SEDENTARY'
  );

  // Network Settings State
  const [cfgIp, setCfgIp] = useState(serverIp);
  const [cfgPort, setCfgPort] = useState(String(serverPort));
  const [cfgAiPort, setCfgAiPort] = useState(String(aiPort));
  const [cfgAiUrl, setCfgAiUrl] = useState(aiCustomUrl);

  const [loading, setLoading] = useState(false);

  // Handle Login
  const handleLogin = async () => {
    if (!loginUsername.trim() || !loginPassword.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu');
      return;
    }

    setLoading(true);
    try {
      await login(loginUsername, loginPassword);
      Alert.alert('Thành công', 'Đăng nhập thành công!');
    } catch (err) {
      Alert.alert('Đăng nhập thất bại', err.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle Register
  const handleRegister = async () => {
    if (!regUsername.trim() || !regPassword.trim()) {
      Alert.alert('Lỗi', 'Vui lòng điền tên đăng nhập và mật khẩu');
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
        heightCm,
        dailyCalorieGoal,
        gender,
        age,
        fitnessGoal,
        activityLevel,
      });
      Alert.alert('Thành công', 'Tạo tài khoản thành công!');
    } catch (err) {
      Alert.alert('Đăng ký thất bại', err.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle Profile Update
  const handleUpdateProfile = async () => {
    setLoading(true);
    try {
      await updateProfile({
        fullName,
        email: user.email,
        weightKg,
        heightCm,
        dailyCalorieGoal,
        gender,
        age,
        fitnessGoal,
        activityLevel,
      });
      Alert.alert('Thành công', 'Đã cập nhật hồ sơ cá nhân!');
    } catch (err) {
      Alert.alert('Lỗi', err.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle Network Config Update
  const handleSaveNetworkConfig = async () => {
    await updateConfig({
      ip: cfgIp,
      port: parseInt(cfgPort, 10),
      aiPort: parseInt(cfgAiPort, 10),
      aiCustomUrl: cfgAiUrl,
    });
    Alert.alert('Cập nhật thành công', `Đã lưu cấu hình máy chủ:\nBackend: ${getBaseUrl()}\nAI: ${getAiServiceUrl()}`);
  };

  return (
    <SafeAreaView style={commonStyles.safeArea}>
      <ScrollView
        contentContainerStyle={commonStyles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {!isAuthenticated ? (
          /* ==========================================
             VIEW 1: AUTHENTICATION (LOGIN & REGISTER)
             ========================================== */
          <View>
            {/* Header */}
            <View style={profileStyles.profileHeaderCard}>
              <View style={profileStyles.avatarContainer}>
                <Ionicons name="key" size={32} color={COLORS.primary} />
              </View>
              <Text style={profileStyles.profileName}>Tài Khoản & Xác Thực</Text>
              <Text style={profileStyles.profileEmail}>
                Đăng nhập để đồng bộ dinh dưỡng và cá nhân hóa calo
              </Text>
            </View>

            {/* Switcher: Đăng Nhập / Đăng Ký */}
            <View style={profileStyles.authSwitcher}>
              <TouchableOpacity
                style={[
                  profileStyles.authTab,
                  authTab === 'LOGIN' && profileStyles.authTabActive,
                ]}
                onPress={() => setAuthTab('LOGIN')}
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
                style={[
                  profileStyles.authTab,
                  authTab === 'REGISTER' && profileStyles.authTabActive,
                ]}
                onPress={() => setAuthTab('REGISTER')}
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

            {authTab === 'LOGIN' ? (
              <View style={profileStyles.formCard}>
                <Text style={profileStyles.formTitle}>Đăng Nhập Tài Khoản</Text>

                <View style={commonStyles.inputGroup}>
                  <Text style={commonStyles.inputLabel}>Tên đăng nhập</Text>
                  <TextInput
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
                    style={commonStyles.input}
                    placeholder="••••••••"
                    placeholderTextColor={COLORS.textLight}
                    value={loginPassword}
                    onChangeText={setLoginPassword}
                    secureTextEntry
                  />
                </View>

                <TouchableOpacity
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
                    style={commonStyles.input}
                    placeholder="Mật khẩu tối thiểu 6 ký tự"
                    placeholderTextColor={COLORS.textLight}
                    value={regPassword}
                    onChangeText={setRegPassword}
                    secureTextEntry
                  />
                </View>

                <View style={commonStyles.inputGroup}>
                  <Text style={commonStyles.inputLabel}>Họ và tên</Text>
                  <TextInput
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
          /* ==========================================
             VIEW 2: LOGGED IN USER PROFILE & STATS
             ========================================== */
          <View>
            {/* User Avatar & Info */}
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
            </View>

            {/* Biometric & Goals Settings */}
            <View style={profileStyles.formCard}>
              <Text style={profileStyles.formTitle}>Chỉ Số Thể Trạng & Mục Tiêu</Text>

              <View style={profileStyles.rowInputs}>
                <View style={[commonStyles.inputGroup, profileStyles.rowInputHalf]}>
                  <Text style={commonStyles.inputLabel}>Cân nặng (kg)</Text>
                  <TextInput
                    style={commonStyles.input}
                    value={weightKg}
                    onChangeText={setWeightKg}
                    keyboardType="numeric"
                  />
                </View>

                <View style={[commonStyles.inputGroup, profileStyles.rowInputHalf]}>
                  <Text style={commonStyles.inputLabel}>Chiều cao (cm)</Text>
                  <TextInput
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
                    style={commonStyles.input}
                    value={age}
                    onChangeText={setAge}
                    keyboardType="numeric"
                  />
                </View>

                <View style={[commonStyles.inputGroup, profileStyles.rowInputHalf]}>
                  <Text style={commonStyles.inputLabel}>Mục tiêu Calo/ngày</Text>
                  <TextInput
                    style={commonStyles.input}
                    value={dailyCalorieGoal}
                    onChangeText={setDailyCalorieGoal}
                    keyboardType="numeric"
                  />
                </View>
              </View>

              {/* Gender Choice */}
              <View style={commonStyles.inputGroup}>
                <Text style={commonStyles.inputLabel}>Giới tính</Text>
                <View style={profileStyles.choiceRow}>
                  <TouchableOpacity
                    style={[
                      profileStyles.choicePill,
                      gender === 'MALE' && profileStyles.choicePillActive,
                    ]}
                    onPress={() => setGender('MALE')}
                  >
                    <Text
                      style={[
                        profileStyles.choicePillText,
                        gender === 'MALE' && profileStyles.choicePillTextActive,
                      ]}
                    >
                      Nam 👨
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      profileStyles.choicePill,
                      gender === 'FEMALE' && profileStyles.choicePillActive,
                    ]}
                    onPress={() => setGender('FEMALE')}
                  >
                    <Text
                      style={[
                        profileStyles.choicePillText,
                        gender === 'FEMALE' && profileStyles.choicePillTextActive,
                      ]}
                    >
                      Nữ 👩
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Fitness Goal Choice */}
              <View style={commonStyles.inputGroup}>
                <Text style={commonStyles.inputLabel}>Mục tiêu dinh dưỡng</Text>
                <View style={profileStyles.choiceRow}>
                  {[
                    { id: 'LOSE_WEIGHT', label: 'Giảm cân' },
                    { id: 'MAINTAIN', label: 'Duy trì' },
                    { id: 'GAIN_WEIGHT', label: 'Tăng cân' },
                  ].map((g) => (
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

              <TouchableOpacity
                style={profileStyles.saveBtn}
                onPress={handleUpdateProfile}
                activeOpacity={0.8}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={profileStyles.saveBtnText}>Lưu Thay Đổi Thể Trạng</Text>
                )}
              </TouchableOpacity>
            </View>

            {/* Logout Button */}
            <TouchableOpacity
              style={profileStyles.logoutBtn}
              onPress={logout}
              activeOpacity={0.8}
            >
              <Text style={profileStyles.logoutBtnText}>Đăng Xuất Tài Khoản</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Server & LAN Network Configuration */}
        <View style={profileStyles.networkCard}>
          <View style={profileStyles.networkHeader}>
            <Ionicons name="server" size={20} color={COLORS.primary} />
            <Text style={profileStyles.networkTitle}>Cấu Hình Máy Chủ LAN / Cloud</Text>
          </View>
          <Text style={profileStyles.networkSubtitle}>
            Kết nối ứng dụng với Backend Spring Boot và AI FastAPI đang chạy trên PC hoặc máy chủ nội bộ.
          </Text>

          <View style={commonStyles.inputGroup}>
            <Text style={commonStyles.inputLabel}>Địa chỉ IP Máy Chủ (Host PC)</Text>
            <TextInput
              style={commonStyles.input}
              value={cfgIp}
              onChangeText={setCfgIp}
              placeholder="VD: 192.168.1.147"
              autoCapitalize="none"
            />
          </View>

          <View style={profileStyles.rowInputs}>
            <View style={[commonStyles.inputGroup, profileStyles.rowInputHalf]}>
              <Text style={commonStyles.inputLabel}>Cổng Spring Boot</Text>
              <TextInput
                style={commonStyles.input}
                value={cfgPort}
                onChangeText={setCfgPort}
                keyboardType="numeric"
              />
            </View>
            <View style={[commonStyles.inputGroup, profileStyles.rowInputHalf]}>
              <Text style={commonStyles.inputLabel}>Cổng FastAPI AI</Text>
              <TextInput
                style={commonStyles.input}
                value={cfgAiPort}
                onChangeText={setCfgAiPort}
                keyboardType="numeric"
              />
            </View>
          </View>

          <View style={commonStyles.inputGroup}>
            <Text style={commonStyles.inputLabel}>Custom AI Service URL (tùy chọn)</Text>
            <TextInput
              style={commonStyles.input}
              value={cfgAiUrl}
              onChangeText={setCfgAiUrl}
              placeholder="VD: https://my-ai.railway.app"
              autoCapitalize="none"
            />
          </View>

          <TouchableOpacity
            style={[profileStyles.saveBtn, { backgroundColor: COLORS.textSecondary }]}
            onPress={handleSaveNetworkConfig}
            activeOpacity={0.8}
          >
            <Text style={profileStyles.saveBtnText}>Lưu Cấu Hình Mạng</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

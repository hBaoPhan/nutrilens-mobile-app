import AsyncStorage from '@react-native-async-storage/async-storage';
import { ApiConfig, API_ENDPOINTS } from '../config/api';
import {
  httpClient,
  AUTH_TOKEN_STORAGE_KEY,
  REFRESH_TOKEN_STORAGE_KEY,
} from './httpClient';
import { serializeCodeCsv, parseCodeCsv } from '../utils/clinicalHealth';
import { getDeviceHeaders } from '../utils/deviceInfo';

export const USER_STORAGE_KEY = 'nutrilens_user_data';

export function validateProfilePayload(profileData) {
  const weightKg = parseFloat(profileData.weightKg);
  const heightCm = parseFloat(profileData.heightCm);
  const dailyCalorieGoal = parseInt(profileData.dailyCalorieGoal, 10);
  const age = parseInt(profileData.age, 10);

  if (Number.isNaN(weightKg) || weightKg < 30 || weightKg > 300) {
    return 'Cân nặng phải nằm trong khoảng 30kg – 300kg.';
  }
  if (Number.isNaN(heightCm) || heightCm < 80 || heightCm > 250) {
    return 'Chiều cao phải nằm trong khoảng 80cm – 250cm.';
  }
  if (Number.isNaN(dailyCalorieGoal) || dailyCalorieGoal < 800 || dailyCalorieGoal > 6000) {
    return 'Mục tiêu calo phải nằm trong khoảng 800 – 6000 kcal.';
  }
  if (Number.isNaN(age) || age < 10 || age > 120) {
    return 'Tuổi phải nằm trong khoảng 10 – 120.';
  }
  return null;
}

export function validateAccountInfoPayload({ fullName, email }) {
  const cleanName = String(fullName || '').trim();
  const cleanEmail = String(email || '').trim();
  if (cleanName.length < 2 || cleanName.length > 100) {
    return 'Họ và tên phải từ 2 đến 100 ký tự.';
  }
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || cleanEmail.length > 150) {
    return 'Định dạng email không hợp lệ.';
  }
  return null;
}

export function validateChangePasswordPayload({
  currentPassword,
  newPassword,
  confirmPassword,
}) {
  if (!currentPassword || !String(currentPassword).trim()) {
    return 'Vui lòng nhập mật khẩu hiện tại.';
  }
  if (!newPassword || String(newPassword).length < 6 || String(newPassword).length > 100) {
    return 'Mật khẩu mới phải từ 6 đến 100 ký tự.';
  }
  if (confirmPassword !== undefined && newPassword !== confirmPassword) {
    return 'Mật khẩu xác nhận không khớp.';
  }
  return null;
}

export const authService = {
  async getStoredToken() {
    try {
      return await AsyncStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
    } catch {
      return null;
    }
  },

  async getStoredRefreshToken() {
    try {
      return await AsyncStorage.getItem(REFRESH_TOKEN_STORAGE_KEY);
    } catch {
      return null;
    }
  },

  async getStoredUser() {
    try {
      const data = await AsyncStorage.getItem(USER_STORAGE_KEY);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  async persistSession(authResponse) {
    if (!authResponse) return;
    if (authResponse.token) {
      await AsyncStorage.setItem(AUTH_TOKEN_STORAGE_KEY, authResponse.token);
    }
    if (authResponse.refreshToken) {
      await AsyncStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, authResponse.refreshToken);
    }
    await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(authResponse));
  },

  async login(username, password) {
    const cleanUser = String(username || '').trim();
    if (!cleanUser || !password) {
      throw new Error('Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.');
    }

    const data = await httpClient.post(
      API_ENDPOINTS.AUTH_LOGIN,
      { username: cleanUser, password },
      { auth: false, headers: getDeviceHeaders() }
    );

    if (data && data.token) {
      await this.persistSession(data);
    }
    return data;
  },

  async register(registrationData) {
    const cleanUser = String(registrationData.username || '').trim();
    const password = String(registrationData.password || '');
    const email = String(registrationData.email || '').trim();

    if (cleanUser.length < 3) {
      throw new Error('Tên đăng nhập phải có ít nhất 3 ký tự.');
    }
    if (password.length < 6) {
      throw new Error('Mật khẩu phải có ít nhất 6 ký tự.');
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error('Địa chỉ email không hợp lệ.');
    }

    const payload = {
      username: cleanUser,
      password,
      email: email || `${cleanUser}@nutrilens.vn`,
      fullName: String(registrationData.fullName || '').trim() || cleanUser,
      weightKg: parseFloat(registrationData.weightKg) || 65.0,
    };

    const data = await httpClient.post(API_ENDPOINTS.AUTH_REGISTER, payload, {
      auth: false,
      headers: getDeviceHeaders(),
    });

    if (data && data.token) {
      await this.persistSession(data);
    }
    return data;
  },

  async requestRegistrationOtp(registrationData) {
    const cleanUser = String(registrationData.username || '').trim();
    const password = String(registrationData.password || '');
    const email = String(registrationData.email || '').trim().toLowerCase();
    const fullName = String(registrationData.fullName || '').trim();

    if (fullName.length < 2) {
      throw new Error('Vui lòng nhập họ và tên (tối thiểu 2 ký tự).');
    }
    if (cleanUser.length < 3) {
      throw new Error('Tên đăng nhập phải có ít nhất 3 ký tự.');
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error('Vui lòng nhập địa chỉ email hợp lệ để nhận mã OTP.');
    }
    if (password.length < 6) {
      throw new Error('Mật khẩu phải có ít nhất 6 ký tự.');
    }

    const payload = {
      username: cleanUser,
      password,
      email,
      fullName,
      weightKg: parseFloat(registrationData.weightKg) || 65.0,
    };

    return httpClient.post(API_ENDPOINTS.AUTH_REGISTER_REQUEST_OTP, payload, {
      auth: false,
      headers: getDeviceHeaders(),
      timeoutMs: 18000,
    });
  },

  async verifyRegistrationOtp({ email, otpCode }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanOtp = String(otpCode || '').trim();

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      throw new Error('Địa chỉ email xác thực không hợp lệ.');
    }
    if (!/^\d{6}$/.test(cleanOtp)) {
      throw new Error('Vui lòng nhập đủ 6 chữ số mã OTP.');
    }

    const data = await httpClient.post(
      API_ENDPOINTS.AUTH_REGISTER_VERIFY_OTP,
      { email: cleanEmail, otpCode: cleanOtp },
      { auth: false, headers: getDeviceHeaders() }
    );

    if (data && data.token) {
      await this.persistSession(data);
    }
    return data;
  },

  async loginWithGoogle(idToken) {
    const cleanToken = String(idToken || '').trim();
    if (cleanToken.length < 20) {
      throw new Error('Không nhận được mã xác thực hợp lệ từ Google.');
    }

    const data = await httpClient.post(
      API_ENDPOINTS.AUTH_GOOGLE,
      { idToken: cleanToken },
      { auth: false, headers: getDeviceHeaders(), timeoutMs: 15000 }
    );

    if (data && data.token) {
      await this.persistSession(data);
    }
    return data;
  },

  async refreshSession() {
    const refreshToken = await this.getStoredRefreshToken();
    if (!refreshToken) return null;

    const data = await httpClient.post(
      API_ENDPOINTS.AUTH_REFRESH,
      { refreshToken },
      { auth: false, headers: getDeviceHeaders(), timeoutMs: 10000 }
    );

    if (data && data.token) {
      const existing = (await this.getStoredUser()) || {};
      await this.persistSession({ ...existing, ...data });
      return data.token;
    }
    return null;
  },

  async updateProfile(username, profileData) {
    const validationErr = validateProfilePayload(profileData);
    if (validationErr) {
      throw new Error(validationErr);
    }

    const payload = {
      weightKg: parseFloat(profileData.weightKg),
      heightCm: parseFloat(profileData.heightCm),
      dailyCalorieGoal: parseInt(profileData.dailyCalorieGoal, 10),
      gender: ['MALE', 'FEMALE', 'OTHER'].includes(profileData.gender)
        ? profileData.gender
        : 'MALE',
      age: parseInt(profileData.age, 10),
      activityLevel: profileData.activityLevel || 'SEDENTARY',
      fitnessGoal: profileData.fitnessGoal || 'MAINTAIN',
      healthConditions: serializeCodeCsv(parseCodeCsv(profileData.healthConditions || '')),
      allergies: serializeCodeCsv(parseCodeCsv(profileData.allergies || '')),
    };

    const updated = await httpClient.put(API_ENDPOINTS.AUTH_PROFILE, payload, {
      query: { username },
      auth: true,
    });

    const existing = (await this.getStoredUser()) || {};
    const merged = {
      ...existing,
      ...payload,
      ...(updated && typeof updated === 'object' ? updated : {}),
    };
    await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(merged));
    return merged;
  },

  async updateAccountInfo({ fullName, email }) {
    const err = validateAccountInfoPayload({ fullName, email });
    if (err) throw new Error(err);

    const payload = {
      fullName: String(fullName).trim(),
      email: String(email).trim(),
    };

    const updated = await httpClient.put(API_ENDPOINTS.AUTH_ACCOUNT, payload, {
      auth: true,
      headers: getDeviceHeaders(),
    });

    const existing = (await this.getStoredUser()) || {};
    const merged = {
      ...existing,
      ...payload,
      ...(updated && typeof updated === 'object' ? updated : {}),
    };
    await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(merged));
    return merged;
  },

  async changePassword({ currentPassword, newPassword, confirmPassword }) {
    const err = validateChangePasswordPayload({
      currentPassword,
      newPassword,
      confirmPassword,
    });
    if (err) throw new Error(err);

    return httpClient.put(
      API_ENDPOINTS.AUTH_CHANGE_PASSWORD,
      { currentPassword, newPassword },
      { auth: true, headers: getDeviceHeaders() }
    );
  },

  async pingServer() {
    const start = Date.now();
    const url = ApiConfig.getBaseUrl();
    try {
      const foods = await httpClient.get(API_ENDPOINTS.FOODS, {
        auth: false,
        timeoutMs: 6000,
      });
      const latencyMs = Date.now() - start;
      const count = Array.isArray(foods) ? foods.length : 0;
      return {
        ok: true,
        url,
        latencyMs,
        count,
        message: `Kết nối thành công (${latencyMs}ms • ${count} món ăn)`,
      };
    } catch (error) {
      return {
        ok: false,
        url,
        latencyMs: Date.now() - start,
        count: 0,
        message: error?.message || `Không thể kết nối tới ${url}`,
      };
    }
  },

  async logout() {
    const [token, refreshToken] = await Promise.all([
      this.getStoredToken(),
      this.getStoredRefreshToken(),
    ]);

    if (token || refreshToken) {
      try {
        await httpClient.post(
          API_ENDPOINTS.AUTH_LOGOUT,
          { refreshToken: refreshToken || null },
          { auth: true, headers: getDeviceHeaders(), timeoutMs: 6000, _isRetry: true }
        );
      } catch (e) {
        console.warn('[NutriLens Auth] Server logout notification skipped:', e?.message);
      }
    }

    await AsyncStorage.multiRemove([
      AUTH_TOKEN_STORAGE_KEY,
      REFRESH_TOKEN_STORAGE_KEY,
      USER_STORAGE_KEY,
    ]);
  },
};

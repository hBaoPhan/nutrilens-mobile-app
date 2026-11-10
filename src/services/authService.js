import AsyncStorage from '@react-native-async-storage/async-storage';
import { ApiConfig } from '../config/api';

const TOKEN_KEY = 'nutrilens_jwt_token';
const USER_KEY = 'nutrilens_user_data';

export const authService = {
  async getStoredToken() {
    try {
      return await AsyncStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },

  async getStoredUser() {
    try {
      const data = await AsyncStorage.getItem(USER_KEY);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  async login(username, password) {
    const url = `${ApiConfig.getBaseUrl()}/api/v1/auth/login`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: username.trim(),
        password,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      let errMsg = 'Đăng nhập thất bại. Vui lòng kiểm tra lại tài khoản và mật khẩu.';
      try {
        const errJson = JSON.parse(errText);
        if (errJson.message) errMsg = errJson.message;
      } catch {}
      throw new Error(errMsg);
    }

    const data = await response.json();
    if (data.token) {
      await AsyncStorage.setItem(TOKEN_KEY, data.token);
      await AsyncStorage.setItem(USER_KEY, JSON.stringify(data));
    }
    return data;
  },

  async register(registrationData) {
    const url = `${ApiConfig.getBaseUrl()}/api/v1/auth/register`;
    const payload = {
      username: registrationData.username.trim(),
      password: registrationData.password,
      email: registrationData.email?.trim() || `${registrationData.username.trim()}@nutrilens.vn`,
      fullName: registrationData.fullName?.trim() || registrationData.username.trim(),
      role: 'ROLE_USER',
      weightKg: parseFloat(registrationData.weightKg) || 65.0,
      heightCm: parseFloat(registrationData.heightCm) || 170.0,
      dailyCalorieGoal: parseInt(registrationData.dailyCalorieGoal, 10) || 2000,
      gender: registrationData.gender || 'MALE',
      age: parseInt(registrationData.age, 10) || 25,
      activityLevel: registrationData.activityLevel || 'SEDENTARY',
      fitnessGoal: registrationData.fitnessGoal || 'MAINTAIN',
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errText = await response.text();
      let errMsg = 'Đăng ký thất bại. Tên đăng nhập hoặc email có thể đã tồn tại.';
      try {
        const errJson = JSON.parse(errText);
        if (errJson.message) errMsg = errJson.message;
      } catch {}
      throw new Error(errMsg);
    }

    const data = await response.json();
    if (data.token) {
      await AsyncStorage.setItem(TOKEN_KEY, data.token);
      await AsyncStorage.setItem(USER_KEY, JSON.stringify(data));
    }
    return data;
  },

  async updateProfile(username, profileData) {
    const token = await this.getStoredToken();
    const url = `${ApiConfig.getBaseUrl()}/api/v1/auth/profile?username=${encodeURIComponent(username)}`;

    const payload = {
      fullName: profileData.fullName,
      email: profileData.email,
      weightKg: parseFloat(profileData.weightKg),
      heightCm: parseFloat(profileData.heightCm),
      dailyCalorieGoal: parseInt(profileData.dailyCalorieGoal, 10),
      gender: profileData.gender,
      age: parseInt(profileData.age, 10),
      activityLevel: profileData.activityLevel,
      fitnessGoal: profileData.fitnessGoal,
    };

    const headers = {
      'Content-Type': 'application/json',
    };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const response = await fetch(url, {
      method: 'PUT',
      headers,
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error('Cập nhật hồ sơ thất bại');
    }

    const updated = await response.json();
    const existing = await this.getStoredUser();
    const merged = { ...existing, ...updated };
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(merged));
    return merged;
  },

  async logout() {
    await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
  },
};

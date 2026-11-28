import AsyncStorage from '@react-native-async-storage/async-storage';
import { ApiConfig, API_ENDPOINTS } from '../config/api';
import { httpClient, AUTH_TOKEN_STORAGE_KEY } from './httpClient';
import { serializeCodeCsv, parseCodeCsv } from '../utils/clinicalHealth';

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

export const authService = {
  async getStoredToken() {
    try {
      return await AsyncStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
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
      { auth: false }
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
    });

    if (data && data.token) {
      await this.persistSession(data);
    }
    return data;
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
    await AsyncStorage.multiRemove([AUTH_TOKEN_STORAGE_KEY, USER_STORAGE_KEY]);
  },
};

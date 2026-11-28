import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_ENDPOINTS } from '../config/api';
import { httpClient } from './httpClient';

function getTodayIso() {
  return new Date().toISOString().split('T')[0];
}

function getWaterCacheKey(username, dateIso = getTodayIso()) {
  const safeUser = (username || 'guest').trim().toLowerCase();
  return `nutrilens_water_${dateIso}_${safeUser}`;
}

export const waterService = {
  getTodayIso,

  async getCachedWaterMl(username, dateIso = getTodayIso()) {
    try {
      const raw = await AsyncStorage.getItem(getWaterCacheKey(username, dateIso));
      const val = parseInt(raw, 10);
      return Number.isNaN(val) ? 0 : Math.max(0, Math.min(10000, val));
    } catch {
      return 0;
    }
  },

  async setCachedWaterMl(username, amountMl, dateIso = getTodayIso()) {
    const clamped = Math.max(0, Math.min(10000, Math.round(amountMl || 0)));
    try {
      await AsyncStorage.setItem(getWaterCacheKey(username, dateIso), String(clamped));
    } catch {}
    return clamped;
  },

  async fetchTodayWater(goalMl = 2200) {
    const res = await httpClient.get(API_ENDPOINTS.WATER_LOGS_TODAY, {
      query: { goalMl },
      auth: true,
      timeoutMs: 8000,
    });
    const amountMl = res && typeof res.amountMl === 'number' ? res.amountMl : 0;
    return {
      amountMl: Math.max(0, Math.min(10000, Math.round(amountMl))),
      goalMl: (res && res.goalMl) || goalMl,
    };
  },

  async addWater(deltaMl, goalMl = 2200, logDate = getTodayIso()) {
    const res = await httpClient.post(
      API_ENDPOINTS.WATER_LOGS_ADD,
      { deltaMl, goalMl, logDate },
      { auth: true, timeoutMs: 10000 }
    );
    if (res && typeof res.amountMl === 'number') {
      return {
        amountMl: Math.max(0, Math.min(10000, Math.round(res.amountMl))),
        goalMl: res.goalMl || goalMl,
      };
    }
    return null;
  },

  async resetTodayWater(goalMl = 2200) {
    await httpClient.delete(API_ENDPOINTS.WATER_LOGS_TODAY, {
      query: { goalMl },
      auth: true,
      timeoutMs: 10000,
    });
    return { amountMl: 0, goalMl };
  },
};

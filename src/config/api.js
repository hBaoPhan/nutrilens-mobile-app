import AsyncStorage from '@react-native-async-storage/async-storage';

export const STORAGE_KEYS = {
  SERVER_IP: 'nutrilens_server_ip',
  SERVER_PORT: 'nutrilens_server_port',
  AI_CUSTOM_URL: 'nutrilens_ai_custom_url',
};

export const PRODUCTION_API_URL = 'https://api.nutrilen.app';
export const DEFAULT_HOST = PRODUCTION_API_URL;
export const DEFAULT_GATEWAY_PORT = 8080;

const STALE_LOCAL_HOSTS = new Set([
  '192.168.1.100',
  '192.168.1.81',
  'http://192.168.1.81:8080',
  '192.168.1.6',
  '192.168.1.147',
  '172.20.10.6',
  'localhost',
  '127.0.0.1',
  'nutrilen.app',
  'https://nutrilen.app',
  'http://nutrilen.app',
]);

export const API_ENDPOINTS = {
  // Auth Service (via API Gateway)
  AUTH_LOGIN: '/api/v1/auth/login',
  AUTH_REGISTER: '/api/v1/auth/register',
  AUTH_REGISTER_REQUEST_OTP: '/api/v1/auth/register/request-otp',
  AUTH_REGISTER_VERIFY_OTP: '/api/v1/auth/register/verify-otp',
  AUTH_GOOGLE: '/api/v1/auth/google',
  AUTH_REFRESH: '/api/v1/auth/refresh',
  AUTH_LOGOUT: '/api/v1/auth/logout',
  AUTH_PROFILE: '/api/v1/auth/profile',
  AUTH_ME: '/api/v1/auth/me',
  AUTH_ACCOUNT: '/api/v1/auth/account',
  AUTH_CHANGE_PASSWORD: '/api/v1/auth/change-password',

  // Nutrition Service
  FOODS: '/api/v1/nutrition/foods',
  MULTI_VOLUMETRIC_ANALYZE: '/api/v1/nutrition/multi-volumetric-analyze',
  TIPS: '/api/v1/tips',

  // Meal & Water Service
  MEAL_LOGS: '/api/v1/nutrition/meal-logs',
  WATER_LOGS_TODAY: '/api/v1/water-logs/today',
  WATER_LOGS_ADD: '/api/v1/water-logs/add',
  NOTIFICATIONS: '/api/v1/notifications',
  NOTIFICATIONS_READ_ALL: '/api/v1/notifications/read-all',

  // Recommendation Service
  RECOMMENDATIONS_NEXT_MEAL: '/api/v1/nutrition/recommendations/next-meal',

  // AI Service (proxied via unified API Gateway)
  VISION_SEGMENT: '/api/v1/vision/segment',
  CHATBOT_CHAT: '/api/v1/chatbot/chat',
  CHATBOT_CHAT_STREAM: '/api/v1/chatbot/chat/stream',
  CHATBOT_HISTORY: '/api/v1/chatbot/history',
};

const CLOUD_DOMAIN_HINTS = [
  '.nutrilen.app',
  '.railway.app',
  '.up.railway.app',
  '.onrender.com',
  '.vercel.app',
  '.app',
  '.com',
  '.net',
  '.vn',
];

function stripTrailingSlashes(value) {
  return String(value || '').trim().replace(/\/+$/, '');
}

function extractHostname(rawHost) {
  const cleaned = stripTrailingSlashes(rawHost).toLowerCase();
  if (!cleaned) return '';
  const withoutScheme = cleaned.replace(/^https?:\/\//, '');
  const hostPort = withoutScheme.split('/')[0];
  return hostPort.split(':')[0];
}

function isStaleLocalHost(rawHost) {
  const cleaned = stripTrailingSlashes(rawHost).toLowerCase();
  if (!cleaned) return false;
  const hostname = extractHostname(cleaned);
  return STALE_LOCAL_HOSTS.has(cleaned) || STALE_LOCAL_HOSTS.has(hostname);
}

function isCloudDomain(host) {
  const lower = host.toLowerCase();
  return CLOUD_DOMAIN_HINTS.some((suffix) => lower.includes(suffix));
}

export function getEnvApiOverride() {
  const envUrl =
    typeof process !== 'undefined' && process.env && process.env.EXPO_PUBLIC_API_URL
      ? stripTrailingSlashes(process.env.EXPO_PUBLIC_API_URL)
      : '';
  return envUrl || '';
}

export class ApiConfig {
  static serverIp = getEnvApiOverride() || PRODUCTION_API_URL;
  static serverPort = DEFAULT_GATEWAY_PORT;
  static aiCustomUrl = '';

  static resetDefaults() {
    this.serverIp = getEnvApiOverride() || PRODUCTION_API_URL;
    this.serverPort = DEFAULT_GATEWAY_PORT;
    this.aiCustomUrl = '';
  }

  static async loadConfig() {
    const envOverride = getEnvApiOverride();
    if (envOverride) {
      this.serverIp = envOverride;
      return {
        serverIp: this.serverIp,
        serverPort: this.serverPort,
        aiCustomUrl: this.aiCustomUrl,
      };
    }

    try {
      const [ip, port, aiUrl] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.SERVER_IP),
        AsyncStorage.getItem(STORAGE_KEYS.SERVER_PORT),
        AsyncStorage.getItem(STORAGE_KEYS.AI_CUSTOM_URL),
      ]);

      const cleanedStoredIp = stripTrailingSlashes(ip);
      if (cleanedStoredIp && !isStaleLocalHost(cleanedStoredIp)) {
        this.serverIp = cleanedStoredIp;
      } else {
        this.serverIp = PRODUCTION_API_URL;
        if (cleanedStoredIp && isStaleLocalHost(cleanedStoredIp)) {
          await AsyncStorage.setItem(STORAGE_KEYS.SERVER_IP, PRODUCTION_API_URL);
        }
      }

      if (port) {
        const parsedPort = parseInt(port, 10);
        if (!Number.isNaN(parsedPort) && parsedPort > 0 && parsedPort <= 65535) {
          this.serverPort = parsedPort;
        }
      }

      if (aiUrl !== null) {
        const cleanedAiUrl = stripTrailingSlashes(aiUrl);
        if (cleanedAiUrl && isStaleLocalHost(cleanedAiUrl)) {
          this.aiCustomUrl = '';
          await AsyncStorage.removeItem(STORAGE_KEYS.AI_CUSTOM_URL);
        } else {
          this.aiCustomUrl = cleanedAiUrl;
        }
      }
    } catch (e) {
      console.warn('[NutriLens] Failed to load API config:', e?.message || e);
    }

    return {
      serverIp: this.serverIp,
      serverPort: this.serverPort,
      aiCustomUrl: this.aiCustomUrl,
    };
  }

  static async saveConfig({ ip, port, aiCustomUrl } = {}) {
    try {
      if (ip !== undefined) {
        const cleanedIp = stripTrailingSlashes(ip);
        this.serverIp = cleanedIp || PRODUCTION_API_URL;
        await AsyncStorage.setItem(STORAGE_KEYS.SERVER_IP, this.serverIp);
      }

      if (port !== undefined) {
        const parsedPort = parseInt(String(port), 10);
        this.serverPort =
          !Number.isNaN(parsedPort) && parsedPort > 0 && parsedPort <= 65535
            ? parsedPort
            : DEFAULT_GATEWAY_PORT;
        await AsyncStorage.setItem(STORAGE_KEYS.SERVER_PORT, String(this.serverPort));
      }

      if (aiCustomUrl !== undefined) {
        this.aiCustomUrl = stripTrailingSlashes(aiCustomUrl);
        await AsyncStorage.setItem(STORAGE_KEYS.AI_CUSTOM_URL, this.aiCustomUrl);
      }
    } catch (e) {
      console.warn('[NutriLens] Failed to save API config:', e?.message || e);
    }

    return {
      serverIp: this.serverIp,
      serverPort: this.serverPort,
      aiCustomUrl: this.aiCustomUrl,
    };
  }

  static getBaseUrl() {
    const rawHost = stripTrailingSlashes(this.serverIp) || PRODUCTION_API_URL;

    if (rawHost.startsWith('http://') || rawHost.startsWith('https://')) {
      return rawHost;
    }

    if (isCloudDomain(rawHost)) {
      return `https://${rawHost}`;
    }

    if (/:\d+$/.test(rawHost)) {
      return `http://${rawHost}`;
    }

    return `http://${rawHost}:${this.serverPort}`;
  }

  static getAiServiceUrl() {
    const custom = stripTrailingSlashes(this.aiCustomUrl);
    if (custom) {
      if (custom.startsWith('http://') || custom.startsWith('https://')) {
        return custom;
      }
      if (/^(\d{1,3}\.){3}\d{1,3}(:\d+)?$/.test(custom) || custom.startsWith('localhost')) {
        return `http://${custom}`;
      }
      return `https://${custom}`;
    }

    return this.getBaseUrl();
  }

  static buildUrl(path, queryParams = null, { useAiBase = false } = {}) {
    const base = useAiBase ? this.getAiServiceUrl() : this.getBaseUrl();
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    let fullUrl = `${base}${normalizedPath}`;

    if (queryParams && typeof queryParams === 'object') {
      const entries = Object.entries(queryParams).filter(
        ([, val]) => val !== undefined && val !== null && val !== ''
      );
      if (entries.length > 0) {
        const qs = entries
          .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
          .join('&');
        fullUrl += `?${qs}`;
      }
    }

    return fullUrl;
  }
}

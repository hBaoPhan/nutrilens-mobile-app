import AsyncStorage from '@react-native-async-storage/async-storage';

export const STORAGE_KEYS = {
  SERVER_IP: 'nutrilens_server_ip',
  SERVER_PORT: 'nutrilens_server_port',
  AI_CUSTOM_URL: 'nutrilens_ai_custom_url',
};

export const DEFAULT_HOST = '172.20.10.6';
export const DEFAULT_GATEWAY_PORT = 8080;

export const API_ENDPOINTS = {
  // Auth Service (via API Gateway :8080)
  AUTH_LOGIN: '/api/v1/auth/login',
  AUTH_REGISTER: '/api/v1/auth/register',
  AUTH_PROFILE: '/api/v1/auth/profile',

  // Nutrition Service
  FOODS: '/api/v1/nutrition/foods',
  MULTI_VOLUMETRIC_ANALYZE: '/api/v1/nutrition/multi-volumetric-analyze',
  TIPS: '/api/v1/tips',

  // Meal & Water Service
  MEAL_LOGS: '/api/v1/nutrition/meal-logs',
  WATER_LOGS_TODAY: '/api/v1/water-logs/today',
  WATER_LOGS_ADD: '/api/v1/water-logs/add',

  // Recommendation Service
  RECOMMENDATIONS_NEXT_MEAL: '/api/v1/nutrition/recommendations/next-meal',

  // AI Service (proxied via API Gateway :8080 by default)
  VISION_SEGMENT: '/api/v1/vision/segment',
  CHATBOT_CHAT: '/api/v1/chatbot/chat',
  CHATBOT_HISTORY: '/api/v1/chatbot/history',
};

const CLOUD_DOMAIN_HINTS = [
  '.railway.app',
  '.up.railway.app',
  '.onrender.com',
  '.vercel.app',
  '.com',
  '.net',
  '.vn',
];

function stripTrailingSlashes(value) {
  return String(value || '').trim().replace(/\/+$/, '');
}

function isCloudDomain(host) {
  const lower = host.toLowerCase();
  return CLOUD_DOMAIN_HINTS.some((suffix) => lower.includes(suffix));
}

export class ApiConfig {
  static serverIp = DEFAULT_HOST;
  static serverPort = DEFAULT_GATEWAY_PORT;
  static aiCustomUrl = '';

  static resetDefaults() {
    this.serverIp = DEFAULT_HOST;
    this.serverPort = DEFAULT_GATEWAY_PORT;
    this.aiCustomUrl = '';
  }

  static async loadConfig() {
    try {
      const [ip, port, aiUrl] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.SERVER_IP),
        AsyncStorage.getItem(STORAGE_KEYS.SERVER_PORT),
        AsyncStorage.getItem(STORAGE_KEYS.AI_CUSTOM_URL),
      ]);

      if (ip && ip.trim()) {
        this.serverIp = ip.trim();
      }
      if (port) {
        const parsedPort = parseInt(port, 10);
        if (!Number.isNaN(parsedPort) && parsedPort > 0 && parsedPort <= 65535) {
          this.serverPort = parsedPort;
        }
      }
      if (aiUrl !== null) {
        this.aiCustomUrl = aiUrl.trim();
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
        this.serverIp = cleanedIp || DEFAULT_HOST;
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
    const rawHost = stripTrailingSlashes(this.serverIp) || DEFAULT_HOST;

    if (rawHost.startsWith('http://') || rawHost.startsWith('https://')) {
      return rawHost;
    }

    if (isCloudDomain(rawHost)) {
      return `https://${rawHost}`;
    }

    // If host already specifies a port (e.g., "192.168.1.10:8080"), don't duplicate
    if (/:\d+$/.test(rawHost)) {
      return `http://${rawHost}`;
    }

    return `http://${rawHost}:${this.serverPort}`;
  }

  /**
   * Matches Unity ARNutriLensSceneManager.GetAiServiceUrl():
   * Routes all AI Vision & Chatbot traffic through the unified API Gateway (:8080)
   * unless an explicit custom AI service URL is configured.
   */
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

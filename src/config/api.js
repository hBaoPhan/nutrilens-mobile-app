import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const STORAGE_KEYS = {
  SERVER_IP: 'nutrilens_server_ip',
  SERVER_PORT: 'nutrilens_server_port',
  AI_PORT: 'nutrilens_ai_port',
  AI_CUSTOM_URL: 'nutrilens_ai_custom_url',
};

// Default LAN IP configured in Unity AR client
const DEFAULT_HOST = '192.168.1.147';
const DEFAULT_BACKEND_PORT = 8080;
const DEFAULT_AI_PORT = 8000;

export class ApiConfig {
  static serverIp = DEFAULT_HOST;
  static serverPort = DEFAULT_BACKEND_PORT;
  static aiPort = DEFAULT_AI_PORT;
  static aiCustomUrl = '';

  static async loadConfig() {
    try {
      const [ip, port, aiPort, aiUrl] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.SERVER_IP),
        AsyncStorage.getItem(STORAGE_KEYS.SERVER_PORT),
        AsyncStorage.getItem(STORAGE_KEYS.AI_PORT),
        AsyncStorage.getItem(STORAGE_KEYS.AI_CUSTOM_URL),
      ]);

      if (ip) this.serverIp = ip;
      if (port) this.serverPort = parseInt(port, 10) || DEFAULT_BACKEND_PORT;
      if (aiPort) this.aiPort = parseInt(aiPort, 10) || DEFAULT_AI_PORT;
      if (aiUrl) this.aiCustomUrl = aiUrl;
    } catch (e) {
      console.warn('[NutriLens] Failed to load config from storage:', e);
    }
  }

  static async saveConfig({ ip, port, aiPort, aiCustomUrl }) {
    try {
      if (ip !== undefined) {
        this.serverIp = ip.trim();
        await AsyncStorage.setItem(STORAGE_KEYS.SERVER_IP, this.serverIp);
      }
      if (port !== undefined) {
        this.serverPort = parseInt(port, 10) || DEFAULT_BACKEND_PORT;
        await AsyncStorage.setItem(STORAGE_KEYS.SERVER_PORT, String(this.serverPort));
      }
      if (aiPort !== undefined) {
        this.aiPort = parseInt(aiPort, 10) || DEFAULT_AI_PORT;
        await AsyncStorage.setItem(STORAGE_KEYS.AI_PORT, String(this.aiPort));
      }
      if (aiCustomUrl !== undefined) {
        this.aiCustomUrl = aiCustomUrl.trim();
        await AsyncStorage.setItem(STORAGE_KEYS.AI_CUSTOM_URL, this.aiCustomUrl);
      }
    } catch (e) {
      console.warn('[NutriLens] Failed to save config to storage:', e);
    }
  }

  static getBaseUrl() {
    const ip = this.serverIp.trim();
    if (ip.startsWith('http://') || ip.startsWith('https://')) {
      return ip.replace(/\/$/, '');
    }
    if (ip.includes('.railway.app') || ip.includes('.onrender.com') || ip.includes('.com')) {
      return `https://${ip.replace(/\/$/, '')}`;
    }
    return `http://${ip}:${this.serverPort}`;
  }

  static getAiServiceUrl() {
    if (this.aiCustomUrl && this.aiCustomUrl.trim()) {
      const custom = this.aiCustomUrl.trim();
      if (custom.startsWith('http://') || custom.startsWith('https://')) {
        return custom.replace(/\/$/, '');
      }
      return `https://${custom.replace(/\/$/, '')}`;
    }

    const ip = this.serverIp.trim();
    if (ip.startsWith('http://') || ip.startsWith('https://')) {
      return ip.replace(/\/$/, '');
    }
    if (ip.includes('.railway.app') || ip.includes('.onrender.com') || ip.includes('.com')) {
      return `https://${ip.replace(/\/$/, '')}`;
    }
    return `http://${ip}:${this.aiPort}`;
  }
}

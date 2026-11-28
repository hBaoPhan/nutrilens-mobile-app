import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_ENDPOINTS } from '../config/api';
import { httpClient } from './httpClient';

export const MAX_CACHED_CHAT_MESSAGES = 60;
export const INITIAL_VISIBLE_CHAT_MESSAGES = 24;

export function getChatUserKey(username, isAuthenticated) {
  if (!isAuthenticated || !username) return 'guest';
  return String(username).trim().toLowerCase();
}

function getCacheKey(userKey) {
  return `nutrilens_chat_cache_${userKey}`;
}

function getConvIdKey(userKey) {
  return `nutrilens_chat_conv_${userKey}`;
}

export function generateConversationId(userKey = 'guest') {
  const rand = Math.random().toString(36).slice(2, 10);
  return `rn_${userKey}_${Date.now()}_${rand}`;
}

export function formatTimeHHMM(isoOrDate) {
  const d = isoOrDate ? new Date(isoOrDate) : new Date();
  if (Number.isNaN(d.getTime())) {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  }
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export const chatbotService = {
  async loadLocalSession(userKey) {
    try {
      const [rawConv, rawMsgs] = await Promise.all([
        AsyncStorage.getItem(getConvIdKey(userKey)),
        AsyncStorage.getItem(getCacheKey(userKey)),
      ]);

      let conversationId = rawConv;
      if (!conversationId) {
        conversationId = generateConversationId(userKey);
        await AsyncStorage.setItem(getConvIdKey(userKey), conversationId);
      }

      let messages = [];
      if (rawMsgs) {
        const parsed = JSON.parse(rawMsgs);
        if (Array.isArray(parsed)) {
          messages = parsed.slice(-MAX_CACHED_CHAT_MESSAGES);
        }
      }

      return { conversationId, messages };
    } catch {
      return { conversationId: generateConversationId(userKey), messages: [] };
    }
  },

  async saveLocalCache(userKey, conversationId, messages) {
    const trimmed = Array.isArray(messages)
      ? messages.slice(-MAX_CACHED_CHAT_MESSAGES)
      : [];
    try {
      await AsyncStorage.setItem(getConvIdKey(userKey), conversationId);
      await AsyncStorage.setItem(getCacheKey(userKey), JSON.stringify(trimmed));
    } catch {}
    return trimmed;
  },

  async clearLocalCache(userKey) {
    const nextConvId = generateConversationId(userKey);
    try {
      await AsyncStorage.removeItem(getCacheKey(userKey));
      await AsyncStorage.setItem(getConvIdKey(userKey), nextConvId);
    } catch {}
    return nextConvId;
  },

  async fetchHistory(conversationId, limit = MAX_CACHED_CHAT_MESSAGES) {
    const resp = await httpClient.get(API_ENDPOINTS.CHATBOT_HISTORY, {
      query: { conversationId, limit },
      auth: true,
      useAiBase: true,
      timeoutMs: 8000,
    });

    if (!resp || !Array.isArray(resp.messages)) {
      return { hasSummary: false, messages: [] };
    }

    const mapped = resp.messages.map((m, idx) => ({
      id: `${conversationId}_${idx}_${m.timestamp || idx}`,
      role: m.role === 'user' ? 'user' : 'assistant',
      text: m.content || m.text || '',
      time: formatTimeHHMM(m.timestamp),
      modelSource: m.modelSource || null,
    }));

    return {
      hasSummary: Boolean(resp.hasSummary),
      messages: mapped.slice(-MAX_CACHED_CHAT_MESSAGES),
    };
  },

  async sendMessage(message, conversationId) {
    const resp = await httpClient.post(
      API_ENDPOINTS.CHATBOT_CHAT,
      { message, conversationId },
      { auth: true, useAiBase: true, timeoutMs: 30000 }
    );

    return {
      reply:
        (resp && typeof resp.reply === 'string' && resp.reply.trim()) ||
        'Đã nhận phản hồi từ trợ lý dinh dưỡng.',
      conversationId: (resp && resp.conversationId) || conversationId,
      modelSource: (resp && resp.modelSource) || 'NutriLens AI',
      time: formatTimeHHMM(resp && resp.timestamp),
    };
  },

  async deleteHistory(conversationId) {
    await httpClient.delete(API_ENDPOINTS.CHATBOT_HISTORY, {
      query: { conversationId },
      auth: true,
      useAiBase: true,
      timeoutMs: 8000,
    });
    return true;
  },
};

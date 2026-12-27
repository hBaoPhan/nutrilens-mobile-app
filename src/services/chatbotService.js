import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_ENDPOINTS, ApiConfig } from '../config/api';
import { httpClient, ApiError } from './httpClient';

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

/**
 * Parses raw SSE text lines (`data: {...}`) into structured event objects,
 * returning both parsed events and any trailing incomplete line buffer.
 */
export function parseSseChunk(bufferText) {
  const events = [];
  const normalized = String(bufferText || '').replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');
  const remainder = lines.pop() ?? '';

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line.startsWith('data:')) continue;
    const payload = line.slice(5).trim();
    if (!payload || payload === '[DONE]') continue;
    try {
      const parsed = JSON.parse(payload);
      if (parsed && typeof parsed === 'object') {
        events.push(parsed);
      }
    } catch {
      // Ignore malformed SSE line
    }
  }
  return { events, remainder };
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

  /**
   * Streams chatbot tokens from POST /api/v1/chatbot/chat/stream (SSE).
   * Supports ReadableStream incremental deltas on capable runtimes AND gracefully
   * handles buffered SSE or legacy JSON payloads (with automatic fallback to /chat).
   */
  async sendMessageStream(
    message,
    conversationId,
    { onMeta, onDelta, onReplace, timeoutMs = 35000 } = {}
  ) {
    const url = ApiConfig.buildUrl(API_ENDPOINTS.CHATBOT_CHAT_STREAM, null, {
      useAiBase: true,
    });
    const headers = {
      Accept: 'text/event-stream, application/json',
      'Content-Type': 'application/json',
    };
    const token = await httpClient.getStoredToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    let timeoutId = null;
    if (controller && timeoutMs > 0) {
      timeoutId = setTimeout(() => controller.abort(), timeoutMs);
    }

    let fullReply = '';
    let resolvedConvId = conversationId;
    let resolvedModelSource = 'NutriLens AI';

    const applyEvent = (evt) => {
      if (!evt || typeof evt !== 'object') return;
      if (evt.conversationId) resolvedConvId = evt.conversationId;
      if (evt.modelSource) resolvedModelSource = evt.modelSource;

      if (evt.type === 'meta') {
        if (onMeta) onMeta(evt);
      } else if (evt.type === 'delta' && typeof evt.text === 'string' && evt.text.length > 0) {
        fullReply += evt.text;
        if (onDelta) onDelta(evt.text, fullReply);
      } else if (evt.type === 'replace' && typeof evt.text === 'string') {
        fullReply = evt.text;
        if (onReplace) onReplace(fullReply);
      }
    };

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify({ message, conversationId, stream: true }),
        signal: controller ? controller.signal : undefined,
      });

      if (!response.ok) {
        // Fallback to standard JSON endpoint if SSE endpoint is unavailable on older backend/gateway
        if (response.status === 404 || response.status === 405 || response.status === 501) {
          const fallback = await this.sendMessage(message, conversationId);
          if (onDelta) onDelta(fallback.reply, fallback.reply);
          return fallback;
        }
        throw new ApiError(`Yêu cầu thất bại (HTTP ${response.status})`, {
          status: response.status,
          code: `HTTP_${response.status}`,
        });
      }

      // Path A: True incremental ReadableStream SSE reading
      if (response.body && typeof response.body.getReader === 'function') {
        const reader = response.body.getReader();
        const decoder =
          typeof TextDecoder !== 'undefined' ? new TextDecoder('utf-8') : null;
        let buffer = '';

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          const chunkStr = decoder
            ? decoder.decode(value, { stream: true })
            : String(value || '');
          buffer += chunkStr;
          const { events, remainder } = parseSseChunk(buffer);
          buffer = remainder;
          for (const evt of events) {
            applyEvent(evt);
          }
        }
        if (buffer.trim()) {
          const { events } = parseSseChunk(`${buffer}\n`);
          for (const evt of events) {
            applyEvent(evt);
          }
        }
      } else {
        // Path B: Buffered text response (React Native Hermes XHR polyfill or JSON mock)
        const rawText = await response.text();
        if (rawText && rawText.includes('data:')) {
          const { events } = parseSseChunk(`${rawText}\n`);
          for (const evt of events) {
            applyEvent(evt);
          }
        } else if (rawText) {
          try {
            const json = JSON.parse(rawText);
            if (json && typeof json.reply === 'string') {
              fullReply = json.reply;
              resolvedConvId = json.conversationId || resolvedConvId;
              resolvedModelSource = json.modelSource || resolvedModelSource;
              if (onDelta) onDelta(fullReply, fullReply);
            }
          } catch {
            fullReply = rawText.trim();
            if (onDelta) onDelta(fullReply, fullReply);
          }
        }
      }

      const finalText = fullReply.trim() || 'Đã nhận phản hồi từ trợ lý dinh dưỡng.';
      return {
        reply: finalText,
        conversationId: resolvedConvId,
        modelSource: resolvedModelSource,
        time: formatTimeHHMM(),
      };
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      if (error && error.name === 'AbortError') {
        throw new ApiError(`Hết thời gian kết nối tới máy chủ (${timeoutMs / 1000}s).`, {
          status: 0,
          code: 'TIMEOUT',
          isNetworkError: true,
        });
      }
      throw error;
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }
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

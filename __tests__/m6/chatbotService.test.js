import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  chatbotService,
  MAX_CACHED_CHAT_MESSAGES,
} from '../../src/services/chatbotService';
import { AUTH_TOKEN_STORAGE_KEY } from '../../src/services/httpClient';

describe('Module 6: chatbotService (Per-Account Cache, 60-Msg Cap & Gateway API)', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    AsyncStorage.__resetMockStorage();
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  test('isolates local chat cache per user account and trims to 60 messages', async () => {
    const many = Array.from({ length: 75 }, (_, i) => ({
      id: `m_${i}`,
      role: i % 2 === 0 ? 'user' : 'assistant',
      text: `Message ${i}`,
      time: '12:00',
    }));

    await chatbotService.saveLocalCache('alice', 'conv-alice', many);
    await chatbotService.saveLocalCache('bob', 'conv-bob', [
      { id: 'b1', role: 'user', text: 'Bob only', time: '12:05' },
    ]);

    const aliceSession = await chatbotService.loadLocalSession('alice');
    const bobSession = await chatbotService.loadLocalSession('bob');

    expect(aliceSession.conversationId).toBe('conv-alice');
    expect(aliceSession.messages).toHaveLength(MAX_CACHED_CHAT_MESSAGES);
    expect(aliceSession.messages[0].text).toBe('Message 15');

    expect(bobSession.conversationId).toBe('conv-bob');
    expect(bobSession.messages).toHaveLength(1);
    expect(bobSession.messages[0].text).toBe('Bob only');
  });

  test('calls GET history, POST chat, and DELETE history via unified API Gateway with JWT', async () => {
    await AsyncStorage.setItem(AUTH_TOKEN_STORAGE_KEY, 'jwt-chat');

    global.fetch
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        text: async () =>
          JSON.stringify({
            conversationId: 'conv-1',
            hasSummary: true,
            messages: [
              { role: 'user', content: 'Ăn phở được không?', timestamp: '2026-11-28T10:00:00Z' },
              { role: 'assistant', content: 'Được, hạn chế nước béo.', timestamp: '2026-11-28T10:00:05Z' },
            ],
          }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        text: async () =>
          JSON.stringify({
            reply: 'Bạn còn khoảng 750 kcal cho bữa tối.',
            conversationId: 'conv-1',
            modelSource: 'Gemini RAG',
          }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 204,
        text: async () => '',
      });

    const hist = await chatbotService.fetchHistory('conv-1');
    expect(hist.hasSummary).toBe(true);
    expect(hist.messages).toHaveLength(2);

    const reply = await chatbotService.sendMessage('Còn bao nhiêu kcal?', 'conv-1');
    expect(reply.reply).toContain('750 kcal');
    expect(reply.modelSource).toBe('Gemini RAG');

    await chatbotService.deleteHistory('conv-1');
    expect(global.fetch.mock.calls[0][0]).toContain('/api/v1/chatbot/history');
    expect(global.fetch.mock.calls[1][0]).toContain('/api/v1/chatbot/chat');
    expect(global.fetch.mock.calls[2][1].method).toBe('DELETE');
  });
});

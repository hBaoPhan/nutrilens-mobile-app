import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ConfigProvider } from '../../src/context/ConfigContext';
import { AuthProvider } from '../../src/context/AuthContext';
import { ChatbotProvider, useChatbot } from '../../src/context/ChatbotContext';
import { ChatbotFab } from '../../src/components/chatbot/ChatbotFab';
import { ChatbotDrawer } from '../../src/components/chatbot/ChatbotDrawer';
import { AUTH_TOKEN_STORAGE_KEY } from '../../src/services/httpClient';
import { USER_STORAGE_KEY } from '../../src/services/authService';

function ChatbotTestHost() {
  const { openDrawer } = useChatbot();
  return (
    <>
      <ChatbotFab onPress={openDrawer} visible />
      <ChatbotDrawer />
    </>
  );
}

describe('Module 6: ChatbotFab & ChatbotDrawer (History Sync, Pagination, Send & Reset)', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    AsyncStorage.__resetMockStorage();
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  test('opens drawer from FAB, syncs 30 messages with summary banner, paginates, sends & resets', async () => {
    await AsyncStorage.setItem(AUTH_TOKEN_STORAGE_KEY, 'jwt-chat-ui');
    await AsyncStorage.setItem(
      USER_STORAGE_KEY,
      JSON.stringify({ token: 'jwt-chat-ui', username: 'clinical_user' })
    );

    const serverMsgs = Array.from({ length: 30 }, (_, i) => ({
      role: i % 2 === 0 ? 'user' : 'assistant',
      content: `Tin nhắn lịch sử #${i + 1}`,
      timestamp: '2026-11-28T09:00:00Z',
    }));

    global.fetch.mockImplementation(async (url, init) => {
      if (url.includes('/api/v1/chatbot/history') && (!init?.method || init.method === 'GET')) {
        return {
          ok: true,
          status: 200,
          text: async () =>
            JSON.stringify({
              conversationId: 'conv-ui',
              hasSummary: true,
              messages: serverMsgs,
            }),
        };
      }
      if (url.includes('/api/v1/chatbot/chat') && init?.method === 'POST') {
        return {
          ok: true,
          status: 200,
          text: async () =>
            JSON.stringify({
              reply: 'Ức gà luộc và bông cải xanh là lựa chọn rất tốt cho bữa tối.',
              conversationId: 'conv-ui',
              modelSource: 'Clinical RAG',
            }),
        };
      }
      return { ok: true, status: 204, text: async () => '' };
    });

    await render(
      <ConfigProvider>
        <AuthProvider>
          <ChatbotProvider>
            <ChatbotTestHost />
          </ChatbotProvider>
        </AuthProvider>
      </ConfigProvider>
    );

    await fireEvent.press(screen.getByTestId('chatbot-floating-fab'));
    expect(await screen.findByTestId('chatbot-drawer')).toBeTruthy();

    // Compressed summary banner & pagination button visible (30 > 24)
    expect(await screen.findByTestId('chatbot-summary-banner')).toBeTruthy();
    const loadMoreBtn = await screen.findByTestId('chatbot-btn-load-more');
    await fireEvent.press(loadMoreBtn);
    expect(screen.queryByTestId('chatbot-btn-load-more')).toBeNull();

    // Send a new message
    await fireEvent.changeText(screen.getByTestId('chatbot-input'), 'Bữa tối ăn gì?');
    await fireEvent.press(screen.getByTestId('chatbot-btn-send'));
    expect(
      await screen.findByText('Ức gà luộc và bông cải xanh là lựa chọn rất tốt cho bữa tối.')
    ).toBeTruthy();

    // Reset conversation calls DELETE /api/v1/chatbot/history
    await fireEvent.press(screen.getByTestId('chatbot-btn-reset'));
    const delCall = global.fetch.mock.calls.find(
      ([u, i]) => u.includes('/api/v1/chatbot/history') && i?.method === 'DELETE'
    );
    expect(delCall).toBeTruthy();
  });
});

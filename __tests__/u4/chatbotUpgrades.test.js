import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ConfigProvider } from '../../src/context/ConfigContext';
import { AuthProvider } from '../../src/context/AuthContext';
import { ChatbotProvider, useChatbot } from '../../src/context/ChatbotContext';
import { ChatbotFab } from '../../src/components/chatbot/ChatbotFab';
import { ChatbotDrawer, QUICK_PROMPTS } from '../../src/components/chatbot/ChatbotDrawer';
import { chatbotStyles } from '../../src/styles/chatbot.styles';
import { AUTH_TOKEN_STORAGE_KEY } from '../../src/services/httpClient';
import { USER_STORAGE_KEY } from '../../src/services/authService';

function ChatbotHarness() {
  const { openDrawer } = useChatbot();
  return (
    <>
      <ChatbotFab onPress={openDrawer} visible />
      <ChatbotDrawer />
    </>
  );
}

describe('U4: Chatbot Typography Readability & Scrollable Workout Quick-Reply Chips', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  test('applies enhanced Unity 421c8c4 / 7094efb typography scale for chat bubbles and quick chips', () => {
    expect(chatbotStyles.bubbleTextUser.fontSize).toBeGreaterThanOrEqual(15);
    expect(chatbotStyles.bubbleTextAssistant.fontSize).toBeGreaterThanOrEqual(15);
    expect(chatbotStyles.bubbleTextAssistant.lineHeight).toBeGreaterThanOrEqual(22);
    expect(chatbotStyles.quickPromptText.fontSize).toBeGreaterThanOrEqual(13);
    expect(QUICK_PROMPTS).toContain('Lên lịch tập gym giảm mỡ tuần này');
  });

  test('renders horizontally scrollable quick-reply chips and sends workout/gym prompt', async () => {
    await AsyncStorage.setItem(AUTH_TOKEN_STORAGE_KEY, 'jwt-u4');
    await AsyncStorage.setItem(
      USER_STORAGE_KEY,
      JSON.stringify({ token: 'jwt-u4', username: 'gym_user' })
    );

    global.fetch.mockImplementation(async (url, init) => {
      if (url.includes('/api/v1/chatbot/history')) {
        return {
          ok: true,
          status: 200,
          text: async () =>
            JSON.stringify({ conversationId: 'conv-u4', hasSummary: false, messages: [] }),
        };
      }
      if (url.includes('/api/v1/chatbot/chat') && init?.method === 'POST') {
        const parsed = JSON.parse(init.body || '{}');
        return {
          ok: true,
          status: 200,
          text: async () =>
            JSON.stringify({
              reply: `Lịch tập tuần cho yêu cầu: ${parsed.message}`,
              conversationId: 'conv-u4',
              modelSource: 'Clinical RAG + Fitness',
            }),
        };
      }
      return { ok: true, status: 204, text: async () => '' };
    });

    await render(
      <ConfigProvider>
        <AuthProvider>
          <ChatbotProvider>
            <ChatbotHarness />
          </ChatbotProvider>
        </AuthProvider>
      </ConfigProvider>
    );

    await fireEvent.press(screen.getByTestId('chatbot-floating-fab'));
    expect(await screen.findByTestId('chatbot-quick-prompts-scroll')).toBeTruthy();

    const gymChip = screen.getByTestId('chatbot-quick-prompt-2');
    expect(screen.getByText('Lên lịch tập gym giảm mỡ tuần này')).toBeTruthy();

    await fireEvent.press(gymChip);
    expect(
      await screen.findByText('Lịch tập tuần cho yêu cầu: Lên lịch tập gym giảm mỡ tuần này')
    ).toBeTruthy();
  });
});

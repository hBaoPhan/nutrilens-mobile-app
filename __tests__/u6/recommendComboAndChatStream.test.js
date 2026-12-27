import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { RecommendationCard } from '../../src/components/dashboard/RecommendationCard';
import { chatbotService, parseSseChunk } from '../../src/services/chatbotService';
import { ConfigProvider } from '../../src/context/ConfigContext';
import { AuthProvider } from '../../src/context/AuthContext';
import { ChatbotProvider, useChatbot } from '../../src/context/ChatbotContext';
import { ChatbotFab } from '../../src/components/chatbot/ChatbotFab';
import { ChatbotDrawer } from '../../src/components/chatbot/ChatbotDrawer';
import { AUTH_TOKEN_STORAGE_KEY } from '../../src/services/httpClient';
import { USER_STORAGE_KEY } from '../../src/services/authService';

function StreamHarness() {
  const { openDrawer } = useChatbot();
  return (
    <>
      <ChatbotFab onPress={openDrawer} visible />
      <ChatbotDrawer />
    </>
  );
}

describe('U6: Eat Clean Combo Recommendation UI, Allergy Guard & True SSE Chat Streaming', () => {
  const originalFetch = global.fetch;

  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  test('renders EAT_CLEAN_COMBO badge and 3 component breakdown rows on RecommendationCard', async () => {
    await render(
      <RecommendationCard
        recommendation={{
          currentMealType: 'DINNER',
          recommendationType: 'EAT_CLEAN_COMBO',
          recommendedDish: 'Combo Eat Clean: Ức Gà + Khoai Lang + Súp Lơ',
          foodCode: 'COMBO_EAT_CLEAN_BALANCED',
          remainingTodayKcal: 620,
          aiAdvice: 'Đĩa Eat Clean cân bằng đạm nạc, tinh bột chậm và rau xanh tối ưu giảm mỡ.',
          recommendedDishes: [
            {
              foodCode: 'COMBO_EAT_CLEAN_BALANCED',
              displayName: 'Combo Eat Clean: Ức Gà + Khoai Lang + Súp Lơ',
              suggestedWeightG: 420,
              estimatedKcal: 430,
              proteinG: 52.3,
              carbG: 39.2,
              fatG: 6.1,
            },
          ],
          comboItems: [
            {
              foodCode: 'CHICKEN_BREAST',
              displayName: 'Ức Gà Luộc',
              suggestedWeightG: 150,
              estimatedKcal: 248,
              proteinG: 46.5,
            },
            {
              foodCode: 'SWEET_POTATO',
              displayName: 'Khoai Lang Luộc',
              suggestedWeightG: 150,
              estimatedKcal: 129,
              proteinG: 2.4,
            },
            {
              foodCode: 'BROCCOLI',
              displayName: 'Bông Cải Xanh Hấp',
              suggestedWeightG: 120,
              estimatedKcal: 42,
              proteinG: 2.9,
            },
          ],
        }}
      />
    );

    expect(screen.getByText('Combo Eat Clean')).toBeTruthy();
    expect(screen.getByTestId('recommendation-combo-list')).toBeTruthy();
    expect(screen.getByTestId('recommendation-combo-item-0')).toBeTruthy();
    expect(screen.getByTestId('recommendation-combo-item-1')).toBeTruthy();
    expect(screen.getByTestId('recommendation-combo-item-2')).toBeTruthy();
    expect(screen.getByText('Ức Gà Luộc')).toBeTruthy();
    expect(screen.getByText('Khoai Lang Luộc')).toBeTruthy();
    expect(screen.getByText('Bông Cải Xanh Hấp')).toBeTruthy();
  });

  test('renders quarantined clinical allergy guard banner for NO_SAFE_MATCH', async () => {
    await render(
      <RecommendationCard
        recommendation={{
          currentMealType: 'DINNER',
          recommendationType: 'NO_SAFE_MATCH',
          recommendedDish: '',
          foodCode: '',
          remainingTodayKcal: 500,
          clinicalWarnings: ['Không có món an toàn tuyệt đối cho hồ sơ dị ứng: SEAFOOD, EGG'],
          aiAdvice: 'Hệ thống không gợi ý món có nguy cơ dị ứng.',
        }}
      />
    );

    expect(screen.getByText('Bảo Vệ Dị Ứng')).toBeTruthy();
    expect(screen.getByTestId('recommendation-allergy-guard')).toBeTruthy();
    expect(screen.queryByTestId('recommendation-dish-row')).toBeNull();
    expect(
      screen.getByText('Không có món an toàn tuyệt đối cho hồ sơ dị ứng: SEAFOOD, EGG')
    ).toBeTruthy();
  });

  test('parses incremental SSE chunks and streams tokens smoothly in ChatbotDrawer', async () => {
    const parsed = parseSseChunk(
      'data: {"type":"meta","conversationId":"c1"}\n\ndata: {"type":"delta","text":"Xin chào "}\n\n'
    );
    expect(parsed.events).toHaveLength(2);
    expect(parsed.events[1].text).toBe('Xin chào ');

    await AsyncStorage.setItem(AUTH_TOKEN_STORAGE_KEY, 'jwt-stream');
    await AsyncStorage.setItem(
      USER_STORAGE_KEY,
      JSON.stringify({ token: 'jwt-stream', username: 'stream_user' })
    );

    const ssePayload = [
      'data: {"type":"meta","conversationId":"conv-sse","modelSource":"GOOGLE_GEMINI_STREAM"}',
      'data: {"type":"delta","text":"Hôm nay bạn đã nạp **45g đạm**. "}',
      'data: {"type":"delta","text":"Bữa tối nên ăn **Ức Gà Luộc** nhé."}',
      'data: {"type":"done","conversationId":"conv-sse","modelSource":"GOOGLE_GEMINI (gemini-flash-lite-latest)"}',
      '',
    ].join('\n\n');

    global.fetch.mockImplementation(async (url, init) => {
      if (url.includes('/api/v1/chatbot/history')) {
        return {
          ok: true,
          status: 200,
          text: async () =>
            JSON.stringify({ conversationId: 'conv-sse', hasSummary: false, messages: [] }),
        };
      }
      if (url.includes('/api/v1/chatbot/chat/stream') && init?.method === 'POST') {
        return {
          ok: true,
          status: 200,
          text: async () => ssePayload,
        };
      }
      return { ok: true, status: 204, text: async () => '' };
    });

    await render(
      <ConfigProvider>
        <AuthProvider>
          <ChatbotProvider>
            <StreamHarness />
          </ChatbotProvider>
        </AuthProvider>
      </ConfigProvider>
    );

    await fireEvent.press(screen.getByTestId('chatbot-floating-fab'));
    await fireEvent.changeText(screen.getByTestId('chatbot-input'), 'hom nay minh an du dam chua');
    await fireEvent.press(screen.getByTestId('chatbot-btn-send'));

    expect(
      await screen.findByText('Hôm nay bạn đã nạp 45g đạm. Bữa tối nên ăn Ức Gà Luộc nhé.')
    ).toBeTruthy();
    expect(screen.queryByText(/GOOGLE_GEMINI/i)).toBeNull();
  });

  test('sendMessageStream falls back cleanly to /chat when /chat/stream returns 404', async () => {
    await AsyncStorage.setItem(AUTH_TOKEN_STORAGE_KEY, 'jwt-fb');

    global.fetch
      .mockResolvedValueOnce({
        ok: false,
        status: 404,
        text: async () => 'Not Found',
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        text: async () =>
          JSON.stringify({
            reply: 'Phản hồi dự phòng thành công.',
            conversationId: 'conv-fb',
            modelSource: 'Fallback',
          }),
      });

    const deltas = [];
    const res = await chatbotService.sendMessageStream('Xin chào', 'conv-fb', {
      onDelta: (d) => deltas.push(d),
    });

    expect(res.reply).toBe('Phản hồi dự phòng thành công.');
    expect(deltas).toEqual(['Phản hồi dự phòng thành công.']);
  });
});

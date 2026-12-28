import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeProvider } from '../../src/context/ThemeContext';
import { NotificationBellModal } from '../../src/components/dashboard/NotificationBellModal';
import { notificationService } from '../../src/services/notificationService';
import { AUTH_TOKEN_STORAGE_KEY } from '../../src/services/httpClient';

describe('Wave 2: Event-Driven Clinical Notifications & NotificationBellModal', () => {
  const originalFetch = global.fetch;

  beforeEach(async () => {
    AsyncStorage.__resetMockStorage();
    await AsyncStorage.setItem(AUTH_TOKEN_STORAGE_KEY, 'mock-jwt-token');
    global.fetch = jest.fn();
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  test('renders unread badge, opens modal, and marks single or all notifications as read', async () => {
    global.fetch.mockImplementation(async (url, init) => {
      if (url.includes('/api/v1/notifications/read-all') && init?.method === 'PATCH') {
        return {
          ok: true,
          status: 200,
          text: async () => JSON.stringify({ success: true, updatedCount: 1 }),
        };
      }
      if (url.includes('/api/v1/notifications/10/read') && init?.method === 'PATCH') {
        return {
          ok: true,
          status: 200,
          text: async () => JSON.stringify({ id: 10, read: true }),
        };
      }
      if (url.includes('/api/v1/notifications') && (!init?.method || init.method === 'GET')) {
        return {
          ok: true,
          status: 200,
          text: async () =>
            JSON.stringify({
              unreadCount: 2,
              items: [
                {
                  id: 10,
                  notificationType: 'CLINICAL_RISK_ALERT',
                  severity: 'CRITICAL',
                  title: 'Cảnh báo lâm sàng / dị ứng bữa ăn',
                  message: "Món 'Gỏi cuốn' chứa dị nguyên cần tránh (PEANUT).",
                  read: false,
                  createdAt: '2026-12-28T08:30:00',
                },
                {
                  id: 11,
                  notificationType: 'WATER_GOAL_ACHIEVED',
                  severity: 'INFO',
                  title: 'Hoàn thành mục tiêu nước hôm nay!',
                  message: 'Tuyệt vời! Bạn đã uống đủ 2000 ml nước.',
                  read: false,
                  createdAt: '2026-12-28T08:15:00',
                },
              ],
            }),
        };
      }
      return { ok: true, status: 200, text: async () => '{}' };
    });

    await render(
      <ThemeProvider>
        <NotificationBellModal isAuthenticated refreshKey={1} />
      </ThemeProvider>
    );

    const badge = await screen.findByTestId('notifications-unread-badge');
    expect(badge.props.children.props.children).toBe('2');

    await fireEvent.press(screen.getByTestId('btn-notifications-bell'));
    expect(await screen.findByTestId('notifications-modal-sheet')).toBeTruthy();
    expect(screen.getByText('Cảnh báo lâm sàng / dị ứng bữa ăn')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('notification-item-10'));
    await waitFor(() => {
      const patchCall = global.fetch.mock.calls.find(
        ([u, init]) => u.includes('/api/v1/notifications/10/read') && init?.method === 'PATCH'
      );
      expect(patchCall).toBeTruthy();
    });

    await fireEvent.press(screen.getByTestId('btn-notifications-mark-all'));
    await waitFor(() => {
      const allCall = global.fetch.mock.calls.find(
        ([u, init]) => u.includes('/api/v1/notifications/read-all') && init?.method === 'PATCH'
      );
      expect(allCall).toBeTruthy();
    });
  });

  test('notificationService.getInbox sends Bearer JWT and clamps limit safely', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ unreadCount: 0, items: [] }),
    });

    const res = await notificationService.getInbox(120);
    expect(res).toEqual({ unreadCount: 0, items: [] });
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/v1/notifications?limit=50'),
      expect.objectContaining({
        method: 'GET',
        headers: expect.objectContaining({ Authorization: 'Bearer mock-jwt-token' }),
      })
    );
  });
});

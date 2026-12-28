import { API_ENDPOINTS } from '../config/api';
import { httpClient } from './httpClient';

/**
 * Client service for event-driven clinical alerts, daily calorie/water goal notifications,
 * and activity streak milestones served by meal-service via API Gateway.
 */
export const notificationService = {
  async getInbox(limit = 20) {
    const safeLimit = Math.min(50, Math.max(1, Number(limit) || 20));
    const data = await httpClient.get(API_ENDPOINTS.NOTIFICATIONS, {
      query: { limit: safeLimit },
      auth: true,
      timeoutMs: 8000,
    });
    return {
      unreadCount: typeof data?.unreadCount === 'number' ? data.unreadCount : 0,
      items: Array.isArray(data?.items) ? data.items : [],
    };
  },

  async markAsRead(notificationId) {
    if (!notificationId) return null;
    return httpClient.patch(
      `${API_ENDPOINTS.NOTIFICATIONS}/${encodeURIComponent(String(notificationId))}/read`,
      {},
      { auth: true, timeoutMs: 8000 }
    );
  },

  async markAllAsRead() {
    return httpClient.patch(API_ENDPOINTS.NOTIFICATIONS_READ_ALL, {}, {
      auth: true,
      timeoutMs: 8000,
    });
  },
};

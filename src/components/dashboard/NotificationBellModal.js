import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { notificationService } from '../../services/notificationService';
import { notificationStyles } from '../../styles/notifications.styles';

function resolveVisuals(item, colors) {
  const severity = String(item?.severity || 'INFO').toUpperCase();
  const type = String(item?.notificationType || '').toUpperCase();

  if (severity === 'CRITICAL') {
    return {
      icon: 'alert-circle',
      color: colors.danger,
      bg: colors.dangerLight,
    };
  }
  if (severity === 'WARNING' || type === 'CALORIE_GOAL_EXCEEDED') {
    return {
      icon: 'warning',
      color: colors.warning,
      bg: colors.warningBg,
    };
  }
  if (type === 'WATER_GOAL_ACHIEVED') {
    return {
      icon: 'water',
      color: colors.water,
      bg: colors.waterBg,
    };
  }
  if (type === 'STREAK_MILESTONE') {
    return {
      icon: 'flame',
      color: colors.primary,
      bg: colors.primarySoft,
    };
  }
  return {
    icon: 'notifications',
    color: colors.success,
    bg: colors.successBg,
  };
}

function formatCreatedAt(raw) {
  if (!raw) return '';
  try {
    const dt = new Date(raw);
    if (Number.isNaN(dt.getTime())) return '';
    const hh = String(dt.getHours()).padStart(2, '0');
    const mm = String(dt.getMinutes()).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    const mo = String(dt.getMonth() + 1).padStart(2, '0');
    return `${hh}:${mm} • ${dd}/${mo}`;
  } catch {
    return '';
  }
}

export function NotificationBellModal({ isAuthenticated, refreshKey = 0 }) {
  const { colors } = useTheme();
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [items, setItems] = useState([]);

  const fetchInbox = useCallback(async () => {
    if (!isAuthenticated) {
      setUnreadCount(0);
      setItems([]);
      return;
    }
    setLoading(true);
    try {
      const data = await notificationService.getInbox(25);
      setUnreadCount(data.unreadCount);
      setItems(data.items);
    } catch {
      // Non-blocking: silently ignore transient network errors on passive bell badge
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchInbox();
  }, [fetchInbox, refreshKey]);

  const handleOpen = () => {
    setVisible(true);
    fetchInbox();
  };

  const handlePressItem = async (item) => {
    if (!item || item.read) return;
    setItems((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, read: true } : n))
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));
    try {
      await notificationService.markAsRead(item.id);
    } catch {
      // Keep optimistic state; next refresh reconciles
    }
  };

  const handleMarkAllRead = async () => {
    if (unreadCount <= 0) return;
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
    try {
      await notificationService.markAllAsRead();
    } catch {
      // Next refresh reconciles
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <>
      <TouchableOpacity
        testID="btn-notifications-bell"
        style={[
          notificationStyles.bellButton,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
        onPress={handleOpen}
        activeOpacity={0.75}
        accessibilityRole="button"
        accessibilityLabel="Mở thông báo dinh dưỡng"
      >
        <Ionicons name="notifications-outline" size={20} color={colors.text} />
        {unreadCount > 0 ? (
          <View
            testID="notifications-unread-badge"
            style={[
              notificationStyles.unreadBadge,
              { backgroundColor: colors.primary, borderColor: colors.card },
            ]}
          >
            <Text style={notificationStyles.unreadBadgeText}>
              {unreadCount > 99 ? '99+' : String(unreadCount)}
            </Text>
          </View>
        ) : null}
      </TouchableOpacity>

      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={() => setVisible(false)}
      >
        <View
          style={[
            notificationStyles.backdrop,
            { backgroundColor: colors.overlay },
          ]}
        >
          <View
            testID="notifications-modal-sheet"
            style={[
              notificationStyles.sheetContainer,
              {
                backgroundColor: colors.card,
                borderTopColor: colors.border,
              },
            ]}
          >
            <View
              style={[
                notificationStyles.sheetHandle,
                { backgroundColor: colors.border },
              ]}
            />

            <View style={notificationStyles.sheetHeader}>
              <Text style={[notificationStyles.sheetTitle, { color: colors.text }]}>
                Thông Báo Dinh Dưỡng
              </Text>
              <View style={notificationStyles.headerActions}>
                {unreadCount > 0 ? (
                  <TouchableOpacity
                    testID="btn-notifications-mark-all"
                    style={[
                      notificationStyles.markAllBtn,
                      { backgroundColor: colors.primarySoft },
                    ]}
                    onPress={handleMarkAllRead}
                    activeOpacity={0.75}
                  >
                    <Text
                      style={[
                        notificationStyles.markAllText,
                        { color: colors.primary },
                      ]}
                    >
                      Đọc tất cả
                    </Text>
                  </TouchableOpacity>
                ) : null}
                <TouchableOpacity
                  testID="btn-notifications-close"
                  style={[
                    notificationStyles.closeBtn,
                    { backgroundColor: colors.cardMuted },
                  ]}
                  onPress={() => setVisible(false)}
                  activeOpacity={0.75}
                >
                  <Ionicons name="close" size={18} color={colors.text} />
                </TouchableOpacity>
              </View>
            </View>

            {loading && items.length === 0 ? (
              <View style={notificationStyles.emptyBox}>
                <ActivityIndicator size="small" color={colors.primary} />
              </View>
            ) : items.length === 0 ? (
              <View
                testID="notifications-empty-state"
                style={notificationStyles.emptyBox}
              >
                <Ionicons
                  name="checkmark-circle-outline"
                  size={36}
                  color={colors.textLight}
                />
                <Text
                  style={[notificationStyles.emptyTitle, { color: colors.text }]}
                >
                  Chưa có thông báo mới
                </Text>
                <Text
                  style={[
                    notificationStyles.emptySubtitle,
                    { color: colors.textMuted },
                  ]}
                >
                  Cảnh báo lâm sàng, mục tiêu calo/nước và cột mốc chuỗi ngày sẽ xuất hiện tại đây.
                </Text>
              </View>
            ) : (
              <FlatList
                data={items}
                keyExtractor={(item, idx) => String(item?.id ?? idx)}
                contentContainerStyle={notificationStyles.listContent}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => {
                  const visuals = resolveVisuals(item, colors);
                  return (
                    <TouchableOpacity
                      testID={`notification-item-${item.id}`}
                      style={[
                        notificationStyles.notifCard,
                        {
                          backgroundColor: item.read
                            ? colors.card
                            : colors.cardAlt,
                          borderColor: item.read
                            ? colors.borderLight
                            : colors.border,
                        },
                      ]}
                      onPress={() => handlePressItem(item)}
                      activeOpacity={0.8}
                    >
                      <View
                        style={[
                          notificationStyles.iconCircle,
                          { backgroundColor: visuals.bg },
                        ]}
                      >
                        <Ionicons
                          name={visuals.icon}
                          size={18}
                          color={visuals.color}
                        />
                      </View>
                      <View style={notificationStyles.notifBody}>
                        <View style={notificationStyles.notifTitleRow}>
                          <Text
                            style={[
                              notificationStyles.notifTitle,
                              { color: colors.text },
                            ]}
                          >
                            {item.title}
                          </Text>
                          {!item.read ? (
                            <View
                              style={[
                                notificationStyles.unreadDot,
                                { backgroundColor: colors.primary },
                              ]}
                            />
                          ) : null}
                        </View>
                        <Text
                          style={[
                            notificationStyles.notifMessage,
                            { color: colors.textSecondary },
                          ]}
                        >
                          {item.message}
                        </Text>
                        {item.createdAt ? (
                          <Text
                            style={[
                              notificationStyles.notifMeta,
                              { color: colors.textLight },
                            ]}
                          >
                            {formatCreatedAt(item.createdAt)}
                          </Text>
                        ) : null}
                      </View>
                    </TouchableOpacity>
                  );
                }}
              />
            )}
          </View>
        </View>
      </Modal>
    </>
  );
}

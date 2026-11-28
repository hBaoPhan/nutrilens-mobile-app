import React from 'react';
import { View, Text, Modal, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { useAuth } from '../../context/AuthContext';
import { navigationStyles } from '../../styles/navigation.styles';
import { COLORS } from '../../styles/theme';

export function MoreSettingsModal({
  visible,
  onClose,
  onOpenWizard,
  onOpenChatbot,
  onNavigateProfile,
}) {
  const { getBaseUrl, getAiServiceUrl } = useConfig();
  const { user, isAuthenticated } = useAuth();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={navigationStyles.modalBackdrop}>
        <View style={navigationStyles.modalCard} testID="more-settings-modal">
          <Text style={navigationStyles.modalTitle}>AR-NutriLens • Tiện Ích & Hệ Thống</Text>

          <View style={navigationStyles.modalInfoBox}>
            <Text style={navigationStyles.modalInfoLine}>
              • Tài khoản: {isAuthenticated ? `@${user.username}` : 'Khách (Chưa đăng nhập)'}
              {'\n'}• API Gateway: {getBaseUrl()}
              {'\n'}• AI Service: {getAiServiceUrl()}
              {'\n'}• Phiên bản: React Native (Expo SDK 58)
            </Text>
          </View>

          {onOpenWizard ? (
            <TouchableOpacity
              testID="more-btn-wizard"
              style={navigationStyles.modalMenuBtn}
              onPress={() => {
                onClose();
                onOpenWizard();
              }}
            >
              <Ionicons name="sparkles" size={18} color={COLORS.primaryDark} />
              <Text style={navigationStyles.modalMenuText}>
                Thiết lập lại chỉ số BMR / TDEE (5 bước)
              </Text>
            </TouchableOpacity>
          ) : null}

          {onOpenChatbot ? (
            <TouchableOpacity
              testID="more-btn-chatbot"
              style={navigationStyles.modalMenuBtn}
              onPress={() => {
                onClose();
                onOpenChatbot();
              }}
            >
              <Ionicons name="chatbubble-ellipses" size={18} color={COLORS.primaryDark} />
              <Text style={navigationStyles.modalMenuText}>
                Mở Trợ Lý Dinh Dưỡng Lâm Sàng (RAG AI)
              </Text>
            </TouchableOpacity>
          ) : null}

          {onNavigateProfile ? (
            <TouchableOpacity
              testID="more-btn-network"
              style={navigationStyles.modalMenuBtn}
              onPress={() => {
                onClose();
                onNavigateProfile();
              }}
            >
              <Ionicons name="server" size={18} color={COLORS.primaryDark} />
              <Text style={navigationStyles.modalMenuText}>
                Cấu hình IP Máy Chủ & Bệnh Lý Nền
              </Text>
            </TouchableOpacity>
          ) : null}

          <TouchableOpacity
            testID="more-btn-close"
            style={navigationStyles.modalCloseBtn}
            onPress={onClose}
          >
            <Text style={navigationStyles.modalCloseBtnText}>Đóng</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useChatbot } from '../../context/ChatbotContext';
import { formatAssistantPlainText } from '../../utils/chatFormatter';
import { chatbotStyles } from '../../styles/chatbot.styles';

export const QUICK_PROMPTS = [
  'Hôm nay tôi đã nạp bao nhiêu calo?',
  'Gợi ý bữa tối lành mạnh',
  'Lên lịch tập gym giảm mỡ tuần này',
  'Món nào cần tránh theo hồ sơ sức khỏe?',
];

export function ChatbotDrawer() {
  const { colors } = useTheme();
  const {
    isDrawerOpen,
    closeDrawer,
    visibleMessages,
    hasMoreOlder,
    loadOlderMessages,
    hasSummary,
    isLoading,
    isStreaming,
    sendQuery,
    resetConversation,
  } = useChatbot();

  const [draft, setDraft] = useState('');
  const scrollRef = useRef(null);

  const handleSend = async () => {
    if (!draft.trim() || isLoading) return;
    const text = draft;
    setDraft('');
    await sendQuery(text);
  };

  return (
    <Modal
      visible={isDrawerOpen}
      transparent
      animationType="slide"
      onRequestClose={closeDrawer}
    >
      <KeyboardAvoidingView
        style={chatbotStyles.drawerBackdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View
          style={[
            chatbotStyles.drawerPanel,
            { backgroundColor: colors.background, borderColor: colors.border },
          ]}
          testID="chatbot-drawer"
        >
          {/* Matte Graphite Clinical Header */}
          <View style={chatbotStyles.drawerHeader}>
            <View style={chatbotStyles.drawerHeaderLeft}>
              <View style={chatbotStyles.drawerAvatar}>
                <Ionicons name="sparkles" size={18} color="#34D399" />
              </View>
              <View style={chatbotStyles.drawerTitleCol}>
                <Text style={chatbotStyles.drawerTitle}>
                  Trợ Lý Dinh Dưỡng AI
                </Text>
                <Text
                  testID="chatbot-status-text"
                  style={chatbotStyles.drawerStatus}
                >
                  {isStreaming
                    ? '● Đang trả lời trực tiếp...'
                    : isLoading
                      ? '● Đang phân tích lâm sàng...'
                      : '● Trực tuyến • Hỗ trợ Dinh dưỡng & Tập luyện'}
                </Text>
              </View>
            </View>

            <View style={chatbotStyles.drawerHeaderActions}>
              <TouchableOpacity
                testID="chatbot-btn-reset"
                style={chatbotStyles.headerIconBtn}
                onPress={resetConversation}
                accessibilityLabel="Làm mới hội thoại"
              >
                <Ionicons name="refresh" size={18} color="#F7F8F6" />
              </TouchableOpacity>
              <TouchableOpacity
                testID="chatbot-btn-close"
                style={chatbotStyles.headerIconBtn}
                onPress={closeDrawer}
                accessibilityLabel="Đóng trợ lý AI"
              >
                <Ionicons name="close" size={20} color="#F7F8F6" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Compressed Summary Indicator */}
          {hasSummary ? (
            <View
              testID="chatbot-summary-banner"
              style={[
                chatbotStyles.summaryBanner,
                {
                  backgroundColor: colors.chatbotSurface,
                  borderBottomColor: colors.border,
                },
              ]}
            >
              <Ionicons
                name="layers-outline"
                size={14}
                color={colors.success}
              />
              <Text
                style={[
                  chatbotStyles.summaryBannerText,
                  { color: colors.success },
                ]}
              >
                Ngữ cảnh hội thoại dài đã được tóm tắt thông minh bởi AI
              </Text>
            </View>
          ) : null}

          {/* Message List */}
          <ScrollView
            ref={scrollRef}
            contentContainerStyle={chatbotStyles.messagesContainer}
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() =>
              scrollRef.current?.scrollToEnd?.({ animated: true })
            }
          >
            {hasMoreOlder ? (
              <TouchableOpacity
                testID="chatbot-btn-load-more"
                style={[
                  chatbotStyles.loadMoreBtn,
                  {
                    backgroundColor: colors.cardMuted,
                    borderColor: colors.border,
                  },
                ]}
                onPress={loadOlderMessages}
              >
                <Text
                  style={[
                    chatbotStyles.loadMoreText,
                    { color: colors.textSecondary },
                  ]}
                >
                  ↑ Tải thêm tin nhắn cũ
                </Text>
              </TouchableOpacity>
            ) : null}

            {visibleMessages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <View
                  key={msg.id}
                  style={
                    isUser
                      ? chatbotStyles.bubbleRowUser
                      : chatbotStyles.bubbleRowAssistant
                  }
                >
                  <View
                    style={
                      isUser
                        ? [
                            chatbotStyles.bubbleUser,
                            { backgroundColor: colors.primary },
                          ]
                        : [
                            chatbotStyles.bubbleAssistant,
                            {
                              backgroundColor: colors.card,
                              borderColor: colors.border,
                            },
                          ]
                    }
                  >
                    <Text
                      style={
                        isUser
                          ? chatbotStyles.bubbleTextUser
                          : [
                              chatbotStyles.bubbleTextAssistant,
                              { color: colors.text },
                            ]
                      }
                    >
                      {isUser ? msg.text : formatAssistantPlainText(msg.text)}
                    </Text>
                  </View>
                  <Text
                    style={[
                      chatbotStyles.bubbleMeta,
                      { color: colors.textLight },
                    ]}
                  >
                    {msg.time}
                  </Text>
                </View>
              );
            })}
          </ScrollView>

          {/* Auto-sized Horizontally Scrollable Quick Prompt Chips */}
          <View
            style={[
              chatbotStyles.quickPromptsBar,
              { backgroundColor: colors.card, borderTopColor: colors.border },
            ]}
          >
            <ScrollView
              testID="chatbot-quick-prompts-scroll"
              horizontal
              showsHorizontalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={chatbotStyles.quickPromptsContent}
            >
              {QUICK_PROMPTS.map((prompt, idx) => (
                <TouchableOpacity
                  key={idx}
                  testID={`chatbot-quick-prompt-${idx}`}
                  style={[
                    chatbotStyles.quickPromptChip,
                    {
                      backgroundColor: colors.background,
                      borderColor: colors.border,
                    },
                  ]}
                  onPress={() => sendQuery(prompt)}
                  disabled={isLoading}
                  activeOpacity={0.75}
                >
                  <Text
                    style={[
                      chatbotStyles.quickPromptText,
                      { color: colors.text },
                    ]}
                  >
                    {prompt}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Input Bar */}
          <View
            style={[
              chatbotStyles.inputBar,
              { backgroundColor: colors.card, borderTopColor: colors.border },
            ]}
          >
            <TextInput
              testID="chatbot-input"
              style={[
                chatbotStyles.textInput,
                { backgroundColor: colors.cardMuted, color: colors.text },
              ]}
              placeholder="Hỏi về calo, thực đơn, tập gym, bệnh lý..."
              placeholderTextColor={colors.textLight}
              value={draft}
              onChangeText={setDraft}
              multiline
            />
            <TouchableOpacity
              testID="chatbot-btn-send"
              style={[
                chatbotStyles.sendBtn,
                { backgroundColor: colors.primary },
                (!draft.trim() || isLoading) && chatbotStyles.sendBtnDisabled,
              ]}
              onPress={handleSend}
              disabled={!draft.trim() || isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Ionicons name="send" size={18} color="#FFFFFF" />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

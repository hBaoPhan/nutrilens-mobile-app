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
import { useChatbot } from '../../context/ChatbotContext';
import { chatbotStyles } from '../../styles/chatbot.styles';
import { COLORS } from '../../styles/theme';

export const QUICK_PROMPTS = [
  'Hôm nay tôi đã nạp bao nhiêu calo?',
  'Gợi ý bữa tối lành mạnh',
  'Lên lịch tập gym giảm mỡ tuần này',
  'Món nào cần tránh theo hồ sơ sức khỏe?',
];

export function ChatbotDrawer() {
  const {
    isDrawerOpen,
    closeDrawer,
    visibleMessages,
    hasMoreOlder,
    loadOlderMessages,
    hasSummary,
    isLoading,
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
        <View style={chatbotStyles.drawerPanel} testID="chatbot-drawer">
          {/* Header */}
          <View style={chatbotStyles.drawerHeader}>
            <View style={chatbotStyles.drawerHeaderLeft}>
              <View style={chatbotStyles.drawerAvatar}>
                <Ionicons name="sparkles" size={20} color={COLORS.textWhite} />
              </View>
              <View style={chatbotStyles.drawerTitleCol}>
                <Text style={chatbotStyles.drawerTitle}>Trợ Lý Dinh Dưỡng AI</Text>
                <Text testID="chatbot-status-text" style={chatbotStyles.drawerStatus}>
                  {isLoading ? '● Đang phân tích lâm sàng...' : '● Trực tuyến • RAG Clinical'}
                </Text>
              </View>
            </View>

            <View style={chatbotStyles.drawerHeaderActions}>
              <TouchableOpacity
                testID="chatbot-btn-reset"
                style={chatbotStyles.headerIconBtn}
                onPress={resetConversation}
              >
                <Ionicons name="refresh" size={18} color={COLORS.textWhite} />
              </TouchableOpacity>
              <TouchableOpacity
                testID="chatbot-btn-close"
                style={chatbotStyles.headerIconBtn}
                onPress={closeDrawer}
              >
                <Ionicons name="close" size={20} color={COLORS.textWhite} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Compressed Summary Indicator */}
          {hasSummary ? (
            <View testID="chatbot-summary-banner" style={chatbotStyles.summaryBanner}>
              <Text style={chatbotStyles.summaryBannerText}>
                🧠 Ngữ cảnh hội thoại dài đã được tóm tắt thông minh bởi AI
              </Text>
            </View>
          ) : null}

          {/* Message List */}
          <ScrollView
            ref={scrollRef}
            contentContainerStyle={chatbotStyles.messagesContainer}
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() => scrollRef.current?.scrollToEnd?.({ animated: true })}
          >
            {hasMoreOlder ? (
              <TouchableOpacity
                testID="chatbot-btn-load-more"
                style={chatbotStyles.loadMoreBtn}
                onPress={loadOlderMessages}
              >
                <Text style={chatbotStyles.loadMoreText}>↑ Tải thêm tin nhắn cũ</Text>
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
                        ? chatbotStyles.bubbleUser
                        : chatbotStyles.bubbleAssistant
                    }
                  >
                    <Text
                      style={
                        isUser
                          ? chatbotStyles.bubbleTextUser
                          : chatbotStyles.bubbleTextAssistant
                      }
                    >
                      {msg.text}
                    </Text>
                  </View>
                  <Text style={chatbotStyles.bubbleMeta}>
                    {msg.time}
                    {!isUser && msg.modelSource ? ` • ${msg.modelSource}` : ''}
                  </Text>
                </View>
              );
            })}
          </ScrollView>

          {/* Auto-sized Horizontally Scrollable Quick Prompt Chips (Unity 7094efb + e49d04a) */}
          <View style={chatbotStyles.quickPromptsBar}>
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
                  style={chatbotStyles.quickPromptChip}
                  onPress={() => sendQuery(prompt)}
                  disabled={isLoading}
                  activeOpacity={0.75}
                >
                  <Text style={chatbotStyles.quickPromptText}>{prompt}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Input Bar */}
          <View style={chatbotStyles.inputBar}>
            <TextInput
              testID="chatbot-input"
              style={chatbotStyles.textInput}
              placeholder="Hỏi về calo, thực đơn, tập gym, bệnh lý..."
              placeholderTextColor={COLORS.textLight}
              value={draft}
              onChangeText={setDraft}
              multiline
            />
            <TouchableOpacity
              testID="chatbot-btn-send"
              style={[
                chatbotStyles.sendBtn,
                (!draft.trim() || isLoading) && chatbotStyles.sendBtnDisabled,
              ]}
              onPress={handleSend}
              disabled={!draft.trim() || isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Ionicons name="send" size={18} color={COLORS.textWhite} />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

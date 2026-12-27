import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react';
import { useAuth } from './AuthContext';
import {
  chatbotService,
  getChatUserKey,
  formatTimeHHMM,
  INITIAL_VISIBLE_CHAT_MESSAGES,
  MAX_CACHED_CHAT_MESSAGES,
} from '../services/chatbotService';

const ChatbotContext = createContext(null);

const WELCOME_MESSAGE = {
  id: 'welcome-msg',
  role: 'assistant',
  text: 'Xin chào! Tôi là Trợ Lý Dinh Dưỡng Lâm Sàng NutriLens. Hãy hỏi tôi về thực đơn hôm nay, lượng calo còn lại, hoặc thực phẩm phù hợp với hồ sơ sức khỏe của bạn.',
  time: '',
  modelSource: 'NutriLens Clinical RAG',
};

export function ChatbotProvider({ children }) {
  const { user, isAuthenticated, subscribeAccountSwitch } = useAuth();

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [conversationId, setConversationId] = useState('');
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_CHAT_MESSAGES);
  const [hasSummary, setHasSummary] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [isSyncingHistory, setIsSyncingHistory] = useState(false);

  const hasSyncedRef = useRef(false);
  const userKey = getChatUserKey(user.username, isAuthenticated);

  const initSessionForCurrentUser = useCallback(async () => {
    hasSyncedRef.current = false;
    setHasSummary(false);
    setVisibleCount(INITIAL_VISIBLE_CHAT_MESSAGES);

    const session = await chatbotService.loadLocalSession(userKey);
    setConversationId(session.conversationId);
    setMessages(
      session.messages.length > 0 ? session.messages : [{ ...WELCOME_MESSAGE, time: formatTimeHHMM() }]
    );
  }, [userKey]);

  // Reset runtime state strictly whenever active account switches or logs out
  useEffect(() => {
    initSessionForCurrentUser();
  }, [initSessionForCurrentUser]);

  useEffect(() => {
    if (!subscribeAccountSwitch) return undefined;
    return subscribeAccountSwitch(() => {
      setIsDrawerOpen(false);
      hasSyncedRef.current = false;
      setHasSummary(false);
      setMessages([{ ...WELCOME_MESSAGE, time: formatTimeHHMM() }]);
    });
  }, [subscribeAccountSwitch]);

  const syncHistoryFromBackend = useCallback(
    async (convId) => {
      if (!isAuthenticated || !convId || isSyncingHistory) return;
      setIsSyncingHistory(true);
      try {
        const res = await chatbotService.fetchHistory(convId, MAX_CACHED_CHAT_MESSAGES);
        hasSyncedRef.current = true;
        setHasSummary(Boolean(res.hasSummary));
        if (res.messages.length > 0) {
          setMessages(res.messages);
          await chatbotService.saveLocalCache(userKey, convId, res.messages);
        }
      } catch (e) {
        console.warn('[NutriLens Chatbot] History sync skipped:', e?.message);
      } finally {
        setIsSyncingHistory(false);
      }
    },
    [isAuthenticated, isSyncingHistory, userKey]
  );

  const openDrawer = useCallback(() => {
    setIsDrawerOpen(true);
    setVisibleCount(INITIAL_VISIBLE_CHAT_MESSAGES);
    if (isAuthenticated && !hasSyncedRef.current && conversationId) {
      syncHistoryFromBackend(conversationId);
    }
  }, [isAuthenticated, conversationId, syncHistoryFromBackend]);

  const closeDrawer = useCallback(() => {
    setIsDrawerOpen(false);
  }, []);

  const loadOlderMessages = useCallback(() => {
    setVisibleCount((prev) => prev + INITIAL_VISIBLE_CHAT_MESSAGES);
  }, []);

  const sendQuery = useCallback(
    async (rawQuery) => {
      const cleanQuery = String(rawQuery || '').trim();
      if (!cleanQuery || isLoading) return;

      const activeConvId = conversationId || (await chatbotService.loadLocalSession(userKey)).conversationId;
      const userMsg = {
        id: `u_${Date.now()}`,
        role: 'user',
        text: cleanQuery,
        time: formatTimeHHMM(),
      };

      const nextList = [...messages.filter((m) => m.id !== 'welcome-msg'), userMsg].slice(
        -MAX_CACHED_CHAT_MESSAGES
      );
      setMessages(nextList);
      await chatbotService.saveLocalCache(userKey, activeConvId, nextList);

      setIsLoading(true);
      setIsStreaming(false);
      const streamMsgId = `a_${Date.now()}`;
      const startTime = formatTimeHHMM();
      let hasAppendedStreamBubble = false;

      const updateStreamBubble = (accumulatedText) => {
        setIsStreaming(true);
        setMessages((prev) => {
          if (!hasAppendedStreamBubble) {
            hasAppendedStreamBubble = true;
            return [
              ...prev,
              {
                id: streamMsgId,
                role: 'assistant',
                text: accumulatedText,
                time: startTime,
              },
            ].slice(-MAX_CACHED_CHAT_MESSAGES);
          }
          return prev.map((m) =>
            m.id === streamMsgId ? { ...m, text: accumulatedText } : m
          );
        });
      };

      try {
        const res = await chatbotService.sendMessageStream(cleanQuery, activeConvId, {
          onMeta: (meta) => {
            if (meta?.conversationId) {
              setConversationId(meta.conversationId);
            }
          },
          onDelta: (_delta, accumulated) => {
            updateStreamBubble(accumulated);
          },
          onReplace: (replacedText) => {
            updateStreamBubble(replacedText);
          },
        });
        const assistantMsg = {
          id: streamMsgId,
          role: 'assistant',
          text: res.reply,
          time: res.time || startTime,
          modelSource: res.modelSource,
        };
        const updatedConvId = res.conversationId || activeConvId;
        setConversationId(updatedConvId);
        const withReply = [...nextList, assistantMsg].slice(-MAX_CACHED_CHAT_MESSAGES);
        setMessages(withReply);
        await chatbotService.saveLocalCache(userKey, updatedConvId, withReply);
      } catch (err) {
        const fallbackMsg = {
          id: `err_${Date.now()}`,
          role: 'assistant',
          text: `Không thể kết nối Trợ Lý AI lúc này (${err?.message || 'lỗi mạng'}). Vui lòng kiểm tra API Gateway tại mục Hồ Sơ.`,
          time: formatTimeHHMM(),
          modelSource: 'Offline Notice',
        };
        const withErr = [...nextList, fallbackMsg].slice(-MAX_CACHED_CHAT_MESSAGES);
        setMessages(withErr);
      } finally {
        setIsStreaming(false);
        setIsLoading(false);
      }
    },
    [conversationId, isLoading, messages, userKey]
  );

  const resetConversation = useCallback(async () => {
    const oldConvId = conversationId;
    if (isAuthenticated && oldConvId) {
      try {
        await chatbotService.deleteHistory(oldConvId);
      } catch (e) {
        console.warn('[NutriLens Chatbot] Delete backend history warning:', e?.message);
      }
    }

    const freshConvId = await chatbotService.clearLocalCache(userKey);
    hasSyncedRef.current = true;
    setConversationId(freshConvId);
    setHasSummary(false);
    setVisibleCount(INITIAL_VISIBLE_CHAT_MESSAGES);
    setMessages([{ ...WELCOME_MESSAGE, time: formatTimeHHMM() }]);
  }, [conversationId, isAuthenticated, userKey]);

  const visibleMessages = messages.slice(-visibleCount);
  const hasMoreOlder = messages.length > visibleCount;

  return (
    <ChatbotContext.Provider
      value={{
        isDrawerOpen,
        openDrawer,
        closeDrawer,
        conversationId,
        messages,
        visibleMessages,
        hasMoreOlder,
        loadOlderMessages,
        hasSummary,
        isLoading,
        isStreaming,
        isSyncingHistory,
        sendQuery,
        resetConversation,
      }}
    >
      {children}
    </ChatbotContext.Provider>
  );
}

export function useChatbot() {
  const ctx = useContext(ChatbotContext);
  if (!ctx) throw new Error('useChatbot must be used within ChatbotProvider');
  return ctx;
}

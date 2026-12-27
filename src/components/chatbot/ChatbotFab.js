import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { chatbotStyles } from '../../styles/chatbot.styles';

export function ChatbotFab({ onPress, visible = true }) {
  if (!visible) return null;

  return (
    <View style={chatbotStyles.fabWrapper}>
      <TouchableOpacity
        testID="chatbot-floating-fab"
        style={chatbotStyles.fabRing}
        onPress={onPress}
        activeOpacity={0.85}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        accessibilityRole="button"
        accessibilityLabel="Mở trợ lý dinh dưỡng AI"
      >
        <View style={chatbotStyles.fabInner}>
          <Ionicons name="sparkles" size={22} color="#F7F8F6" />
        </View>
        <View style={chatbotStyles.fabOnlineDot} />
      </TouchableOpacity>
    </View>
  );
}

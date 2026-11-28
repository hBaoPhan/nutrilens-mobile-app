import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { chatbotStyles } from '../../styles/chatbot.styles';
import { COLORS } from '../../styles/theme';

export function ChatbotFab({ onPress, visible = true }) {
  if (!visible) return null;

  return (
    <View style={chatbotStyles.fabWrapper}>
      <TouchableOpacity
        testID="chatbot-floating-fab"
        style={chatbotStyles.fabRing}
        onPress={onPress}
        activeOpacity={0.85}
      >
        <View style={chatbotStyles.fabInner}>
          <Ionicons name="chatbubble-ellipses" size={24} color={COLORS.textWhite} />
        </View>
        <View style={chatbotStyles.fabOnlineDot} />
      </TouchableOpacity>
    </View>
  );
}

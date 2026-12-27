import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { diaryStyles } from '../../styles/diary.styles';

const TABS = [
  { id: 'ALL', label: 'Tất Cả' },
  { id: 'BREAKFAST', label: 'Bữa Sáng' },
  { id: 'LUNCH', label: 'Bữa Trưa' },
  { id: 'DINNER', label: 'Bữa Tối' },
];

export function MealFilterTabs({ activeFilter, onSelectFilter }) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        diaryStyles.filterContainer,
        { backgroundColor: colors.cardMuted },
      ]}
    >
      {TABS.map((tab) => {
        const isActive = activeFilter === tab.id;
        return (
          <TouchableOpacity
            key={tab.id}
            style={[
              diaryStyles.filterTab,
              isActive && [
                diaryStyles.filterTabActive,
                { backgroundColor: colors.card, borderColor: colors.border },
              ],
            ]}
            onPress={() => onSelectFilter(tab.id)}
            activeOpacity={0.75}
          >
            <Text
              style={[
                diaryStyles.filterTabText,
                { color: isActive ? colors.text : colors.textMuted },
                isActive && diaryStyles.filterTabTextActive,
              ]}
              numberOfLines={1}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

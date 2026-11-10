import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { diaryStyles } from '../../styles/diary.styles';

const TABS = [
  { id: 'ALL', label: 'Tất Cả' },
  { id: 'BREAKFAST', label: 'Bữa Sáng' },
  { id: 'LUNCH', label: 'Bữa Trưa' },
  { id: 'DINNER', label: 'Bữa Tối' },
];

export function MealFilterTabs({ activeFilter, onSelectFilter }) {
  return (
    <View style={diaryStyles.filterContainer}>
      {TABS.map((tab) => {
        const isActive = activeFilter === tab.id;
        return (
          <TouchableOpacity
            key={tab.id}
            style={[
              diaryStyles.filterTab,
              isActive && diaryStyles.filterTabActive,
            ]}
            onPress={() => onSelectFilter(tab.id)}
            activeOpacity={0.7}
          >
            <Text
              style={[
                diaryStyles.filterTabText,
                isActive && diaryStyles.filterTabTextActive,
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

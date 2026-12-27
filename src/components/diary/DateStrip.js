import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { diaryStyles } from '../../styles/diary.styles';

const VN_DAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

export function DateStrip({ selectedDate, onSelectDate }) {
  const { colors } = useTheme();

  const dates = useMemo(() => {
    const list = [];
    const base = new Date();

    for (let i = -7; i <= 6; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);

      const iso = d.toISOString().split('T')[0];
      const dayName = VN_DAYS[d.getDay()];
      const dayNum = d.getDate();
      const isToday = i === 0;

      list.push({ iso, dayName, dayNum, isToday });
    }
    return list;
  }, []);

  return (
    <View style={diaryStyles.dateStripContainer}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={diaryStyles.dateStripContent}
      >
        {dates.map((item) => {
          const isSelected = item.iso === selectedDate;

          return (
            <TouchableOpacity
              key={item.iso}
              style={[
                diaryStyles.dateItem,
                { backgroundColor: colors.card, borderColor: colors.border },
                isSelected && {
                  backgroundColor: colors.surfaceInverse,
                  borderColor: colors.surfaceInverse,
                },
              ]}
              onPress={() => onSelectDate(item.iso)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  diaryStyles.dateItemDayName,
                  {
                    color: isSelected
                      ? colors.textInverseMuted
                      : colors.textMuted,
                  },
                ]}
              >
                {item.dayName}
              </Text>
              <Text
                style={[
                  diaryStyles.dateItemDayNumber,
                  { color: isSelected ? colors.textInverse : colors.text },
                ]}
              >
                {item.dayNum}
              </Text>
              {item.isToday ? (
                <View
                  style={[
                    diaryStyles.todayIndicator,
                    { backgroundColor: colors.primary },
                  ]}
                />
              ) : null}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

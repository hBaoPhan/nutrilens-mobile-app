import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { diaryStyles } from '../../styles/diary.styles';

const VN_DAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

export function DateStrip({ selectedDate, onSelectDate }) {
  // Generate a 14-day window: 7 days ago to 6 days ahead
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
                isSelected && diaryStyles.dateItemSelected,
              ]}
              onPress={() => onSelectDate(item.iso)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  diaryStyles.dateItemDayName,
                  isSelected && diaryStyles.dateItemDayNameSelected,
                ]}
              >
                {item.dayName}
              </Text>
              <Text
                style={[
                  diaryStyles.dateItemDayNumber,
                  isSelected && diaryStyles.dateItemDayNumberSelected,
                ]}
              >
                {item.dayNum}
              </Text>
              {item.isToday && !isSelected && (
                <View style={diaryStyles.todayIndicator} />
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

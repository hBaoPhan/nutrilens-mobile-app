import React, { useState, useMemo, useEffect } from 'react';
import { View, Text, Modal, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import {
  buildCalendarMonthGrid,
  formatMonthTitleVn,
  formatIsoDate,
  getDayGoalStatus,
  DAY_GOAL_STATUS,
} from '../../utils/calendarUtils';
import { diaryStyles } from '../../styles/diary.styles';

const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

export function CalendarDatePickerModal({
  visible,
  selectedDate,
  dailyKcalMap = {},
  dailyGoal = 2000,
  onSelectDate,
  onClose,
}) {
  const { colors } = useTheme();

  const parsed = useMemo(() => {
    const parts = String(selectedDate || '').split('-');
    if (parts.length === 3) {
      return {
        year: parseInt(parts[0], 10),
        month: parseInt(parts[1], 10) - 1,
      };
    }
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  }, [selectedDate]);

  const [viewYear, setViewYear] = useState(parsed.year);
  const [viewMonth, setViewMonth] = useState(parsed.month);

  useEffect(() => {
    if (visible) {
      setViewYear(parsed.year);
      setViewMonth(parsed.month);
    }
  }, [visible, parsed.year, parsed.month]);

  const cells = useMemo(
    () => buildCalendarMonthGrid(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const changeMonth = (delta) => {
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };

  const handleJumpToday = () => {
    const todayIso = formatIsoDate(new Date());
    onSelectDate(todayIso);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={diaryStyles.calendarBackdrop}>
        <View
          style={[
            diaryStyles.calendarCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
          testID="calendar-picker-modal"
        >
          <View style={diaryStyles.calendarHeader}>
            <TouchableOpacity
              testID="calendar-prev-month"
              style={[
                diaryStyles.calendarNavBtn,
                { backgroundColor: colors.cardMuted },
              ]}
              onPress={() => changeMonth(-1)}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            >
              <Ionicons name="chevron-back" size={18} color={colors.text} />
            </TouchableOpacity>

            <Text
              testID="calendar-month-title"
              style={[diaryStyles.calendarTitle, { color: colors.text }]}
            >
              {formatMonthTitleVn(viewYear, viewMonth)}
            </Text>

            <TouchableOpacity
              testID="calendar-next-month"
              style={[
                diaryStyles.calendarNavBtn,
                { backgroundColor: colors.cardMuted },
              ]}
              onPress={() => changeMonth(1)}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            >
              <Ionicons name="chevron-forward" size={18} color={colors.text} />
            </TouchableOpacity>
          </View>

          <View style={diaryStyles.calendarWeekRow}>
            {WEEKDAYS.map((day) => (
              <Text
                key={day}
                style={[diaryStyles.calendarWeekText, { color: colors.textMuted }]}
              >
                {day}
              </Text>
            ))}
          </View>

          <View style={diaryStyles.calendarGrid}>
            {cells.map((cell) => {
              if (cell.empty) {
                return <View key={cell.key} style={diaryStyles.calendarCell} />;
              }

              const isSelected = cell.iso === selectedDate;
              const status = getDayGoalStatus(
                dailyKcalMap[cell.iso] || 0,
                dailyGoal
              );
              const dotColor =
                status === DAY_GOAL_STATUS.ACHIEVED
                  ? colors.goalAchieved
                  : status === DAY_GOAL_STATUS.WARNING
                    ? colors.goalWarning
                    : 'transparent';

              return (
                <TouchableOpacity
                  key={cell.key}
                  testID={`calendar-day-${cell.iso}`}
                  style={[
                    diaryStyles.calendarCell,
                    cell.isToday && {
                      borderWidth: 1.5,
                      borderColor: colors.primary,
                    },
                    isSelected && { backgroundColor: colors.surfaceInverse },
                  ]}
                  onPress={() => {
                    onSelectDate(cell.iso);
                    onClose();
                  }}
                >
                  <Text
                    style={[
                      diaryStyles.calendarCellText,
                      { color: isSelected ? colors.textInverse : colors.text },
                    ]}
                  >
                    {cell.dayNum}
                  </Text>
                  <View
                    style={[
                      diaryStyles.calendarGoalDot,
                      {
                        backgroundColor: isSelected ? colors.primary : dotColor,
                      },
                    ]}
                  />
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={diaryStyles.calendarLegendRow}>
            <View style={diaryStyles.calendarLegendItem}>
              <View
                style={[
                  diaryStyles.calendarGoalDot,
                  { backgroundColor: colors.goalAchieved },
                ]}
              />
              <Text
                style={[
                  diaryStyles.calendarLegendText,
                  { color: colors.textMuted },
                ]}
              >
                Đạt mục tiêu
              </Text>
            </View>
            <View style={diaryStyles.calendarLegendItem}>
              <View
                style={[
                  diaryStyles.calendarGoalDot,
                  { backgroundColor: colors.goalWarning },
                ]}
              />
              <Text
                style={[
                  diaryStyles.calendarLegendText,
                  { color: colors.textMuted },
                ]}
              >
                Vượt calo
              </Text>
            </View>
          </View>

          <View style={diaryStyles.calendarFooterRow}>
            <TouchableOpacity
              testID="calendar-btn-today"
              style={[
                diaryStyles.calendarSecondaryBtn,
                { backgroundColor: colors.cardMuted },
              ]}
              onPress={handleJumpToday}
            >
              <Text
                style={[
                  diaryStyles.calendarSecondaryBtnText,
                  { color: colors.textSecondary },
                ]}
              >
                Hôm Nay
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              testID="calendar-btn-close"
              style={[
                diaryStyles.calendarPrimaryBtn,
                { backgroundColor: colors.surfaceInverse },
              ]}
              onPress={onClose}
            >
              <Text
                style={[
                  diaryStyles.calendarPrimaryBtnText,
                  { color: colors.textInverse },
                ]}
              >
                Đóng
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

import React, { useState, useMemo, useEffect } from 'react';
import { View, Text, Modal, TouchableOpacity } from 'react-native';
import {
  buildCalendarMonthGrid,
  formatMonthTitleVn,
  formatIsoDate,
  getDayGoalStatus,
  DAY_GOAL_STATUS,
} from '../../utils/calendarUtils';
import { diaryStyles } from '../../styles/diary.styles';
import { COLORS } from '../../styles/theme';

const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

export function CalendarDatePickerModal({
  visible,
  selectedDate,
  dailyKcalMap = {},
  dailyGoal = 2000,
  onSelectDate,
  onClose,
}) {
  const parsed = useMemo(() => {
    const parts = String(selectedDate || '').split('-');
    if (parts.length === 3) {
      return { year: parseInt(parts[0], 10), month: parseInt(parts[1], 10) - 1 };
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
        <View style={diaryStyles.calendarCard} testID="calendar-picker-modal">
          {/* Header */}
          <View style={diaryStyles.calendarHeader}>
            <TouchableOpacity
              testID="calendar-prev-month"
              style={diaryStyles.calendarNavBtn}
              onPress={() => changeMonth(-1)}
            >
              <Text style={diaryStyles.calendarNavBtnText}>‹</Text>
            </TouchableOpacity>

            <Text testID="calendar-month-title" style={diaryStyles.calendarTitle}>
              {formatMonthTitleVn(viewYear, viewMonth)}
            </Text>

            <TouchableOpacity
              testID="calendar-next-month"
              style={diaryStyles.calendarNavBtn}
              onPress={() => changeMonth(1)}
            >
              <Text style={diaryStyles.calendarNavBtnText}>›</Text>
            </TouchableOpacity>
          </View>

          {/* Weekday labels */}
          <View style={diaryStyles.calendarWeekRow}>
            {WEEKDAYS.map((day) => (
              <Text key={day} style={diaryStyles.calendarWeekText}>
                {day}
              </Text>
            ))}
          </View>

          {/* Days grid */}
          <View style={diaryStyles.calendarGrid}>
            {cells.map((cell) => {
              if (cell.empty) {
                return <View key={cell.key} style={diaryStyles.calendarCell} />;
              }

              const isSelected = cell.iso === selectedDate;
              const status = getDayGoalStatus(dailyKcalMap[cell.iso] || 0, dailyGoal);
              const dotColor =
                status === DAY_GOAL_STATUS.ACHIEVED
                  ? COLORS.goalAchieved
                  : status === DAY_GOAL_STATUS.WARNING
                    ? COLORS.goalWarning
                    : 'transparent';

              return (
                <TouchableOpacity
                  key={cell.key}
                  testID={`calendar-day-${cell.iso}`}
                  style={[
                    diaryStyles.calendarCell,
                    cell.isToday && diaryStyles.calendarCellToday,
                    isSelected && diaryStyles.calendarCellSelected,
                  ]}
                  onPress={() => {
                    onSelectDate(cell.iso);
                    onClose();
                  }}
                >
                  <Text
                    style={[
                      diaryStyles.calendarCellText,
                      isSelected && diaryStyles.calendarCellTextSelected,
                    ]}
                  >
                    {cell.dayNum}
                  </Text>
                  <View
                    style={[
                      diaryStyles.calendarGoalDot,
                      { backgroundColor: isSelected ? COLORS.textWhite : dotColor },
                    ]}
                  />
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Legend */}
          <View style={diaryStyles.calendarLegendRow}>
            <View style={diaryStyles.calendarLegendItem}>
              <View
                style={[
                  diaryStyles.calendarGoalDot,
                  { backgroundColor: COLORS.goalAchieved },
                ]}
              />
              <Text style={diaryStyles.calendarLegendText}>Đạt mục tiêu</Text>
            </View>
            <View style={diaryStyles.calendarLegendItem}>
              <View
                style={[
                  diaryStyles.calendarGoalDot,
                  { backgroundColor: COLORS.goalWarning },
                ]}
              />
              <Text style={diaryStyles.calendarLegendText}>Vượt calo</Text>
            </View>
          </View>

          {/* Footer actions */}
          <View style={diaryStyles.calendarFooterRow}>
            <TouchableOpacity
              testID="calendar-btn-today"
              style={diaryStyles.calendarSecondaryBtn}
              onPress={handleJumpToday}
            >
              <Text style={diaryStyles.calendarSecondaryBtnText}>Hôm Nay</Text>
            </TouchableOpacity>

            <TouchableOpacity
              testID="calendar-btn-close"
              style={diaryStyles.calendarPrimaryBtn}
              onPress={onClose}
            >
              <Text style={diaryStyles.calendarPrimaryBtnText}>Đóng</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

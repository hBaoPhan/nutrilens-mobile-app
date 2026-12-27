import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { diaryStyles } from '../../styles/diary.styles';

const MEAL_OPTIONS = [
  { id: 'BREAKFAST', label: 'Bữa Sáng' },
  { id: 'LUNCH', label: 'Bữa Trưa' },
  { id: 'DINNER', label: 'Bữa Tối' },
];

const SCALE_OPTIONS = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0];

export function MealLogEditModal({
  visible,
  mealLog,
  onSave,
  onDelete,
  onClose,
}) {
  const { colors } = useTheme();
  const [mealType, setMealType] = useState('LUNCH');
  const [portionScale, setPortionScale] = useState(1.0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (visible && mealLog) {
      const normalized = String(mealLog.mealType || 'LUNCH').toUpperCase();
      setMealType(
        ['BREAKFAST', 'LUNCH', 'DINNER'].includes(normalized)
          ? normalized
          : 'LUNCH'
      );
      setPortionScale(1.0);
    }
  }, [visible, mealLog]);

  if (!mealLog) return null;

  const previewKcal = Math.round(
    (parseFloat(mealLog.totalKcal) || 0) * portionScale
  );

  const handleSave = async () => {
    setIsSubmitting(true);
    try {
      await onSave(mealLog.id, { mealType, portionScale });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setIsSubmitting(true);
    try {
      await onDelete(mealLog.id);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={diaryStyles.modalBackdrop}>
        <View
          style={[
            diaryStyles.modalContent,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
          testID="meal-edit-modal"
        >
          <Text style={[diaryStyles.modalTitle, { color: colors.text }]}>
            Chỉnh Sửa Bữa Ăn
          </Text>
          <Text
            testID="meal-edit-preview-kcal"
            style={[diaryStyles.modalSubtitle, { color: colors.textMuted }]}
          >
            Dự kiến sau chỉnh sửa: {previewKcal} kcal
          </Text>

          <Text style={[diaryStyles.portionLabel, { color: colors.textSecondary }]}>
            Đổi phân loại bữa ăn:
          </Text>
          <View style={diaryStyles.editMealTypeRow}>
            {MEAL_OPTIONS.map((m) => {
              const active = mealType === m.id;
              return (
                <TouchableOpacity
                  key={m.id}
                  testID={`edit-meal-type-${m.id}`}
                  style={[
                    diaryStyles.portionBtn,
                    { backgroundColor: colors.card, borderColor: colors.border },
                    active && {
                      backgroundColor: colors.primary,
                      borderColor: colors.primary,
                    },
                  ]}
                  onPress={() => setMealType(m.id)}
                >
                  <Text
                    style={[
                      diaryStyles.portionBtnText,
                      {
                        color: active ? colors.textWhite : colors.textSecondary,
                      },
                    ]}
                  >
                    {m.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View
            style={[
              diaryStyles.portionSliderContainer,
              { backgroundColor: colors.cardMuted },
            ]}
          >
            <View style={diaryStyles.portionLabelRow}>
              <Text
                style={[diaryStyles.portionLabel, { color: colors.textSecondary }]}
              >
                Hệ số khẩu phần
              </Text>
              <Text style={[diaryStyles.portionValue, { color: colors.primary }]}>
                {Math.round(portionScale * 100)}%
              </Text>
            </View>
            <View style={diaryStyles.portionButtonsRow}>
              {SCALE_OPTIONS.map((ratio) => {
                const active = portionScale === ratio;
                return (
                  <TouchableOpacity
                    key={ratio}
                    testID={`edit-scale-${Math.round(ratio * 100)}`}
                    style={[
                      diaryStyles.portionBtn,
                      {
                        backgroundColor: colors.card,
                        borderColor: colors.border,
                      },
                      active && {
                        backgroundColor: colors.surfaceInverse,
                        borderColor: colors.surfaceInverse,
                      },
                    ]}
                    onPress={() => setPortionScale(ratio)}
                  >
                    <Text
                      style={[
                        diaryStyles.portionBtnText,
                        {
                          color: active
                            ? colors.textInverse
                            : colors.textSecondary,
                        },
                      ]}
                    >
                      {ratio}x
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={diaryStyles.editActionsRow}>
            <TouchableOpacity
              testID="btn-edit-delete-meal"
              style={[
                diaryStyles.editDeleteBtn,
                { backgroundColor: colors.dangerLight },
              ]}
              onPress={handleDelete}
              disabled={isSubmitting}
            >
              <Text style={[diaryStyles.editDeleteBtnText, { color: colors.danger }]}>
                Xóa Bữa
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              testID="btn-edit-save-meal"
              style={[
                diaryStyles.editSaveBtn,
                { backgroundColor: colors.success },
              ]}
              onPress={handleSave}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={diaryStyles.editSaveBtnText}>Lưu Thay Đổi</Text>
              )}
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            testID="btn-edit-cancel"
            style={diaryStyles.editCancelBtn}
            onPress={onClose}
          >
            <Text
              style={[diaryStyles.editCancelBtnText, { color: colors.textMuted }]}
            >
              Đóng
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import {
  calculateBMI,
  getBmiCategory,
  calculateBMR,
  calculateTDEE,
  calculateDailyCalorieTarget,
  calculateDailyMacroTargets,
  calculateDailyWaterGoalMl,
} from '../../utils/biometricsCalculator';
import { wizardStyles } from '../../styles/wizard.styles';

const STEP_HEADERS = {
  1: 'Bước 1 / 4 • Giới tính & Tuổi',
  2: 'Bước 2 / 4 • Chiều cao',
  3: 'Bước 3 / 4 • Cân nặng',
  4: 'Bước 4 / 4 • Mục tiêu & Vận động',
  5: 'Hoàn tất • Hồ sơ y khoa cá nhân',
};

const GOAL_CARDS = [
  {
    key: 'LOSE_WEIGHT',
    icon: 'flame-outline',
    title: 'Giảm Cân An Toàn',
    sub: 'Thâm hụt 500 kcal/ngày • Bảo toàn cơ nạc',
  },
  {
    key: 'MAINTAIN',
    icon: 'analytics-outline',
    title: 'Duy Trì Cân Nặng',
    sub: 'Cân bằng TDEE • Ổn định thể trạng lâu dài',
  },
  {
    key: 'GAIN_WEIGHT',
    icon: 'barbell-outline',
    title: 'Tăng Cân / Tăng Cơ',
    sub: 'Dư thừa +300 kcal/ngày • Tăng tổng hợp đạm',
  },
];

const ACTIVITY_PILLS = [
  { key: 'SEDENTARY', title: 'Ít', sub: 'Văn phòng' },
  { key: 'LIGHT', title: 'Nhẹ', sub: '1-3 buổi' },
  { key: 'MODERATE', title: 'Vừa', sub: '3-5 buổi' },
  { key: 'ACTIVE', title: 'Nặng', sub: '6-7 buổi' },
];

const AGE_PRESETS = [18, 22, 25, 30, 35, 45];
const HEIGHT_PRESETS = [155, 160, 165, 170, 175, 180];
const WEIGHT_PRESETS = [48, 55, 62, 68, 75, 85];
const CALIBRATION_TICKS = [0, 1, 2, 3, 4, 5, 6, 7, 8];

export function BiometricsWizardModal({ visible, onClose, onCompleted }) {
  const { colors } = useTheme();
  const { user, isAuthenticated, updateProfile } = useAuth();

  const [step, setStep] = useState(1);
  const [gender, setGender] = useState('MALE');
  const [age, setAge] = useState(25);
  const [heightCm, setHeightCm] = useState(170);
  const [weightKg, setWeightKg] = useState(65);
  const [fitnessGoal, setFitnessGoal] = useState('MAINTAIN');
  const [activityLevel, setActivityLevel] = useState('SEDENTARY');
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState('');

  useEffect(() => {
    if (visible) {
      setStep(1);
      setGender(user.gender || 'MALE');
      setAge(user.age >= 10 && user.age <= 120 ? user.age : 25);
      setHeightCm(user.heightCm >= 80 && user.heightCm <= 250 ? user.heightCm : 170);
      setWeightKg(user.weightKg >= 30 && user.weightKg <= 250 ? user.weightKg : 65);
      setFitnessGoal(user.fitnessGoal || 'MAINTAIN');
      setActivityLevel(user.activityLevel || 'SEDENTARY');
      setSyncError('');
    }
    // Only reset draft fields when the modal opens, never mid-flow after profile sync
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const metrics = useMemo(() => {
    const bmi = calculateBMI(weightKg, heightCm);
    const bmiCat = getBmiCategory(bmi);
    const bmr = calculateBMR(weightKg, heightCm, age, gender);
    const tdee = calculateTDEE(weightKg, heightCm, age, gender, activityLevel);
    const calTarget = calculateDailyCalorieTarget(
      weightKg,
      heightCm,
      age,
      gender,
      activityLevel,
      fitnessGoal
    );
    const macros = calculateDailyMacroTargets({
      dailyGoalKcal: calTarget,
      weightKg,
      activityLevel,
      fitnessGoal,
      healthConditionsCsv: user.healthConditions || '',
    });
    const waterGoalMl = calculateDailyWaterGoalMl(weightKg, activityLevel);

    return { bmi, bmiCat, bmr, tdee, calTarget, macros, waterGoalMl };
  }, [weightKg, heightCm, age, gender, activityLevel, fitnessGoal, user.healthConditions]);

  const bmiAccentColor = useMemo(() => {
    if (metrics.bmi < 18.5) return colors.water;
    if (metrics.bmi < 23.0) return colors.success;
    if (metrics.bmi < 25.0) return colors.accent;
    return colors.danger;
  }, [metrics.bmi, colors]);

  const handleFinishStep4 = async () => {
    setSyncError('');
    if (isAuthenticated) {
      setIsSyncing(true);
      try {
        await updateProfile({
          weightKg,
          heightCm,
          dailyCalorieGoal: metrics.calTarget,
          gender,
          age,
          activityLevel,
          fitnessGoal,
          healthConditions: user.healthConditions || '',
          allergies: user.allergies || '',
        });
      } catch (err) {
        setSyncError(err?.message || 'Chưa đồng bộ được máy chủ, đã lưu tạm chỉ số.');
      } finally {
        setIsSyncing(false);
      }
    }
    setStep(5);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <SafeAreaView
        style={[wizardStyles.safeScreen, { backgroundColor: colors.background }]}
      >
        <View style={wizardStyles.screenShell} testID="wizard-modal-card">
          {/* Header & Calibrated 4-Segment Progress */}
          <View style={wizardStyles.headerArea}>
            <View style={wizardStyles.topBar}>
              <View
                style={[
                  wizardStyles.stepPill,
                  {
                    backgroundColor:
                      step === 5 ? colors.successBg : colors.primarySoft,
                  },
                ]}
              >
                <Ionicons
                  name={step === 5 ? 'checkmark-circle' : 'sparkles-outline'}
                  size={14}
                  color={step === 5 ? colors.success : colors.primary}
                />
                <Text
                  testID="wizard-step-pill"
                  style={[
                    wizardStyles.stepPillText,
                    { color: step === 5 ? colors.success : colors.primary },
                  ]}
                >
                  {STEP_HEADERS[step]}
                </Text>
              </View>

              <TouchableOpacity
                testID="wizard-btn-close"
                style={[
                  wizardStyles.closeBtn,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
                onPress={onClose}
                activeOpacity={0.7}
                accessibilityLabel="Đóng thiết lập"
              >
                <Ionicons name="close" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={wizardStyles.segmentsRow}>
              {[1, 2, 3, 4].map((seg) => {
                const isDone = step > seg || step === 5;
                const isCurrent = step === seg;
                return (
                  <View
                    key={seg}
                    style={[
                      wizardStyles.segmentTrack,
                      { backgroundColor: colors.border },
                      isCurrent && { backgroundColor: colors.primary },
                      isDone && { backgroundColor: colors.success },
                    ]}
                  />
                );
              })}
            </View>
          </View>

          {/* Main Scrollable Step Content */}
          <ScrollView
            contentContainerStyle={wizardStyles.scrollBody}
            showsVerticalScrollIndicator={false}
          >
            {/* STEP 1: GENDER & AGE */}
            {step === 1 && (
              <View>
                <Text style={[wizardStyles.stepEyebrow, { color: colors.primary }]}>
                  Thông tin sinh học
                </Text>
                <Text style={[wizardStyles.stepTitle, { color: colors.text }]}>
                  Giới tính & độ tuổi của bạn?
                </Text>
                <Text style={[wizardStyles.stepSubtitle, { color: colors.textMuted }]}>
                  Dùng cho phương trình y khoa Mifflin-St Jeor để tính năng lượng chuyển hóa cơ bản (BMR).
                </Text>

                <View style={wizardStyles.genderRow}>
                  {[
                    { key: 'MALE', icon: 'male', label: 'Nam' },
                    { key: 'FEMALE', icon: 'female', label: 'Nữ' },
                  ].map((g) => {
                    const active = gender === g.key;
                    return (
                      <TouchableOpacity
                        key={g.key}
                        testID={`wizard-gender-${g.key}`}
                        style={[
                          wizardStyles.genderCard,
                          {
                            backgroundColor: active
                              ? colors.primarySoft
                              : colors.card,
                            borderColor: active ? colors.primary : colors.border,
                          },
                        ]}
                        onPress={() => setGender(g.key)}
                        activeOpacity={0.8}
                      >
                        {active ? (
                          <View style={wizardStyles.genderCheckBadge}>
                            <Ionicons
                              name="checkmark-circle"
                              size={20}
                              color={colors.primary}
                            />
                          </View>
                        ) : null}
                        <View
                          style={[
                            wizardStyles.genderIconCircle,
                            {
                              backgroundColor: active
                                ? colors.primary
                                : colors.cardMuted,
                            },
                          ]}
                        >
                          <Ionicons
                            name={g.icon}
                            size={26}
                            color={active ? '#FFFFFF' : colors.textSecondary}
                          />
                        </View>
                        <Text
                          style={[
                            wizardStyles.genderLabel,
                            { color: active ? colors.primary : colors.text },
                          ]}
                        >
                          {g.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <View
                  style={[
                    wizardStyles.instrumentCard,
                    { backgroundColor: colors.card, borderColor: colors.border },
                  ]}
                >
                  <Text
                    style={[
                      wizardStyles.instrumentLabel,
                      { color: colors.textMuted },
                    ]}
                  >
                    Độ tuổi hiện tại
                  </Text>
                  <View style={wizardStyles.instrumentValueRow}>
                    <Text
                      testID="wizard-age-value"
                      style={[wizardStyles.stepperBigValue, { color: colors.text }]}
                    >
                      {age}
                    </Text>
                    <Text
                      style={[wizardStyles.stepperUnit, { color: colors.textMuted }]}
                    >
                      tuổi
                    </Text>
                  </View>

                  <View style={wizardStyles.calibrationTicksRow}>
                    {CALIBRATION_TICKS.map((idx) => (
                      <View
                        key={idx}
                        style={[
                          idx === 4
                            ? wizardStyles.calibrationTickMajor
                            : wizardStyles.calibrationTickMinor,
                          {
                            backgroundColor:
                              idx === 4 ? colors.primary : colors.border,
                          },
                        ]}
                      />
                    ))}
                  </View>

                  <View style={wizardStyles.stepperControls}>
                    <TouchableOpacity
                      style={[
                        wizardStyles.stepperBtn,
                        {
                          backgroundColor: colors.cardMuted,
                          borderColor: colors.border,
                        },
                      ]}
                      onPress={() => setAge((v) => Math.max(10, v - 5))}
                    >
                      <Text
                        style={[wizardStyles.stepperBtnText, { color: colors.text }]}
                      >
                        −5
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      testID="wizard-age-minus"
                      style={[
                        wizardStyles.stepperBtn,
                        {
                          backgroundColor: colors.cardMuted,
                          borderColor: colors.border,
                        },
                      ]}
                      onPress={() => setAge((v) => Math.max(10, v - 1))}
                    >
                      <Text
                        style={[wizardStyles.stepperBtnText, { color: colors.text }]}
                      >
                        −1
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      testID="wizard-age-plus"
                      style={[
                        wizardStyles.stepperBtn,
                        {
                          backgroundColor: colors.surfaceInverse,
                          borderColor: colors.surfaceInverse,
                        },
                      ]}
                      onPress={() => setAge((v) => Math.min(120, v + 1))}
                    >
                      <Text
                        style={[
                          wizardStyles.stepperBtnText,
                          { color: colors.textInverse },
                        ]}
                      >
                        +1
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        wizardStyles.stepperBtn,
                        {
                          backgroundColor: colors.cardMuted,
                          borderColor: colors.border,
                        },
                      ]}
                      onPress={() => setAge((v) => Math.min(120, v + 5))}
                    >
                      <Text
                        style={[wizardStyles.stepperBtnText, { color: colors.text }]}
                      >
                        +5
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <Text
                  style={[wizardStyles.presetsHeader, { color: colors.textMuted }]}
                >
                  Chọn nhanh độ tuổi
                </Text>
                <View style={wizardStyles.quickPresetsRow}>
                  {AGE_PRESETS.map((preset) => {
                    const active = age === preset;
                    return (
                      <TouchableOpacity
                        key={preset}
                        style={[
                          wizardStyles.presetChip,
                          {
                            backgroundColor: active
                              ? colors.surfaceInverse
                              : colors.card,
                            borderColor: active
                              ? colors.surfaceInverse
                              : colors.border,
                          },
                        ]}
                        onPress={() => setAge(preset)}
                      >
                        <Text
                          style={[
                            wizardStyles.presetChipText,
                            {
                              color: active
                                ? colors.textInverse
                                : colors.textSecondary,
                            },
                          ]}
                        >
                          {preset} tuổi
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            )}

            {/* STEP 2: HEIGHT */}
            {step === 2 && (
              <View>
                <Text style={[wizardStyles.stepEyebrow, { color: colors.primary }]}>
                  Chỉ số nhân trắc
                </Text>
                <Text style={[wizardStyles.stepTitle, { color: colors.text }]}>
                  Chiều cao hiện tại của bạn?
                </Text>
                <Text style={[wizardStyles.stepSubtitle, { color: colors.textMuted }]}>
                  Kết hợp với cân nặng để xác định chính xác chỉ số khối cơ thể (BMI).
                </Text>

                <View
                  style={[
                    wizardStyles.instrumentCard,
                    { backgroundColor: colors.card, borderColor: colors.border },
                  ]}
                >
                  <Text
                    style={[
                      wizardStyles.instrumentLabel,
                      { color: colors.textMuted },
                    ]}
                  >
                    Chiều cao (cm)
                  </Text>
                  <View style={wizardStyles.instrumentValueRow}>
                    <Text
                      testID="wizard-height-value"
                      style={[wizardStyles.stepperBigValue, { color: colors.text }]}
                    >
                      {heightCm}
                    </Text>
                    <Text
                      style={[wizardStyles.stepperUnit, { color: colors.textMuted }]}
                    >
                      cm
                    </Text>
                  </View>

                  <View style={wizardStyles.calibrationTicksRow}>
                    {CALIBRATION_TICKS.map((idx) => (
                      <View
                        key={idx}
                        style={[
                          idx === 4
                            ? wizardStyles.calibrationTickMajor
                            : wizardStyles.calibrationTickMinor,
                          {
                            backgroundColor:
                              idx === 4 ? colors.primary : colors.border,
                          },
                        ]}
                      />
                    ))}
                  </View>

                  <View style={wizardStyles.stepperControls}>
                    <TouchableOpacity
                      style={[
                        wizardStyles.stepperBtn,
                        {
                          backgroundColor: colors.cardMuted,
                          borderColor: colors.border,
                        },
                      ]}
                      onPress={() => setHeightCm((v) => Math.max(80, v - 5))}
                    >
                      <Text
                        style={[wizardStyles.stepperBtnText, { color: colors.text }]}
                      >
                        −5
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        wizardStyles.stepperBtn,
                        {
                          backgroundColor: colors.cardMuted,
                          borderColor: colors.border,
                        },
                      ]}
                      onPress={() => setHeightCm((v) => Math.max(80, v - 1))}
                    >
                      <Text
                        style={[wizardStyles.stepperBtnText, { color: colors.text }]}
                      >
                        −1
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      testID="wizard-height-plus"
                      style={[
                        wizardStyles.stepperBtn,
                        {
                          backgroundColor: colors.surfaceInverse,
                          borderColor: colors.surfaceInverse,
                        },
                      ]}
                      onPress={() => setHeightCm((v) => Math.min(250, v + 1))}
                    >
                      <Text
                        style={[
                          wizardStyles.stepperBtnText,
                          { color: colors.textInverse },
                        ]}
                      >
                        +1
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        wizardStyles.stepperBtn,
                        {
                          backgroundColor: colors.cardMuted,
                          borderColor: colors.border,
                        },
                      ]}
                      onPress={() => setHeightCm((v) => Math.min(250, v + 5))}
                    >
                      <Text
                        style={[wizardStyles.stepperBtnText, { color: colors.text }]}
                      >
                        +5
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <Text
                  style={[wizardStyles.presetsHeader, { color: colors.textMuted }]}
                >
                  Mốc chiều cao phổ biến
                </Text>
                <View style={wizardStyles.quickPresetsRow}>
                  {HEIGHT_PRESETS.map((preset) => {
                    const active = heightCm === preset;
                    return (
                      <TouchableOpacity
                        key={preset}
                        style={[
                          wizardStyles.presetChip,
                          {
                            backgroundColor: active
                              ? colors.surfaceInverse
                              : colors.card,
                            borderColor: active
                              ? colors.surfaceInverse
                              : colors.border,
                          },
                        ]}
                        onPress={() => setHeightCm(preset)}
                      >
                        <Text
                          style={[
                            wizardStyles.presetChipText,
                            {
                              color: active
                                ? colors.textInverse
                                : colors.textSecondary,
                            },
                          ]}
                        >
                          {preset} cm
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            )}

            {/* STEP 3: WEIGHT */}
            {step === 3 && (
              <View>
                <Text style={[wizardStyles.stepEyebrow, { color: colors.primary }]}>
                  Định lượng thể trạng
                </Text>
                <Text style={[wizardStyles.stepTitle, { color: colors.text }]}>
                  Cân nặng hiện tại của bạn?
                </Text>
                <Text style={[wizardStyles.stepSubtitle, { color: colors.textMuted }]}>
                  Dùng làm mốc tính khẩu phần đạm (g/kg) và nhu cầu nước hằng ngày.
                </Text>

                <View
                  style={[
                    wizardStyles.instrumentCard,
                    { backgroundColor: colors.card, borderColor: colors.border },
                  ]}
                >
                  <Text
                    style={[
                      wizardStyles.instrumentLabel,
                      { color: colors.textMuted },
                    ]}
                  >
                    Cân nặng (kg)
                  </Text>
                  <View style={wizardStyles.instrumentValueRow}>
                    <Text
                      testID="wizard-weight-value"
                      style={[wizardStyles.stepperBigValue, { color: colors.text }]}
                    >
                      {weightKg}
                    </Text>
                    <Text
                      style={[wizardStyles.stepperUnit, { color: colors.textMuted }]}
                    >
                      kg
                    </Text>
                  </View>

                  <View style={wizardStyles.calibrationTicksRow}>
                    {CALIBRATION_TICKS.map((idx) => (
                      <View
                        key={idx}
                        style={[
                          idx === 4
                            ? wizardStyles.calibrationTickMajor
                            : wizardStyles.calibrationTickMinor,
                          {
                            backgroundColor:
                              idx === 4 ? colors.primary : colors.border,
                          },
                        ]}
                      />
                    ))}
                  </View>

                  <View style={wizardStyles.stepperControls}>
                    <TouchableOpacity
                      style={[
                        wizardStyles.stepperBtn,
                        {
                          backgroundColor: colors.cardMuted,
                          borderColor: colors.border,
                        },
                      ]}
                      onPress={() => setWeightKg((v) => Math.max(30, v - 5))}
                    >
                      <Text
                        style={[wizardStyles.stepperBtnText, { color: colors.text }]}
                      >
                        −5
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        wizardStyles.stepperBtn,
                        {
                          backgroundColor: colors.cardMuted,
                          borderColor: colors.border,
                        },
                      ]}
                      onPress={() => setWeightKg((v) => Math.max(30, v - 1))}
                    >
                      <Text
                        style={[wizardStyles.stepperBtnText, { color: colors.text }]}
                      >
                        −1
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      testID="wizard-weight-plus"
                      style={[
                        wizardStyles.stepperBtn,
                        {
                          backgroundColor: colors.surfaceInverse,
                          borderColor: colors.surfaceInverse,
                        },
                      ]}
                      onPress={() => setWeightKg((v) => Math.min(250, v + 1))}
                    >
                      <Text
                        style={[
                          wizardStyles.stepperBtnText,
                          { color: colors.textInverse },
                        ]}
                      >
                        +1
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        wizardStyles.stepperBtn,
                        {
                          backgroundColor: colors.cardMuted,
                          borderColor: colors.border,
                        },
                      ]}
                      onPress={() => setWeightKg((v) => Math.min(250, v + 5))}
                    >
                      <Text
                        style={[wizardStyles.stepperBtnText, { color: colors.text }]}
                      >
                        +5
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <View
                  style={[
                    wizardStyles.bmiPreviewPill,
                    { backgroundColor: colors.card, borderColor: colors.border },
                  ]}
                >
                  <Ionicons
                    name="pulse-outline"
                    size={17}
                    color={bmiAccentColor}
                  />
                  <Text
                    style={[
                      wizardStyles.bmiPreviewText,
                      { color: colors.text },
                    ]}
                  >
                    BMI ước tính:{' '}
                    <Text style={{ color: bmiAccentColor }}>
                      {metrics.bmi} • {metrics.bmiCat}
                    </Text>
                  </Text>
                </View>

                <Text
                  style={[wizardStyles.presetsHeader, { color: colors.textMuted }]}
                >
                  Chọn nhanh cân nặng
                </Text>
                <View style={wizardStyles.quickPresetsRow}>
                  {WEIGHT_PRESETS.map((preset) => {
                    const active = weightKg === preset;
                    return (
                      <TouchableOpacity
                        key={preset}
                        style={[
                          wizardStyles.presetChip,
                          {
                            backgroundColor: active
                              ? colors.surfaceInverse
                              : colors.card,
                            borderColor: active
                              ? colors.surfaceInverse
                              : colors.border,
                          },
                        ]}
                        onPress={() => setWeightKg(preset)}
                      >
                        <Text
                          style={[
                            wizardStyles.presetChipText,
                            {
                              color: active
                                ? colors.textInverse
                                : colors.textSecondary,
                            },
                          ]}
                        >
                          {preset} kg
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            )}

            {/* STEP 4: GOAL & ACTIVITY */}
            {step === 4 && (
              <View>
                <Text style={[wizardStyles.stepEyebrow, { color: colors.primary }]}>
                  Lộ trình cá nhân hóa
                </Text>
                <Text style={[wizardStyles.stepTitle, { color: colors.text }]}>
                  Mục tiêu & mức vận động
                </Text>
                <Text style={[wizardStyles.stepSubtitle, { color: colors.textMuted }]}>
                  NutriLens sẽ tự tính mục tiêu calo, tỷ lệ đạm – tinh bột – chất béo và lượng nước tối ưu.
                </Text>

                <Text
                  style={[
                    wizardStyles.sectionGroupLabel,
                    { color: colors.textSecondary },
                  ]}
                >
                  Mục tiêu chính
                </Text>
                {GOAL_CARDS.map((g) => {
                  const active = fitnessGoal === g.key;
                  return (
                    <TouchableOpacity
                      key={g.key}
                      testID={`wizard-goal-${g.key}`}
                      style={[
                        wizardStyles.goalCard,
                        {
                          backgroundColor: active
                            ? colors.primarySoft
                            : colors.card,
                          borderColor: active ? colors.primary : colors.border,
                        },
                      ]}
                      onPress={() => setFitnessGoal(g.key)}
                      activeOpacity={0.8}
                    >
                      <View
                        style={[
                          wizardStyles.goalIconBox,
                          {
                            backgroundColor: active
                              ? colors.primary
                              : colors.cardMuted,
                          },
                        ]}
                      >
                        <Ionicons
                          name={g.icon}
                          size={21}
                          color={active ? '#FFFFFF' : colors.textSecondary}
                        />
                      </View>
                      <View style={wizardStyles.goalCardBody}>
                        <Text
                          style={[
                            wizardStyles.goalCardTitle,
                            { color: active ? colors.primary : colors.text },
                          ]}
                        >
                          {g.title}
                        </Text>
                        <Text
                          style={[
                            wizardStyles.goalCardSub,
                            { color: colors.textMuted },
                          ]}
                        >
                          {g.sub}
                        </Text>
                      </View>
                      <Ionicons
                        name={
                          active
                            ? 'checkmark-circle'
                            : 'ellipse-outline'
                        }
                        size={22}
                        color={active ? colors.primary : colors.border}
                      />
                    </TouchableOpacity>
                  );
                })}

                <Text
                  style={[
                    wizardStyles.sectionGroupLabel,
                    { color: colors.textSecondary },
                  ]}
                >
                  Tần suất vận động mỗi tuần
                </Text>
                <View style={wizardStyles.activityRow}>
                  {ACTIVITY_PILLS.map((act) => {
                    const active = activityLevel === act.key;
                    return (
                      <TouchableOpacity
                        key={act.key}
                        testID={`wizard-act-${act.key}`}
                        style={[
                          wizardStyles.activityPill,
                          {
                            backgroundColor: active
                              ? colors.surfaceInverse
                              : colors.card,
                            borderColor: active
                              ? colors.surfaceInverse
                              : colors.border,
                          },
                        ]}
                        onPress={() => setActivityLevel(act.key)}
                        activeOpacity={0.8}
                      >
                        <Text
                          style={[
                            wizardStyles.activityTitle,
                            {
                              color: active ? colors.textInverse : colors.text,
                            },
                          ]}
                        >
                          {act.title}
                        </Text>
                        <Text
                          style={[
                            wizardStyles.activitySub,
                            {
                              color: active
                                ? colors.textInverseMuted
                                : colors.textMuted,
                            },
                          ]}
                        >
                          {act.sub}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <View
                  testID="wizard-live-estimate"
                  style={[
                    wizardStyles.liveEstimateBar,
                    { backgroundColor: colors.card, borderColor: colors.border },
                  ]}
                >
                  <View style={wizardStyles.liveEstimateLeft}>
                    <Ionicons
                      name="calculator-outline"
                      size={18}
                      color={colors.primary}
                    />
                    <Text
                      style={[
                        wizardStyles.liveEstimateLabel,
                        { color: colors.textMuted },
                      ]}
                    >
                      Mục tiêu tự tính mỗi ngày
                    </Text>
                  </View>
                  <Text
                    style={[
                      wizardStyles.liveEstimateVal,
                      { color: colors.primary },
                    ]}
                  >
                    {metrics.calTarget.toLocaleString()} kcal
                  </Text>
                </View>
              </View>
            )}

            {/* STEP 5: CLINICAL BLUEPRINT SUMMARY */}
            {step === 5 && (
              <View testID="wizard-step5-summary">
                <View
                  style={[
                    wizardStyles.heroSummaryCard,
                    { backgroundColor: colors.card, borderColor: colors.border },
                  ]}
                >
                  <View
                    style={[
                      wizardStyles.celebIconBadge,
                      { backgroundColor: colors.successBg },
                    ]}
                  >
                    <Ionicons
                      name="checkmark-circle"
                      size={32}
                      color={colors.success}
                    />
                  </View>
                  <Text style={[wizardStyles.celebTitle, { color: colors.text }]}>
                    Hồ Sơ Dinh Dưỡng Đã Sẵn Sàng
                  </Text>
                  <Text style={[wizardStyles.celebSub, { color: colors.textMuted }]}>
                    Chỉ số năng lượng và khẩu phần hằng ngày của bạn đã được cá nhân hóa chuẩn y khoa.
                  </Text>

                  <View
                    style={[
                      wizardStyles.heroCalorieBox,
                      {
                        backgroundColor: colors.primarySoft,
                        borderColor: colors.primary,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        wizardStyles.heroCalorieLabel,
                        { color: colors.primary },
                      ]}
                    >
                      Mục Tiêu Calo Tự Tính / Ngày
                    </Text>
                    <Text
                      testID="wizard-summary-cal-target"
                      style={[
                        wizardStyles.heroCalorieVal,
                        { color: colors.primary },
                      ]}
                    >
                      {metrics.calTarget.toLocaleString()} kcal
                    </Text>
                  </View>
                </View>

                <View style={wizardStyles.metricsGridRow}>
                  <View
                    style={[
                      wizardStyles.metricBox,
                      { backgroundColor: colors.card, borderColor: colors.border },
                    ]}
                  >
                    <Text
                      style={[
                        wizardStyles.metricLabel,
                        { color: colors.textMuted },
                      ]}
                    >
                      Chỉ số BMI
                    </Text>
                    <Text
                      style={[wizardStyles.metricVal, { color: bmiAccentColor }]}
                      numberOfLines={1}
                      adjustsFontSizeToFit
                    >
                      {metrics.bmi} • {metrics.bmiCat}
                    </Text>
                  </View>
                  <View
                    style={[
                      wizardStyles.metricBox,
                      { backgroundColor: colors.card, borderColor: colors.border },
                    ]}
                  >
                    <Text
                      style={[
                        wizardStyles.metricLabel,
                        { color: colors.textMuted },
                      ]}
                    >
                      Mục tiêu Nước
                    </Text>
                    <Text
                      style={[wizardStyles.metricVal, { color: colors.water }]}
                      numberOfLines={1}
                      adjustsFontSizeToFit
                    >
                      {metrics.waterGoalMl.toLocaleString()} ml
                    </Text>
                  </View>
                </View>

                <View style={wizardStyles.metricsGridRow}>
                  <View
                    style={[
                      wizardStyles.metricBox,
                      { backgroundColor: colors.card, borderColor: colors.border },
                    ]}
                  >
                    <Text
                      style={[
                        wizardStyles.metricLabel,
                        { color: colors.textMuted },
                      ]}
                    >
                      Năng lượng BMR
                    </Text>
                    <Text
                      style={[wizardStyles.metricVal, { color: colors.text }]}
                    >
                      {metrics.bmr.toLocaleString()} kcal
                    </Text>
                  </View>
                  <View
                    style={[
                      wizardStyles.metricBox,
                      { backgroundColor: colors.card, borderColor: colors.border },
                    ]}
                  >
                    <Text
                      style={[
                        wizardStyles.metricLabel,
                        { color: colors.textMuted },
                      ]}
                    >
                      Tiêu hao TDEE
                    </Text>
                    <Text
                      style={[wizardStyles.metricVal, { color: colors.text }]}
                    >
                      {metrics.tdee.toLocaleString()} kcal
                    </Text>
                  </View>
                </View>

                <View
                  style={[
                    wizardStyles.macroSummaryCard,
                    { backgroundColor: colors.card, borderColor: colors.border },
                  ]}
                >
                  <Text
                    style={[
                      wizardStyles.macroSummaryTitle,
                      { color: colors.text },
                    ]}
                  >
                    Phân Bổ Dinh Dưỡng Hằng Ngày
                  </Text>
                  <View style={wizardStyles.macroPillsRow}>
                    <View
                      style={[
                        wizardStyles.macroPill,
                        { backgroundColor: colors.proteinBg },
                      ]}
                    >
                      <Text
                        style={[
                          wizardStyles.macroPillLabel,
                          { color: colors.protein },
                        ]}
                      >
                        Đạm
                      </Text>
                      <Text
                        style={[
                          wizardStyles.macroPillVal,
                          { color: colors.protein },
                        ]}
                      >
                        {metrics.macros.proteinG}g
                      </Text>
                    </View>
                    <View
                      style={[
                        wizardStyles.macroPill,
                        { backgroundColor: colors.carbsBg },
                      ]}
                    >
                      <Text
                        style={[
                          wizardStyles.macroPillLabel,
                          { color: colors.carbs },
                        ]}
                      >
                        Tinh bột
                      </Text>
                      <Text
                        style={[
                          wizardStyles.macroPillVal,
                          { color: colors.carbs },
                        ]}
                      >
                        {metrics.macros.carbsG}g
                      </Text>
                    </View>
                    <View
                      style={[
                        wizardStyles.macroPill,
                        { backgroundColor: colors.fatBg },
                      ]}
                    >
                      <Text
                        style={[
                          wizardStyles.macroPillLabel,
                          { color: colors.fat },
                        ]}
                      >
                        Chất béo
                      </Text>
                      <Text
                        style={[
                          wizardStyles.macroPillVal,
                          { color: colors.fat },
                        ]}
                      >
                        {metrics.macros.fatG}g
                      </Text>
                    </View>
                  </View>
                </View>

                {syncError ? (
                  <View
                    style={[
                      wizardStyles.syncErrorBanner,
                      { backgroundColor: colors.dangerLight },
                    ]}
                  >
                    <Ionicons
                      name="alert-circle-outline"
                      size={18}
                      color={colors.danger}
                    />
                    <Text
                      style={[
                        wizardStyles.syncErrorText,
                        { color: colors.danger },
                      ]}
                    >
                      {syncError}
                    </Text>
                  </View>
                ) : null}
              </View>
            )}
          </ScrollView>

          {/* Sticky Ergonomic Footer Navigation */}
          <View
            style={[
              wizardStyles.footerBar,
              {
                backgroundColor: colors.card,
                borderTopColor: colors.borderLight,
              },
            ]}
          >
            <View style={wizardStyles.navRow}>
              {step > 1 && step < 5 && (
                <TouchableOpacity
                  testID="wizard-btn-back"
                  style={[
                    wizardStyles.backBtn,
                    {
                      backgroundColor: colors.cardMuted,
                      borderColor: colors.border,
                    },
                  ]}
                  onPress={() => setStep((s) => Math.max(1, s - 1))}
                  activeOpacity={0.75}
                >
                  <Ionicons
                    name="arrow-back"
                    size={16}
                    color={colors.textSecondary}
                  />
                  <Text
                    style={[
                      wizardStyles.backBtnText,
                      { color: colors.textSecondary },
                    ]}
                  >
                    Quay Lại
                  </Text>
                </TouchableOpacity>
              )}

              {step < 4 && (
                <TouchableOpacity
                  testID="wizard-btn-next"
                  style={[
                    wizardStyles.nextBtn,
                    { backgroundColor: colors.surfaceInverse },
                  ]}
                  onPress={() => setStep((s) => s + 1)}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      wizardStyles.nextBtnText,
                      { color: colors.textInverse },
                    ]}
                  >
                    Tiếp Theo
                  </Text>
                  <Ionicons
                    name="arrow-forward"
                    size={17}
                    color={colors.textInverse}
                  />
                </TouchableOpacity>
              )}

              {step === 4 && (
                <TouchableOpacity
                  testID="wizard-btn-calculate"
                  style={[
                    wizardStyles.nextBtn,
                    { backgroundColor: colors.primary },
                  ]}
                  onPress={handleFinishStep4}
                  disabled={isSyncing}
                  activeOpacity={0.8}
                >
                  {isSyncing ? (
                    <ActivityIndicator color="#FFFFFF" size="small" />
                  ) : (
                    <>
                      <Text style={wizardStyles.nextBtnText}>
                        Tính Chỉ Số & Lưu
                      </Text>
                      <Ionicons
                        name="checkmark"
                        size={18}
                        color="#FFFFFF"
                      />
                    </>
                  )}
                </TouchableOpacity>
              )}

              {step === 5 && (
                <TouchableOpacity
                  testID="wizard-btn-start-app"
                  style={[
                    wizardStyles.nextBtn,
                    { backgroundColor: colors.success },
                  ]}
                  onPress={() => {
                    if (onCompleted) onCompleted(metrics);
                    if (onClose) onClose();
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={wizardStyles.nextBtnText}>
                    Bắt Đầu Khám Phá NutriLens
                  </Text>
                  <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

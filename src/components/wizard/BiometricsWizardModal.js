import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import {
  calculateBMI,
  getBmiCategory,
  calculateBMR,
  calculateTDEE,
  calculateDailyCalorieTarget,
  calculateDailyMacroTargets,
} from '../../utils/biometricsCalculator';
import { wizardStyles } from '../../styles/wizard.styles';
import { COLORS } from '../../styles/theme';

const STEP_HEADERS = {
  1: 'BƯỚC 1 / 4 • GIỚI TÍNH & TUỔI',
  2: 'BƯỚC 2 / 4 • CHIỀU CAO CƠ THỂ',
  3: 'BƯỚC 3 / 4 • CÂN NẶNG HIỆN TẠI',
  4: 'BƯỚC 4 / 4 • MỤC TIÊU & HOẠT ĐỘNG',
  5: 'HOÀN TẤT • CHỈ SỐ Y KHOA CÁ NHÂN',
};

const GOAL_CARDS = [
  {
    key: 'LOSE_WEIGHT',
    title: '🔥 Giảm Cân An Toàn',
    sub: 'Thâm hụt 500 kcal/ngày • Bảo toàn cơ nạc',
  },
  {
    key: 'MAINTAIN',
    title: '⚖️ Duy Trì Cân Nặng',
    sub: 'Cân bằng TDEE • Ổn định sức khỏe',
  },
  {
    key: 'GAIN_WEIGHT',
    title: '💪 Tăng Cân / Tăng Cơ',
    sub: 'Dư thừa +300 kcal/ngày • Tăng tổng hợp đạm',
  },
];

const ACTIVITY_PILLS = [
  { key: 'SEDENTARY', title: 'Ít', sub: 'Văn phòng' },
  { key: 'LIGHT', title: 'Nhẹ', sub: '1-3 buổi' },
  { key: 'MODERATE', title: 'Vừa', sub: '3-5 buổi' },
  { key: 'ACTIVE', title: 'Nặng', sub: '6-7 buổi' },
];

export function BiometricsWizardModal({ visible, onClose, onCompleted }) {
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

    return { bmi, bmiCat, bmr, tdee, calTarget, macros };
  }, [weightKg, heightCm, age, gender, activityLevel, fitnessGoal, user.healthConditions]);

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

  const progressWidth = `${Math.min(100, (Math.min(step, 4) / 4) * 100)}%`;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={wizardStyles.backdrop}>
        <View style={wizardStyles.card} testID="wizard-modal-card">
          {/* Top Bar */}
          <View style={wizardStyles.topBar}>
            <View style={wizardStyles.stepPill}>
              <Text testID="wizard-step-pill" style={wizardStyles.stepPillText}>
                {STEP_HEADERS[step]}
              </Text>
            </View>
            <TouchableOpacity
              testID="wizard-btn-close"
              style={wizardStyles.closeBtn}
              onPress={onClose}
              activeOpacity={0.7}
            >
              <Text style={wizardStyles.closeBtnText}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Progress Bar */}
          <View style={wizardStyles.progressTrack}>
            <View style={[wizardStyles.progressFill, { width: progressWidth }]} />
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* STEP 1: GENDER & AGE */}
            {step === 1 && (
              <View>
                <Text style={wizardStyles.stepTitle}>Giới Tính & Độ Tuổi</Text>
                <Text style={wizardStyles.stepSubtitle}>
                  Cơ sở sinh học để tính tốc độ chuyển hóa cơ bản (BMR).
                </Text>

                <View style={wizardStyles.genderRow}>
                  {[
                    { key: 'MALE', emoji: '👨', label: 'Nam' },
                    { key: 'FEMALE', emoji: '👩', label: 'Nữ' },
                  ].map((g) => (
                    <TouchableOpacity
                      key={g.key}
                      testID={`wizard-gender-${g.key}`}
                      style={[
                        wizardStyles.genderCard,
                        gender === g.key && wizardStyles.genderCardActive,
                      ]}
                      onPress={() => setGender(g.key)}
                    >
                      <Text style={wizardStyles.genderEmoji}>{g.emoji}</Text>
                      <Text
                        style={[
                          wizardStyles.genderLabel,
                          gender === g.key && wizardStyles.genderLabelActive,
                        ]}
                      >
                        {g.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <View style={wizardStyles.stepperBox}>
                  <Text testID="wizard-age-value" style={wizardStyles.stepperBigValue}>
                    {age}
                  </Text>
                  <Text style={wizardStyles.stepperUnit}>tuổi</Text>
                  <View style={wizardStyles.stepperControls}>
                    <TouchableOpacity
                      testID="wizard-age-minus"
                      style={wizardStyles.stepperBtn}
                      onPress={() => setAge((v) => Math.max(10, v - 1))}
                    >
                      <Text style={wizardStyles.stepperBtnText}>−1</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      testID="wizard-age-plus"
                      style={wizardStyles.stepperBtn}
                      onPress={() => setAge((v) => Math.min(120, v + 1))}
                    >
                      <Text style={wizardStyles.stepperBtnText}>+1</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            )}

            {/* STEP 2: HEIGHT */}
            {step === 2 && (
              <View>
                <Text style={wizardStyles.stepTitle}>Chiều Cao Hiện Tại</Text>
                <Text style={wizardStyles.stepSubtitle}>
                  Chọn chiều cao chính xác để tính chỉ số khối cơ thể (BMI).
                </Text>

                <View style={wizardStyles.stepperBox}>
                  <Text testID="wizard-height-value" style={wizardStyles.stepperBigValue}>
                    {heightCm}
                  </Text>
                  <Text style={wizardStyles.stepperUnit}>cm</Text>
                  <View style={wizardStyles.stepperControls}>
                    <TouchableOpacity
                      style={wizardStyles.stepperBtn}
                      onPress={() => setHeightCm((v) => Math.max(80, v - 5))}
                    >
                      <Text style={wizardStyles.stepperBtnText}>−5</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={wizardStyles.stepperBtn}
                      onPress={() => setHeightCm((v) => Math.max(80, v - 1))}
                    >
                      <Text style={wizardStyles.stepperBtnText}>−1</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      testID="wizard-height-plus"
                      style={wizardStyles.stepperBtn}
                      onPress={() => setHeightCm((v) => Math.min(250, v + 1))}
                    >
                      <Text style={wizardStyles.stepperBtnText}>+1</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={wizardStyles.stepperBtn}
                      onPress={() => setHeightCm((v) => Math.min(250, v + 5))}
                    >
                      <Text style={wizardStyles.stepperBtnText}>+5</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={wizardStyles.quickPresetsRow}>
                  {[155, 160, 165, 170, 175, 180].map((preset) => (
                    <TouchableOpacity
                      key={preset}
                      style={[
                        wizardStyles.presetChip,
                        heightCm === preset && wizardStyles.presetChipActive,
                      ]}
                      onPress={() => setHeightCm(preset)}
                    >
                      <Text
                        style={[
                          wizardStyles.presetChipText,
                          heightCm === preset && wizardStyles.presetChipTextActive,
                        ]}
                      >
                        {preset} cm
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            {/* STEP 3: WEIGHT */}
            {step === 3 && (
              <View>
                <Text style={wizardStyles.stepTitle}>Cân Nặng Hiện Tại</Text>
                <Text style={wizardStyles.stepSubtitle}>
                  Dùng làm mốc tính khẩu phần Protein (g/kg) và nhu cầu nước hàng ngày.
                </Text>

                <View style={wizardStyles.stepperBox}>
                  <Text testID="wizard-weight-value" style={wizardStyles.stepperBigValue}>
                    {weightKg}
                  </Text>
                  <Text style={wizardStyles.stepperUnit}>kg</Text>
                  <View style={wizardStyles.stepperControls}>
                    <TouchableOpacity
                      style={wizardStyles.stepperBtn}
                      onPress={() => setWeightKg((v) => Math.max(30, v - 5))}
                    >
                      <Text style={wizardStyles.stepperBtnText}>−5</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={wizardStyles.stepperBtn}
                      onPress={() => setWeightKg((v) => Math.max(30, v - 1))}
                    >
                      <Text style={wizardStyles.stepperBtnText}>−1</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      testID="wizard-weight-plus"
                      style={wizardStyles.stepperBtn}
                      onPress={() => setWeightKg((v) => Math.min(250, v + 1))}
                    >
                      <Text style={wizardStyles.stepperBtnText}>+1</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={wizardStyles.stepperBtn}
                      onPress={() => setWeightKg((v) => Math.min(250, v + 5))}
                    >
                      <Text style={wizardStyles.stepperBtnText}>+5</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={wizardStyles.bmiPreviewPill}>
                  <Text style={wizardStyles.bmiPreviewText}>
                    BMI ước tính: {metrics.bmi} • {metrics.bmiCat}
                  </Text>
                </View>
              </View>
            )}

            {/* STEP 4: GOAL & ACTIVITY */}
            {step === 4 && (
              <View>
                <Text style={wizardStyles.stepTitle}>Mục Tiêu & Mức Vận Động</Text>
                <Text style={wizardStyles.stepSubtitle}>
                  Tùy chỉnh lộ trình năng lượng TDEE phù hợp với lịch sinh hoạt của bạn.
                </Text>

                {GOAL_CARDS.map((g) => (
                  <TouchableOpacity
                    key={g.key}
                    testID={`wizard-goal-${g.key}`}
                    style={[
                      wizardStyles.goalCard,
                      fitnessGoal === g.key && wizardStyles.goalCardActive,
                    ]}
                    onPress={() => setFitnessGoal(g.key)}
                  >
                    <Text style={wizardStyles.goalCardTitle}>{g.title}</Text>
                    <Text style={wizardStyles.goalCardSub}>{g.sub}</Text>
                  </TouchableOpacity>
                ))}

                <View style={wizardStyles.activityRow}>
                  {ACTIVITY_PILLS.map((act) => {
                    const active = activityLevel === act.key;
                    return (
                      <TouchableOpacity
                        key={act.key}
                        testID={`wizard-act-${act.key}`}
                        style={[
                          wizardStyles.activityPill,
                          active && wizardStyles.activityPillActive,
                        ]}
                        onPress={() => setActivityLevel(act.key)}
                      >
                        <Text
                          style={[
                            wizardStyles.activityTitle,
                            active && wizardStyles.activityTitleActive,
                          ]}
                        >
                          {act.title}
                        </Text>
                        <Text
                          style={[
                            wizardStyles.activitySub,
                            active && wizardStyles.activitySubActive,
                          ]}
                        >
                          {act.sub}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            )}

            {/* STEP 5: CELEBRATION SUMMARY */}
            {step === 5 && (
              <View testID="wizard-step5-summary">
                <View style={wizardStyles.celebBanner}>
                  <Text style={wizardStyles.celebEmoji}>🎉 🏆 ✨</Text>
                  <Text style={wizardStyles.celebTitle}>Hồ Sơ Sức Khỏe Đã Sẵn Sàng!</Text>
                  <Text style={wizardStyles.celebSub}>
                    NutriLens đã cá nhân hóa chỉ số năng lượng chuẩn y khoa:
                  </Text>
                </View>

                <View style={wizardStyles.metricsGridRow}>
                  <View style={wizardStyles.metricBox}>
                    <Text style={wizardStyles.metricLabel}>Chỉ Số BMI</Text>
                    <Text style={[wizardStyles.metricVal, { color: COLORS.fat }]}>
                      {metrics.bmi} • {metrics.bmiCat}
                    </Text>
                  </View>
                  <View style={wizardStyles.metricBox}>
                    <Text style={wizardStyles.metricLabel}>Năng Lượng BMR</Text>
                    <Text style={[wizardStyles.metricVal, { color: COLORS.protein }]}>
                      {metrics.bmr.toLocaleString()} kcal
                    </Text>
                  </View>
                </View>

                <View style={wizardStyles.metricsGridRow}>
                  <View style={wizardStyles.metricBox}>
                    <Text style={wizardStyles.metricLabel}>Tiêu Hao TDEE</Text>
                    <Text style={[wizardStyles.metricVal, { color: COLORS.wizardPurple }]}>
                      {metrics.tdee.toLocaleString()} kcal
                    </Text>
                  </View>
                  <View style={wizardStyles.metricBox}>
                    <Text style={wizardStyles.metricLabel}>Mục Tiêu Nạp</Text>
                    <Text
                      testID="wizard-summary-cal-target"
                      style={[wizardStyles.metricVal, { color: COLORS.primaryDark }]}
                    >
                      {metrics.calTarget.toLocaleString()} kcal
                    </Text>
                  </View>
                </View>

                <View style={wizardStyles.macroSummaryCard}>
                  <Text style={wizardStyles.macroSummaryTitle}>
                    🥗 Khuyến Nghị Dinh Dưỡng Hàng Ngày:
                  </Text>
                  <View style={wizardStyles.macroPillsRow}>
                    <View style={wizardStyles.macroPill}>
                      <Text style={[wizardStyles.macroPillText, { color: COLORS.protein }]}>
                        🥩 Đạm: {metrics.macros.proteinG}g
                      </Text>
                    </View>
                    <View style={wizardStyles.macroPill}>
                      <Text style={[wizardStyles.macroPillText, { color: COLORS.carbs }]}>
                        🍚 Carb: {metrics.macros.carbsG}g
                      </Text>
                    </View>
                    <View style={wizardStyles.macroPill}>
                      <Text style={[wizardStyles.macroPillText, { color: COLORS.fat }]}>
                        🥑 Béo: {metrics.macros.fatG}g
                      </Text>
                    </View>
                  </View>
                </View>

                {syncError ? (
                  <Text style={[wizardStyles.stepSubtitle, { color: COLORS.danger }]}>
                    {syncError}
                  </Text>
                ) : null}
              </View>
            )}
          </ScrollView>

          {/* Footer Navigation */}
          <View style={wizardStyles.navRow}>
            {step > 1 && step < 5 && (
              <TouchableOpacity
                testID="wizard-btn-back"
                style={wizardStyles.backBtn}
                onPress={() => setStep((s) => Math.max(1, s - 1))}
              >
                <Text style={wizardStyles.backBtnText}>← Quay Lại</Text>
              </TouchableOpacity>
            )}

            {step < 4 && (
              <TouchableOpacity
                testID="wizard-btn-next"
                style={wizardStyles.nextBtn}
                onPress={() => setStep((s) => s + 1)}
              >
                <Text style={wizardStyles.nextBtnText}>Tiếp Theo →</Text>
              </TouchableOpacity>
            )}

            {step === 4 && (
              <TouchableOpacity
                testID="wizard-btn-calculate"
                style={wizardStyles.nextBtn}
                onPress={handleFinishStep4}
                disabled={isSyncing}
              >
                {isSyncing ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={wizardStyles.nextBtnText}>Tính Chỉ Số & Lưu ✓</Text>
                )}
              </TouchableOpacity>
            )}

            {step === 5 && (
              <TouchableOpacity
                testID="wizard-btn-start-app"
                style={wizardStyles.nextBtn}
                onPress={() => {
                  if (onCompleted) onCompleted(metrics);
                  if (onClose) onClose();
                }}
              >
                <Text style={wizardStyles.nextBtnText}>🚀 Bắt Đầu Khám Phá NutriLens</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

import {
  calculateBMI,
  getBmiCategory,
  calculateBMR,
  calculateTDEE,
  calculateDailyCalorieTarget,
  calculateDailyMacroTargets,
  calculateDailyWaterGoalMl,
} from '../../src/utils/biometricsCalculator';

describe('Module 2: Biometrics Calculator (Mifflin-St Jeor & Clinical Macros)', () => {
  test('computes BMI and Vietnamese categories accurately', () => {
    expect(calculateBMI(65, 170)).toBe(22.5);
    expect(getBmiCategory(17.5)).toBe('Thiếu cân');
    expect(getBmiCategory(22.5)).toBe('Bình thường');
    expect(getBmiCategory(24.0)).toBe('Thừa cân');
    expect(getBmiCategory(27.0)).toBe('Béo phì');
  });

  test('computes Mifflin-St Jeor BMR for male and female accurately', () => {
    // Male: 10*70 + 6.25*175 - 5*25 + 5 = 700 + 1093.75 - 125 + 5 = 1673.75 -> 1674
    expect(calculateBMR(70, 175, 25, 'MALE')).toBe(1674);
    // Female: 10*55 + 6.25*160 - 5*25 - 161 = 550 + 1000 - 125 - 161 = 1264
    expect(calculateBMR(55, 160, 25, 'FEMALE')).toBe(1264);
  });

  test('computes TDEE and goal calorie target clamped to [1000, 4500]', () => {
    const tdee = calculateTDEE(70, 175, 25, 'MALE', 'MODERATE'); // 1674 * 1.55 = 2595
    expect(tdee).toBe(2595);
    expect(calculateDailyCalorieTarget(70, 175, 25, 'MALE', 'MODERATE', 'LOSE_WEIGHT')).toBe(2095);
    expect(calculateDailyCalorieTarget(70, 175, 25, 'MALE', 'MODERATE', 'GAIN_WEIGHT')).toBe(2895);
    expect(calculateDailyCalorieTarget(35, 140, 80, 'FEMALE', 'SEDENTARY', 'LOSE_WEIGHT')).toBe(1000);
  });

  test('applies GOUT low-purine protein cap and DYSLIPIDEMIA 20% fat cap', () => {
    const normal = calculateDailyMacroTargets({
      dailyGoalKcal: 2400,
      weightKg: 70,
      activityLevel: 'ACTIVE',
      fitnessGoal: 'GAIN_WEIGHT',
      healthConditionsCsv: '',
    });

    const gout = calculateDailyMacroTargets({
      dailyGoalKcal: 2400,
      weightKg: 70,
      activityLevel: 'ACTIVE',
      fitnessGoal: 'GAIN_WEIGHT',
      healthConditionsCsv: 'GOUT',
    });

    expect(gout.proteinG).toBeLessThan(normal.proteinG);
    expect(gout.proteinG).toBeLessThanOrEqual(Math.round(70 * 1.05));

    const dyslip = calculateDailyMacroTargets({
      dailyGoalKcal: 2400,
      weightKg: 70,
      activityLevel: 'MODERATE',
      fitnessGoal: 'MAINTAIN',
      healthConditionsCsv: 'DYSLIPIDEMIA',
    });
    expect(dyslip.fatG).toBeLessThan(normal.fatG);
  });

  test('computes weight-based daily water goal in ml', () => {
    expect(calculateDailyWaterGoalMl(60, 'SEDENTARY')).toBe(2100);
    expect(calculateDailyWaterGoalMl(60, 'ACTIVE')).toBe(2600);
  });
});

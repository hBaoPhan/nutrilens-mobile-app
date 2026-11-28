function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function calculateBMI(weightKg, heightCm) {
  const hM = (parseFloat(heightCm) || 170) / 100;
  const w = parseFloat(weightKg) || 65;
  if (hM <= 0.5) return 22.0;
  return Math.round((w / (hM * hM)) * 10) / 10;
}

export function getBmiCategory(bmi) {
  if (bmi < 18.5) return 'Thiếu cân';
  if (bmi < 23.0) return 'Bình thường';
  if (bmi < 25.0) return 'Thừa cân';
  return 'Béo phì';
}

/**
 * Mifflin-St Jeor BMR equation (matches Unity ARNutriLensSceneManager.CalculateBMR)
 */
export function calculateBMR(weightKg, heightCm, age, gender = 'MALE') {
  const w = clamp(parseFloat(weightKg) || 65, 30, 300);
  const h = clamp(parseFloat(heightCm) || 170, 80, 250);
  const a = clamp(parseInt(age, 10) || 25, 10, 120);
  const g = String(gender || 'MALE').trim().toUpperCase();

  const base = 10 * w + 6.25 * h - 5 * a;
  if (g === 'FEMALE') {
    return Math.round(base - 161);
  }
  return Math.round(base + 5);
}

export function getActivityMultiplier(activityLevel) {
  switch (String(activityLevel || '').trim().toUpperCase()) {
    case 'SEDENTARY':
      return 1.2;
    case 'LIGHT':
    case 'LIGHTLY_ACTIVE':
      return 1.375;
    case 'MODERATE':
    case 'MODERATELY_ACTIVE':
      return 1.55;
    case 'ACTIVE':
    case 'VERY_ACTIVE':
      return 1.725;
    default:
      return 1.375;
  }
}

export function getGoalCalorieAdjustment(fitnessGoal) {
  switch (String(fitnessGoal || '').trim().toUpperCase()) {
    case 'LOSE_WEIGHT':
      return -500;
    case 'LOSE_LIGHT':
      return -250;
    case 'GAIN_WEIGHT':
    case 'GAIN_MUSCLE':
      return 300;
    case 'MAINTAIN':
    default:
      return 0;
  }
}

export function calculateTDEE(weightKg, heightCm, age, gender, activityLevel) {
  const bmr = calculateBMR(weightKg, heightCm, age, gender);
  return Math.round(bmr * getActivityMultiplier(activityLevel));
}

export function calculateDailyCalorieTarget(
  weightKg,
  heightCm,
  age,
  gender,
  activityLevel,
  fitnessGoal
) {
  const tdee = calculateTDEE(weightKg, heightCm, age, gender, activityLevel);
  const target = Math.round(tdee + getGoalCalorieAdjustment(fitnessGoal));
  return clamp(target, 1000, 4500);
}

/**
 * Clinical weight-based daily macro distribution (WHO / NIN Vietnam & ISSN).
 * Mirrors Unity ARNutriLensSceneManager.CalculateDailyMacroTargets() 1:1.
 */
export function calculateDailyMacroTargets({
  dailyGoalKcal = 2000,
  weightKg = 65,
  activityLevel = 'SEDENTARY',
  fitnessGoal = 'MAINTAIN',
  healthConditionsCsv = '',
} = {}) {
  const safeKcal = clamp(dailyGoalKcal > 0 ? dailyGoalKcal : 2000, 1000, 5000);
  const safeWeight = clamp(weightKg > 20 ? weightKg : 60, 30, 200);

  let proteinPerKg;
  switch (String(activityLevel || '').trim().toUpperCase()) {
    case 'SEDENTARY':
      proteinPerKg = 1.0;
      break;
    case 'LIGHT':
    case 'LIGHTLY_ACTIVE':
      proteinPerKg = 1.15;
      break;
    case 'MODERATE':
    case 'MODERATELY_ACTIVE':
      proteinPerKg = 1.3;
      break;
    case 'ACTIVE':
    case 'VERY_ACTIVE':
      proteinPerKg = 1.5;
      break;
    default:
      proteinPerKg = 1.15;
  }

  const normGoal = String(fitnessGoal || '').trim().toUpperCase();
  if (normGoal === 'LOSE_WEIGHT' || normGoal === 'LOSE_LIGHT') {
    proteinPerKg += 0.2;
  } else if (normGoal === 'GAIN_WEIGHT' || normGoal === 'GAIN_MUSCLE') {
    proteinPerKg += 0.25;
  }
  proteinPerKg = clamp(proteinPerKg, 0.8, 1.8);

  const condsUpper = String(healthConditionsCsv || '').toUpperCase();
  if (condsUpper.includes('GOUT')) {
    proteinPerKg = Math.min(proteinPerKg, 1.05);
  }

  const maxProteinByKcal = (safeKcal * 0.3) / 4;
  const minProteinByWeight = safeWeight * 0.8;
  const proteinG = Math.round(
    clamp(
      safeWeight * proteinPerKg,
      minProteinByWeight,
      Math.max(minProteinByWeight, maxProteinByKcal)
    )
  );

  const hasDyslipidemia = condsUpper.includes('DYSLIPIDEMIA');
  const fatShare = hasDyslipidemia ? 0.2 : 0.25;
  const minFatG = safeWeight * (hasDyslipidemia ? 0.6 : 0.7);
  const maxFatG = (safeKcal * 0.3) / 9;
  const fatG = Math.round(
    clamp((safeKcal * fatShare) / 9, minFatG, Math.max(minFatG, maxFatG))
  );

  const remainingKcal = Math.max(
    safeKcal * 0.3,
    safeKcal - proteinG * 4 - fatG * 9
  );
  const carbsG = Math.round(remainingKcal / 4);

  return { carbsG, fatG, proteinG };
}

export function calculateDailyWaterGoalMl(weightKg = 65, activityLevel = 'SEDENTARY') {
  const safeWeight = clamp(parseFloat(weightKg) || 65, 35, 160);
  const act = String(activityLevel || '').trim().toUpperCase();
  let bonus = 0;
  if (act === 'MODERATE' || act === 'MODERATELY_ACTIVE') bonus = 300;
  if (act === 'ACTIVE' || act === 'VERY_ACTIVE') bonus = 500;
  const raw = Math.round((safeWeight * 35 + bonus) / 50) * 50;
  return clamp(raw, 1500, 4000);
}

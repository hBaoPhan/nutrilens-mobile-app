import { normalizeFoodCode } from '../constants/foodsData';

export const HEALTH_CONDITIONS = [
  { code: 'DIABETES', label: 'Tiểu đường' },
  { code: 'GOUT', label: 'Gout' },
  { code: 'HYPERTENSION', label: 'Cao huyết áp' },
  { code: 'DYSLIPIDEMIA', label: 'Mỡ máu cao' },
  { code: 'GASTRITIS', label: 'Đau dạ dày' },
];

export const FOOD_ALLERGIES = [
  { code: 'SEAFOOD', label: 'Hải sản' },
  { code: 'PEANUT', label: 'Đậu phộng' },
  { code: 'EGG', label: 'Trứng' },
  { code: 'DAIRY', label: 'Sữa / Lactose' },
  { code: 'SOY', label: 'Đậu nành' },
];

const LABEL_MAP = {
  DIABETES: 'Tiểu đường',
  GOUT: 'Gout',
  HYPERTENSION: 'Cao huyết áp',
  DYSLIPIDEMIA: 'Mỡ máu cao',
  GASTRITIS: 'Đau dạ dày',
  SEAFOOD: 'Dị ứng Hải sản',
  PEANUT: 'Dị ứng Đậu phộng',
  EGG: 'Dị ứng Trứng',
  DAIRY: 'Dị ứng Sữa',
  SOY: 'Dị ứng Đậu nành',
};

export function parseCodeCsv(csv) {
  if (!csv || typeof csv !== 'string') return [];
  const seen = new Set();
  const result = [];
  csv.split(',').forEach((raw) => {
    const code = raw.trim().toUpperCase();
    if (code && /^[A-Z0-9_]+$/.test(code) && !seen.has(code)) {
      seen.add(code);
      result.push(code);
    }
  });
  return result;
}

export function serializeCodeCsv(codes) {
  if (!Array.isArray(codes)) return '';
  return parseCodeCsv(codes.join(',')).join(',');
}

export function toggleCodeInCsv(csv, code) {
  const normalized = String(code || '').trim().toUpperCase();
  if (!normalized) return serializeCodeCsv(parseCodeCsv(csv));
  const current = parseCodeCsv(csv);
  if (current.includes(normalized)) {
    return current.filter((c) => c !== normalized).join(',');
  }
  return [...current, normalized].join(',');
}

export function formatHealthSummaryVn(healthConditionsCsv, allergiesCsv) {
  const parts = [
    ...parseCodeCsv(healthConditionsCsv),
    ...parseCodeCsv(allergiesCsv),
  ].map((code) => LABEL_MAP[code] || code);

  if (parts.length === 0) return '';
  return `Lưu ý sức khỏe: ${parts.join(' • ')}`;
}

/**
 * Evaluates scanned/logged food codes against user's configured allergies and chronic conditions.
 * Mirrors Unity ARNutriLensSceneManager.EvaluateClinicalFoodWarnings().
 */
export function evaluateClinicalFoodWarnings(
  foodCodes = [],
  healthConditionsCsv = '',
  allergiesCsv = '',
  aiClinicalSignals = null
) {
  const warnings = [];
  const addedAllergies = new Set();
  const addedConditions = new Set();
  let hasCriticalAllergy = false;

  const aiAllergens = new Set(
    (aiClinicalSignals?.allergenTags || []).map((t) => String(t).trim().toUpperCase())
  );
  const aiConditions = new Set(
    (aiClinicalSignals?.conditionRisks || []).map((t) => String(t).trim().toUpperCase())
  );

  if (
    (!Array.isArray(foodCodes) || foodCodes.length === 0) &&
    aiAllergens.size === 0 &&
    aiConditions.size === 0
  ) {
    return { warnings, hasCriticalAllergy };
  }

  const conds = new Set(parseCodeCsv(healthConditionsCsv));
  const allergies = new Set(parseCodeCsv(allergiesCsv));
  if (conds.size === 0 && allergies.size === 0) {
    return { warnings, hasCriticalAllergy };
  }

  const uniqueCodes = new Set(
    (foodCodes || []).map((c) => normalizeFoodCode(c)).filter(Boolean)
  );

  // 1. Critical Food Allergies (highest priority)
  if (
    allergies.has('SEAFOOD') &&
    (uniqueCodes.has('SHRIMP_BOILED') ||
      uniqueCodes.has('GOI_CUON') ||
      uniqueCodes.has('BUN_BO_HUE') ||
      uniqueCodes.has('BUN_DAU_MAM_TOM') ||
      aiAllergens.has('SEAFOOD'))
  ) {
    hasCriticalAllergy = true;
    addedAllergies.add('SEAFOOD');
    warnings.push(
      'Dị ứng Hải sản: Món ăn có chứa tôm, chả cua hoặc mắm tôm/mắm ruốc!'
    );
  }

  if (
    allergies.has('PEANUT') &&
    (uniqueCodes.has('BUN_THIT_NUONG') ||
      uniqueCodes.has('GOI_CUON') ||
      aiAllergens.has('PEANUT'))
  ) {
    hasCriticalAllergy = true;
    addedAllergies.add('PEANUT');
    warnings.push(
      'Dị ứng Đậu phộng: Món này thường có đậu phộng rang hoặc tương chấm bơ lạc!'
    );
  }

  if (
    allergies.has('EGG') &&
    (uniqueCodes.has('BOILED_EGG') ||
      uniqueCodes.has('COM_TAM') ||
      uniqueCodes.has('COM_RANG') ||
      uniqueCodes.has('BANH_MI') ||
      aiAllergens.has('EGG'))
  ) {
    hasCriticalAllergy = true;
    addedAllergies.add('EGG');
    warnings.push('Dị ứng Trứng: Món này có chứa trứng hoặc sốt bơ trứng!');
  }

  if (
    allergies.has('DAIRY') &&
    (uniqueCodes.has('SUA_CHUA') ||
      uniqueCodes.has('BANH_MI') ||
      aiAllergens.has('DAIRY'))
  ) {
    hasCriticalAllergy = true;
    addedAllergies.add('DAIRY');
    warnings.push('Dị ứng Sữa/Lactose: Món này có chứa sữa, sữa chua hoặc bơ sữa!');
  }

  if (
    allergies.has('SOY') &&
    (uniqueCodes.has('TOFU_STEAMED') ||
      uniqueCodes.has('BUN_DAU_MAM_TOM') ||
      aiAllergens.has('SOY'))
  ) {
    hasCriticalAllergy = true;
    addedAllergies.add('SOY');
    warnings.push('Dị ứng Đậu nành: Món này có chứa đậu phụ hoặc thành phần đậu nành!');
  }

  // 2. Chronic Health Condition Warnings
  if (conds.has('GOUT')) {
    if (uniqueCodes.has('CHAO_LONG')) {
      addedConditions.add('GOUT');
      warnings.push(
        'Bệnh Gout: Cháo lòng giàu Purin từ nội tạng — nguy cơ kích phát cơn Gout cấp!'
      );
    } else if (
      uniqueCodes.has('SHRIMP_BOILED') ||
      uniqueCodes.has('GOI_CUON') ||
      aiConditions.has('GOUT')
    ) {
      addedConditions.add('GOUT');
      warnings.push('Bệnh Gout: Món có nguy cơ giàu Purin — cần ăn rất hạn chế!');
    }
  }

  if (conds.has('DIABETES')) {
    if (
      uniqueCodes.has('XOI') ||
      uniqueCodes.has('COM_RANG') ||
      uniqueCodes.has('COM_DEP') ||
      uniqueCodes.has('RICE_WHITE') ||
      aiConditions.has('DIABETES')
    ) {
      addedConditions.add('DIABETES');
      warnings.push(
        'Tiểu đường: Món giàu đường/tinh bột hấp thu nhanh (GI cao) — nên kiểm soát khẩu phần & ăn kèm rau xanh.'
      );
    }
  }

  if (conds.has('HYPERTENSION')) {
    if (
      uniqueCodes.has('BUN_DAU_MAM_TOM') ||
      uniqueCodes.has('BUN_BO_HUE') ||
      uniqueCodes.has('PHO_BO') ||
      aiConditions.has('HYPERTENSION')
    ) {
      addedConditions.add('HYPERTENSION');
      warnings.push(
        'Cao huyết áp: Nước dùng/mắm chứa nhiều Natri — hạn chế húp hết nước lèo hoặc chấm mặn.'
      );
    }
  }

  if (conds.has('DYSLIPIDEMIA')) {
    if (
      uniqueCodes.has('CHAO_LONG') ||
      uniqueCodes.has('COM_RANG') ||
      uniqueCodes.has('COM_TAM') ||
      uniqueCodes.has('PORK_GRILLED') ||
      aiConditions.has('DYSLIPIDEMIA')
    ) {
      addedConditions.add('DYSLIPIDEMIA');
      warnings.push(
        'Mỡ máu cao: Món nhiều chất béo bão hòa/cholesterol — ưu tiên phần nạc và giảm đồ chiên rán.'
      );
    }
  }

  if (conds.has('GASTRITIS') && (uniqueCodes.has('BUN_BO_HUE') || aiConditions.has('GASTRITIS'))) {
    addedConditions.add('GASTRITIS');
    warnings.push(
      'Đau dạ dày: Món cay/nóng hoặc giàu gia vị có thể kích thích niêm mạc dạ dày — nên giảm sa tế/ớt.'
    );
  }

  return { warnings, hasCriticalAllergy };
}

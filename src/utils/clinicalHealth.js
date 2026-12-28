import { normalizeFoodCode } from '../constants/foodsData';

export const HEALTH_CONDITIONS = [
  { code: 'DIABETES', label: 'Tiểu đường' },
  { code: 'GOUT', label: 'Gout' },
  { code: 'HYPERTENSION', label: 'Cao huyết áp' },
  { code: 'DYSLIPIDEMIA', label: 'Mỡ máu cao' },
  { code: 'GASTRITIS', label: 'Đau dạ dày' },
];

export const FOOD_ALLERGIES = [
  { code: 'SEAFOOD', label: 'Hải sản (tổng)' },
  { code: 'CRUSTACEAN', label: 'Tôm / Cua / Mắm ruốc' },
  { code: 'FISH', label: 'Cá & Nước mắm' },
  { code: 'MOLLUSK', label: 'Mực / Nghêu / Ốc' },
  { code: 'PEANUT', label: 'Đậu phộng' },
  { code: 'EGG', label: 'Trứng' },
  { code: 'DAIRY', label: 'Sữa / Lactose' },
  { code: 'SOY', label: 'Đậu nành' },
  { code: 'GLUTEN', label: 'Gluten / Lúa mì' },
  { code: 'SESAME', label: 'Mè / Vừng' },
  { code: 'TREE_NUT', label: 'Hạt cây' },
];

const SEAFOOD_SUBTYPES = new Set(['CRUSTACEAN', 'FISH', 'MOLLUSK']);

const LABEL_MAP = {
  DIABETES: 'Tiểu đường',
  GOUT: 'Gout',
  HYPERTENSION: 'Cao huyết áp',
  DYSLIPIDEMIA: 'Mỡ máu cao',
  GASTRITIS: 'Đau dạ dày',
  SEAFOOD: 'Dị ứng Hải sản',
  CRUSTACEAN: 'Dị ứng Tôm/Cua',
  FISH: 'Dị ứng Cá/Nước mắm',
  MOLLUSK: 'Dị ứng Mực/Nghêu',
  PEANUT: 'Dị ứng Đậu phộng',
  EGG: 'Dị ứng Trứng',
  DAIRY: 'Dị ứng Sữa',
  SOY: 'Dị ứng Đậu nành',
  GLUTEN: 'Dị ứng Gluten',
  SESAME: 'Dị ứng Mè',
  TREE_NUT: 'Dị ứng Hạt cây',
};

const ALLERGEN_SHORT_LABEL = {
  SEAFOOD: 'Hải sản',
  CRUSTACEAN: 'Giáp xác (Tôm/Cua/Mắm ruốc)',
  FISH: 'Cá & Nước mắm',
  MOLLUSK: 'Nhuyễn thể (Mực/Nghêu)',
  PEANUT: 'Đậu phộng',
  EGG: 'Trứng',
  DAIRY: 'Sữa / Lactose',
  SOY: 'Đậu nành',
  GLUTEN: 'Gluten / Lúa mì',
  SESAME: 'Mè / Vừng',
  TREE_NUT: 'Hạt cây',
};

// Offline fallback ingredient profiles (mirrors DB V8 when mobile is offline)
const OFFLINE_FOOD_ALLERGEN_PROFILES = {
  SHRIMP_BOILED: [{ allergenCode: 'CRUSTACEAN', presenceType: 'CONTAINS', ingredientSource: 'Tôm luộc nguyên con', removable: false }],
  GOI_CUON: [
    { allergenCode: 'CRUSTACEAN', presenceType: 'CONTAINS', ingredientSource: 'Tôm luộc trong nhân cuốn', removable: false },
    { allergenCode: 'PEANUT', presenceType: 'MAY_CONTAIN', ingredientSource: 'Tương chấm bơ đậu phộng / đậu phộng giã', removable: true },
  ],
  BUN_BO_HUE: [{ allergenCode: 'CRUSTACEAN', presenceType: 'HIDDEN_SAUCE', ingredientSource: 'Mắm ruốc Huế trong nước dùng & chả cua', removable: false }],
  BUN_DAU_MAM_TOM: [
    { allergenCode: 'CRUSTACEAN', presenceType: 'HIDDEN_SAUCE', ingredientSource: 'Mắm tôm chấm kèm', removable: true },
    { allergenCode: 'SOY', presenceType: 'CONTAINS', ingredientSource: 'Đậu phụ rán từ đậu nành', removable: false },
  ],
  BUN_THIT_NUONG: [
    { allergenCode: 'PEANUT', presenceType: 'MAY_CONTAIN', ingredientSource: 'Đậu phộng rang rắc mặt tô', removable: true },
    { allergenCode: 'FISH', presenceType: 'HIDDEN_SAUCE', ingredientSource: 'Nước mắm chua ngọt chan kèm', removable: true },
  ],
  BOILED_EGG: [{ allergenCode: 'EGG', presenceType: 'CONTAINS', ingredientSource: 'Trứng luộc nguyên quả', removable: false }],
  COM_TAM: [
    { allergenCode: 'EGG', presenceType: 'MAY_CONTAIN', ingredientSource: 'Trứng ốp la / chả trứng hấp', removable: true },
    { allergenCode: 'FISH', presenceType: 'HIDDEN_SAUCE', ingredientSource: 'Nước mắm chan cơm tấm', removable: true },
  ],
  COM_RANG: [{ allergenCode: 'EGG', presenceType: 'CONTAINS', ingredientSource: 'Trứng chiên đảo cùng cơm rang', removable: false }],
  BANH_MI: [
    { allergenCode: 'GLUTEN', presenceType: 'CONTAINS', ingredientSource: 'Vỏ bánh mì làm từ bột lúa mì', removable: false },
    { allergenCode: 'EGG', presenceType: 'MAY_CONTAIN', ingredientSource: 'Sốt bơ trứng mayonnaise / trứng ốp la', removable: true },
    { allergenCode: 'DAIRY', presenceType: 'MAY_CONTAIN', ingredientSource: 'Bơ sữa phết ruột bánh mì', removable: true },
  ],
  SUA_CHUA: [{ allergenCode: 'DAIRY', presenceType: 'CONTAINS', ingredientSource: 'Sữa bò lên men chứa Lactose & Casein', removable: false }],
  TOFU_STEAMED: [{ allergenCode: 'SOY', presenceType: 'CONTAINS', ingredientSource: 'Đậu phụ từ đậu nành', removable: false }],
  SALMON_FILLET: [{ allergenCode: 'FISH', presenceType: 'CONTAINS', ingredientSource: 'Phi lê cá hồi tươi', removable: false }],
  BANH_CANH: [{ allergenCode: 'CRUSTACEAN', presenceType: 'CONTAINS', ingredientSource: 'Thịt cua / tôm & nước dùng hải sản', removable: false }],
  BANH_KHOT: [{ allergenCode: 'CRUSTACEAN', presenceType: 'CONTAINS', ingredientSource: 'Tôm tươi trong nhân bánh khọt', removable: false }],
  BANH_XEO: [
    { allergenCode: 'CRUSTACEAN', presenceType: 'CONTAINS', ingredientSource: 'Tôm trong nhân bánh xèo', removable: false },
    { allergenCode: 'FISH', presenceType: 'HIDDEN_SAUCE', ingredientSource: 'Nước mắm tỏi ớt chấm kèm', removable: true },
  ],
  BANH_TRANG_TRON: [
    { allergenCode: 'PEANUT', presenceType: 'MAY_CONTAIN', ingredientSource: 'Đậu phộng rang trộn cùng bánh tráng', removable: true },
    { allergenCode: 'EGG', presenceType: 'MAY_CONTAIN', ingredientSource: 'Trứng cút luộc trộn kèm', removable: true },
    { allergenCode: 'CRUSTACEAN', presenceType: 'HIDDEN_SAUCE', ingredientSource: 'Tép khô & muối tôm', removable: false },
  ],
  BO_LA_LOT: [{ allergenCode: 'PEANUT', presenceType: 'MAY_CONTAIN', ingredientSource: 'Đậu phộng rang rắc mặt', removable: true }],
  BUN_MAM: [
    { allergenCode: 'FISH', presenceType: 'HIDDEN_SAUCE', ingredientSource: 'Nước lèo nấu từ mắm cá linh / cá sặc', removable: false },
    { allergenCode: 'CRUSTACEAN', presenceType: 'CONTAINS', ingredientSource: 'Tôm tươi ăn kèm', removable: false },
    { allergenCode: 'MOLLUSK', presenceType: 'CONTAINS', ingredientSource: 'Mực tươi trong topping', removable: false },
  ],
  BUN_RIEU: [
    { allergenCode: 'CRUSTACEAN', presenceType: 'CONTAINS', ingredientSource: 'Riêu cua đồng & mắm tôm nêm nước lèo', removable: false },
    { allergenCode: 'SOY', presenceType: 'CONTAINS', ingredientSource: 'Đậu hũ chiên trong tô', removable: false },
  ],
  CANH_CHUA: [{ allergenCode: 'FISH', presenceType: 'CONTAINS', ingredientSource: 'Cá nấu canh chua & nước mắm', removable: false }],
  CHA_GIO: [
    { allergenCode: 'EGG', presenceType: 'CONTAINS', ingredientSource: 'Trứng trộn nhân nem rán', removable: false },
    { allergenCode: 'CRUSTACEAN', presenceType: 'MAY_CONTAIN', ingredientSource: 'Tôm/cua băm trong nhân chả giò', removable: false },
  ],
  HU_TIEU: [
    { allergenCode: 'CRUSTACEAN', presenceType: 'CONTAINS', ingredientSource: 'Tôm luộc & khô mực hầm nước dùng', removable: false },
    { allergenCode: 'EGG', presenceType: 'MAY_CONTAIN', ingredientSource: 'Trứng cút trong tô hủ tiếu', removable: true },
  ],
  LAU: [
    { allergenCode: 'CRUSTACEAN', presenceType: 'CONTAINS', ingredientSource: 'Tôm/cua nhúng lẩu hải sản', removable: false },
    { allergenCode: 'MOLLUSK', presenceType: 'CONTAINS', ingredientSource: 'Mực/nghêu trong set lẩu', removable: false },
  ],
  MI_XAO: [
    { allergenCode: 'GLUTEN', presenceType: 'CONTAINS', ingredientSource: 'Sợi mì từ bột lúa mì', removable: false },
    { allergenCode: 'EGG', presenceType: 'CONTAINS', ingredientSource: 'Mì trứng & trứng xào kèm', removable: false },
    { allergenCode: 'SOY', presenceType: 'HIDDEN_SAUCE', ingredientSource: 'Nước tương (xì dầu) nêm khi xào', removable: false },
  ],
  THIT_KHO: [
    { allergenCode: 'EGG', presenceType: 'MAY_CONTAIN', ingredientSource: 'Trứng vịt/trứng cút kho cùng thịt', removable: true },
    { allergenCode: 'FISH', presenceType: 'HIDDEN_SAUCE', ingredientSource: 'Nước mắm kho thịt', removable: false },
  ],
  BANH_BEO: [{ allergenCode: 'CRUSTACEAN', presenceType: 'CONTAINS', ingredientSource: 'Tôm cháy rắc mặt chén bánh bèo', removable: false }],
  BUN_CHA_CA: [{ allergenCode: 'FISH', presenceType: 'CONTAINS', ingredientSource: 'Chả cá biển & nước dùng xương cá', removable: false }],
  MI_QUANG: [
    { allergenCode: 'CRUSTACEAN', presenceType: 'CONTAINS', ingredientSource: 'Tôm rim trong nhân mì Quảng', removable: false },
    { allergenCode: 'PEANUT', presenceType: 'MAY_CONTAIN', ingredientSource: 'Đậu phộng rang rắc trên mặt tô', removable: true },
    { allergenCode: 'EGG', presenceType: 'MAY_CONTAIN', ingredientSource: 'Trứng cút ăn kèm', removable: true },
    { allergenCode: 'SESAME', presenceType: 'MAY_CONTAIN', ingredientSource: 'Bánh tráng mè nướng bẻ ăn kèm', removable: true },
  ],
};

export function parseCodeCsv(csv) {
  if (!csv || typeof csv !== 'string') return [];
  const seen = new Set();
  const result = [];
  csv.split(',').forEach((raw) => {
    const base = raw.split(':')[0].trim().toUpperCase();
    if (base && base !== 'NONE' && /^[A-Z0-9_]+$/.test(base) && !seen.has(base)) {
      seen.add(base);
      result.push(base);
    }
  });
  return result;
}

export function serializeCodeCsv(codes) {
  if (!Array.isArray(codes)) return '';
  return parseCodeCsv(codes.join(',')).join(',');
}

export function toggleCodeInCsv(csv, code) {
  const normalized = String(code || '').split(':')[0].trim().toUpperCase();
  if (!normalized) return serializeCodeCsv(parseCodeCsv(csv));
  const current = parseCodeCsv(csv);
  if (current.includes(normalized)) {
    return current.filter((c) => c !== normalized).join(',');
  }
  return [...current, normalized].join(',');
}

/**
 * Parses allergies CSV with optional severity suffixes (e.g. "SEAFOOD,DAIRY:MILD,PEANUT:SEVERE").
 * Defaults unspecified entries to SEVERE for clinical fail-safety.
 */
export function parseAllergyEntries(csv) {
  if (!csv || typeof csv !== 'string') return [];
  const byCode = new Map();
  csv.split(',').forEach((raw) => {
    const trimmed = raw.trim().toUpperCase();
    if (!trimmed || trimmed === 'NONE') return;
    const [rawCode, rawSeverity] = trimmed.split(':');
    const code = (rawCode || '').trim();
    if (!code || !/^[A-Z0-9_]+$/.test(code)) return;
    const severity = rawSeverity && rawSeverity.trim() === 'MILD' ? 'MILD' : 'SEVERE';
    const existing = byCode.get(code);
    if (!existing || severity === 'SEVERE') {
      byCode.set(code, { code, severity });
    }
  });
  return Array.from(byCode.values());
}

export function serializeAllergyEntries(entries) {
  if (!Array.isArray(entries)) return '';
  const dedup = new Map();
  entries.forEach((entry) => {
    if (!entry || !entry.code) return;
    const code = String(entry.code).trim().toUpperCase();
    if (!/^[A-Z0-9_]+$/.test(code)) return;
    const severity = entry.severity === 'MILD' ? 'MILD' : 'SEVERE';
    dedup.set(code, severity);
  });
  return Array.from(dedup.entries())
    .map(([code, severity]) => (severity === 'MILD' ? `${code}:MILD` : code))
    .join(',');
}

export function toggleAllergyInCsv(csv, code) {
  const normalized = String(code || '').split(':')[0].trim().toUpperCase();
  const entries = parseAllergyEntries(csv);
  if (!normalized) return serializeAllergyEntries(entries);
  const exists = entries.some((e) => e.code === normalized);
  if (exists) {
    return serializeAllergyEntries(entries.filter((e) => e.code !== normalized));
  }
  return serializeAllergyEntries([...entries, { code: normalized, severity: 'SEVERE' }]);
}

export function toggleAllergySeverityInCsv(csv, code) {
  const normalized = String(code || '').split(':')[0].trim().toUpperCase();
  const entries = parseAllergyEntries(csv);
  const updated = entries.map((e) =>
    e.code === normalized
      ? { ...e, severity: e.severity === 'MILD' ? 'SEVERE' : 'MILD' }
      : e
  );
  return serializeAllergyEntries(updated);
}

export function getAllergySeverity(csv, code) {
  const normalized = String(code || '').split(':')[0].trim().toUpperCase();
  const found = parseAllergyEntries(csv).find((e) => e.code === normalized);
  return found ? found.severity : null;
}

export function allergenMatches(userAllergyCode, dishAllergenCode) {
  const u = String(userAllergyCode || '').trim().toUpperCase();
  const d = String(dishAllergenCode || '').trim().toUpperCase();
  if (!u || !d) return false;
  if (u === d) return true;
  if (u === 'SEAFOOD' && SEAFOOD_SUBTYPES.has(d)) return true;
  return SEAFOOD_SUBTYPES.has(u) && d === 'SEAFOOD';
}

export function formatHealthSummaryVn(healthConditionsCsv, allergiesCsv) {
  const condParts = parseCodeCsv(healthConditionsCsv).map((code) => LABEL_MAP[code] || code);
  const allergyParts = parseAllergyEntries(allergiesCsv).map((entry) => {
    const baseLabel = LABEL_MAP[entry.code] || entry.code;
    return entry.severity === 'MILD' ? `${baseLabel} (Nhẹ)` : baseLabel;
  });
  const parts = [...condParts, ...allergyParts];
  if (parts.length === 0) return '';
  return `Lưu ý sức khỏe: ${parts.join(' • ')}`;
}

function severityRank(sev) {
  if (sev === 'CRITICAL') return 0;
  if (sev === 'HIGH') return 1;
  if (sev === 'MODERATE') return 2;
  return 3;
}

function buildDoseAwareConditionAlerts({
  conds,
  mealConditionTags,
  mealGl,
  mealSodium,
  mealPurine,
  mealSatFat,
  mealCarb,
  mealFat,
  todaySummary,
}) {
  const alerts = [];
  const todayCarb = Number(todaySummary?.totalCarbG || 0);
  const projectedDailyCarb = todayCarb + mealCarb;

  if (conds.has('DIABETES')) {
    if (mealGl >= 20 || projectedDailyCarb >= 220) {
      alerts.push({
        code: 'DIABETES',
        category: 'CONDITION',
        severity: 'HIGH',
        presenceType: 'DOSE_EXCEEDED',
        removable: false,
        title: 'Tiểu đường: Tải đường huyết (GL) cao',
        message: `Khẩu phần hiện tại có tải đường huyết GL ≈ ${Math.round(mealGl)} (ngưỡng an toàn < 20). Nên giảm khẩu phần hoặc ăn kèm rau xanh trước.`,
        metricSummary: `GL ≈ ${Math.round(mealGl)} • Carb bữa ${Math.round(mealCarb)}g`,
      });
    } else if (mealGl >= 11 || mealConditionTags.has('DIABETES')) {
      alerts.push({
        code: 'DIABETES',
        category: 'CONDITION',
        severity: 'MODERATE',
        presenceType: 'CONDITION_RISK',
        removable: false,
        title: 'Tiểu đường: Lưu ý kiểm soát tinh bột',
        message:
          mealGl > 0
            ? `Tải đường huyết bữa ăn mức trung bình (GL ≈ ${Math.round(mealGl)}). Nên kiểm soát khẩu phần và ăn chậm.`
            : 'Tiểu đường: Món giàu đường/tinh bột hấp thu nhanh (GI cao) — nên kiểm soát khẩu phần & ăn kèm rau xanh.',
        metricSummary: mealGl > 0 ? `GL ≈ ${Math.round(mealGl)} • Carb ${Math.round(mealCarb)}g` : null,
      });
    }
  }

  if (conds.has('GOUT')) {
    if (mealPurine >= 150) {
      alerts.push({
        code: 'GOUT',
        category: 'CONDITION',
        severity: 'HIGH',
        presenceType: 'DOSE_EXCEEDED',
        removable: false,
        title: 'Bệnh Gout: Lượng Purin bữa ăn cao',
        message: `Bữa ăn ước tính chứa ~${Math.round(mealPurine)} mg Purin (vượt ngưỡng 150 mg/bữa) — nguy cơ kích phát cơn Gout cấp.`,
        metricSummary: `Purin ≈ ${Math.round(mealPurine)} mg`,
      });
    } else if (mealPurine >= 85 || mealConditionTags.has('GOUT')) {
      alerts.push({
        code: 'GOUT',
        category: 'CONDITION',
        severity: 'MODERATE',
        presenceType: 'CONDITION_RISK',
        removable: false,
        title: 'Bệnh Gout: Lưu ý nguồn Purin',
        message:
          mealPurine > 0
            ? `Món ăn chứa khoảng ${Math.round(mealPurine)} mg Purin — nên ăn hạn chế và uống nhiều nước.`
            : 'Bệnh Gout: Món có nguy cơ giàu Purin — cần ăn rất hạn chế!',
        metricSummary: mealPurine > 0 ? `Purin ≈ ${Math.round(mealPurine)} mg` : null,
      });
    }
  }

  if (conds.has('HYPERTENSION')) {
    if (mealSodium >= 700) {
      alerts.push({
        code: 'HYPERTENSION',
        category: 'CONDITION',
        severity: 'HIGH',
        presenceType: 'DOSE_EXCEEDED',
        removable: false,
        title: 'Cao huyết áp: Hàm lượng Natri cao',
        message: `Khẩu phần chứa khoảng ~${Math.round(mealSodium)} mg Natri — hạn chế húp hết nước lèo hoặc chấm mặn.`,
        metricSummary: `Natri ≈ ${Math.round(mealSodium)} mg`,
      });
    } else if (mealSodium >= 450 || mealConditionTags.has('HYPERTENSION')) {
      alerts.push({
        code: 'HYPERTENSION',
        category: 'CONDITION',
        severity: 'MODERATE',
        presenceType: 'CONDITION_RISK',
        removable: false,
        title: 'Cao huyết áp: Lưu ý lượng muối',
        message:
          mealSodium > 0
            ? `Bữa ăn chứa khoảng ~${Math.round(mealSodium)} mg Natri — nên chấm nhẹ tay.`
            : 'Cao huyết áp: Nước dùng/mắm chứa nhiều Natri — hạn chế húp hết nước lèo hoặc chấm mặn.',
        metricSummary: mealSodium > 0 ? `Natri ≈ ${Math.round(mealSodium)} mg` : null,
      });
    }
  }

  if (conds.has('DYSLIPIDEMIA')) {
    if (mealSatFat >= 8 || mealFat >= 25) {
      alerts.push({
        code: 'DYSLIPIDEMIA',
        category: 'CONDITION',
        severity: 'HIGH',
        presenceType: 'DOSE_EXCEEDED',
        removable: false,
        title: 'Mỡ máu cao: Nhiều chất béo bão hòa',
        message: `Khẩu phần chứa ~${mealSatFat.toFixed(1)}g chất béo bão hòa (tổng chất béo ${Math.round(mealFat)}g) — ưu tiên phần nạc và bỏ da/mỡ.`,
        metricSummary: `Béo bão hòa ≈ ${mealSatFat.toFixed(1)}g`,
      });
    } else if (mealSatFat >= 5 || mealConditionTags.has('DYSLIPIDEMIA')) {
      alerts.push({
        code: 'DYSLIPIDEMIA',
        category: 'CONDITION',
        severity: 'MODERATE',
        presenceType: 'CONDITION_RISK',
        removable: false,
        title: 'Mỡ máu cao: Lưu ý chất béo',
        message: 'Mỡ máu cao: Món nhiều chất béo bão hòa/cholesterol — ưu tiên phần nạc và giảm đồ chiên rán.',
        metricSummary: mealSatFat > 0 ? `Béo bão hòa ≈ ${mealSatFat.toFixed(1)}g` : null,
      });
    }
  }

  if (conds.has('GASTRITIS') && mealConditionTags.has('GASTRITIS')) {
    alerts.push({
      code: 'GASTRITIS',
      category: 'CONDITION',
      severity: 'MODERATE',
      presenceType: 'CONDITION_RISK',
      removable: false,
      title: 'Đau dạ dày: Món cay/chua hoặc nhiều gia vị',
      message: 'Đau dạ dày: Món cay/nóng hoặc giàu gia vị có thể kích thích niêm mạc dạ dày — nên giảm sa tế/ớt.',
      metricSummary: 'Kích thích niêm mạc',
    });
  }

  return alerts;
}

/**
 * Evaluates scanned/logged meal against user's allergies (with severity) & chronic conditions.
 *
 * Priority order:
 *  1. Authoritative server `clinicalEvaluation` + per-component `allergenDetails` & metrics (scaled live by `portion`)
 *  2. AI Vision signals (`aiClinicalSignals`)
 *  3. Offline V8-aligned profile fallback when device has no server response
 */
export function evaluateClinicalFoodWarnings(
  foodCodes = [],
  healthConditionsCsv = '',
  allergiesCsv = '',
  aiClinicalSignals = null,
  options = {}
) {
  const {
    serverEvaluation = null,
    components = null,
    portion = 1.0,
    removedAllergenKeys = [],
    todaySummary = null,
  } = options || {};

  const removedSet = new Set(removedAllergenKeys || []);
  const allergyEntries = parseAllergyEntries(allergiesCsv);
  const conds = new Set(parseCodeCsv(healthConditionsCsv));

  const safePortion = typeof portion === 'number' && portion > 0 ? portion : 1.0;

  // 1. Authoritative Server-Driven Evaluation (with live portion scaling & removable-topping override)
  if (serverEvaluation && Array.isArray(serverEvaluation.alerts)) {
    const serverAllergyAlerts = serverEvaluation.alerts
      .filter((a) => a.category === 'ALLERGY')
      .map((a) => {
        const key = `${a.triggerFoodCode || 'MEAL'}|${a.code}`;
        const dismissedByRemoval = Boolean(a.removable && removedSet.has(key));
        return {
          ...a,
          alertKey: key,
          dismissedByRemoval,
        };
      });

    const mealGl = Number(serverEvaluation.mealGlycemicLoad || 0) * safePortion;
    const mealSodium = Number(serverEvaluation.mealSodiumMg || 0) * safePortion;
    const mealPurine = Number(serverEvaluation.mealPurineMg || 0) * safePortion;
    const mealSatFat = Number(serverEvaluation.mealSaturatedFatG || 0) * safePortion;
    const mealCarb = Array.isArray(components)
      ? components.reduce((s, c) => s + Number(c.carbGrams || 0), 0) * safePortion
      : 0;
    const mealFat = Array.isArray(components)
      ? components.reduce((s, c) => s + Number(c.fatGrams || 0), 0) * safePortion
      : 0;

    const mealConditionTags = new Set();
    if (Array.isArray(components)) {
      components.forEach((c) => (c.conditionRisks || []).forEach((t) => mealConditionTags.add(String(t).toUpperCase())));
    }
    (aiClinicalSignals?.conditionRisks || []).forEach((t) => mealConditionTags.add(String(t).toUpperCase()));

    // Recompute dose-aware condition alerts live when user scales portion (50%..200%)
    const conditionAlerts =
      Math.abs(safePortion - 1.0) > 0.01
        ? buildDoseAwareConditionAlerts({
            conds,
            mealConditionTags,
            mealGl,
            mealSodium,
            mealPurine,
            mealSatFat,
            mealCarb,
            mealFat,
            todaySummary,
          })
        : serverEvaluation.alerts.filter((a) => a.category === 'CONDITION');

    const activeAllergyAlerts = serverAllergyAlerts.filter((a) => !a.dismissedByRemoval);
    const hasCriticalAllergy = activeAllergyAlerts.some(
      (a) => a.severity === 'CRITICAL' || (a.severity === 'HIGH' && a.presenceType === 'MAY_CONTAIN')
    );
    const requiresSafetyConfirmation = activeAllergyAlerts.some((a) => {
      const userPref = allergyEntries.find((e) => allergenMatches(e.code, a.code));
      return !userPref || userPref.severity === 'SEVERE';
    });

    const allAlerts = [...serverAllergyAlerts, ...conditionAlerts].sort(
      (a, b) => severityRank(a.severity) - severityRank(b.severity)
    );
    const activeWarnings = allAlerts
      .filter((a) => !a.dismissedByRemoval)
      .map((a) => a.message || a.title);

    const overallRiskLevel = hasCriticalAllergy
      ? 'CRITICAL'
      : allAlerts.some((a) => !a.dismissedByRemoval && a.severity === 'HIGH')
        ? 'WARNING'
        : allAlerts.some((a) => !a.dismissedByRemoval)
          ? 'CAUTION'
          : 'SAFE';

    return {
      warnings: activeWarnings,
      alerts: allAlerts,
      hasCriticalAllergy,
      requiresSafetyConfirmation,
      overallRiskLevel,
      metrics: {
        mealGlycemicLoad: Math.round(mealGl * 10) / 10,
        mealSodiumMg: Math.round(mealSodium),
        mealPurineMg: Math.round(mealPurine),
        mealSaturatedFatG: Math.round(mealSatFat * 10) / 10,
      },
    };
  }

  // 2. Local / Offline Fallback Evaluation (Data-Driven V8 profiles + AI Vision signals)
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
    return {
      warnings: [],
      alerts: [],
      hasCriticalAllergy: false,
      requiresSafetyConfirmation: false,
      overallRiskLevel: 'SAFE',
      metrics: null,
    };
  }

  if (conds.size === 0 && allergyEntries.length === 0) {
    return {
      warnings: [],
      alerts: [],
      hasCriticalAllergy: false,
      requiresSafetyConfirmation: false,
      overallRiskLevel: 'SAFE',
      metrics: null,
    };
  }

  const uniqueCodes = new Set(
    (foodCodes || []).map((c) => normalizeFoodCode(c)).filter(Boolean)
  );

  const alerts = [];
  const emittedAllergyKey = new Set();

  // Gather profiles from component DTOs (if present) or offline V8 map + AI signals
  const candidateDetails = [];
  uniqueCodes.forEach((code) => {
    const matchedComp = Array.isArray(components)
      ? components.find((c) => normalizeFoodCode(c.foodCode) === code)
      : null;
    if (matchedComp && Array.isArray(matchedComp.allergenDetails) && matchedComp.allergenDetails.length > 0) {
      matchedComp.allergenDetails.forEach((d) =>
        candidateDetails.push({ foodCode: code, foodName: matchedComp.displayName || code, ...d })
      );
    } else if (OFFLINE_FOOD_ALLERGEN_PROFILES[code]) {
      OFFLINE_FOOD_ALLERGEN_PROFILES[code].forEach((d) =>
        candidateDetails.push({ foodCode: code, foodName: matchedComp?.displayName || code, ...d })
      );
    }
  });

  aiAllergens.forEach((tag) => {
    candidateDetails.push({
      foodCode: 'AI_VISION',
      foodName: 'Món quét AI',
      allergenCode: tag,
      presenceType: 'CONTAINS',
      ingredientSource: `AI Vision phát hiện dấu hiệu ${ALLERGEN_SHORT_LABEL[tag] || tag}`,
      removable: false,
    });
  });

  allergyEntries.forEach((pref) => {
    candidateDetails.forEach((detail) => {
      if (!allergenMatches(pref.code, detail.allergenCode)) return;
      const dedupeGroup = `${pref.code}`;
      if (emittedAllergyKey.has(dedupeGroup)) return;
      emittedAllergyKey.add(dedupeGroup);

      const alertKey = `${detail.foodCode}|${detail.allergenCode}`;
      const dismissedByRemoval = Boolean(detail.removable && removedSet.has(alertKey));
      const isSevere = pref.severity === 'SEVERE';
      const severity = isSevere
        ? detail.presenceType === 'MAY_CONTAIN'
          ? 'HIGH'
          : 'CRITICAL'
        : detail.presenceType === 'MAY_CONTAIN'
          ? 'MODERATE'
          : 'HIGH';

      const baseLabel = LABEL_MAP[pref.code] || `Dị ứng ${pref.code}`;
      alerts.push({
        code: detail.allergenCode,
        category: 'ALLERGY',
        severity,
        presenceType: detail.presenceType,
        triggerFoodCode: detail.foodCode,
        triggerFoodName: detail.foodName,
        ingredientSource: detail.ingredientSource,
        removable: Boolean(detail.removable),
        alertKey,
        dismissedByRemoval,
        title: `${baseLabel} (${isSevere ? 'Mức nặng' : 'Nhạy cảm nhẹ'})`,
        message: `${baseLabel}: ${detail.ingredientSource}!`,
      });
    });
  });

  // Offline condition warnings (preserves full backward compatibility)
  const offlineCondTags = new Set(aiConditions);
  if (uniqueCodes.has('CHAO_LONG') || uniqueCodes.has('SHRIMP_BOILED') || uniqueCodes.has('GOI_CUON') || uniqueCodes.has('BUN_RIEU') || uniqueCodes.has('SALMON_FILLET')) {
    offlineCondTags.add('GOUT');
  }
  if (uniqueCodes.has('XOI') || uniqueCodes.has('XOI_XEO') || uniqueCodes.has('COM_RANG') || uniqueCodes.has('COM_DEP') || uniqueCodes.has('RICE_WHITE') || uniqueCodes.has('BANH_CHUNG')) {
    offlineCondTags.add('DIABETES');
  }
  if (uniqueCodes.has('BUN_DAU_MAM_TOM') || uniqueCodes.has('BUN_BO_HUE') || uniqueCodes.has('PHO_BO') || uniqueCodes.has('BUN_MAM') || uniqueCodes.has('BUN_RIEU') || uniqueCodes.has('LAU')) {
    offlineCondTags.add('HYPERTENSION');
  }
  if (uniqueCodes.has('CHAO_LONG') || uniqueCodes.has('COM_RANG') || uniqueCodes.has('COM_TAM') || uniqueCodes.has('PORK_GRILLED') || uniqueCodes.has('HEO_QUAY') || uniqueCodes.has('THIT_KHO')) {
    offlineCondTags.add('DYSLIPIDEMIA');
  }
  if (uniqueCodes.has('BUN_BO_HUE') || uniqueCodes.has('BUN_MAM') || uniqueCodes.has('BANH_TRANG_TRON') || uniqueCodes.has('CANH_CHUA')) {
    offlineCondTags.add('GASTRITIS');
  }

  const condAlerts = buildDoseAwareConditionAlerts({
    conds,
    mealConditionTags: offlineCondTags,
    mealGl: 0,
    mealSodium: 0,
    mealPurine: 0,
    mealSatFat: 0,
    mealCarb: 0,
    mealFat: 0,
    todaySummary,
  });

  const allAlerts = [...alerts, ...condAlerts].sort(
    (a, b) => severityRank(a.severity) - severityRank(b.severity)
  );
  const activeAllergies = allAlerts.filter((a) => a.category === 'ALLERGY' && !a.dismissedByRemoval);
  const hasCriticalAllergy = activeAllergies.some(
    (a) => a.severity === 'CRITICAL' || (a.severity === 'HIGH' && a.presenceType === 'MAY_CONTAIN')
  );
  const requiresSafetyConfirmation = activeAllergies.some((a) => {
    const pref = allergyEntries.find((e) => allergenMatches(e.code, a.code));
    return !pref || pref.severity === 'SEVERE';
  });

  return {
    warnings: allAlerts.filter((a) => !a.dismissedByRemoval).map((a) => a.message || a.title),
    alerts: allAlerts,
    hasCriticalAllergy,
    requiresSafetyConfirmation,
    overallRiskLevel: hasCriticalAllergy
      ? 'CRITICAL'
      : allAlerts.some((a) => !a.dismissedByRemoval && a.severity === 'HIGH')
        ? 'WARNING'
        : allAlerts.some((a) => !a.dismissedByRemoval)
          ? 'CAUTION'
          : 'SAFE',
    metrics: null,
  };
}

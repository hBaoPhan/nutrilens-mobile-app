import {
  parseCodeCsv,
  toggleCodeInCsv,
  parseAllergyEntries,
  toggleAllergyInCsv,
  toggleAllergySeverityInCsv,
  getAllergySeverity,
  allergenMatches,
  formatHealthSummaryVn,
  evaluateClinicalFoodWarnings,
} from '../../src/utils/clinicalHealth';

describe('Module 1: Clinical Health Conditions, Allergies & Food Warning Engine', () => {
  test('parses, deduplicates, and toggles health codes cleanly', () => {
    expect(parseCodeCsv('gout, DIABETES, gout, invalid-code!')).toEqual(['GOUT', 'DIABETES']);
    expect(toggleCodeInCsv('GOUT', 'DIABETES')).toBe('GOUT,DIABETES');
    expect(toggleCodeInCsv('GOUT,DIABETES', 'GOUT')).toBe('DIABETES');
  });

  test('supports per-allergy severity (SEVERE/MILD) and hierarchical seafood taxonomy', () => {
    expect(parseAllergyEntries('SEAFOOD,DAIRY:MILD')).toEqual([
      { code: 'SEAFOOD', severity: 'SEVERE' },
      { code: 'DAIRY', severity: 'MILD' },
    ]);
    expect(toggleAllergyInCsv('', 'PEANUT')).toBe('PEANUT');
    expect(toggleAllergySeverityInCsv('PEANUT', 'PEANUT')).toBe('PEANUT:MILD');
    expect(getAllergySeverity('PEANUT:MILD', 'PEANUT')).toBe('MILD');
    expect(allergenMatches('SEAFOOD', 'CRUSTACEAN')).toBe(true);
    expect(allergenMatches('SEAFOOD', 'FISH')).toBe(true);
    expect(allergenMatches('CRUSTACEAN', 'FISH')).toBe(false);
  });

  test('formats Vietnamese clinical health summary banner', () => {
    const summary = formatHealthSummaryVn('GOUT,HYPERTENSION', 'SEAFOOD');
    expect(summary).toBe('Lưu ý sức khỏe: Gout • Cao huyết áp • Dị ứng Hải sản');
    expect(formatHealthSummaryVn('', 'DAIRY:MILD')).toBe('Lưu ý sức khỏe: Dị ứng Sữa (Nhẹ)');
    expect(formatHealthSummaryVn('', '')).toBe('');
  });

  test('triggers critical allergy warning for seafood, peanut, and new 58-class dishes (BUN_RIEU, BANH_XEO)', () => {
    const res = evaluateClinicalFoodWarnings(['SHRIMP_BOILED', 'GOI_CUON'], '', 'SEAFOOD,PEANUT');
    expect(res.hasCriticalAllergy).toBe(true);
    expect(res.requiresSafetyConfirmation).toBe(true);
    expect(res.warnings).toHaveLength(2);
    expect(res.warnings[0]).toContain('Dị ứng Hải sản');
    expect(res.warnings[1]).toContain('Dị ứng Đậu phộng');

    const newDishRes = evaluateClinicalFoodWarnings(['BUN_RIEU'], '', 'CRUSTACEAN');
    expect(newDishRes.hasCriticalAllergy).toBe(true);
    expect(newDishRes.alerts[0].ingredientSource).toContain('Riêu cua');
  });

  test('uses authoritative server evaluation, scales dose-aware metrics by portion, and handles removable toppings', () => {
    const serverEvaluation = {
      hasCriticalAllergy: true,
      requiresSafetyConfirmation: true,
      overallRiskLevel: 'CRITICAL',
      mealGlycemicLoad: 24,
      mealSodiumMg: 500,
      mealPurineMg: 90,
      mealSaturatedFatG: 4,
      alerts: [
        {
          code: 'PEANUT',
          category: 'ALLERGY',
          severity: 'HIGH',
          presenceType: 'MAY_CONTAIN',
          triggerFoodCode: 'BUN_THIT_NUONG',
          triggerFoodName: 'Bún Thịt Nướng',
          ingredientSource: 'Đậu phộng rang rắc mặt tô',
          removable: true,
          title: 'Dị ứng Đậu phộng (Mức nặng)',
          message: 'Bún Thịt Nướng — Có thể chứa đậu phộng rang.',
        },
        {
          code: 'DIABETES',
          category: 'CONDITION',
          severity: 'HIGH',
          presenceType: 'DOSE_EXCEEDED',
          title: 'Tiểu đường: Tải đường huyết (GL) cao',
          message: 'GL ≈ 24',
        },
      ],
    };

    // At 100% portion without removing peanut -> requires safety confirmation + GL=24 HIGH
    const full = evaluateClinicalFoodWarnings(['BUN_THIT_NUONG'], 'DIABETES', 'PEANUT:SEVERE', null, {
      serverEvaluation,
      portion: 1.0,
    });
    expect(full.requiresSafetyConfirmation).toBe(true);
    expect(full.metrics.mealGlycemicLoad).toBe(24);

    // After marking peanut topping removed & reducing portion to 50% -> GL drops to 12 (MODERATE), confirmation cleared
    const adjusted = evaluateClinicalFoodWarnings(['BUN_THIT_NUONG'], 'DIABETES', 'PEANUT:SEVERE', null, {
      serverEvaluation,
      portion: 0.5,
      removedAllergenKeys: ['BUN_THIT_NUONG|PEANUT'],
    });
    expect(adjusted.requiresSafetyConfirmation).toBe(false);
    expect(adjusted.metrics.mealGlycemicLoad).toBe(12);
    const diabAlert = adjusted.alerts.find((a) => a.code === 'DIABETES');
    expect(diabAlert.severity).toBe('MODERATE');
  });

  test('triggers chronic condition warnings (Gout, Diabetes, Hypertension, Gastritis)', () => {
    const goutRes = evaluateClinicalFoodWarnings(['CHAO_LONG'], 'GOUT', '');
    expect(goutRes.hasCriticalAllergy).toBe(false);
    expect(goutRes.warnings[0]).toContain('Purin');

    const multiRes = evaluateClinicalFoodWarnings(
      ['BEEF_PHO', 'XOI', 'BUN_BO_HUE'],
      'DIABETES,HYPERTENSION,GASTRITIS',
      ''
    );
    expect(multiRes.warnings.length).toBeGreaterThanOrEqual(3);
  });
});

import {
  parseCodeCsv,
  toggleCodeInCsv,
  formatHealthSummaryVn,
  evaluateClinicalFoodWarnings,
} from '../../src/utils/clinicalHealth';

describe('Module 1: Clinical Health Conditions, Allergies & Food Warning Engine', () => {
  test('parses, deduplicates, and toggles health codes cleanly', () => {
    expect(parseCodeCsv('gout, DIABETES, gout, invalid-code!')).toEqual(['GOUT', 'DIABETES']);
    expect(toggleCodeInCsv('GOUT', 'DIABETES')).toBe('GOUT,DIABETES');
    expect(toggleCodeInCsv('GOUT,DIABETES', 'GOUT')).toBe('DIABETES');
  });

  test('formats Vietnamese clinical health summary banner', () => {
    const summary = formatHealthSummaryVn('GOUT,HYPERTENSION', 'SEAFOOD');
    expect(summary).toBe('Lưu ý sức khỏe: Gout • Cao huyết áp • Dị ứng Hải sản');
    expect(formatHealthSummaryVn('', '')).toBe('');
  });

  test('triggers critical allergy warning for seafood and peanut dishes', () => {
    const res = evaluateClinicalFoodWarnings(['SHRIMP_BOILED', 'GOI_CUON'], '', 'SEAFOOD,PEANUT');
    expect(res.hasCriticalAllergy).toBe(true);
    expect(res.warnings).toHaveLength(2);
    expect(res.warnings[0]).toContain('Dị ứng Hải sản');
    expect(res.warnings[1]).toContain('Dị ứng Đậu phộng');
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

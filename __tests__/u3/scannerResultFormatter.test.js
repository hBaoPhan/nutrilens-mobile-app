import React from 'react';
import { render, screen } from '@testing-library/react-native';
import {
  groupScanComponents,
  summarizeScanResult,
} from '../../src/utils/scannerResultFormatter';
import { ScanResultSheet } from '../../src/components/scanner/ScanResultSheet';

describe('U3: Scanner Multi-Item Title Priority, Duplicate Grouping & Touch Isolation', () => {
  test('groups duplicate foodCode entries and sums kcal, weight, and macros', () => {
    const grouped = groupScanComponents([
      {
        foodCode: 'APPLE',
        displayName: 'Táo Đỏ',
        emoji: '🍎',
        foodType: 'RAW_INGREDIENT',
        caloriesKcal: 95,
        estimatedWeightGrams: 180,
        effectiveVolumeCm3: 180,
        proteinGrams: 0.5,
        carbGrams: 25,
        fatGrams: 0.3,
      },
      {
        foodCode: 'APPLE',
        displayName: 'Táo Đỏ',
        emoji: '🍎',
        foodType: 'RAW_INGREDIENT',
        caloriesKcal: 95,
        estimatedWeightGrams: 180,
        effectiveVolumeCm3: 180,
        proteinGrams: 0.5,
        carbGrams: 25,
        fatGrams: 0.3,
      },
    ]);

    expect(grouped).toHaveLength(1);
    expect(grouped[0].count).toBe(2);
    expect(grouped[0].caloriesKcal).toBe(190);
    expect(grouped[0].estimatedWeightGrams).toBe(360);
    expect(grouped[0].carbGrams).toBe(50);
  });

  test('applies Unity title priority: single unique code -> 2x Name, ignores generic summaryTitle for multi-item plates', () => {
    const singleDuplicate = summarizeScanResult({
      summaryTitle: 'Phân tích tổng hợp khẩu phần AR',
      components: [
        { foodCode: 'APPLE', displayName: 'Táo Đỏ', emoji: '🍎', foodType: 'RAW_INGREDIENT', caloriesKcal: 95 },
        { foodCode: 'APPLE', displayName: 'Táo Đỏ', emoji: '🍎', foodType: 'RAW_INGREDIENT', caloriesKcal: 95 },
      ],
    });
    expect(singleDuplicate.title).toBe('🍎 2x Táo Đỏ');
    expect(singleDuplicate.foodTypeBadgeLabel).toBe('Nguyên liệu đơn');

    const genericMulti = summarizeScanResult({
      summaryTitle: 'Phân tích tổng hợp khẩu phần AR',
      components: [
        { foodCode: 'PHO_BO', displayName: 'Phở Bò', emoji: '🍜', caloriesKcal: 420 },
        { foodCode: 'BANANA', displayName: 'Chuối Chín', emoji: '🍌', caloriesKcal: 105 },
      ],
    });
    expect(genericMulti.title).toBe('🥗 Đĩa Ăn Đa Thành Phần (2 loại)');
    expect(genericMulti.foodTypeBadgeLabel).toBeNull();

    const customMulti = summarizeScanResult({
      summaryTitle: 'Combo Bữa Sáng Phở & Chuối',
      components: [
        { foodCode: 'PHO_BO', displayName: 'Phở Bò', emoji: '🍜', caloriesKcal: 420 },
        { foodCode: 'BANANA', displayName: 'Chuối Chín', emoji: '🍌', caloriesKcal: 105 },
      ],
    });
    expect(customMulti.title).toBe('Combo Bữa Sáng Phở & Chuối');
  });

  test('ScanResultSheet renders grouped vertical rows, single-item badge, and isolates touch responder', async () => {
    await render(
      <ScanResultSheet
        analysisResult={{
          summaryTitle: 'Phân tích tổng hợp khẩu phần AR',
          totalCaloriesKcal: 190,
          totalEstimatedWeightGrams: 360,
          totalEffectiveVolumeCm3: 360,
          totalProteinGrams: 1,
          totalCarbGrams: 50,
          totalFatGrams: 0.6,
          components: [
            {
              foodCode: 'APPLE',
              displayName: 'Táo Đỏ',
              emoji: '🍎',
              foodType: 'RAW_INGREDIENT',
              caloriesKcal: 95,
              estimatedWeightGrams: 180,
              effectiveVolumeCm3: 180,
              proteinGrams: 0.5,
              carbGrams: 25,
              fatGrams: 0.3,
            },
            {
              foodCode: 'APPLE',
              displayName: 'Táo Đỏ',
              emoji: '🍎',
              foodType: 'RAW_INGREDIENT',
              caloriesKcal: 95,
              estimatedWeightGrams: 180,
              effectiveVolumeCm3: 180,
              proteinGrams: 0.5,
              carbGrams: 25,
              fatGrams: 0.3,
            },
          ],
        }}
        avgConfidence={0.95}
        onSaveMeal={jest.fn()}
        onCancel={jest.fn()}
      />
    );

    const sheet = screen.getByTestId('scan-result-sheet');
    expect(sheet.props.onStartShouldSetResponder()).toBe(true);
    expect(screen.getByTestId('scan-sheet-title').props.children).toBe('🍎 2x Táo Đỏ');
    expect(screen.getByTestId('scan-food-type-badge')).toBeTruthy();
    expect(screen.getByText('Nguyên liệu đơn')).toBeTruthy();
    expect(screen.getByTestId('scan-grouped-item-APPLE')).toBeTruthy();
    expect(screen.getByText('x2')).toBeTruthy();
  });
});

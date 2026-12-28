import React from 'react';
import { Alert } from 'react-native';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { ScanResultSheet } from '../../src/components/scanner/ScanResultSheet';

describe('Module 5: ScanResultSheet (Clinical Allergy Banner, Portion Math & Save)', () => {
  const mockAnalysis = {
    totalCaloriesKcal: 600,
    totalEstimatedWeightGrams: 400,
    totalEffectiveVolumeCm3: 380,
    totalProteinGrams: 35,
    totalCarbGrams: 65,
    totalFatGrams: 18,
    components: [
      {
        foodCode: 'SHRIMP_BOILED',
        displayName: 'Tôm Luộc Bóc Vỏ',
        emoji: '🦐',
        caloriesKcal: 600,
        estimatedWeightGrams: 400,
        effectiveVolumeCm3: 380,
        proteinGrams: 35,
        carbGrams: 65,
        fatGrams: 18,
      },
    ],
  };

  test('renders critical allergy warning banner, rescales portion 150%, and requires 2-step safety confirmation before saving', async () => {
    const onSaveMeal = jest.fn();
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});

    await render(
      <ScanResultSheet
        analysisResult={mockAnalysis}
        avgConfidence={0.94}
        healthConditions="GOUT"
        allergies="SEAFOOD"
        onSaveMeal={onSaveMeal}
        onCancel={jest.fn()}
      />
    );

    expect(screen.getByTestId('scan-clinical-warning-banner')).toBeTruthy();
    expect(screen.getByTestId('scan-total-kcal').props.children.join('')).toBe('600 kcal');

    await fireEvent.press(screen.getByTestId('scan-portion-150'));
    expect(screen.getByTestId('scan-total-kcal').props.children.join('')).toBe('900 kcal');

    await fireEvent.press(screen.getByTestId('scan-meal-type-DINNER'));
    await fireEvent.press(screen.getByTestId('scan-btn-save'));

    // Severe allergy triggers 2-step Safety Confirmation Gate before calling onSaveMeal
    expect(onSaveMeal).not.toHaveBeenCalled();
    expect(alertSpy).toHaveBeenCalledWith(
      'Xác nhận an toàn dị ứng',
      expect.any(String),
      expect.any(Array)
    );
    const confirmAction = alertSpy.mock.calls[0][2].find((b) => b.style === 'destructive');
    confirmAction.onPress();

    expect(onSaveMeal).toHaveBeenCalledTimes(1);
    expect(onSaveMeal.mock.calls[0][0]).toMatchObject({
      mealType: 'DINNER',
      totalKcal: 900,
      totalWeightG: 600,
    });

    alertSpy.mockRestore();
  });
});

import React from 'react';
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

  test('renders critical allergy warning banner, rescales portion 150%, and submits meal payload', async () => {
    const onSaveMeal = jest.fn();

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

    expect(onSaveMeal).toHaveBeenCalledTimes(1);
    expect(onSaveMeal.mock.calls[0][0]).toMatchObject({
      mealType: 'DINNER',
      totalKcal: 900,
      totalWeightG: 600,
    });
  });
});

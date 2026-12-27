import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { findFoodByCode } from '../../src/constants/foodsData';
import { normalizeMealRecommendation } from '../../src/utils/recommendationNormalizer';
import { RecommendationCard } from '../../src/components/dashboard/RecommendationCard';

describe('U1: Flyway V6 Food Calibration & MealRecommendationResponseDTO Alignment', () => {
  test('matches Flyway V6 calibrated volumeCm3 and density for broth soups, vegetables, and coconut', () => {
    expect(findFoodByCode('PHO_BO')).toMatchObject({ volumeCm3: 441, density: 1.02 });
    expect(findFoodByCode('BUN_BO_HUE')).toMatchObject({ volumeCm3: 441, density: 1.02 });
    expect(findFoodByCode('CARROT')).toMatchObject({ volumeCm3: 100, density: 1.0 });
    expect(findFoodByCode('CUCUMBER')).toMatchObject({ volumeCm3: 105, density: 0.95 });
    expect(findFoodByCode('COCONUT')).toMatchObject({ volumeCm3: 143, density: 0.7 });
  });

  test('normalizes live recommendation-service MealRecommendationResponseDTO into UI dish & advice', () => {
    const liveServerDto = {
      username: 'baophan',
      currentMealType: 'DINNER',
      recommendedDish: 'Ức Gà Nướng / Luộc',
      foodCode: 'CHICKEN_BREAST',
      targetDailyKcal: 2100,
      consumedTodayKcal: 1450,
      remainingTodayKcal: 650,
      status: 'ON_TRACK',
      healthGoal: 'LOSE_WEIGHT',
      aiAdvice: 'Bạn còn 650 kcal cho bữa tối. Ức gà giàu đạm nạc giúp no lâu và bảo toàn cơ bắp.',
      modelSource: 'gemini-rag',
      candidateDishes: [
        {
          id: 17,
          foodCode: 'CHICKEN_BREAST',
          displayName: 'Ức Gà Nướng / Luộc',
          category: 'Dinner',
          servingWeightG: 150,
          servingVolumeCm3: 153,
          kcalPer100g: 165,
          proteinPer100g: 31,
          carbPer100g: 0,
          fatPer100g: 3.6,
          iconType: 'meat',
          iconBgColor: '#EBF5FF',
          iconColor: '#0284C7',
        },
      ],
    };

    const norm = normalizeMealRecommendation(liveServerDto);
    expect(norm.targetMealType).toBe('Bữa Tối');
    expect(norm.aiReasoningSummary).toContain('650 kcal');
    expect(norm.topDish).toMatchObject({
      foodCode: 'CHICKEN_BREAST',
      displayName: 'Ức Gà Nướng / Luộc',
      suggestedWeightG: 150,
      estimatedKcal: 248,
      proteinG: 46.5,
      iconType: 'meat',
    });
  });

  test('renders RecommendationCard with vector FoodIconBadge and real Gemini RAG advice', async () => {
    await render(
      <RecommendationCard
        recommendation={{
          currentMealType: 'LUNCH',
          recommendedDish: 'Phở Bò Tái Nạm',
          foodCode: 'PHO_BO',
          remainingTodayKcal: 800,
          aiAdvice: 'Phở bò cung cấp cân bằng đạm và tinh bột cho buổi trưa năng động.',
        }}
      />
    );

    expect(screen.getByTestId('recommendation-food-icon')).toBeTruthy();
    expect(screen.getByTestId('recommendation-dish-title').props.children).toBe('Phở Bò Tái Nạm');
    expect(screen.getByTestId('recommendation-rationale').props.children).toContain(
      'Phở bò cung cấp cân bằng đạm'
    );
  });

  test('strips Markdown formatting from RecommendationCard advice and dish titles', async () => {
    await render(
      <RecommendationCard
        recommendation={{
          currentMealType: 'DINNER',
          recommendedDish: '**Ức Gà Luộc**',
          foodCode: 'CHICKEN_BREAST',
          remainingTodayKcal: 600,
          aiAdvice:
            'Bạn nên dùng **Ức Gà Luộc** (**248 kcal**) kết hợp:\n- *Súp Lơ Xanh* (`51 kcal`) 🥦',
        }}
      />
    );

    const titleText = screen.getByTestId('recommendation-dish-title').props.children;
    const rationaleText = screen.getByTestId('recommendation-rationale').props.children;
    expect(titleText).toBe('Ức Gà Luộc');
    expect(rationaleText).toBe(
      'Bạn nên dùng Ức Gà Luộc (248 kcal) kết hợp:\n• Súp Lơ Xanh (51 kcal)'
    );
    expect(rationaleText).not.toContain('**');
    expect(rationaleText).not.toContain('`');
    expect(rationaleText).not.toContain('🥦');
  });
});

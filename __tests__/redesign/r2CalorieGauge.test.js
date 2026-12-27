import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { ThemeProvider } from '../../src/context/ThemeContext';
import { CalorieGaugeCard } from '../../src/components/dashboard/CalorieGaugeCard';

describe('R2: CalorieGaugeCard Horseshoe Diagonal-Hatch Gauge', () => {
  test('displays daily consumed kcal in center and ONLY remaining kcal underneath', async () => {
    await render(
      <ThemeProvider>
        <CalorieGaugeCard
          consumedKcal={650}
          dailyGoal={2077}
          remainingKcal={1427}
          progressPercent={31}
        />
      </ThemeProvider>
    );

    expect(screen.getByTestId('home-consumed-kcal').props.children).toBe('650');
    const subText = screen.getByTestId('home-remaining-kcal').props.children.join('');
    expect(subText).toBe('Còn lại 1,427 kcal');
    expect(subText).not.toContain('%');
    expect(subText).not.toContain('Đã nạp');
  });
});

import {
  FOODS_DATABASE,
  normalizeFoodCode,
  findFoodByCode,
  getFoodsByCategory,
} from '../../src/constants/foodsData';

describe('Module 0: 30-Class Vietnamese Food Taxonomy & Helpers', () => {
  test('contains all 30 classes (14 composite dishes + 16 atomic ingredients)', () => {
    expect(FOODS_DATABASE).toHaveLength(30);
    const composites = FOODS_DATABASE.filter((f) => f.foodType === 'COMPOSITE_DISH');
    const atomics = FOODS_DATABASE.filter((f) => f.foodType === 'ATOMIC_INGREDIENT');
    expect(composites).toHaveLength(14);
    expect(atomics).toHaveLength(16);
  });

  test('normalizes YOLOv8 aliases (BEEF_PHO -> PHO_BO, BROKEN_RICE -> COM_TAM)', () => {
    expect(normalizeFoodCode('beef_pho')).toBe('PHO_BO');
    expect(normalizeFoodCode('BROKEN_RICE')).toBe('COM_TAM');
    expect(findFoodByCode('BEEF_PHO')?.name).toContain('Phở Bò');
    expect(findFoodByCode('BROKEN_RICE')?.name).toContain('Cơm Tấm');
  });

  test('filters catalog cleanly by category', () => {
    const breakfast = getFoodsByCategory('Breakfast');
    expect(breakfast.length).toBeGreaterThan(0);
    expect(breakfast.every((f) => f.category === 'Breakfast')).toBe(true);
    expect(getFoodsByCategory('ALL')).toHaveLength(30);
  });

  test('every food entry has positive nutritional density and calories', () => {
    FOODS_DATABASE.forEach((food) => {
      expect(food.foodCode).toBeTruthy();
      expect(food.kcal).toBeGreaterThan(0);
      expect(food.weightG).toBeGreaterThan(0);
      expect(food.density).toBeGreaterThan(0);
    });
  });
});

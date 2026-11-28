import {
  DAY_GOAL_STATUS,
  getDayGoalStatus,
  buildCalendarMonthGrid,
  formatMonthTitleVn,
} from '../../src/utils/calendarUtils';

describe('Module 4: Calendar Grid & DayGoalStatus Calculations', () => {
  test('classifies daily calories into NONE, ACHIEVED, and WARNING', () => {
    expect(getDayGoalStatus(0, 2000)).toBe(DAY_GOAL_STATUS.NONE);
    expect(getDayGoalStatus(1850, 2000)).toBe(DAY_GOAL_STATUS.ACHIEVED);
    expect(getDayGoalStatus(2150, 2000)).toBe(DAY_GOAL_STATUS.ACHIEVED); // within 110%
    expect(getDayGoalStatus(2400, 2000)).toBe(DAY_GOAL_STATUS.WARNING);
  });

  test('builds a Monday-first padded month grid for November 2026', () => {
    const cells = buildCalendarMonthGrid(2026, 10); // Nov 2026 (0-based month 10)
    expect(cells.length % 7).toBe(0);
    const activeDays = cells.filter((c) => !c.empty);
    expect(activeDays).toHaveLength(30);
    expect(activeDays[0].iso).toBe('2026-11-01');
    expect(activeDays[29].iso).toBe('2026-11-30');
    expect(formatMonthTitleVn(2026, 10)).toBe('Tháng 11, 2026');
  });
});

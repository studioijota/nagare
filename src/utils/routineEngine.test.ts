import { describe, expect, it } from 'vitest';
import {
  DEFAULT_ACTIVITIES,
  applyDailyShifts,
  computeFlowDelay,
  filterByEnergyMode,
  formatDuration,
  formatEndTime,
  getActivitiesForDay,
  getWeekStrip,
  isActivityPast,
  pickActiveAndNext,
  shiftTime,
} from './routineEngine';

describe('Tiimo routineEngine', () => {
  it('formats end time and human-friendly durations', () => {
    expect(formatEndTime('09:30', 120)).toBe('11:30');
    expect(formatDuration(45)).toBe('45 min');
    expect(formatDuration(90)).toBe('1h 30m');
    expect(formatDuration(120)).toBe('2h');
  });

  it('shiftTime adds delta and clamps cleanly to end of day', () => {
    expect(shiftTime('09:30', 15)).toBe('09:45');
    expect(shiftTime('23:45', 15)).toBe('23:50');
  });

  it('isActivityPast detects finished time windows', () => {
    const morningGym = DEFAULT_ACTIVITIES[0]; // 06:30 + 60 = 07:30
    expect(isActivityPast(morningGym, 7 * 60 + 25)).toBe(false);
    expect(isActivityPast(morningGym, 7 * 60 + 30)).toBe(true);
  });

  it('filters activities by dayOfWeek and sorts chronologically', () => {
    const wed = getActivitiesForDay(DEFAULT_ACTIVITIES, 3);
    const sun = getActivitiesForDay(DEFAULT_ACTIVITIES, 0);

    expect(wed.some((a) => a.id === 'act-academia')).toBe(true);
    expect(sun.some((a) => a.id === 'act-academia')).toBe(false);
    expect(wed[0].startTime).toBe('06:30');
  });

  it('pickActiveAndNext chooses in-progress activity, ignores skipped items, and falls back cleanly', () => {
    const wed = getActivitiesForDay(DEFAULT_ACTIVITIES, 3);
    const duringBlock1 = pickActiveAndNext(wed, ['act-academia', 'act-med-0830'], 9 * 60 + 20);
    expect(duringBlock1.active?.id).toBe('act-edicao-1');
    expect(duringBlock1.next?.id).toBe('act-edicao-2');

    // Skipping act-edicao-1 advances active to act-edicao-2
    const afterSkip = pickActiveAndNext(
      wed,
      ['act-academia', 'act-med-0830'],
      9 * 60 + 20,
      ['act-edicao-1'],
    );
    expect(afterSkip.active?.id).toBe('act-edicao-2');

    const allIds = wed.map((a) => a.id);
    expect(pickActiveAndNext(wed, allIds, 10 * 60)).toEqual({
      active: null,
      next: null,
    });
  });

  it('computeFlowDelay shifts current + following when idle, and extends current + shifts following when running', () => {
    const wed = getActivitiesForDay(DEFAULT_ACTIVITIES, 3);
    // Focus on act-edicao-2 (10:00, 45 min) with act-edicao-3 (14:30) after it
    const idleShifts = computeFlowDelay(wed, 'act-edicao-2', [], [], false, {}, 15);
    const shiftedIdle = applyDailyShifts(wed, idleShifts);
    expect(shiftedIdle.find((a) => a.id === 'act-edicao-2')?.startTime).toBe('10:15');
    expect(shiftedIdle.find((a) => a.id === 'act-edicao-3')?.startTime).toBe('14:45');
    // Earlier item untouched
    expect(shiftedIdle.find((a) => a.id === 'act-med-0830')?.startTime).toBe('08:30');

    const runningShifts = computeFlowDelay(wed, 'act-edicao-2', [], [], true, {}, 15);
    const shiftedRunning = applyDailyShifts(wed, runningShifts);
    const block2Running = shiftedRunning.find((a) => a.id === 'act-edicao-2');
    expect(block2Running?.startTime).toBe('10:00');
    expect(block2Running?.durationMin).toBe(60);
    expect(shiftedRunning.find((a) => a.id === 'act-edicao-3')?.startTime).toBe('14:45');
  });

  it('filterByEnergyMode hides non-essential items when lowEnergy is true and reports hiddenCount', () => {
    const wed = getActivitiesForDay(DEFAULT_ACTIVITIES, 3);
    const full = filterByEnergyMode(wed, false);
    expect(full.visible).toHaveLength(wed.length);
    expect(full.hiddenCount).toBe(0);

    const low = filterByEnergyMode(wed, true);
    expect(low.visible.every((a) => a.essential !== false)).toBe(true);
    expect(low.hiddenCount).toBe(wed.length - low.visible.length);
    expect(low.hiddenCount).toBeGreaterThan(0);
  });

  it('getWeekStrip always returns 7 days starting Monday through Sunday', () => {
    const strip = getWeekStrip(new Date(2026, 11, 2));
    expect(strip).toHaveLength(7);
    expect(strip[0].weekdayShort).toBe('Seg');
    expect(strip[6].weekdayShort).toBe('Dom');
    expect(strip.find((d) => d.isToday)?.dayNumber).toBe('02');
  });
});

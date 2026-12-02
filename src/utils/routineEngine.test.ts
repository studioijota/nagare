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
    const morningMed = DEFAULT_ACTIVITIES[0]; // 07:30 + 10 = 07:40
    expect(isActivityPast(morningMed, 7 * 60 + 35)).toBe(false);
    expect(isActivityPast(morningMed, 7 * 60 + 40)).toBe(true);
  });

  it('filters activities by dayOfWeek and sorts chronologically', () => {
    const wed = getActivitiesForDay(DEFAULT_ACTIVITIES, 3);
    const tue = getActivitiesForDay(DEFAULT_ACTIVITIES, 2);

    expect(wed.some((a) => a.id === 'act-academia')).toBe(true);
    expect(tue.some((a) => a.id === 'act-academia')).toBe(false);
    expect(wed[0].startTime).toBe('07:30');
  });

  it('pickActiveAndNext chooses in-progress activity, ignores skipped items, and falls back cleanly', () => {
    const wed = getActivitiesForDay(DEFAULT_ACTIVITIES, 3);
    const duringGym = pickActiveAndNext(wed, ['act-med-manha'], 8 * 60 + 20);
    expect(duringGym.active?.id).toBe('act-academia');
    expect(duringGym.next?.id).toBe('act-trab-manha');

    // Skipping act-academia advances active to act-trab-manha
    const afterSkip = pickActiveAndNext(
      wed,
      ['act-med-manha'],
      8 * 60 + 20,
      ['act-academia'],
    );
    expect(afterSkip.active?.id).toBe('act-trab-manha');

    const allIds = wed.map((a) => a.id);
    expect(pickActiveAndNext(wed, allIds, 10 * 60)).toEqual({
      active: null,
      next: null,
    });
  });

  it('computeFlowDelay shifts current + following when idle, and extends current + shifts following when running', () => {
    const wed = getActivitiesForDay(DEFAULT_ACTIVITIES, 3);
    // Focus on act-almoco (12:30, 60 min) with act-trab-tarde (14:00) after it
    const idleShifts = computeFlowDelay(wed, 'act-almoco', [], [], false, {}, 15);
    const shiftedIdle = applyDailyShifts(wed, idleShifts);
    expect(shiftedIdle.find((a) => a.id === 'act-almoco')?.startTime).toBe('12:45');
    expect(shiftedIdle.find((a) => a.id === 'act-trab-tarde')?.startTime).toBe('14:15');
    // Earlier item untouched
    expect(shiftedIdle.find((a) => a.id === 'act-med-manha')?.startTime).toBe('07:30');

    const runningShifts = computeFlowDelay(wed, 'act-almoco', [], [], true, {}, 15);
    const shiftedRunning = applyDailyShifts(wed, runningShifts);
    const almocoRunning = shiftedRunning.find((a) => a.id === 'act-almoco');
    expect(almocoRunning?.startTime).toBe('12:30');
    expect(almocoRunning?.durationMin).toBe(75);
    expect(shiftedRunning.find((a) => a.id === 'act-trab-tarde')?.startTime).toBe('14:15');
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

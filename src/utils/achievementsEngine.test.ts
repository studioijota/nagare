import { describe, expect, it } from 'vitest';
import { TiimoAppState } from '../types';
import { evaluateAchievements } from './achievementsEngine';
import { DEFAULT_ACTIVITIES } from './routineEngine';

function makeEmptyState(): TiimoAppState {
  return {
    theme: 'light',
    sound: true,
    activities: [],
    completedByDate: {},
    skippedByDate: {},
    lowEnergyByDate: {},
    timeShiftByDate: {},
    checklistDoneByDate: {},
  };
}

describe('achievementsEngine', () => {
  it('starts with 0 unlocked achievements on a clean empty state', () => {
    const summary = evaluateAchievements(makeEmptyState());
    expect(summary.totalCount).toBe(8);
    expect(summary.unlockedCount).toBe(0);
    expect(summary.stats.totalCompleted).toBe(0);
    expect(summary.stats.activeDays).toBe(0);
  });

  it('unlocks Primeiro Traço, Arquiteto do Ritmo, Fluxo Gentil and Harmonia accurately', () => {
    const state = makeEmptyState();
    // 3 daily activities on Wednesday 2026-12-02
    state.activities = DEFAULT_ACTIVITIES.slice(0, 3).map((a) => ({
      ...a,
      daysOfWeek: [3],
    }));
    state.completedByDate = {
      '2026-12-02': state.activities.map((a) => a.id),
    };
    state.timeShiftByDate = {
      '2026-12-02': {
        [state.activities[0].id]: { startOffsetMin: 15, extraDurationMin: 0 },
      },
    };

    const summary = evaluateAchievements(state);
    const unlockedIds = summary.items.filter((i) => i.unlocked).map((i) => i.id);

    expect(unlockedIds).toContain('primeiro-traco');
    expect(unlockedIds).toContain('arquiteto-do-ritmo');
    expect(unlockedIds).toContain('fluxo-gentil');
    expect(unlockedIds).toContain('harmonia');
    expect(unlockedIds).not.toContain('vontade-de-ferro');
  });

  it('unlocks Presença Calma, Vontade de Ferro, Raízes Firmes and Caminho dos 66 Dias across cumulative days', () => {
    const state = makeEmptyState();
    const completedByDate: Record<string, string[]> = {};
    for (let i = 1; i <= 66; i++) {
      const month = i <= 31 ? '01' : i <= 59 ? '02' : '03';
      const day = i <= 31 ? i : i <= 59 ? i - 31 : i - 59;
      const key = `2026-${month}-${String(day).padStart(2, '0')}`;
      completedByDate[key] = ['act-1'];
    }
    state.completedByDate = completedByDate;

    const summary = evaluateAchievements(state);
    const unlockedIds = summary.items.filter((i) => i.unlocked).map((i) => i.id);

    expect(summary.stats.totalCompleted).toBe(66);
    expect(summary.stats.activeDays).toBe(66);
    expect(unlockedIds).toContain('presenca-calma');
    expect(unlockedIds).toContain('vontade-de-ferro');
    expect(unlockedIds).toContain('raizes-firmes');
    expect(unlockedIds).toContain('caminho-dos-66');
  });
});

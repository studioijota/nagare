import { RoutineActivity, TiimoAppState } from '../types';
import { DEFAULT_ACTIVITIES, toDateKey } from './routineEngine';

export const STORAGE_KEY = 'nagare_rotina_v1';
const LEGACY_STORAGE_KEY = 'bussola_tiimo_v1';

export function getTodayKey(): string {
  return toDateKey(new Date());
}

export function formatHeaderDate(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'short',
  });
}

export function createStarterTiimoState(): TiimoAppState {
  return {
    theme: 'light',
    sound: true,
    activities: DEFAULT_ACTIVITIES,
    completedByDate: {},
    skippedByDate: {},
    lowEnergyByDate: {},
    timeShiftByDate: {},
    checklistDoneByDate: {},
  };
}

const DEFAULT_ESSENTIAL_BY_ID = new Map<string, boolean>(
  DEFAULT_ACTIVITIES.map((a) => [a.id, a.essential !== false]),
);

function backfillEssential(activities: RoutineActivity[]): RoutineActivity[] {
  return activities.map((act) => {
    if (typeof act.essential === 'boolean') return act;
    return {
      ...act,
      essential: DEFAULT_ESSENTIAL_BY_ID.get(act.id) ?? true,
    };
  });
}

export function loadTiimoState(): TiimoAppState {
  const starter = createStarterTiimoState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return starter;
    const parsed = JSON.parse(raw) as Partial<TiimoAppState>;
    const activities = Array.isArray(parsed.activities)
      ? backfillEssential(parsed.activities)
      : starter.activities;

    return {
      theme: parsed.theme === 'quiet' ? 'quiet' : 'light',
      sound: parsed.sound ?? true,
      activities,
      completedByDate: parsed.completedByDate ?? {},
      skippedByDate: parsed.skippedByDate ?? {},
      lowEnergyByDate: parsed.lowEnergyByDate ?? {},
      timeShiftByDate: parsed.timeShiftByDate ?? {},
      checklistDoneByDate: parsed.checklistDoneByDate ?? {},
    };
  } catch {
    return starter;
  }
}

export function saveTiimoState(state: TiimoAppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}

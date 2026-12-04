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

const LEGACY_SAMPLE_IDS = new Set([
  'act-med-manha',
  'act-academia',
  'act-trab-manha',
  'act-almoco',
  'act-trab-tarde',
  'act-casa',
  'act-estudo',
  'act-med-noite',
]);

function isUntouchedLegacySample(activities: RoutineActivity[]): boolean {
  if (activities.length === 0) return false;
  const hasLegacyId = activities.some(
    (a) => a.id === 'act-med-manha' || a.id === 'act-almoco' || a.id === 'act-trab-manha',
  );
  return hasLegacyId && activities.every((a) => LEGACY_SAMPLE_IDS.has(a.id));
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
    const rawActivities = Array.isArray(parsed.activities) ? parsed.activities : null;
    const shouldUpgradeSample =
      !rawActivities || rawActivities.length === 0 || isUntouchedLegacySample(rawActivities);
    let activities = shouldUpgradeSample
      ? DEFAULT_ACTIVITIES
      : backfillEssential(rawActivities);

    const javaCardInjected = localStorage.getItem('nagare_java_card_v1') === '1';
    if (!javaCardInjected) {
      const hasJavaCard = activities.some(
        (a) => a.id === 'act-java-dio' || a.title.toLowerCase().includes('bootcamp itaú java'),
      );
      const javaDefault = DEFAULT_ACTIVITIES.find((a) => a.id === 'act-java-dio');
      if (!hasJavaCard && javaDefault) {
        activities = [...activities, javaDefault];
      }
      localStorage.setItem('nagare_java_card_v1', '1');
    }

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

import { ActivityColor, ActivityTimeShift, RoutineActivity } from '../types';

export interface ActivityTemplate {
  label: string;
  title: string;
  icon: string;
  color: ActivityColor;
  durationMin: number;
  essential: boolean;
}

export const ACTIVITY_TEMPLATES: ActivityTemplate[] = [
  { label: 'Medicação', title: 'Tomar medicação', icon: 'pill', color: 'lavanda', durationMin: 10, essential: true },
  { label: 'Academia', title: 'Ir para a academia', icon: 'dumbbell', color: 'menta', durationMin: 60, essential: false },
  { label: 'Trabalho', title: 'Bloco de trabalho', icon: 'laptop', color: 'ceu', durationMin: 90, essential: false },
  { label: 'Estudo', title: 'Estudo focado', icon: 'book', color: 'ambar', durationMin: 45, essential: false },
  { label: 'Casa', title: 'Tarefas domésticas', icon: 'broom', color: 'pessego', durationMin: 30, essential: false },
  { label: 'Refeição', title: 'Refeição com calma', icon: 'utensils', color: 'salvia', durationMin: 45, essential: true },
  { label: 'Pausa', title: 'Pausa sensorial', icon: 'leaf', color: 'salvia', durationMin: 15, essential: true },
];

export const ICON_CHOICES = [
  'pill',
  'dumbbell',
  'laptop',
  'book',
  'broom',
  'utensils',
  'leaf',
  'shower',
  'cart',
  'walk',
  'spark',
  'sleep',
];

export const COLOR_CHOICES: { id: ActivityColor; label: string }[] = [
  { id: 'lavanda', label: 'Branco Gelo' },
  { id: 'menta', label: 'Cinza Claro' },
  { id: 'ceu', label: 'Prata' },
  { id: 'ambar', label: 'Cinza Médio' },
  { id: 'pessego', label: 'Grafite' },
  { id: 'salvia', label: 'Preto Suave' },
];

export const DEFAULT_ACTIVITIES: RoutineActivity[] = [
  {
    id: 'act-academia',
    title: 'Academia',
    icon: 'dumbbell',
    color: 'menta',
    startTime: '06:30',
    durationMin: 60,
    daysOfWeek: [1, 2, 3, 4, 5, 6],
    checklist: [
      { id: 'c-1', text: 'Vestir roupa de treino sem negociar' },
      { id: 'c-2', text: 'Sair pela porta em 5 minutos' },
    ],
    essential: false,
  },
  {
    id: 'act-med-0830',
    title: 'Remédio (08:30)',
    icon: 'pill',
    color: 'lavanda',
    startTime: '08:30',
    durationMin: 5,
    daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
    checklist: [{ id: 'c-3', text: "Tomar remédio com 1 copo d'água" }],
    essential: true,
  },
  {
    id: 'act-edicao-1',
    title: 'Trabalho: Edição · Bloco 1 (Corte & Gancho)',
    icon: 'laptop',
    color: 'ceu',
    startTime: '09:00',
    durationMin: 45,
    daysOfWeek: [1, 2, 3, 4, 5],
    checklist: [
      { id: 'c-4', text: 'Celular longe + abrir só 1 vídeo' },
      { id: 'c-5', text: 'Corte bruto feio em 15 min (zero perfeccionismo)' },
      { id: 'c-6', text: 'Travar o gancho dos 3 primeiros segundos' },
    ],
    essential: true,
  },
  {
    id: 'act-edicao-2',
    title: 'Trabalho: Edição · Bloco 2 (Finalizar & Postar)',
    icon: 'laptop',
    color: 'ceu',
    startTime: '10:00',
    durationMin: 45,
    daysOfWeek: [1, 2, 3, 4, 5],
    checklist: [
      { id: 'c-7', text: 'Legenda e áudio objetivos (sem inventar moda)' },
      { id: 'c-8', text: 'Exportar e publicar sem repensar' },
    ],
    essential: false,
  },
  {
    id: 'act-edicao-3',
    title: 'Trabalho: Edição · Bloco 3 (Adiantar Amanhã)',
    icon: 'laptop',
    color: 'ceu',
    startTime: '14:30',
    durationMin: 45,
    daysOfWeek: [1, 2, 3, 4, 5],
    checklist: [
      { id: 'c-9', text: 'Separar 1 produto/referência de amanhã' },
      { id: 'c-10', text: 'Deixar projeto aberto já com o 1º clipe na timeline' },
    ],
    essential: false,
  },
  {
    id: 'act-java-dio',
    title: 'Estudo: Bootcamp Itaú Java (Código na Mão)',
    icon: 'book',
    color: 'ambar',
    startTime: '16:00',
    durationMin: 45,
    daysOfWeek: [1, 2, 3, 4, 5],
    checklist: [
      { id: 'c-13', text: 'Abrir IntelliJ IDEA ao lado da aula (sem modo Netflix)' },
      { id: 'c-14', text: 'Pausar e digitar cada linha de código na mão' },
      { id: 'c-15', text: 'Anotar onde parei ao encerrar os 45 min' },
    ],
    essential: false,
  },
  {
    id: 'act-med-1800',
    title: 'Remédio (18:00)',
    icon: 'pill',
    color: 'lavanda',
    startTime: '18:00',
    durationMin: 5,
    daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
    checklist: [{ id: 'c-11', text: 'Pausar tudo e tomar no horário exato' }],
    essential: true,
  },
  {
    id: 'act-med-2100',
    title: 'Remédio (21:00)',
    icon: 'pill',
    color: 'lavanda',
    startTime: '21:00',
    durationMin: 5,
    daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
    checklist: [{ id: 'c-12', text: 'Tomar remédio da noite + desacelerar telas' }],
    essential: true,
  },
];

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function shiftTime(hhmm: string, deltaMin: number): string {
  const raw = timeToMinutes(hhmm) + deltaMin;
  const clamped = Math.max(0, Math.min(23 * 60 + 50, raw));
  const h = String(Math.floor(clamped / 60)).padStart(2, '0');
  const m = String(clamped % 60).padStart(2, '0');
  return `${h}:${m}`;
}

export function applyDailyShifts(
  activities: RoutineActivity[],
  shifts: Record<string, ActivityTimeShift>,
): RoutineActivity[] {
  return activities
    .map((act) => {
      const shift = shifts[act.id];
      if (!shift) return act;
      return {
        ...act,
        startTime: shiftTime(act.startTime, shift.startOffsetMin),
        durationMin: Math.max(5, act.durationMin + shift.extraDurationMin),
      };
    })
    .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));
}

export function isActivityPast(activity: RoutineActivity, nowMinutes: number): boolean {
  return nowMinutes >= timeToMinutes(activity.startTime) + activity.durationMin;
}

export function formatEndTime(startTime: string, durationMin: number): string {
  const total = (timeToMinutes(startTime) + durationMin) % (24 * 60);
  const h = String(Math.floor(total / 60)).padStart(2, '0');
  const m = String(total % 60).padStart(2, '0');
  return `${h}:${m}`;
}

export function formatDuration(min: number): string {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const rem = min % 60;
  return rem === 0 ? `${h}h` : `${h}h ${rem}m`;
}

export function getActivitiesForDay(
  activities: RoutineActivity[],
  dayOfWeek: number,
): RoutineActivity[] {
  return activities
    .filter((act) => act.daysOfWeek.includes(dayOfWeek))
    .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));
}

export function filterByEnergyMode(
  activities: RoutineActivity[],
  lowEnergy: boolean,
): { visible: RoutineActivity[]; hiddenCount: number } {
  if (!lowEnergy) {
    return { visible: activities, hiddenCount: 0 };
  }
  const visible = activities.filter((act) => act.essential !== false);
  return {
    visible,
    hiddenCount: Math.max(0, activities.length - visible.length),
  };
}

export function pickActiveAndNext(
  dayActivities: RoutineActivity[],
  completedIds: string[],
  nowMinutes?: number,
  skippedIds: string[] = [],
): { active: RoutineActivity | null; next: RoutineActivity | null } {
  const pending = dayActivities.filter(
    (a) => !completedIds.includes(a.id) && !skippedIds.includes(a.id),
  );
  if (pending.length === 0) return { active: null, next: null };

  let activeIndex = 0;

  if (nowMinutes !== undefined) {
    const inWindowIdx = pending.findIndex((a) => {
      const start = timeToMinutes(a.startTime);
      const end = start + a.durationMin;
      return nowMinutes >= start && nowMinutes < end;
    });

    if (inWindowIdx >= 0) {
      activeIndex = inWindowIdx;
    } else {
      const upcomingIdx = pending.findIndex((a) => timeToMinutes(a.startTime) >= nowMinutes);
      activeIndex = upcomingIdx >= 0 ? upcomingIdx : 0;
    }
  }

  const active = pending[activeIndex] ?? null;
  const next = active ? pending[activeIndex + 1] ?? null : null;
  return { active, next };
}

export function computeFlowDelay(
  dayActivities: RoutineActivity[],
  currentId: string,
  completedIds: string[],
  skippedIds: string[],
  isTimerRunning: boolean,
  existingShifts: Record<string, ActivityTimeShift>,
  deltaMin = 15,
): Record<string, ActivityTimeShift> {
  const ordered = [...dayActivities].sort(
    (a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime),
  );
  const currentIdx = ordered.findIndex((a) => a.id === currentId);
  if (currentIdx === -1) return existingShifts;

  const nextShifts: Record<string, ActivityTimeShift> = { ...existingShifts };

  for (let i = currentIdx; i < ordered.length; i++) {
    const act = ordered[i];
    if (completedIds.includes(act.id) || skippedIds.includes(act.id)) continue;

    const prev = nextShifts[act.id] ?? { startOffsetMin: 0, extraDurationMin: 0 };
    if (i === currentIdx && isTimerRunning) {
      nextShifts[act.id] = {
        startOffsetMin: prev.startOffsetMin,
        extraDurationMin: prev.extraDurationMin + deltaMin,
      };
    } else {
      nextShifts[act.id] = {
        startOffsetMin: prev.startOffsetMin + deltaMin,
        extraDurationMin: prev.extraDurationMin,
      };
    }
  }

  return nextShifts;
}

export interface WeekDayInfo {
  dateKey: string;
  dayOfWeek: number;
  weekdayShort: string;
  dayNumber: string;
  isToday: boolean;
}

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const WEEKDAY_SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export function getWeekStrip(referenceDate: Date = new Date()): WeekDayInfo[] {
  const todayKey = toDateKey(referenceDate);
  const currentDay = referenceDate.getDay(); // 0=Dom .. 6=Sáb
  const diffToMonday = currentDay === 0 ? -6 : 1 - currentDay;

  const monday = new Date(referenceDate);
  monday.setDate(referenceDate.getDate() + diffToMonday);

  const days: WeekDayInfo[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const key = toDateKey(d);
    const dow = d.getDay();
    days.push({
      dateKey: key,
      dayOfWeek: dow,
      weekdayShort: WEEKDAY_SHORT[dow],
      dayNumber: String(d.getDate()).padStart(2, '0'),
      isToday: key === todayKey,
    });
  }
  return days;
}

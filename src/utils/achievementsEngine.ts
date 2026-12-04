import { TiimoAppState } from '../types';
import { getActivitiesForDay } from './routineEngine';

export type SumiArtId =
  | 'brush'
  | 'stones'
  | 'wave'
  | 'enso'
  | 'moonMountain'
  | 'peak'
  | 'bamboo'
  | 'horizon';

export interface SumiAchievement {
  id: string;
  title: string;
  kanji: string;
  subtitle: string;
  quote: string;
  milestoneLabel: string;
  artId: SumiArtId;
  current: number;
  target: number;
  unlocked: boolean;
  progress: number;
}

export interface AchievementStats {
  totalCompleted: number;
  activeDays: number;
  perfectDays: number;
  shiftedDays: number;
  totalActivities: number;
}

export interface AchievementsSummary {
  stats: AchievementStats;
  items: SumiAchievement[];
  unlockedCount: number;
  totalCount: number;
}

function parseWeekdayFromDateKey(dateKey: string): number | null {
  const parts = dateKey.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return null;
  const [y, m, d] = parts;
  return new Date(y, m - 1, d).getDay();
}

export function computeAchievementStats(state: TiimoAppState): AchievementStats {
  let totalCompleted = 0;
  let activeDays = 0;
  let perfectDays = 0;

  for (const [dateKey, ids] of Object.entries(state.completedByDate ?? {})) {
    const uniqueIds = Array.from(new Set(ids));
    if (uniqueIds.length === 0) continue;

    totalCompleted += uniqueIds.length;
    activeDays += 1;

    const dow = parseWeekdayFromDateKey(dateKey);
    if (dow !== null && state.activities.length > 0) {
      const planned = getActivitiesForDay(state.activities, dow);
      if (planned.length > 0 && planned.every((act) => uniqueIds.includes(act.id))) {
        perfectDays += 1;
      }
    }
  }

  let shiftedDays = 0;
  for (const shifts of Object.values(state.timeShiftByDate ?? {})) {
    const hasShift = Object.values(shifts ?? {}).some(
      (s) => (s?.startOffsetMin ?? 0) > 0 || (s?.extraDurationMin ?? 0) > 0,
    );
    if (hasShift) shiftedDays += 1;
  }

  return {
    totalCompleted,
    activeDays,
    perfectDays,
    shiftedDays,
    totalActivities: state.activities.length,
  };
}

export function evaluateAchievements(state: TiimoAppState): AchievementsSummary {
  const stats = computeAchievementStats(state);

  const definitions: Array<Omit<SumiAchievement, 'unlocked' | 'progress'>> = [
    {
      id: 'primeiro-traco',
      title: 'Primeiro Traço',
      kanji: '初筆',
      subtitle: 'Concluir 1 atividade',
      quote: 'Todo rio nasce de uma única gota em movimento.',
      milestoneLabel: '1 atividade concluída',
      artId: 'brush',
      current: stats.totalCompleted,
      target: 1,
    },
    {
      id: 'arquiteto-do-ritmo',
      title: 'Arquiteto do Ritmo',
      kanji: '設計',
      subtitle: 'Criar 3 atividades na rotina',
      quote: 'Previsibilidade não prende o dia — ela liberta a mente.',
      milestoneLabel: '3 blocos na rotina',
      artId: 'stones',
      current: stats.totalActivities,
      target: 3,
    },
    {
      id: 'fluxo-gentil',
      title: 'Fluxo Gentil',
      kanji: '柔流',
      subtitle: 'Ajustar o ritmo com +15m',
      quote: 'A água não briga com a pedra; ela contorna e segue.',
      milestoneLabel: '1 ajuste de fluxo',
      artId: 'wave',
      current: stats.shiftedDays,
      target: 1,
    },
    {
      id: 'harmonia',
      title: 'Harmonia',
      kanji: '調和',
      subtitle: 'Completar um dia inteiro',
      quote: 'No equilíbrio da vida, encontro meu ritmo; os ventos da mudança são meu guia.',
      milestoneLabel: '1 dia completo',
      artId: 'enso',
      current: stats.perfectDays,
      target: 1,
    },
    {
      id: 'presenca-calma',
      title: 'Presença Calma',
      kanji: '静寂',
      subtitle: 'Concluir 10 atividades',
      quote: 'Um bloco por vez, em silêncio, constrói o que a pressa nunca alcança.',
      milestoneLabel: '10 atividades concluídas',
      artId: 'moonMountain',
      current: stats.totalCompleted,
      target: 10,
    },
    {
      id: 'vontade-de-ferro',
      title: 'Vontade de Ferro',
      kanji: '鉄意',
      subtitle: 'Concluir 30 atividades',
      quote: 'O peso que sustento é mais do que esforço; minha constância foi talhada no silêncio.',
      milestoneLabel: '30 atividades concluídas',
      artId: 'peak',
      current: stats.totalCompleted,
      target: 30,
    },
    {
      id: 'raizes-firmes',
      title: 'Raízes Firmes',
      kanji: '根幹',
      subtitle: 'Registrar progresso em 7 dias',
      quote: 'O bambu se curva ao vento e permanece inteiro estação após estação.',
      milestoneLabel: '7 dias ativos',
      artId: 'bamboo',
      current: stats.activeDays,
      target: 7,
    },
    {
      id: 'caminho-dos-66',
      title: 'Caminho dos 66 Dias',
      kanji: '六六',
      subtitle: 'Registrar progresso em 66 dias',
      quote: 'Sessenta e seis dias depois, o hábito deixa de ser esforço e vira natureza.',
      milestoneLabel: '66 dias ativos',
      artId: 'horizon',
      current: stats.activeDays,
      target: 66,
    },
  ];

  const items: SumiAchievement[] = definitions.map((def) => {
    const clampedCurrent = Math.min(def.current, def.target);
    const unlocked = def.current >= def.target;
    const progress = def.target > 0 ? Math.min(1, def.current / def.target) : 0;
    return {
      ...def,
      current: clampedCurrent,
      unlocked,
      progress,
    };
  });

  return {
    stats,
    items,
    unlockedCount: items.filter((i) => i.unlocked).length,
    totalCount: items.length,
  };
}

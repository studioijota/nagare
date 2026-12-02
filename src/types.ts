export type ActivityColor =
  | 'lavanda'
  | 'menta'
  | 'ceu'
  | 'ambar'
  | 'pessego'
  | 'salvia';

export interface ChecklistItem {
  id: string;
  text: string;
}

export interface RoutineActivity {
  id: string;
  title: string;
  icon: string;
  color: ActivityColor;
  startTime: string; // HH:MM
  durationMin: number;
  daysOfWeek: number[]; // 0=Dom .. 6=Sáb
  checklist: ChecklistItem[];
  essential?: boolean;
}

export interface ActivityTimeShift {
  startOffsetMin: number;
  extraDurationMin: number;
}

export interface TiimoAppState {
  theme: 'light' | 'quiet';
  sound: boolean;
  activities: RoutineActivity[];
  completedByDate: Record<string, string[]>;
  skippedByDate: Record<string, string[]>;
  lowEnergyByDate: Record<string, boolean>;
  timeShiftByDate: Record<string, Record<string, ActivityTimeShift>>;
  checklistDoneByDate: Record<string, Record<string, string[]>>;
}

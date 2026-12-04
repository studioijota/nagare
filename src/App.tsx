import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Check,
  Copy,
  Edit2,
  Feather,
  Moon,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import { ActivityColor, ActivityTimeShift, RoutineActivity, TiimoAppState } from './types';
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
} from './utils/routineEngine';
import { formatHeaderDate, getTodayKey, loadTiimoState, saveTiimoState } from './utils/storage';
import { playGentleChime } from './utils/audio';
import { ActivitySheet } from './components/ActivitySheet';
import { ActivityIcon } from './components/ActivityIcon';
import { NagareLogo } from './components/NagareLogo';
import { FocusScreen } from './components/FocusScreen';
import { AchievementsSheet } from './components/AchievementsSheet';
import { evaluateAchievements } from './utils/achievementsEngine';

const PUBLIC_URL = 'https://nagare-foco.vercel.app';

function colorStyleVars(color: ActivityColor): React.CSSProperties {
  return {
    '--act-bg': `var(--act-${color}-bg)`,
    '--act-accent': `var(--act-${color}-accent)`,
    '--act-ink': `var(--act-${color}-ink)`,
  } as React.CSSProperties;
}

interface ToastState {
  message: string;
  undoLabel?: string;
  onUndo?: () => void;
}

export function App() {
  const [state, setState] = useState<TiimoAppState>(() => loadTiimoState());
  const weekStrip = useMemo(() => getWeekStrip(new Date()), []);
  const todayKey = useMemo(() => getTodayKey(), []);
  const [selectedDateKey, setSelectedDateKey] = useState<string>(todayKey);
  const [focusedActivityId, setFocusedActivityId] = useState<string | null>(null);

  // Visual ring timer & immersive Focus Screen state
  const [focusOpen, setFocusOpen] = useState(false);
  const [timerActive, setTimerActive] = useState(false);
  const [timerRunning, setTimerRunning] = useState(false);
  const [remainingSec, setRemainingSec] = useState(0);
  const [checkInReminder, setCheckInReminder] = useState(false);
  const trackedIdRef = useRef<string | null>(null);
  const endTimeRef = useRef<number | null>(null);
  const checkInBucketRef = useRef<number>(0);

  // Sheets, splash & completion wave
  const [showSplash, setShowSplash] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }
    return true;
  });
  const [splashFading, setSplashFading] = useState(false);
  const [completingId, setCompletingId] = useState<string | null>(null);
  const completionTimerRef = useRef<number | null>(null);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<RoutineActivity | null>(null);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [achievementsOpen, setAchievementsOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const unlockedIdsRef = useRef<Set<string> | null>(null);

  const achievementsSummary = useMemo(() => evaluateAchievements(state), [state]);

  useEffect(() => {
    const currentUnlocked = new Set(
      achievementsSummary.items.filter((i) => i.unlocked).map((i) => i.id),
    );
    if (unlockedIdsRef.current === null) {
      unlockedIdsRef.current = currentUnlocked;
      return;
    }
    const newlyUnlocked = achievementsSummary.items.find(
      (i) => i.unlocked && !unlockedIdsRef.current!.has(i.id),
    );
    unlockedIdsRef.current = currentUnlocked;
    if (newlyUnlocked) {
      notify(`Selo conquistado: ${newlyUnlocked.title} ${newlyUnlocked.kanji}`);
    }
  }, [achievementsSummary]);

  useEffect(() => {
    if (!showSplash) return;
    const fadeTimer = window.setTimeout(() => setSplashFading(true), 650);
    const hideTimer = window.setTimeout(() => setShowSplash(false), 1050);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, [showSplash]);

  useEffect(() => {
    return () => {
      if (completionTimerRef.current) window.clearTimeout(completionTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const notify = (message: string, undoAction?: { label: string; onUndo: () => void }) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({
      message,
      undoLabel: undoAction?.label,
      onUndo: undoAction?.onUndo,
    });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, undoAction ? 4200 : 2500);
  };

  useEffect(() => {
    saveTiimoState(state);
  }, [state]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
  }, [state.theme]);

  const selectedDayInfo = useMemo(
    () => weekStrip.find((d) => d.dateKey === selectedDateKey) ?? weekStrip[0],
    [weekStrip, selectedDateKey],
  );

  const dayShifts = state.timeShiftByDate[selectedDateKey] ?? {};
  const completedIds = state.completedByDate[selectedDateKey] ?? [];
  const skippedIds = state.skippedByDate[selectedDateKey] ?? [];
  const isLowEnergy = Boolean(state.lowEnergyByDate[selectedDateKey]);
  const checklistDoneMap = state.checklistDoneByDate[selectedDateKey] ?? {};

  const baseDayActivities = useMemo(
    () => getActivitiesForDay(state.activities, selectedDayInfo.dayOfWeek),
    [state.activities, selectedDayInfo.dayOfWeek],
  );

  const shiftedDayActivities = useMemo(
    () => applyDailyShifts(baseDayActivities, dayShifts),
    [baseDayActivities, dayShifts],
  );

  const { visible: dayActivities, hiddenCount: lowEnergyHiddenCount } = useMemo(
    () => filterByEnergyMode(shiftedDayActivities, isLowEnergy),
    [shiftedDayActivities, isLowEnergy],
  );

  const isViewingToday = selectedDateKey === todayKey;
  const nowMinutes = useMemo(() => {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
  }, [selectedDateKey]);

  const { active: autoActive, next } = useMemo(
    () =>
      pickActiveAndNext(
        dayActivities,
        completedIds,
        isViewingToday ? nowMinutes : undefined,
        skippedIds,
      ),
    [dayActivities, completedIds, isViewingToday, nowMinutes, skippedIds],
  );

  const heroActivity = useMemo(() => {
    if (focusedActivityId) {
      const explicit = dayActivities.find(
        (a) =>
          a.id === focusedActivityId &&
          !completedIds.includes(a.id) &&
          !skippedIds.includes(a.id),
      );
      if (explicit) return explicit;
    }
    return autoActive;
  }, [focusedActivityId, dayActivities, completedIds, skippedIds, autoActive]);

  // Reset visual timer ONLY when heroActivity ID changes (not when duration extends via +15m)
  const heroId = heroActivity?.id ?? null;
  const heroDurationMin = heroActivity?.durationMin ?? 0;

  useEffect(() => {
    if (heroId !== trackedIdRef.current) {
      trackedIdRef.current = heroId;
      endTimeRef.current = null;
      checkInBucketRef.current = 0;
      setCheckInReminder(false);
      setFocusOpen(false);
      setTimerActive(false);
      setTimerRunning(false);
      setRemainingSec(heroDurationMin * 60);
    }
  }, [heroId, heroDurationMin]);

  // Also keep idle remainingSec synced if +15m is clicked while idle
  useEffect(() => {
    if (!timerActive && !timerRunning && heroActivity) {
      setRemainingSec(heroActivity.durationMin * 60);
    }
  }, [heroActivity, timerActive, timerRunning]);

  // Wall-clock accurate countdown
  useEffect(() => {
    if (!timerRunning || !heroActivity) return;

    if (!endTimeRef.current) {
      endTimeRef.current = Date.now() + remainingSec * 1000;
    }

    const interval = window.setInterval(() => {
      if (!endTimeRef.current) return;
      const secsLeft = Math.max(0, Math.ceil((endTimeRef.current - Date.now()) / 1000));
      setRemainingSec(secsLeft);

      if (heroActivity.durationMin >= 40 && secsLeft > 0) {
        const elapsed = heroActivity.durationMin * 60 - secsLeft;
        const bucket = Math.floor(elapsed / (25 * 60));
        if (bucket >= 1 && bucket > checkInBucketRef.current) {
          checkInBucketRef.current = bucket;
          setCheckInReminder(true);
          if (state.sound) playGentleChime('checkin');
        }
      }

      if (secsLeft <= 0) {
        endTimeRef.current = null;
        setTimerRunning(false);
        setCheckInReminder(false);
        if (state.sound) playGentleChime('complete');
        notify(`Tempo de "${heroActivity.title}" concluído.`);
      }
    }, 500);

    return () => window.clearInterval(interval);
  }, [timerRunning, heroActivity, remainingSec, state.sound]);

  const handleToggleTimer = (openFocusIfStarting = false) => {
    if (!heroActivity) return;
    if (!timerActive) {
      const secs = heroActivity.durationMin * 60;
      setRemainingSec(secs);
      setTimerActive(true);
      endTimeRef.current = Date.now() + secs * 1000;
      setTimerRunning(true);
      if (openFocusIfStarting) setFocusOpen(true);
      return;
    }
    if (timerRunning) {
      if (endTimeRef.current) {
        setRemainingSec(Math.max(0, Math.ceil((endTimeRef.current - Date.now()) / 1000)));
      }
      endTimeRef.current = null;
      setTimerRunning(false);
    } else {
      const secs = remainingSec > 0 ? remainingSec : heroActivity.durationMin * 60;
      setRemainingSec(secs);
      endTimeRef.current = Date.now() + secs * 1000;
      setTimerRunning(true);
      if (openFocusIfStarting) setFocusOpen(true);
    }
  };

  const handleResetTimer = () => {
    if (!heroActivity) return;
    endTimeRef.current = null;
    checkInBucketRef.current = 0;
    setCheckInReminder(false);
    setTimerRunning(false);
    setTimerActive(false);
    setRemainingSec(heroActivity.durationMin * 60);
  };

  const handleDelayFlow = () => {
    if (!heroActivity) return;
    const prevShiftsSnapshot: Record<string, ActivityTimeShift> = { ...dayShifts };
    const prevRemaining = remainingSec;
    const prevEnd = endTimeRef.current;

    const updatedShifts = computeFlowDelay(
      dayActivities,
      heroActivity.id,
      completedIds,
      skippedIds,
      timerRunning,
      dayShifts,
      15,
    );

    // Wait — computeFlowDelay takes baseDayActivities? No, careful!
    // computeFlowDelay builds NEXT cumulative shifts from existingShifts!
    // Ordering by dayActivities (which already reflects existing shifts) is valid,
    // and existingShifts is incremented by +15 cleanly.

    setState((prev) => ({
      ...prev,
      timeShiftByDate: {
        ...prev.timeShiftByDate,
        [selectedDateKey]: updatedShifts,
      },
    }));

    if (timerActive) {
      const addedSec = 15 * 60;
      setRemainingSec((r) => r + addedSec);
      if (endTimeRef.current) {
        endTimeRef.current += addedSec * 1000;
      }
    }

    notify('Fluxo adiado +15 min', {
      label: 'Desfazer',
      onUndo: () => {
        setState((prev) => ({
          ...prev,
          timeShiftByDate: {
            ...prev.timeShiftByDate,
            [selectedDateKey]: prevShiftsSnapshot,
          },
        }));
        if (timerActive) {
          setRemainingSec(prevRemaining);
          endTimeRef.current = prevEnd;
        }
        setToast(null);
      },
    });
  };

  const commitToggleActivityDone = (activityId: string) => {
    setState((prev) => {
      const prevDone = prev.completedByDate[selectedDateKey] ?? [];
      const prevSkipped = prev.skippedByDate[selectedDateKey] ?? [];
      const exists = prevDone.includes(activityId);
      const nextDone = exists
        ? prevDone.filter((id) => id !== activityId)
        : [...prevDone, activityId];

      const act = prev.activities.find((a) => a.id === activityId);
      const dayChecklistMap = prev.checklistDoneByDate[selectedDateKey] ?? {};
      const nextChecklistMap = { ...dayChecklistMap };
      if (act && act.checklist.length > 0) {
        nextChecklistMap[activityId] = exists ? [] : act.checklist.map((c) => c.id);
      }

      return {
        ...prev,
        completedByDate: {
          ...prev.completedByDate,
          [selectedDateKey]: nextDone,
        },
        skippedByDate: {
          ...prev.skippedByDate,
          [selectedDateKey]: prevSkipped.filter((id) => id !== activityId),
        },
        checklistDoneByDate: {
          ...prev.checklistDoneByDate,
          [selectedDateKey]: nextChecklistMap,
        },
      };
    });
    if (focusedActivityId === activityId) {
      setFocusedActivityId(null);
    }
  };

  const handleToggleActivityDone = (activityId: string) => {
    const isAlreadyDone = completedIds.includes(activityId);
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (isAlreadyDone || reducedMotion) {
      commitToggleActivityDone(activityId);
      return;
    }

    if (completingId === activityId) return;
    setCompletingId(activityId);
    if (completionTimerRef.current) window.clearTimeout(completionTimerRef.current);
    completionTimerRef.current = window.setTimeout(() => {
      commitToggleActivityDone(activityId);
      setCompletingId(null);
      setFocusOpen(false);
    }, 380);
  };

  const handleToggleLowEnergy = () => {
    const nextVal = !isLowEnergy;
    setState((prev) => ({
      ...prev,
      lowEnergyByDate: {
        ...prev.lowEnergyByDate,
        [selectedDateKey]: nextVal,
      },
    }));
    notify(nextVal ? 'Modo Baixa Energia ativado.' : 'Todas as atividades visíveis.');
  };

  const handleToggleSkip = (activityId: string) => {
    const isCurrentlySkipped = skippedIds.includes(activityId);
    setState((prev) => {
      const prevSkipped = prev.skippedByDate[selectedDateKey] ?? [];
      const nextSkipped = isCurrentlySkipped
        ? prevSkipped.filter((id) => id !== activityId)
        : [...prevSkipped, activityId];
      return {
        ...prev,
        skippedByDate: {
          ...prev.skippedByDate,
          [selectedDateKey]: nextSkipped,
        },
      };
    });
    if (!isCurrentlySkipped && focusedActivityId === activityId) {
      setFocusedActivityId(null);
    }
    notify(isCurrentlySkipped ? 'Atividade restaurada.' : 'Item pulado hoje.');
  };

  const handleToggleChecklistItem = (activityId: string, itemId: string) => {
    setState((prev) => {
      const dayMap = prev.checklistDoneByDate[selectedDateKey] ?? {};
      const currentDone = dayMap[activityId] ?? [];
      const nextDone = currentDone.includes(itemId)
        ? currentDone.filter((id) => id !== itemId)
        : [...currentDone, itemId];
      return {
        ...prev,
        checklistDoneByDate: {
          ...prev.checklistDoneByDate,
          [selectedDateKey]: {
            ...dayMap,
            [activityId]: nextDone,
          },
        },
      };
    });
  };

  const openBaseActivityEditor = (activityId: string) => {
    const base = state.activities.find((a) => a.id === activityId) ?? null;
    setEditingActivity(base);
    setSheetOpen(true);
  };

  const handleSaveActivity = (data: Omit<RoutineActivity, 'id'>, existingId?: string) => {
    if (existingId) {
      setState((prev) => ({
        ...prev,
        activities: prev.activities.map((a) =>
          a.id === existingId ? { ...data, id: existingId } : a,
        ),
      }));
      notify('Atividade atualizada.');
    } else {
      const created: RoutineActivity = {
        ...data,
        id: `act-${Date.now()}`,
      };
      setState((prev) => ({
        ...prev,
        activities: [...prev.activities, created],
      }));
      notify('Atividade adicionada.');
    }
  };

  const handleDeleteActivity = (id: string) => {
    setState((prev) => ({
      ...prev,
      activities: prev.activities.filter((a) => a.id !== id),
    }));
    notify('Atividade removida.');
  };

  const handleResetTodayAdjustments = () => {
    setState((prev) => {
      const nextShifts = { ...prev.timeShiftByDate };
      const nextSkips = { ...prev.skippedByDate };
      delete nextShifts[selectedDateKey];
      delete nextSkips[selectedDateKey];
      return {
        ...prev,
        timeShiftByDate: nextShifts,
        skippedByDate: nextSkips,
      };
    });
    setOptionsOpen(false);
    notify('Horários originais restaurados.');
  };

  const handleClearAllActivities = () => {
    setState((prev) => ({
      ...prev,
      activities: [],
      completedByDate: {},
      skippedByDate: {},
      lowEnergyByDate: {},
      timeShiftByDate: {},
      checklistDoneByDate: {},
    }));
    setOptionsOpen(false);
    notify('Rotina limpa.');
  };

  const handleRestoreDefaults = () => {
    setState((prev) => ({
      ...prev,
      activities: DEFAULT_ACTIVITIES,
      completedByDate: {},
      skippedByDate: {},
      lowEnergyByDate: {},
      timeShiftByDate: {},
      checklistDoneByDate: {},
    }));
    setOptionsOpen(false);
    notify('Sua rotina base foi carregada.');
  };

  const shareUrl =
    typeof window !== 'undefined' && window.location.protocol === 'https:'
      ? window.location.origin
      : PUBLIC_URL;

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      notify('Link copiado.');
    } catch {
      notify(shareUrl);
    }
  };

  // Visual ring SVG math
  const ringRadius = 46;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const totalSec = heroActivity ? Math.max(1, heroActivity.durationMin * 60) : 1;
  const ringProgress = timerActive ? Math.min(1, Math.max(0, remainingSec / totalSec)) : 1;
  const strokeDashoffset = ringCircumference * (1 - ringProgress);

  const mm = String(Math.floor(remainingSec / 60)).padStart(2, '0');
  const ss = String(remainingSec % 60).padStart(2, '0');

  const activeDayActivities = dayActivities.filter((a) => !skippedIds.includes(a.id));
  const doneCount = activeDayActivities.filter((a) => completedIds.includes(a.id)).length;
  const skippedCount = dayActivities.filter((a) => skippedIds.includes(a.id)).length;
  const hasTodayAdjustments = Object.keys(dayShifts).length > 0 || skippedCount > 0;

  const flowStopPct = useMemo(() => {
    if (dayActivities.length === 0) return 40;
    const focusIdx = heroActivity
      ? dayActivities.findIndex((a) => a.id === heroActivity.id)
      : -1;
    if (focusIdx >= 0) {
      const pct = Math.round(((focusIdx + 0.5) / dayActivities.length) * 100);
      return Math.max(12, Math.min(92, pct));
    }
    const lastDoneIdx = dayActivities.reduce(
      (acc, a, idx) => (completedIds.includes(a.id) ? idx : acc),
      -1,
    );
    if (lastDoneIdx >= 0) {
      return Math.max(12, Math.min(95, Math.round(((lastDoneIdx + 1) / dayActivities.length) * 100)));
    }
    return 18;
  }, [dayActivities, heroActivity, completedIds]);

  return (
    <div className="tiimo-shell">
      {showSplash && (
        <div
          className={`splash-overlay ${splashFading ? 'fading' : ''}`}
          onClick={() => setShowSplash(false)}
          role="presentation"
        >
          <img src="/app-icon.png" alt="Nagare" className="splash-icon" />
          <div className="splash-wordmark">NAGARE</div>
          <div className="splash-kanji">流れ</div>
        </div>
      )}

      {/* Header */}
      <header className="tiimo-header">
        <div>
          <div className="header-brand">
            <NagareLogo size={20} />
            <span>NAGARE</span>
            <span className="header-kanji">流れ</span>
          </div>
          <h1 className="header-title">
            {isViewingToday ? 'Hoje' : formatHeaderDate(selectedDateKey)}
          </h1>
          <div className="header-sub">
            {isViewingToday
              ? `${formatHeaderDate(selectedDateKey)} • ${doneCount}/${activeDayActivities.length} feitos${
                  skippedCount > 0 ? ` · ${skippedCount} pulado${skippedCount > 1 ? 's' : ''}` : ''
                }`
              : `${dayActivities.length} atividades planejadas`}
          </div>
        </div>

        <div className="header-icons">
          <button
            type="button"
            className="circle-icon-btn"
            aria-label="Conquistas Sumi-ê"
            title={`Conquistas (${achievementsSummary.unlockedCount}/${achievementsSummary.totalCount})`}
            onClick={() => setAchievementsOpen(true)}
          >
            <Award size={18} />
          </button>

          <button
            type="button"
            className={`circle-icon-btn ${isLowEnergy ? 'is-active' : ''}`}
            aria-label={isLowEnergy ? 'Desativar Modo Baixa Energia' : 'Ativar Modo Baixa Energia'}
            title="Modo Baixa Energia"
            onClick={handleToggleLowEnergy}
          >
            <Feather size={18} />
          </button>

          <button
            type="button"
            className="circle-icon-btn"
            aria-label={state.theme === 'quiet' ? 'Modo claro suave' : 'Modo escuro suave'}
            onClick={() =>
              setState((prev) => ({
                ...prev,
                theme: prev.theme === 'light' ? 'quiet' : 'light',
              }))
            }
          >
            {state.theme === 'quiet' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <button
            type="button"
            className="circle-icon-btn"
            aria-label="Opções"
            onClick={() => setOptionsOpen(true)}
          >
            <Settings size={18} />
          </button>
        </div>
      </header>

      {/* Tiimo 7-Day Week Strip */}
      <nav className="week-strip" aria-label="Dias da semana">
        {weekStrip.map((day) => {
          const isSelected = day.dateKey === selectedDateKey;
          return (
            <button
              key={day.dateKey}
              type="button"
              className={`week-day-pill ${isSelected ? 'selected' : ''}`}
              aria-current={isSelected ? 'date' : undefined}
              onClick={() => {
                setSelectedDateKey(day.dateKey);
                setFocusedActivityId(null);
              }}
            >
              <span className="week-day-name">{day.weekdayShort}</span>
              <span className="week-day-num">{day.dayNumber}</span>
              {day.isToday && <span className="today-dot" aria-label="Hoje" />}
            </button>
          );
        })}
      </nav>

      {isLowEnergy && (
        <div className="low-energy-banner" role="status">
          <span>
            Modo Baixa Energia
            {lowEnergyHiddenCount > 0
              ? ` · ${lowEnergyHiddenCount} não ${lowEnergyHiddenCount === 1 ? 'essencial oculto' : 'essenciais ocultos'}`
              : ' · apenas essenciais'}
          </span>
          <button type="button" className="skip-pill-btn" onClick={handleToggleLowEnergy}>
            Mostrar tudo
          </button>
        </div>
      )}

      {/* Hero Visual Focus Ring Card */}
      {heroActivity ? (
        <section
          className={`hero-focus-card ${completingId === heroActivity.id ? 'is-completing' : ''}`}
          style={colorStyleVars(heroActivity.color)}
          aria-label="Atividade em foco"
        >
          <div className="hero-top-row">
            <div className="ring-wrap">
              <svg
                width="112"
                height="112"
                viewBox="0 0 112 112"
                style={{ position: 'absolute', inset: 0, transform: 'rotate(-90deg)' }}
                aria-hidden="true"
              >
                <circle
                  cx="56"
                  cy="56"
                  r={ringRadius}
                  fill="var(--bg-surface)"
                  stroke="var(--border-subtle)"
                  strokeWidth="7"
                />
                <circle
                  cx="56"
                  cy="56"
                  r={ringRadius}
                  fill="none"
                  stroke="var(--act-accent)"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={strokeDashoffset}
                  style={{ transition: 'stroke-dashoffset 0.4s linear' }}
                />
              </svg>
              <span className="ring-emoji" aria-hidden="true">
                <ActivityIcon name={heroActivity.icon} size={40} />
              </span>
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="hero-header-row">
                <div className="hero-kicker">
                  {timerRunning ? 'Em andamento' : isViewingToday ? 'Agora' : 'Selecionada'}
                </div>
                <button
                  type="button"
                  className="mini-edit-btn"
                  aria-label={`Editar ${heroActivity.title}`}
                  onClick={() => openBaseActivityEditor(heroActivity.id)}
                >
                  <Edit2 size={14} />
                </button>
              </div>
              <div className="hero-act-title">{heroActivity.title}</div>
              {timerActive ? (
                <button
                  type="button"
                  onClick={() => setFocusOpen(true)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    padding: 0,
                    textAlign: 'left',
                  }}
                  aria-label="Abrir tela de foco"
                >
                  <div className="hero-countdown">
                    {mm}:{ss}
                  </div>
                </button>
              ) : (
                <div className="hero-time-row">
                  {heroActivity.startTime} – {formatEndTime(heroActivity.startTime, heroActivity.durationMin)} ·{' '}
                  {formatDuration(heroActivity.durationMin)}
                </div>
              )}
            </div>
          </div>

          {heroActivity.checklist.length > 0 && (
            <div className="hero-checklist">
              {heroActivity.checklist.map((step) => {
                const stepDone = (checklistDoneMap[heroActivity.id] ?? []).includes(step.id);
                return (
                  <button
                    key={step.id}
                    type="button"
                    className={`hero-check-item ${stepDone ? 'done' : ''}`}
                    onClick={() => handleToggleChecklistItem(heroActivity.id, step.id)}
                  >
                    <span
                      className={`circle-check ${stepDone ? 'checked' : ''}`}
                      style={{ width: 22, height: 22 }}
                    >
                      {stepDone && <Check size={13} />}
                    </span>
                    <span>{step.text}</span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="hero-btns">
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className="btn btn-soft"
                style={{ flex: 1 }}
                onClick={() => handleToggleTimer(true)}
              >
                {timerRunning ? <Pause size={17} /> : <Play size={17} />}
                {timerActive ? (timerRunning ? 'Pausar' : 'Continuar') : 'Iniciar'}
              </button>

              {timerActive && !timerRunning && (
                <button
                  type="button"
                  className="btn btn-soft"
                  style={{ width: 44, padding: 0 }}
                  aria-label="Reiniciar timer"
                  onClick={handleResetTimer}
                >
                  <RotateCcw size={16} />
                </button>
              )}
            </div>

            <button
              type="button"
              className="btn btn-accent"
              onClick={() => handleToggleActivityDone(heroActivity.id)}
            >
              <Check size={18} />
              Feito
            </button>

            <button
              type="button"
              className="delay-btn"
              title="Adiar fluxo em 15 minutos"
              aria-label="Adiar fluxo em 15 minutos"
              onClick={handleDelayFlow}
            >
              +15m
            </button>
          </div>

          {next && next.id !== heroActivity.id && (
            <div className="hero-next-bar">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span>A seguir:</span>
                <ActivityIcon name={next.icon} size={15} />
                <strong>{next.title}</strong>
              </span>
              <span style={{ fontFamily: 'var(--font-mono)', flexShrink: 0 }}>
                {next.startTime}
              </span>
            </div>
          )}
        </section>
      ) : dayActivities.length > 0 ? (
        <section className="hero-focus-card" style={colorStyleVars('salvia')}>
          <div style={{ textAlign: 'center', padding: '6px 0' }}>
            <div style={{ display: 'inline-flex', justifyContent: 'center' }}>
              <ActivityIcon name="leaf" size={32} />
            </div>
            <div className="hero-act-title" style={{ marginTop: 6 }}>
              Rotina do dia concluída
            </div>
            <p style={{ fontSize: '0.86rem', color: 'var(--act-ink)', marginTop: 4 }}>
              Todas as atividades ativas de hoje foram encerradas.
            </p>
          </div>
        </section>
      ) : null}

      {/* Visual Vertical Timeline */}
      <section className="timeline-section" aria-label="Linha do tempo do dia">
        {dayActivities.length === 0 ? (
          <div
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderRadius: 18,
              padding: '28px 18px',
              textAlign: 'center',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <p style={{ color: 'var(--ink-secondary)', fontSize: '0.92rem' }}>
              Nenhuma atividade para este dia da semana ainda.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              style={{ marginTop: 12 }}
              onClick={() => {
                setEditingActivity(null);
                setSheetOpen(true);
              }}
            >
              <Plus size={17} />
              Adicionar atividade
            </button>
          </div>
        ) : (
          <div className="timeline-list">
            <div
              className="timeline-rail"
              style={{ '--flow-stop': `${flowStopPct}%` } as React.CSSProperties}
              aria-hidden="true"
            />
            {dayActivities.map((act) => {
              const isDone = completedIds.includes(act.id);
              const isSkipped = skippedIds.includes(act.id);
              const isFocused = heroActivity?.id === act.id;
              const isCompleting = completingId === act.id;
              const isPast =
                isViewingToday &&
                !isDone &&
                !isSkipped &&
                !isFocused &&
                isActivityPast(act, nowMinutes);
              const stepsDone = (checklistDoneMap[act.id] ?? []).length;

              return (
                <div
                  key={act.id}
                  className="timeline-item"
                  style={colorStyleVars(act.color)}
                >
                  <button
                    type="button"
                    className={`icon-bubble ${isDone ? 'is-done' : ''} ${
                      isSkipped ? 'is-skipped' : ''
                    } ${isPast ? 'is-past' : ''}`}
                    aria-label={`Focar em ${act.title}`}
                    onClick={() => {
                      if (!isDone && !isSkipped) setFocusedActivityId(act.id);
                    }}
                  >
                    <ActivityIcon name={act.icon} size={22} />
                    {isDone && (
                      <span className="bubble-done-badge">
                        <Check size={11} />
                      </span>
                    )}
                  </button>

                  <div
                    className={`timeline-card ${isFocused ? 'is-focused' : ''} ${
                      isDone ? 'is-done' : ''
                    } ${isSkipped ? 'is-skipped' : ''} ${isPast ? 'is-past' : ''} ${
                      isCompleting ? 'is-completing' : ''
                    }`}
                  >
                    <button
                      type="button"
                      className="timeline-card-body"
                      onClick={() => {
                        if (isDone || isSkipped) {
                          openBaseActivityEditor(act.id);
                        } else {
                          setFocusedActivityId(act.id);
                        }
                      }}
                    >
                      <div className="timeline-time">
                        {act.startTime} – {formatEndTime(act.startTime, act.durationMin)} ·{' '}
                        {formatDuration(act.durationMin)}
                      </div>
                      <div className={`timeline-title ${isDone || isSkipped ? 'done' : ''}`}>
                        {act.title}
                      </div>
                      {isSkipped ? (
                        <div className="skipped-label">Pulado hoje · toque no círculo para voltar</div>
                      ) : (
                        !isDone &&
                        act.checklist.length > 0 && (
                          <div className="timeline-sub">
                            {stepsDone}/{act.checklist.length} passos
                          </div>
                        )
                      )}
                    </button>

                    <div className="timeline-right-actions">
                      {isPast && (
                        <button
                          type="button"
                          className="skip-pill-btn"
                          aria-label={`Pular ${act.title}`}
                          onClick={() => handleToggleSkip(act.id)}
                        >
                          Pular
                        </button>
                      )}

                      {isFocused && (
                        <button
                          type="button"
                          className="mini-edit-btn"
                          aria-label={`Editar ${act.title}`}
                          onClick={() => openBaseActivityEditor(act.id)}
                        >
                          <Edit2 size={14} />
                        </button>
                      )}

                      <button
                        type="button"
                        className={`circle-check ${isDone ? 'checked' : ''}`}
                        aria-label={
                          isSkipped
                            ? `Restaurar ${act.title}`
                            : isDone
                              ? `Desmarcar ${act.title}`
                              : `Marcar ${act.title} como feita`
                        }
                        onClick={() =>
                          isSkipped ? handleToggleSkip(act.id) : handleToggleActivityDone(act.id)
                        }
                      >
                        {isDone && <Check size={15} />}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Floating Add Button */}
      <button
        type="button"
        className="fab-btn"
        aria-label="Adicionar atividade"
        onClick={() => {
          setEditingActivity(null);
          setSheetOpen(true);
        }}
      >
        <Plus size={26} />
      </button>

      {/* Add / Edit Bottom Sheet */}
      <ActivitySheet
        isOpen={sheetOpen}
        initialActivity={editingActivity}
        defaultDayOfWeek={selectedDayInfo.dayOfWeek}
        onClose={() => setSheetOpen(false)}
        onSave={handleSaveActivity}
        onDelete={handleDeleteActivity}
      />

      {/* Options Bottom Sheet */}
      {optionsOpen && (
        <div
          className="sheet-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Opções"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOptionsOpen(false);
          }}
        >
          <div className="sheet-panel">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h2 style={{ fontSize: '1.15rem' }}>Opções</h2>
              <button
                type="button"
                className="circle-icon-btn"
                aria-label="Fechar opções"
                onClick={() => setOptionsOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn"
                style={{ flex: 1 }}
                onClick={() =>
                  setState((prev) => ({ ...prev, sound: !prev.sound }))
                }
              >
                Som no fim do timer: {state.sound ? 'Ligado' : 'Desligado'}
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => playGentleChime('complete')}
              >
                Testar
              </button>
            </div>

            {hasTodayAdjustments && (
              <button type="button" className="btn" onClick={handleResetTodayAdjustments}>
                Restaurar horários de hoje
              </button>
            )}

            <button type="button" className="btn" onClick={handleClearAllActivities}>
              Limpar todas as atividades
            </button>

            <button type="button" className="btn" onClick={handleRestoreDefaults}>
              Carregar minha rotina base
            </button>

            <div
              style={{
                padding: '12px',
                borderRadius: 14,
                backgroundColor: 'var(--bg-canvas)',
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <span className="field-label" style={{ marginBottom: 0 }}>
                Abrir no celular
              </span>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', wordBreak: 'break-all' }}>
                  {shareUrl}
                </span>
                <button
                  type="button"
                  className="chip-btn active"
                  onClick={handleCopyUrl}
                >
                  <Copy size={14} />
                  Copiar
                </button>
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
                No Safari (iPhone) ou Chrome (Android), toque em &ldquo;Adicionar à Tela de Início&rdquo;.
              </p>
            </div>
          </div>
        </div>
      )}

      {focusOpen && heroActivity && (
        <FocusScreen
          activity={heroActivity}
          nextActivity={next}
          remainingSec={remainingSec}
          timerRunning={timerRunning}
          soundEnabled={state.sound}
          checklistDoneIds={checklistDoneMap[heroActivity.id] ?? []}
          showCheckInReminder={checkInReminder}
          isCompleting={completingId === heroActivity.id}
          onDismissCheckIn={() => setCheckInReminder(false)}
          onMinimize={() => setFocusOpen(false)}
          onToggleSound={() =>
            setState((prev) => ({ ...prev, sound: !prev.sound }))
          }
          onToggleTimer={() => handleToggleTimer(false)}
          onResetTimer={handleResetTimer}
          onDelayFlow={handleDelayFlow}
          onComplete={() => handleToggleActivityDone(heroActivity.id)}
          onToggleChecklist={(itemId) => handleToggleChecklistItem(heroActivity.id, itemId)}
        />
      )}

      <AchievementsSheet
        isOpen={achievementsOpen}
        summary={achievementsSummary}
        onClose={() => setAchievementsOpen(false)}
      />

      {toast && (
        <div className="toast-pill" role="status" aria-live="polite">
          <span>{toast.message}</span>
          {toast.onUndo && (
            <button type="button" className="toast-undo-btn" onClick={toast.onUndo}>
              {toast.undoLabel ?? 'Desfazer'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default App;

import React from 'react';
import {
  ArrowLeft,
  Check,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ActivityColor, RoutineActivity } from '../types';
import { formatDuration, formatEndTime } from '../utils/routineEngine';
import { ActivityIcon } from './ActivityIcon';
import { NagareLogo } from './NagareLogo';

interface FocusScreenProps {
  activity: RoutineActivity;
  nextActivity: RoutineActivity | null;
  remainingSec: number;
  timerRunning: boolean;
  soundEnabled: boolean;
  checklistDoneIds: string[];
  showCheckInReminder: boolean;
  isCompleting: boolean;
  onDismissCheckIn: () => void;
  onMinimize: () => void;
  onToggleSound: () => void;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  onDelayFlow: () => void;
  onComplete: () => void;
  onToggleChecklist: (itemId: string) => void;
}

function colorStyleVars(color: ActivityColor): React.CSSProperties {
  return {
    '--act-bg': `var(--act-${color}-bg)`,
    '--act-accent': `var(--act-${color}-accent)`,
    '--act-ink': `var(--act-${color}-ink)`,
  } as React.CSSProperties;
}

export const FocusScreen: React.FC<FocusScreenProps> = ({
  activity,
  nextActivity,
  remainingSec,
  timerRunning,
  soundEnabled,
  checklistDoneIds,
  showCheckInReminder,
  isCompleting,
  onDismissCheckIn,
  onMinimize,
  onToggleSound,
  onToggleTimer,
  onResetTimer,
  onDelayFlow,
  onComplete,
  onToggleChecklist,
}) => {
  const ringRadius = 96;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const totalSec = Math.max(1, activity.durationMin * 60);
  const progress = Math.min(1, Math.max(0, remainingSec / totalSec));
  const strokeDashoffset = ringCircumference * (1 - progress);

  const mm = String(Math.floor(remainingSec / 60)).padStart(2, '0');
  const ss = String(remainingSec % 60).padStart(2, '0');

  return (
    <div
      className={`focus-screen-overlay ${isCompleting ? 'is-completing' : ''}`}
      style={colorStyleVars(activity.color)}
      role="dialog"
      aria-modal="true"
      aria-label={`Modo foco: ${activity.title}`}
    >
      <div className="focus-screen-inner">
        {/* Top bar */}
        <header className="focus-screen-header">
          <button
            type="button"
            className="focus-back-btn"
            onClick={onMinimize}
          >
            <ArrowLeft size={17} />
            <span>Voltar</span>
          </button>

          <div className="focus-brand-pill">
            <NagareLogo size={18} />
            <span>Foco</span>
          </div>

          <button
            type="button"
            className="circle-icon-btn"
            aria-label={soundEnabled ? 'Desativar som' : 'Ativar som'}
            onClick={onToggleSound}
          >
            {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
        </header>

        {/* Centerpiece visual ring */}
        <main className="focus-screen-main">
          <div className="focus-ring-large">
            <svg
              width="216"
              height="216"
              viewBox="0 0 216 216"
              style={{ position: 'absolute', inset: 0, transform: 'rotate(-90deg)' }}
              aria-hidden="true"
            >
              <circle
                cx="108"
                cy="108"
                r={ringRadius}
                fill="var(--bg-surface)"
                stroke="var(--border-subtle)"
                strokeWidth="9"
              />
              <circle
                cx="108"
                cy="108"
                r={ringRadius}
                fill="none"
                stroke="var(--act-accent)"
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={strokeDashoffset}
                style={{ transition: 'stroke-dashoffset 0.4s linear' }}
              />
            </svg>
            <div className="focus-ring-center">
              <ActivityIcon name={activity.icon} size={46} />
            </div>
          </div>

          <div className="focus-countdown-large">
            {mm}:{ss}
          </div>
          <h1 className="focus-title-large">{activity.title}</h1>
          <div className="focus-range-sub">
            {activity.startTime} – {formatEndTime(activity.startTime, activity.durationMin)} ·{' '}
            {formatDuration(activity.durationMin)}
          </div>

          {showCheckInReminder && (
            <div className="focus-checkin-card" role="status">
              <span>Pausa rápida · beba água e solte os ombros</span>
              <button
                type="button"
                className="chip-btn active"
                onClick={onDismissCheckIn}
              >
                Ok
              </button>
            </div>
          )}

          {activity.checklist.length > 0 && (
            <div className="focus-checklist-box">
              {activity.checklist.map((step) => {
                const done = checklistDoneIds.includes(step.id);
                return (
                  <button
                    key={step.id}
                    type="button"
                    className={`focus-check-row ${done ? 'done' : ''}`}
                    onClick={() => onToggleChecklist(step.id)}
                  >
                    <span
                      className={`circle-check ${done ? 'checked' : ''}`}
                      style={{ width: 24, height: 24 }}
                    >
                      {done && <Check size={13} />}
                    </span>
                    <span>{step.text}</span>
                  </button>
                );
              })}
            </div>
          )}
        </main>

        {/* Bottom controls */}
        <footer className="focus-screen-footer">
          <div className="focus-actions-row">
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className="btn"
                style={{ flex: 1 }}
                onClick={onToggleTimer}
              >
                {timerRunning ? <Pause size={17} /> : <Play size={17} />}
                <span>{timerRunning ? 'Pausar' : 'Continuar'}</span>
              </button>

              {!timerRunning && (
                <button
                  type="button"
                  className="btn"
                  style={{ width: 46, padding: 0 }}
                  aria-label="Reiniciar timer"
                  onClick={onResetTimer}
                >
                  <RotateCcw size={16} />
                </button>
              )}
            </div>

            <button
              type="button"
              className="delay-btn"
              aria-label="Adiar fluxo em 15 minutos"
              onClick={onDelayFlow}
            >
              +15m
            </button>

            <button
              type="button"
              className="btn btn-accent"
              onClick={onComplete}
            >
              <Check size={18} />
              <span>Feito</span>
            </button>
          </div>

          {nextActivity && nextActivity.id !== activity.id && (
            <div className="focus-next-hint">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span>A seguir:</span>
                <ActivityIcon name={nextActivity.icon} size={14} />
                <strong>{nextActivity.title}</strong>
              </span>
              <span style={{ fontFamily: 'var(--font-mono)' }}>{nextActivity.startTime}</span>
            </div>
          )}
        </footer>
      </div>
    </div>
  );
};

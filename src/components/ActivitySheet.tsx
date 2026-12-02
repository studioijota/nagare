import React, { useEffect, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { ActivityColor, ChecklistItem, RoutineActivity } from '../types';
import { ActivityIcon } from './ActivityIcon';
import {
  ACTIVITY_TEMPLATES,
  COLOR_CHOICES,
  ICON_CHOICES,
  formatDuration,
} from '../utils/routineEngine';

interface ActivitySheetProps {
  isOpen: boolean;
  initialActivity: RoutineActivity | null;
  defaultDayOfWeek: number;
  onClose: () => void;
  onSave: (data: Omit<RoutineActivity, 'id'>, existingId?: string) => void;
  onDelete?: (id: string) => void;
}

const DAY_LABELS = [
  { dow: 1, short: 'Seg' },
  { dow: 2, short: 'Ter' },
  { dow: 3, short: 'Qua' },
  { dow: 4, short: 'Qui' },
  { dow: 5, short: 'Sex' },
  { dow: 6, short: 'Sáb' },
  { dow: 0, short: 'Dom' },
];

const MIN_DURATION_MIN = 5;
const MAX_DURATION_MIN = 360;
const DURATION_STEP_MIN = 5;

export const ActivitySheet: React.FC<ActivitySheetProps> = ({
  isOpen,
  initialActivity,
  defaultDayOfWeek,
  onClose,
  onSave,
  onDelete,
}) => {
  const [title, setTitle] = useState('');
  const [icon, setIcon] = useState('📚');
  const [color, setColor] = useState<ActivityColor>('ambar');
  const [startTime, setStartTime] = useState('18:30');
  const [durationMin, setDurationMin] = useState(30);
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [essential, setEssential] = useState(true);
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);
  const [newStep, setNewStep] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (initialActivity) {
      setTitle(initialActivity.title);
      setIcon(initialActivity.icon);
      setColor(initialActivity.color);
      setStartTime(initialActivity.startTime);
      setDurationMin(initialActivity.durationMin);
      setDaysOfWeek(initialActivity.daysOfWeek);
      setEssential(initialActivity.essential !== false);
      setChecklist(initialActivity.checklist);
    } else {
      setTitle('');
      setIcon('book');
      setColor('ambar');
      setStartTime('18:00');
      setDurationMin(30);
      setDaysOfWeek([1, 2, 3, 4, 5].includes(defaultDayOfWeek) ? [1, 2, 3, 4, 5] : [defaultDayOfWeek]);
      setEssential(false);
      setChecklist([]);
    }
    setNewStep('');
  }, [isOpen, initialActivity, defaultDayOfWeek]);

  if (!isOpen) return null;

  const toggleDay = (dow: number) => {
    setDaysOfWeek((prev) =>
      prev.includes(dow)
        ? prev.length > 1
          ? prev.filter((d) => d !== dow)
          : prev
        : [...prev, dow],
    );
  };

  const addStep = () => {
    if (!newStep.trim()) return;
    setChecklist((prev) => [
      ...prev,
      { id: `chk-${Date.now()}-${prev.length}`, text: newStep.trim() },
    ]);
    setNewStep('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave(
      {
        title: title.trim(),
        icon,
        color,
        startTime,
        durationMin,
        daysOfWeek,
        essential,
        checklist,
      },
      initialActivity?.id,
    );
    onClose();
  };

  return (
    <div
      className="sheet-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={initialActivity ? 'Editar atividade' : 'Nova atividade'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form className="sheet-panel" onSubmit={handleSubmit}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ fontSize: '1.15rem' }}>
            {initialActivity ? 'Editar atividade' : 'Nova atividade'}
          </h2>
          <button type="button" className="circle-icon-btn" aria-label="Fechar" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* 1-Tap Quick Presets when creating */}
        {!initialActivity && (
          <div>
            <span className="field-label">Modelos rápidos</span>
            <div className="chip-scroll">
              {ACTIVITY_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.label}
                  type="button"
                  className="chip-btn"
                  onClick={() => {
                    setTitle(tpl.title);
                    setIcon(tpl.icon);
                    setColor(tpl.color);
                    setDurationMin(tpl.durationMin);
                    setEssential(tpl.essential);
                  }}
                >
                  <ActivityIcon name={tpl.icon} size={16} />
                  <span>{tpl.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div>
          <label className="field-label" htmlFor="act-title">
            Nome da atividade
          </label>
          <input
            id="act-title"
            className="input"
            placeholder="Ex.: Ir para a academia, Tomar remédio..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '130px 1fr', gap: 10 }}>
          <div>
            <label className="field-label" htmlFor="act-time">
              Início
            </label>
            <input
              id="act-time"
              type="time"
              className="input"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
            />
          </div>

          <div>
            <span className="field-label">Duração</span>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                padding: '6px 8px',
                borderRadius: 14,
                border: '1px solid var(--border-subtle)',
                backgroundColor: 'var(--bg-canvas)',
                minHeight: 46,
              }}
            >
              <button
                type="button"
                className="chip-btn"
                aria-label="Diminuir 5 minutos"
                disabled={durationMin <= MIN_DURATION_MIN}
                onClick={() =>
                  setDurationMin((prev) => Math.max(MIN_DURATION_MIN, prev - DURATION_STEP_MIN))
                }
                style={{
                  minWidth: 52,
                  justifyContent: 'center',
                  opacity: durationMin <= MIN_DURATION_MIN ? 0.4 : 1,
                }}
              >
                -5m
              </button>
              <span
                style={{
                  fontWeight: 600,
                  fontSize: '0.95rem',
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--ink-primary)',
                  textAlign: 'center',
                  flex: 1,
                }}
              >
                {formatDuration(durationMin)}
              </span>
              <button
                type="button"
                className="chip-btn active"
                aria-label="Aumentar 5 minutos"
                disabled={durationMin >= MAX_DURATION_MIN}
                onClick={() =>
                  setDurationMin((prev) => Math.min(MAX_DURATION_MIN, prev + DURATION_STEP_MIN))
                }
                style={{
                  minWidth: 52,
                  justifyContent: 'center',
                  opacity: durationMin >= MAX_DURATION_MIN ? 0.4 : 1,
                }}
              >
                +5m
              </button>
            </div>
          </div>
        </div>

        <div>
          <span className="field-label">Ícone visual</span>
          <div className="icon-grid">
            {ICON_CHOICES.map((ic) => (
              <button
                key={ic}
                type="button"
                aria-label={`Ícone ${ic}`}
                className={`icon-choice-btn ${icon === ic ? 'active' : ''}`}
                onClick={() => setIcon(ic)}
              >
                <ActivityIcon name={ic} size={22} />
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="field-label">Tom de cinza</span>
          <div className="color-row">
            {COLOR_CHOICES.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-label={`Cor ${c.label}`}
                className={`color-swatch ${color === c.id ? 'active' : ''}`}
                style={{
                  backgroundColor: `var(--act-${c.id}-bg)`,
                  boxShadow: `inset 0 0 0 3px var(--act-${c.id}-accent)`,
                }}
                onClick={() => setColor(c.id)}
              />
            ))}
          </div>
        </div>

        <div>
          <span className="field-label">Repetir nos dias</span>
          <div className="days-row">
            {DAY_LABELS.map((d) => {
              const active = daysOfWeek.includes(d.dow);
              return (
                <button
                  key={d.dow}
                  type="button"
                  className={`day-toggle ${active ? 'active' : ''}`}
                  onClick={() => toggleDay(d.dow)}
                >
                  {d.short}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          className={`essential-toggle-row ${essential ? 'active' : ''}`}
          onClick={() => setEssential((e) => !e)}
        >
          <span>Manter no Modo Baixa Energia (essencial)</span>
          <span className="tag-mono">{essential ? 'Sim' : 'Não'}</span>
        </button>

        <div>
          <span className="field-label">Checklist opcional (passos pequenos)</span>
          {checklist.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 8 }}>
              {checklist.map((step) => (
                <div
                  key={step.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '6px 10px',
                    borderRadius: 10,
                    backgroundColor: 'var(--bg-canvas)',
                    fontSize: '0.86rem',
                  }}
                >
                  <span>{step.text}</span>
                  <button
                    type="button"
                    className="mini-edit-btn"
                    aria-label={`Remover ${step.text}`}
                    onClick={() =>
                      setChecklist((prev) => prev.filter((s) => s.id !== step.id))
                    }
                  >
                    <X size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', gap: 8 }}>
            <input
              className="input"
              placeholder="Ex.: Garrafa d'água..."
              value={newStep}
              onChange={(e) => setNewStep(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addStep();
                }
              }}
            />
            <button type="button" className="btn" onClick={addStep} aria-label="Adicionar passo">
              <Plus size={17} />
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
          {initialActivity && onDelete && (
            <button
              type="button"
              className="btn btn-danger"
              aria-label="Excluir atividade"
              onClick={() => {
                onDelete(initialActivity.id);
                onClose();
              }}
            >
              <Trash2 size={17} />
            </button>
          )}
          <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
            Salvar atividade
          </button>
        </div>
      </form>
    </div>
  );
};

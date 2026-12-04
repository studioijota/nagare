import React, { useState } from 'react';
import { Award, ChevronLeft, Lock, X } from 'lucide-react';
import { AchievementsSummary, SumiAchievement } from '../utils/achievementsEngine';
import { SumiArt } from './SumiArt';

interface AchievementsSheetProps {
  isOpen: boolean;
  summary: AchievementsSummary;
  onClose: () => void;
}

export const AchievementsSheet: React.FC<AchievementsSheetProps> = ({
  isOpen,
  summary,
  onClose,
}) => {
  const [selected, setSelected] = useState<SumiAchievement | null>(null);

  if (!isOpen) return null;

  const overallPct =
    summary.totalCount > 0
      ? Math.round((summary.unlockedCount / summary.totalCount) * 100)
      : 0;

  return (
    <div
      className="sheet-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Conquistas Sumi-ê"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setSelected(null);
          onClose();
        }
      }}
    >
      <div className="sheet-panel sumi-achievements-panel">
        {selected ? (
          <div className="sumi-detail-view">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <button
                type="button"
                className="chip-btn"
                onClick={() => setSelected(null)}
              >
                <ChevronLeft size={16} />
                <span>Voltar</span>
              </button>
              <button
                type="button"
                className="circle-icon-btn"
                aria-label="Fechar"
                onClick={() => {
                  setSelected(null);
                  onClose();
                }}
              >
                <X size={18} />
              </button>
            </div>

            <div className={`sumi-poster ${selected.unlocked ? 'is-unlocked' : 'is-locked'}`}>
              <div className="sumi-poster-kanji" aria-hidden="true">
                {selected.kanji}
              </div>
              <h2 className="sumi-poster-title">{selected.title}</h2>

              <div className="sumi-poster-frame">
                <SumiArt artId={selected.artId} size={136} />
              </div>

              <div className="sumi-poster-quote-box">
                <p className="sumi-poster-quote">&ldquo;{selected.quote}&rdquo;</p>
                <div className="sumi-poster-milestone">
                  {selected.unlocked ? (
                    <>
                      <Award size={14} />
                      <span>{selected.milestoneLabel}</span>
                    </>
                  ) : (
                    <>
                      <Lock size={13} />
                      <span>
                        Em progresso · {selected.current}/{selected.target}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h2 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span>Conquistas</span>
                  <span style={{ fontSize: '0.88rem', color: 'var(--ink-muted)', fontWeight: 400 }}>
                    印章
                  </span>
                </h2>
                <p style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)', marginTop: 2 }}>
                  {summary.unlockedCount} de {summary.totalCount} selos desbloqueados · sem pressa
                </p>
              </div>
              <button type="button" className="circle-icon-btn" aria-label="Fechar" onClick={onClose}>
                <X size={18} />
              </button>
            </div>

            {/* Progresso geral discreto */}
            <div className="sumi-progress-track" aria-label={`Progresso total ${overallPct}%`}>
              <div className="sumi-progress-fill" style={{ width: `${overallPct}%` }} />
            </div>

            {/* Métricas acumuladas sem culpa */}
            <div className="sumi-stats-strip">
              <div className="sumi-stat-cell">
                <strong>{summary.stats.totalCompleted}</strong>
                <span>Concluídas</span>
              </div>
              <div className="sumi-stat-cell">
                <strong>{summary.stats.activeDays}</strong>
                <span>Dias ativos</span>
              </div>
              <div className="sumi-stat-cell">
                <strong>{summary.stats.perfectDays}</strong>
                <span>Dias completos</span>
              </div>
            </div>

            {/* Grade de selos Sumi-ê */}
            <div className="sumi-grid">
              {summary.items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`sumi-seal-card ${item.unlocked ? 'is-unlocked' : 'is-locked'}`}
                  onClick={() => setSelected(item)}
                >
                  <div className="sumi-seal-top">
                    <span className="sumi-seal-kanji">{item.kanji}</span>
                    {!item.unlocked && <Lock size={12} style={{ opacity: 0.5 }} />}
                  </div>

                  <div className="sumi-seal-art">
                    <SumiArt artId={item.artId} size={62} />
                  </div>

                  <div className="sumi-seal-title">{item.title}</div>
                  <div className="sumi-seal-sub">{item.subtitle}</div>

                  <div className="sumi-mini-bar">
                    <div
                      className="sumi-mini-fill"
                      style={{ width: `${Math.round(item.progress * 100)}%` }}
                    />
                  </div>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

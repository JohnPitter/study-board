import { useState } from 'react';
import { Check, Clock, Lock, RotateCcw, Trash2, Trophy } from 'lucide-react';
import { disciplines, isReady } from '../content';
import { resetProgress, setFreeMode, useProgress } from '../lib/progress';
import { disciplineTotals, phaseLessonsDone, phaseState, totals } from '../lib/unlock';
import { getIcon } from '../ui/icons';
import { PHASE_STATE_LABEL } from '../ui/shell';

export function ProgressPage() {
  const p = useProgress();
  const [confirm, setConfirm] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  const t = totals(p, disciplines);

  return (
    <>
      <section className="card hero" style={{ marginBottom: 20 }}>
        <div>
          <span className="label">Progresso</span>
          <h1>Seu progresso</h1>
          <p>Fica salvo só neste navegador. Lições concluídas, notas dos desafios e preferências.</p>
          <div className="bar"><div className="bar-fill" style={{ width: `${t.percent}%` }} /></div>
        </div>
        <div className="hero-side">
          <div className="hero-stats">
            <span><b>{t.percent}%</b>geral</span>
            <span><b>{t.lessonsDone}/{t.lessons}</b>lições</span>
            <span><b>{t.challengesPassed}/{t.challenges}</b>desafios</span>
          </div>
        </div>
      </section>

      <div className="prog-layout">
        <div style={{ display: 'grid', gap: 16 }}>
          {disciplines.map((d) => {
            const Icon = getIcon(d.icon);
            const dt = disciplineTotals(p, d);
            return (
              <section key={d.id} className={`card prog-disc tone-${d.color}`}>
                <div className="trail-head">
                  <span className="trail-icon" aria-hidden="true"><Icon /></span>
                  <div className="grow">
                    <h2 style={{ fontSize: 18 }}><a href={`#/d/${d.id}`}>{d.title}</a></h2>
                    <div className="bar tone" style={{ marginTop: 6, maxWidth: 260 }}><div className="bar-fill" style={{ width: `${dt.percent}%` }} /></div>
                  </div>
                  <span className="count">{dt.percent}%</span>
                </div>
                <div className="table-scroll">
                  <table className="prog-table">
                    <thead>
                      <tr><th>Fase</th><th>Estado</th><th>Lições</th><th>Melhor nota</th><th>Tentativas</th></tr>
                    </thead>
                    <tbody>
                      {d.phases.map((ph, i) => {
                        const st = phaseState(p, ph.id);
                        const ch = p.challenges[ph.id];
                        return (
                          <tr key={ph.id}>
                            <td><strong>F{i + 1}</strong> {ph.title}</td>
                            <td>
                              <span className="chip-row" style={{ gap: 6, flexWrap: 'nowrap', whiteSpace: 'nowrap' }}>
                                {st === 'done' ? <Trophy size={14} /> : st === 'locked' ? <Lock size={14} /> : st === 'soon' ? <Clock size={14} /> : <Check size={14} />}
                                {PHASE_STATE_LABEL[st]}
                              </span>
                            </td>
                            <td className="num">{isReady(ph) ? `${phaseLessonsDone(p, ph)}/${ph.lessons.length}` : '—'}</td>
                            <td className="num">{ch ? `${ch.best}%${ch.passed ? ' ✓' : ''}` : '—'}</td>
                            <td className="num">{ch?.attempts ?? 0}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            );
          })}
        </div>

        <aside className="card settings-card" aria-label="Configurações">
          <span className="label">Configurações</span>
          <div className="switch-row">
            <div>
              <strong id="free-label">Modo livre (destravar tudo)</strong>
              <p className="muted" style={{ fontSize: 13.5 }}>Abre todas as fases, lições e desafios sem exigir a ordem. Seu progresso continua sendo salvo.</p>
            </div>
            <button
              type="button"
              className="switch"
              role="switch"
              aria-checked={p.freeMode}
              aria-labelledby="free-label"
              onClick={() => setFreeMode(!p.freeMode)}
            />
          </div>
          <hr style={{ border: 0, borderTop: '1px solid var(--border)', margin: 0, width: '100%' }} />
          <div style={{ display: 'grid', gap: 10 }}>
            <strong>Zerar progresso</strong>
            <p className="muted" style={{ fontSize: 13.5 }}>Apaga lições concluídas, notas e tentativas. O tema escolhido é mantido.</p>
            {!confirm ? (
              <button type="button" className="btn btn-danger" onClick={() => { setConfirm(true); setResetDone(false); }}>
                <Trash2 aria-hidden="true" /> Zerar progresso
              </button>
            ) : (
              <div className="confirm-box" role="alertdialog" aria-labelledby="confirm-title">
                <strong id="confirm-title">Tem certeza? Isso não pode ser desfeito.</strong>
                <div className="chip-row">
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    autoFocus
                    onClick={() => { resetProgress(); setConfirm(false); setResetDone(true); }}
                  >
                    Sim, zerar tudo
                  </button>
                  <button type="button" className="btn btn-sm" onClick={() => setConfirm(false)}>Cancelar</button>
                </div>
              </div>
            )}
            {resetDone && <p role="status" className="muted" style={{ fontSize: 13.5 }}><RotateCcw size={13} /> Progresso zerado.</p>}
          </div>
        </aside>
      </div>
    </>
  );
}

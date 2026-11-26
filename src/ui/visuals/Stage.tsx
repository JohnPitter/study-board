import { BookOpen, Pause, Play, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import type { Lesson, Visual } from '../../content/types';
import { MotionContext, useReducedMotion } from './motion';
import { stageLegend, stageMetrics } from './stageInfo';
import { VisualView } from './Visual';

const ISO = new Set(['flow', 'array', 'tree']);

/** Palco central: chips de métrica, controles, cena animada e legenda. */
export function Stage({
  lesson, idx, visual, paused, replay, onPause, onReplay,
}: {
  lesson: Lesson;
  idx: number;
  visual: Visual | undefined;
  paused: boolean;
  replay: number;
  onPause: () => void;
  onReplay: () => void;
}) {
  const reduced = useReducedMotion();
  const metrics = stageMetrics(lesson, idx);
  const legend = stageLegend(visual);
  const iso = !!visual && ISO.has(visual.type);
  const title = visual && 'title' in visual ? visual.title : undefined;

  return (
    <section className={`stage${paused ? ' is-paused' : ''}${reduced ? ' is-reduced' : ''}`} aria-label="Palco da lição">
      <div className="stage-bar">
        <ul className="chips" aria-label="Métricas do passo">
          {metrics.map((m, i) => (
            <li key={`${i}-${m.label}`} className={`chip${i === 0 ? ' is-lead' : ''}`}>
              <span className="chip-label">{m.label}</span>
              <span className="chip-value" key={m.value}>{m.value}</span>
            </li>
          ))}
        </ul>
        <div className="stage-ctrls">
          <button type="button" className="ctrl-btn" onClick={onReplay} title="Repetir a animação (R)">
            <RotateCcw aria-hidden="true" /> Repetir
          </button>
          <button type="button" className="ctrl-btn" onClick={onPause} aria-pressed={paused} title={paused ? 'Continuar (Espaço)' : 'Pausar (Espaço)'}>
            {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />} {paused ? 'Continuar' : 'Pausar'}
          </button>
        </div>
      </div>
      <div className={`stage-canvas${iso ? ' is-iso' : ' is-flat'}`}>
        {title && <span className="stage-title">{title}</span>}
        <MotionContext.Provider value={{ paused, reduced }}>
          {visual ? (
            <div className={`visual v-${visual.type}-wrap`} key={`${visual.type}-${replay}`}>
              <VisualView visual={visual} />
            </div>
          ) : (
            <div className="placeholder-visual">
              <BookOpen aria-hidden="true" />
              <span>Leia o passo ao lado.</span>
            </div>
          )}
        </MotionContext.Provider>
      </div>
      {legend.length > 0 && (
        <ul className="stage-legend" aria-label="Legenda">
          {legend.map((l) => (
            <li key={l.cls}><i className={l.cls} aria-hidden="true" />{l.text}</li>
          ))}
        </ul>
      )}
    </section>
  );
}

/**
 * Palco compacto (para exercícios/cenários fora da lição): só a cena + Repetir/Pausar
 * flutuando no canto. Uso: `<MiniStage visual={visual} />` no lugar de `<VisualView/>`.
 */
export function MiniStage({ visual }: { visual: Visual }) {
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [replay, setReplay] = useState(0);
  const iso = ISO.has(visual.type);
  return (
    <div className={`mini-stage${iso ? ' is-iso' : ''}${paused ? ' is-paused' : ''}`}>
      {iso && !reduced && (
        <div className="mini-stage-ctrls">
          <button type="button" className="ctrl-btn is-icon" onClick={() => setReplay((r) => r + 1)} title="Repetir a animação" aria-label="Repetir a animação">
            <RotateCcw aria-hidden="true" />
          </button>
          <button type="button" className="ctrl-btn is-icon" onClick={() => setPaused((p) => !p)} aria-pressed={paused} title={paused ? 'Continuar' : 'Pausar'} aria-label={paused ? 'Continuar' : 'Pausar'}>
            {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
          </button>
        </div>
      )}
      <MotionContext.Provider value={{ paused, reduced }}>
        <div className={`visual v-${visual.type}-wrap`} key={`${visual.type}-${replay}`}>
          <VisualView visual={visual} />
        </div>
      </MotionContext.Provider>
    </div>
  );
}
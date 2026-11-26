import { ArrowRight, Compass } from 'lucide-react';
import { disciplines, isReady, levelOf } from '../content';
import type { Discipline, DisciplineLevel } from '../content/types';
import { useProgress } from '../lib/progress';
import { continueTarget, disciplineTotals, phaseLessonsDone, phaseLink, phaseState, totals } from '../lib/unlock';
import { getIcon } from '../ui/icons';
import { PHASE_STATE_LABEL, PhaseDotContent } from '../ui/shell';
import '../styles/exercises.css';

/** Seções do mapa, na ordem da jornada. Nível sem trilhas não aparece. */
const LEVELS: { level: DisciplineLevel; title: string; description: string }[] = [
  { level: 'base', title: 'Base', description: 'Os fundamentos técnicos: pensar como programador, algoritmos, desenho de sistemas e solução de problemas em produção.' },
  { level: 'senior', title: 'Sênior', description: 'Autonomia técnica de ponta a ponta.' },
  { level: 'staff', title: 'Staff e Principal', description: 'Decisões que atravessam times e anos: arquitetura, estratégia, escrita técnica e liderança sem cargo.' },
  { level: 'transversal', title: 'Transversal — para todos os níveis', description: 'Criatividade, improviso responsável e conversas difíceis: o que faz diferença em qualquer fase da carreira.' },
];

const ROW_TOP = 44; // centro do nó ímpar (padding 14 + 30)
const ROW_LOW = 86; // centro do nó par (padding 56 + 30)

function TrailSvg({ count, doneUpTo }: { count: number; doneUpTo: boolean[] }) {
  const w = count * 100;
  const y = (i: number) => (i % 2 === 0 ? ROW_TOP : ROW_LOW);
  const segs = [];
  for (let i = 0; i < count - 1; i++) {
    const x1 = i * 100 + 50;
    const x2 = (i + 1) * 100 + 50;
    const d = `M ${x1} ${y(i)} C ${x1 + 50} ${y(i)}, ${x2 - 50} ${y(i + 1)}, ${x2} ${y(i + 1)}`;
    segs.push(<path key={i} d={d} className={`seg${doneUpTo[i] ? ' is-done' : ''}`} />);
  }
  return (
    <svg className="trail-svg" viewBox={`0 0 ${w} 132`} preserveAspectRatio="none" aria-hidden="true">
      {segs}
    </svg>
  );
}

export function MapPage() {
  const p = useProgress();
  const t = totals(p, disciplines);
  const cont = continueTarget(p, disciplines);
  const started = t.lessonsDone > 0 || !!p.last;

  return (
    <>
      <section className="card hero">
        <div>
          <span className="label">Sua jornada · engenharia de software</span>
          <h1>{started ? 'Bom te ver de volta.' : 'Do zero a engenheiro(a), uma fase por vez.'}</h1>
          <p>
            {disciplines.length} trilhas em níveis, da base técnica até Staff e Principal. Cada fase tem lições interativas e
            termina num desafio: tire <strong>70% ou mais</strong> para destravar a próxima. Comece pelo{' '}
            <strong>Pensamento de Programação</strong>.
          </p>
          <div className="bar" role="progressbar" aria-label="Progresso geral" aria-valuemin={0} aria-valuemax={100} aria-valuenow={t.percent}>
            <div className="bar-fill" style={{ width: `${t.percent}%` }} />
          </div>
        </div>
        <div className="hero-side">
          <div className="hero-stats">
            <span><b>{t.percent}%</b>geral</span>
            <span><b>{t.lessonsDone}/{t.lessons}</b>lições</span>
            <span><b>{t.challengesPassed}/{t.challenges}</b>desafios</span>
          </div>
          {cont ? (
            <a className="btn btn-primary" href={cont}>
              {started ? 'Continuar de onde parei' : 'Começar agora'} <ArrowRight aria-hidden="true" />
            </a>
          ) : (
            <a className="btn" href="#/progresso"><Compass aria-hidden="true" /> Ver progresso</a>
          )}
        </div>
      </section>

      {LEVELS.map(({ level, title, description }) => {
        const group = disciplines.filter((d) => levelOf(d) === level);
        if (group.length === 0) return null;
        return (
          <section key={level} className="level-section" aria-labelledby={`level-${level}`}>
            <header className="level-head">
              <h2 id={`level-${level}`}>
                {title} <span className="pill level-count">{group.length} {group.length === 1 ? 'trilha' : 'trilhas'}</span>
              </h2>
              <p>{description}</p>
            </header>
            <div className="journey">
              {group.map((d) => (
                <Trail key={d.id} d={d} number={disciplines.indexOf(d) + 1} />
              ))}
            </div>
          </section>
        );
      })}
    </>
  );
}

function Trail({ d, number }: { d: Discipline; number: number }) {
  const p = useProgress();
  const Icon = getIcon(d.icon);
  const dt = disciplineTotals(p, d);
  const states = d.phases.map((ph) => phaseState(p, ph.id));
  return (
    <section className={`card trail tone-${d.color}`} aria-labelledby={`trail-${d.id}`}>
      <div className="trail-head">
        <span className="trail-icon" aria-hidden="true"><Icon /></span>
        <div className="grow">
          <span className="trail-num">Trilha {number}</span>
          <h2 id={`trail-${d.id}`}><a href={`#/d/${d.id}`}>{d.title}</a></h2>
          <p>{d.tagline}</p>
        </div>
        <div className="trail-prog">
          <span className="count">{dt.percent}% concluído</span>
          <div className="bar tone"><div className="bar-fill" style={{ width: `${dt.percent}%` }} /></div>
        </div>
      </div>
      <div className="trail-path">
        <TrailSvg count={d.phases.length} doneUpTo={states.map((s) => s === 'done')} />
        <ol className="trail-nodes">
          {d.phases.map((ph, i) => {
            const st = states[i];
            const link = phaseLink(p, d, ph);
            const meta = !isReady(ph)
              ? 'Em breve'
              : st === 'done'
                ? `Nota ${p.challenges[ph.id]?.best ?? 0}%`
                : `${phaseLessonsDone(p, ph)}/${ph.lessons.length} lições`;
            const inner = (
              <>
                <span className="trail-dot"><PhaseDotContent state={st} number={i + 1} /></span>
                <span className="trail-text">
                  <span className="trail-state">Fase {i + 1} · {PHASE_STATE_LABEL[st]}</span>
                  <span className="trail-title">{ph.title}</span>
                  <span className="trail-meta">{meta}</span>
                </span>
              </>
            );
            return (
              <li key={ph.id} className={`trail-node st-${st}`}>
                {link ? (
                  <a href={link} aria-label={`Fase ${i + 1}: ${ph.title} — ${PHASE_STATE_LABEL[st]}`}>{inner}</a>
                ) : (
                  <div aria-label={`Fase ${i + 1}: ${ph.title} — em breve`}>{inner}</div>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

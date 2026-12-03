/** Card de entrada do Projeto final (mapa e página de desafios). Só metadados + progresso. */
import { ArrowRight, Check, Lock, Rocket } from 'lucide-react';
import { PROJECT_STAGES, PROJECT_TAGLINE } from '../content/projeto/meta';
import { useProgress } from '../lib/progress';
import { projectSummary, STAGE_STATE_LABEL, stageTrack } from '../lib/project';
import { href } from '../lib/router';
import '../styles/project-link.css';

export function ProjectCard({ variant }: { variant: 'home' | 'challenges' }) {
  const s = projectSummary(useProgress());
  const cta = s.done ? 'Ver o que você construiu' : s.started ? 'Continuar o projeto' : 'Conhecer o projeto';
  const Head = variant === 'home' ? 'h3' : 'h2';
  return (
    <section className={`card pj-card is-${variant}`} aria-labelledby={`pj-card-${variant}`}>
      <div className="pj-card-head">
        <span className="pj-card-icon" aria-hidden="true"><Rocket /></span>
        <div className="pj-card-text">
          <span className="label">Projeto final · integra as 7 trilhas</span>
          <Head id={`pj-card-${variant}`}>Curtinho, o encurtador de links</Head>
          <p>{PROJECT_TAGLINE}</p>
        </div>
        <a className={`btn btn-sm${s.started && !s.done ? ' btn-primary' : ''}`} href={href.project()}>
          {cta} <ArrowRight aria-hidden="true" />
        </a>
      </div>
      <ol className="pj-dots" aria-label={`Etapas: ${s.passed} de ${s.total} concluídas`}>
        {PROJECT_STAGES.map((st, i) => {
          const state = s.states[i];
          const d = stageTrack(st);
          return (
            <li key={st.id} className={`pj-dot st-${state} tone-${d?.color ?? 'ink'}`}>
              <a href={href.project(st.n)} aria-label={`Etapa ${st.n}: ${st.title} — ${STAGE_STATE_LABEL[state]}`} title={`${st.n}. ${st.title} (${d?.title ?? st.track})`}>
                <span className="pj-dot-n">{state === 'passed' ? <Check aria-hidden="true" /> : state === 'locked' ? <Lock aria-hidden="true" /> : st.n}</span>
                <span className="pj-dot-t">{st.title}</span>
              </a>
            </li>
          );
        })}
      </ol>
      <p className="pj-card-meta muted">
        {s.passed} de {s.total} etapas concluídas · {s.open} aberta{s.open === 1 ? '' : 's'} · cada etapa abre com o desafio da Fase 1 da trilha (ou no modo livre)
      </p>
    </section>
  );
}

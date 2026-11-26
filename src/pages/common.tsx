import { ChevronRight, Compass, Lock, LockOpen, Clock } from 'lucide-react';
import type { ReactNode } from 'react';
import { getPhase, type DisciplineMeta, type PhaseMeta } from '../content';
import { useProgress } from '../lib/progress';
import { isChallengeUnlocked, isPhaseUnlocked, lockReason } from '../lib/unlock';
import type { StepKind } from '../content/types';

export const KIND_META: Record<StepKind, { label: string; tone: string }> = {
  conceito: { label: 'Conceito', tone: 'tone-violet' },
  problema: { label: 'Problema', tone: 'tone-coral' },
  exemplo: { label: 'Exemplo', tone: 'tone-orange' },
  pratica: { label: 'Prática', tone: 'tone-green' },
  resumo: { label: 'Resumo', tone: 'tone-ink' },
};

export function Crumbs({ discipline, phase, extra }: { discipline: DisciplineMeta; phase?: PhaseMeta; extra?: string }) {
  const n = phase ? discipline.phases.indexOf(phase) + 1 : 0;
  return (
    <nav className="crumbs" aria-label="Você está em">
      <a href="#/">Jornada</a>
      <ChevronRight aria-hidden="true" />
      <a href={`#/d/${discipline.id}`}>{discipline.title}</a>
      {phase && (
        <>
          <ChevronRight aria-hidden="true" />
          <span>Fase {n} · {phase.title}</span>
        </>
      )}
      {extra && (
        <>
          <ChevronRight aria-hidden="true" />
          <span>{extra}</span>
        </>
      )}
    </nav>
  );
}

export function StateCard({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="narrow">
      <section className="card state-card">
        <span className="state-icon" aria-hidden="true">{icon}</span>
        <h1>{title}</h1>
        {children}
      </section>
    </div>
  );
}

export function NotFound({ what = 'Página' }: { what?: string }) {
  return (
    <StateCard icon={<Compass />} title={`${what} não encontrada`}>
      <p className="muted">O endereço pode ter mudado ou estar incompleto.</p>
      <a className="btn btn-primary" href="#/">Voltar ao mapa</a>
    </StateCard>
  );
}

/** Tela "Fase travada": explica o que falta para abrir a fase ou o desafio. */
export function LockedScreen({ phaseId, target }: { phaseId: string; target: 'phase' | 'challenge' }) {
  const p = useProgress();
  const ref = getPhase(phaseId);
  if (!ref) return <NotFound what="Fase" />;
  const { discipline, phase, number } = ref;

  if ((phase.status ?? 'pronto') === 'em-breve') {
    return (
      <StateCard icon={<Clock />} title="Em breve">
        <p className="muted">
          A <strong>Fase {number} · {phase.title}</strong> de {discipline.title} ainda está sendo escrita. Ela não bloqueia nada: siga pelas outras trilhas.
        </p>
        <a className="btn btn-primary" href="#/">Voltar ao mapa</a>
      </StateCard>
    );
  }

  const { blocker, missingLessons } = lockReason(p, phaseId);
  const phaseOpen = isPhaseUnlocked(p, phaseId);
  const blockerRef = blocker ? getPhase(blocker.id) : undefined;

  return (
    <StateCard icon={<Lock />} title={target === 'challenge' && phaseOpen ? 'Desafio travado' : 'Fase travada'}>
      <Crumbs discipline={discipline} phase={phase} />
      {!phaseOpen && blockerRef ? (
        <p>
          Para abrir a <strong>Fase {number} · {phase.title}</strong>, seja aprovado(a) no desafio da{' '}
          <strong>Fase {blockerRef.number} · {blockerRef.phase.title}</strong>.
        </p>
      ) : (
        <>
          <p>Conclua todas as lições desta fase para liberar o desafio. Faltam:</p>
          <ul>
            {phase.lessons.filter((l) => missingLessons.includes(l.title)).map((l) => (
              <li key={l.id}><a href={`#/l/${l.id}/1`}>{l.title}</a></li>
            ))}
          </ul>
        </>
      )}
      <div className="chip-row">
        {!phaseOpen && blockerRef ? (
          isChallengeUnlocked(p, blockerRef.phase.id) ? (
            <a className="btn btn-primary" href={`#/c/${blockerRef.phase.id}`}>
              Ir para o desafio da Fase {blockerRef.number}
            </a>
          ) : (
            <a className="btn btn-primary" href={`#/d/${discipline.id}`}>
              Ir para a Fase {blockerRef.number}
            </a>
          )
        ) : (
          <a className="btn btn-primary" href={`#/d/${discipline.id}`}>Ver lições da fase</a>
        )}
        <a className="btn btn-ghost" href="#/progresso"><LockOpen aria-hidden="true" /> Modo livre</a>
      </div>
      <p className="muted" style={{ fontSize: 13 }}>Dica: o “Modo livre”, na página de progresso, destrava tudo para quem quer só explorar.</p>
    </StateCard>
  );
}

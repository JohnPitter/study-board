import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Bot, CircleCheck, CircleX, Clock, Code, ListChecks, Lock, LockOpen, Play, RotateCcw, Swords, Target } from 'lucide-react';
import { allChallenges, disciplines, getPhase, LEVELS, type ChallengeMeta, type DisciplineMeta, type PhaseRef } from '../content';
import { QUESTION_TYPE_LABEL } from '../content/meta';
import { prefetchDiscipline } from '../content/loader';
import { useProgress, type Progress } from '../lib/progress';
import { isChallengeUnlocked, isPhaseUnlocked, lockReason, missionState, type MissionState } from '../lib/unlock';
import { getIcon } from '../ui/icons';
import { MISSION_STATE_LABEL, missionDetail } from '../ui/MissionLink';
import { ProjectCard } from '../ui/ProjectLink';

type Status = 'locked' | 'available' | 'passed' | 'failed';
type Filter = 'all' | 'open' | 'passed' | 'locked';
/** `score`: melhor nota (aprovado) ou última nota (reprovado). */
type Item = PhaseRef & { challenge: ChallengeMeta; status: Status; detail: string; href: string; score?: number };

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'open', label: 'Disponíveis' },
  { id: 'passed', label: 'Aprovados' },
  { id: 'locked', label: 'Travados' },
];

const STATUS_LABEL: Record<Status, string> = {
  locked: 'Travado',
  available: 'Disponível',
  passed: 'Aprovado',
  failed: 'Reprovado',
};

const STATUS_TONE: Record<Status, string> = { locked: 'tone-ink', available: 'tone-info', passed: 'tone-ok', failed: 'tone-bad' };

/** "Disponíveis" = dá para fazer agora e ainda não passou (inclui reprovados, que podem tentar de novo). */
function inFilter(f: Filter, s: Status): boolean {
  if (f === 'all') return true;
  if (f === 'open') return s === 'available' || s === 'failed';
  return s === f;
}

const plural = (n: number, s: string, p = `${s}s`) => `${n} ${n === 1 ? s : p}`;

function describe(p: Progress, ref: PhaseRef & { challenge: ChallengeMeta }): Item {
  const id = ref.phase.id;
  const rec = p.challenges[id];
  if (rec?.passed) {
    return { ...ref, status: 'passed', score: rec.best, detail: `Melhor nota ${rec.best}% · ${plural(rec.attempts, 'tentativa')}`, href: `#/c/${id}` };
  }
  if (!isChallengeUnlocked(p, id)) {
    let detail: string;
    if (!isPhaseUnlocked(p, id)) {
      const blocker = lockReason(p, id).blocker;
      const b = blocker ? getPhase(blocker.id) : undefined;
      detail = b ? `Passe no desafio da Fase ${b.number} · ${b.phase.title}` : 'Fase travada';
    } else {
      const missing = lockReason(p, id).missingLessons.length;
      detail = `Conclua ${plural(missing, 'lição', 'lições')} de ${ref.phase.lessons.length} da fase`;
    }
    return { ...ref, status: 'locked', detail, href: `#/d/${ref.discipline.id}` };
  }
  if (rec && rec.attempts > 0) {
    return { ...ref, status: 'failed', score: rec.last, detail: `Última nota ${rec.last}% · melhor ${rec.best}% · ${plural(rec.attempts, 'tentativa')}`, href: `#/c/${id}` };
  }
  return { ...ref, status: 'available', detail: 'Ainda não tentado', href: `#/c/${id}` };
}

function StatusIcon({ s }: { s: Status }) {
  if (s === 'passed') return <CircleCheck aria-hidden="true" />;
  if (s === 'failed') return <CircleX aria-hidden="true" />;
  if (s === 'locked') return <Lock aria-hidden="true" />;
  return <Target aria-hidden="true" />;
}

export function ChallengesPage() {
  const p = useProgress();
  const [filter, setFilter] = useState<Filter>('all');
  const items = useMemo(() => allChallenges().map((r) => describe(p, r)), [p]);

  // Prefetch: trilha do primeiro desafio que dá para fazer agora.
  useEffect(() => {
    prefetchDiscipline(items.find((i) => i.status === 'available' || i.status === 'failed')?.discipline.id);
  }, [items]);

  const total = items.length;
  const passed = items.filter((i) => i.status === 'passed').length;
  const count = (f: Filter) => items.filter((i) => inFilter(f, i.status)).length;
  const byTrack = (d: DisciplineMeta) => items.filter((i) => i.discipline.id === d.id);
  const percent = total ? Math.round((passed / total) * 100) : 0;

  return (
    <div className="challenges-page">
      <section className="card hero ch-hero">
        <div>
          <span className="label">Desafios de fase</span>
          <h1>{passed} de {total} aprovados</h1>
          <p>
            Cada fase termina num desafio. Conclua as lições da fase para liberar e tire a nota mínima para destravar a fase
            seguinte. {p.freeMode ? <><strong>Modo livre ligado:</strong> todos estão liberados.</> : <>No <a href="#/progresso">modo livre</a> tudo fica liberado.</>}
          </p>
          <div className="bar" role="progressbar" aria-label="Desafios aprovados" aria-valuemin={0} aria-valuemax={total} aria-valuenow={passed}>
            <div className="bar-fill" style={{ width: `${percent}%` }} />
          </div>
        </div>
        <div className="hero-side">
          <div className="hero-stats">
            <span><b>{passed}</b>aprovados</span>
            <span><b>{count('open')}</b>disponíveis</span>
            <span><b>{count('locked')}</b>travados</span>
          </div>
        </div>
      </section>

      <ul className="ch-tracks" aria-label="Aprovados por trilha">
        {disciplines.map((d) => {
          const list = byTrack(d);
          const ok = list.filter((i) => i.status === 'passed').length;
          const Icon = getIcon(d.icon);
          return (
            <li key={d.id} className={`card ch-track-sum tone-${d.color}`}>
              <span className="trail-icon" aria-hidden="true"><Icon /></span>
              <span className="grow">
                <a href={`#/d/${d.id}`} className="t">{d.title}</a>
                <span className="bar tone"><span className="bar-fill" style={{ width: `${list.length ? (ok / list.length) * 100 : 0}%` }} /></span>
              </span>
              <span className="count">{ok}/{list.length}</span>
            </li>
          );
        })}
      </ul>

      <MissionsSection p={p} />
      <ProjectCard variant="challenges" />

      <div className="ch-filters" role="group" aria-label="Filtrar desafios">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            className={`ch-filter${filter === f.id ? ' is-active' : ''}`}
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
          >
            {f.label} <span className="count">{count(f.id)}</span>
          </button>
        ))}
      </div>

      {count(filter) === 0 && (
        <section className="card ch-empty">
          <ListChecks aria-hidden="true" />
          <p>Nenhum desafio neste filtro.</p>
        </section>
      )}

      {LEVELS.map(({ level, title }) => {
        const tracks = disciplines.filter((d) => d.level === level && byTrack(d).some((i) => inFilter(filter, i.status)));
        if (tracks.length === 0) return null;
        return (
          <section key={level} className="level-section ch-level" aria-labelledby={`ch-level-${level}`}>
            <header className="level-head">
              <h2 id={`ch-level-${level}`}>
                {title} <span className="pill level-count">{plural(tracks.length, 'trilha')}</span>
              </h2>
            </header>
            {tracks.map((d) => {
              const list = byTrack(d);
              const shown = list.filter((i) => inFilter(filter, i.status));
              const Icon = getIcon(d.icon);
              return (
                <section key={d.id} className={`card ch-track tone-${d.color}`} aria-labelledby={`ch-track-${d.id}`}>
                  <header className="trail-head">
                    <span className="trail-icon" aria-hidden="true"><Icon /></span>
                    <div className="grow">
                      <h3 id={`ch-track-${d.id}`}><a href={`#/d/${d.id}`}>{d.title}</a></h3>
                      <p>{list.filter((i) => i.status === 'passed').length} de {plural(list.length, 'desafio')} aprovados</p>
                    </div>
                  </header>
                  <ol className="ch-grid">
                    {shown.map((it) => <ChallengeCard key={it.phase.id} it={it} />)}
                  </ol>
                </section>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}

function ChallengeCard({ it }: { it: Item }) {
  const { challenge: ch, status } = it;
  const action =
    status === 'locked' ? { icon: <Lock aria-hidden="true" />, text: 'Ver a fase' }
      : status === 'passed' ? { icon: <RotateCcw aria-hidden="true" />, text: 'Refazer' }
        : status === 'failed' ? { icon: <RotateCcw aria-hidden="true" />, text: 'Tentar de novo' }
          : { icon: <Play aria-hidden="true" />, text: 'Começar' };
  return (
    <li className={`ch-item st-${status}`}>
      <div className="ch-item-top">
        <span className="trail-state">Fase {it.number}</span>
        <span className={`pill tone ${STATUS_TONE[status]}`}>
          <StatusIcon s={status} />
          {STATUS_LABEL[status]}
          {it.score !== undefined && ` · ${it.score}%`}
        </span>
      </div>
      <h4 className="ch-item-title">{ch.title}</h4>
      <p className="ch-item-phase">{it.phase.title}</p>
      <p className="ch-item-meta">
        <span><Swords aria-hidden="true" />{plural(ch.questionCount, 'questão', 'questões')}</span>
        <span><Clock aria-hidden="true" />passa com {ch.passPercent}%</span>
      </p>
      <ul className="ch-types" aria-label="Tipos de questão">
        {ch.types.map((t) => (
          <li key={t} className={t === 'aberta' || t === 'cenario' ? 'is-prod' : undefined}>{QUESTION_TYPE_LABEL[t]}</li>
        ))}
      </ul>
      <p className={`ch-item-detail${status === 'locked' ? ' is-locked' : ''}`}>
        {status === 'locked' ? <Lock aria-hidden="true" /> : status === 'available' ? <LockOpen aria-hidden="true" /> : null}
        {it.detail}
      </p>
      <a className={`btn btn-sm${status === 'available' || status === 'failed' ? ' btn-primary' : status === 'locked' ? ' btn-ghost' : ''}`} href={it.href}>
        {action.icon} {action.text} <ArrowRight aria-hidden="true" />
      </a>
    </li>
  );
}

/* ------------------------------------------------------------------ */
/* Missões com IA                                                      */
/* ------------------------------------------------------------------ */

const MS_TO_STATUS: Record<MissionState, Status> = { locked: 'locked', available: 'available', 'in-progress': 'available', passed: 'passed', failed: 'failed' };

function MissionsSection({ p }: { p: Progress }) {
  const list = disciplines.filter((d) => d.mission);
  if (list.length === 0) return null;
  const passed = list.filter((d) => missionState(p, d) === 'passed').length;
  return (
    <section id="missoes" className="card ch-track ch-missions tone-violet" aria-labelledby="ch-missions-title">
      <header className="trail-head">
        <span className="trail-icon" aria-hidden="true"><Bot /></span>
        <div className="grow">
          <h3 id="ch-missions-title">Missões com IA</h3>
          <p>
            {passed} de {plural(list.length, 'missão', 'missões')} aprovada{list.length === 1 ? '' : 's'}. Uma por trilha, abre depois do desafio da
            Fase 1: você usa a IA, mas o app cobra o raciocínio e confere o resultado.
          </p>
        </div>
      </header>
      <ol className="ch-grid">
        {list.map((d) => {
          const m = d.mission!;
          const ms = missionState(p, d);
          const status = MS_TO_STATUS[ms];
          const rec = p.missions[m.id];
          const score = ms === 'passed' ? rec?.best : ms === 'failed' ? rec?.last : undefined;
          const Icon = getIcon(d.icon);
          const action =
            ms === 'locked' ? { icon: <Lock aria-hidden="true" />, text: 'Ver como abrir' }
              : ms === 'passed' ? { icon: <RotateCcw aria-hidden="true" />, text: 'Refazer' }
                : ms === 'failed' ? { icon: <RotateCcw aria-hidden="true" />, text: 'Tentar de novo' }
                  : ms === 'in-progress' ? { icon: <Play aria-hidden="true" />, text: 'Continuar' }
                    : { icon: <Play aria-hidden="true" />, text: 'Começar' };
          return (
            <li key={d.id} className={`ch-item st-${status} tone-${d.color}`}>
              <div className="ch-item-top">
                <span className="trail-state"><Icon aria-hidden="true" style={{ width: 13, height: 13, verticalAlign: '-2px' }} /> {d.title}</span>
                <span className={`pill tone ${STATUS_TONE[status]}`}>
                  <StatusIcon s={status} />
                  {MISSION_STATE_LABEL[ms]}
                  {score !== undefined && ` · ${score}%`}
                </span>
              </div>
              <h4 className="ch-item-title">{m.title}</h4>
              <p className="ch-item-phase">{m.summary}</p>
              <p className="ch-item-meta">
                <span><Clock aria-hidden="true" />~{m.minutes} min</span>
                <span><Code aria-hidden="true" />{m.kind === 'code' ? 'código + testes ocultos' : 'capacidade + escolhas'}</span>
                <span><Target aria-hidden="true" />passa com {m.passPercent}%</span>
              </p>
              <p className={`ch-item-detail${ms === 'locked' ? ' is-locked' : ''}`}>
                {ms === 'locked' ? <Lock aria-hidden="true" /> : ms === 'available' ? <LockOpen aria-hidden="true" /> : null}
                {missionDetail(p, d)}
              </p>
              <a className={`btn btn-sm${status === 'available' || status === 'failed' ? ' btn-primary' : status === 'locked' ? ' btn-ghost' : ''}`} href={`#/m/${d.id}`}>
                {action.icon} {action.text} <ArrowRight aria-hidden="true" />
              </a>
            </li>
          );
        })}
      </ol>
      {list.length < disciplines.length && (
        <p className="ch-mission-note">Mais missões chegando: {list.length} de {disciplines.length} trilhas já têm a sua.</p>
      )}
    </section>
  );
}

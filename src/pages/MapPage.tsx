import { useEffect, useMemo } from 'react';
import {
  ArrowDown, ArrowRight, BookOpen, Bot, CircleHelp, Compass, Layers, ListChecks, LockOpen, MonitorPlay, Route, Swords, Trophy,
  type LucideIcon,
} from 'lucide-react';
import {
  DEFAULT_PASS_PERCENT, disciplines, getLesson, getPhase, isReady, LEVELS, levelOf, type DisciplineMeta,
} from '../content';
import { prefetchDiscipline } from '../content/loader';
import { needsLangChoice, useProgress, type Progress } from '../lib/progress';
import { LangChoice } from '../ui/LangPicker';
import { continueTarget, disciplineTotals, phaseLessonsDone, phaseLink, phaseState, totals } from '../lib/unlock';
import { getIcon } from '../ui/icons';
import { MissionLink } from '../ui/MissionLink';
import { ProjectCard } from '../ui/ProjectLink';
import { PHASE_STATE_LABEL, PhaseDotContent } from '../ui/shell';
import { useReducedMotion } from '../ui/visuals/motion';
import { HeroScene, LEVEL_NAME } from './home/HeroScene';
import '../styles/exercises.css';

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

/* ------------------------------------------------------------------ */
/* Dados derivados (só do manifesto e do progresso)                    */
/* ------------------------------------------------------------------ */

/** Números da jornada, todos vindos do manifesto (nada fixo no código). */
function journeyNumbers(list: DisciplineMeta[]) {
  let phases = 0, lessons = 0, questions = 0, challenges = 0, minutes = 0;
  for (const d of list) for (const ph of d.phases) {
    if (!isReady(ph)) continue;
    phases++;
    lessons += ph.lessons.length;
    minutes += ph.lessons.reduce((s, l) => s + l.minutes, 0);
    if (ph.challenge) {
      challenges++;
      questions += ph.challenge.questionCount;
    }
  }
  const levels = new Set(list.map(levelOf)).size;
  return { tracks: list.length, levels, phases, lessons, questions, challenges, hours: Math.round(minutes / 60) };
}

function trackNumbers(d: DisciplineMeta) {
  const ready = d.phases.filter(isReady);
  const lessons = ready.reduce((s, ph) => s + ph.lessons.length, 0);
  const minutes = ready.reduce((s, ph) => s + ph.lessons.reduce((m, l) => m + l.minutes, 0), 0);
  return { phases: d.phases.length, lessons, hours: Math.max(1, Math.round(minutes / 60)) };
}

type NextAction = {
  href: string;
  discipline: DisciplineMeta;
  /** Rótulo da ação ("Continuar a lição", "Fazer o desafio"...). */
  verb: string;
  title: string;
  where: string;
};

/** Traduz o destino de `continueTarget` (lição ou desafio) em texto. */
function describeTarget(href: string | undefined, p: Progress): NextAction | undefined {
  if (!href) return undefined;
  const m = href.match(/^#\/(l|c)\/([^/]+)(?:\/(\d+))?/);
  if (!m) return undefined;
  if (m[1] === 'l') {
    const ref = getLesson(m[2]);
    if (!ref) return undefined;
    const step = Number(m[3] ?? '1');
    const touched = step > 1 || p.last?.lessonId === ref.lesson.id;
    return {
      href,
      discipline: ref.discipline,
      verb: touched ? `Continuar a lição · passo ${step}` : 'Começar a lição',
      title: ref.lesson.title,
      where: `${ref.discipline.title} · Fase ${ref.discipline.phases.indexOf(ref.phase) + 1}`,
    };
  }
  const ref = getPhase(m[2]);
  if (!ref) return undefined;
  const tried = (p.challenges[ref.phase.id]?.attempts ?? 0) > 0;
  return {
    href,
    discipline: ref.discipline,
    verb: tried ? 'Tentar o desafio de novo' : 'Fazer o desafio da fase',
    title: ref.phase.challenge?.title ?? ref.phase.title,
    where: `${ref.discipline.title} · Fase ${ref.number}`,
  };
}

/* ------------------------------------------------------------------ */
/* Página                                                              */
/* ------------------------------------------------------------------ */

export function MapPage() {
  const p = useProgress();
  const t = totals(p, disciplines);
  const cont = continueTarget(p, disciplines);
  const started = t.lessonsDone > 0 || t.challengesPassed > 0 || !!p.last;
  const next = describeTarget(cont, p);
  const nums = useMemo(() => journeyNumbers(disciplines), []);
  const current = started && next ? disciplines.indexOf(next.discipline) : undefined;
  const reduced = useReducedMotion();

  // Prefetch: trilha de "Continuar de onde parei".
  useEffect(() => {
    prefetchDiscipline(next?.discipline.id);
  }, [next?.discipline.id]);

  const toJourney = () => {
    const el = document.getElementById('jornada');
    el?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    el?.focus({ preventScroll: true });
  };

  return (
    <div className="home">
      {needsLangChoice(p) && <LangChoice variant="home" />}
      {started && <ProgressPanel t={t} next={next} />}

      <section className="card home-hero" aria-labelledby="home-title">
        <div className="home-hero-text">
          <span className="label home-in" style={{ ['--i' as string]: 0 }}>Study Board · engenharia de software</span>
          <h1 id="home-title" className="home-in" style={{ ['--i' as string]: 1 }}>
            De iniciante a <mark>Principal Engineer</mark>, uma fase por vez.
          </h1>
          <p className="home-lead home-in" style={{ ['--i' as string]: 2 }}>
            {nums.tracks} trilhas em níveis, da lógica de programação até arquitetura, liderança técnica e jogo de cintura.
            Cada conceito vira uma cena animada, você confere na hora se entendeu e fecha a fase com um desafio de verdade.
          </p>
          <div className="home-ctas home-in" style={{ ['--i' as string]: 3 }}>
            {next ? (
              <a className="btn btn-primary home-cta" href={next.href}>
                <span className="btn-stack">
                  <span>{started ? 'Continuar de onde parei' : 'Começar do início'}</span>
                  <span className="btn-sub">{next.title}</span>
                </span>
                <ArrowRight aria-hidden="true" />
              </a>
            ) : (
              <a className="btn btn-primary home-cta" href="#/progresso"><Compass aria-hidden="true" /> Ver meu progresso</a>
            )}
            <a className="btn home-cta-2" href="#/desafios"><Swords aria-hidden="true" /> Ver desafios</a>
          </div>
          <p className="home-fine home-in" style={{ ['--i' as string]: 4 }}>
            Sem cadastro · progresso salvo neste navegador ·{' '}
            <button type="button" className="link-btn" onClick={toJourney}>
              explorar o mapa <ArrowDown aria-hidden="true" />
            </button>
          </p>
        </div>
        <div className="home-hero-scene home-in" style={{ ['--i' as string]: 2 }}>
          <HeroScene tracks={disciplines} current={current !== undefined && current >= 0 ? current : undefined} />
        </div>
      </section>

      <section className="home-numbers" aria-label="Números da jornada">
        <ul>
          <Stat i={0} icon={Route} value={nums.tracks} label="trilhas" sub={`em ${nums.levels} níveis de carreira`} />
          <Stat i={1} icon={Layers} value={nums.phases} label="fases" sub="cada uma com desafio" />
          <Stat i={2} icon={BookOpen} value={nums.lessons} label="lições" sub={`~${nums.hours} h de estudo guiado`} />
          <Stat i={3} icon={CircleHelp} value={nums.questions} label="questões" sub="nos desafios de fase" />
          <Stat i={4} icon={Trophy} value={nums.challenges} label="desafios" sub={`passa com ${DEFAULT_PASS_PERCENT}% ou mais`} />
        </ul>
      </section>

      <HowItWorks freeMode={p.freeMode} />

      <section id="jornada" className="home-journey" aria-labelledby="journey-title" tabIndex={-1}>
        <header className="home-section-head">
          <span className="label">O mapa</span>
          <h2 id="journey-title">A jornada por nível</h2>
          <p>Comece pela base e suba. As trilhas transversais valem para qualquer fase da carreira. Clique numa fase para entrar.</p>
        </header>
        {LEVELS.map(({ level, title, description }) => {
          const group = disciplines.filter((d) => levelOf(d) === level);
          if (group.length === 0) return null;
          const lt = totals(p, group);
          const ln = journeyNumbers(group);
          const levelNo = LEVELS.filter((l) => disciplines.some((d) => levelOf(d) === l.level)).findIndex((l) => l.level === level) + 1;
          return (
            <section key={level} className={`level-section home-level lv-${level}`} aria-labelledby={`level-${level}`}>
              <header className="home-level-head">
                <span className="home-level-badge" aria-hidden="true">
                  <small>Nível</small>
                  <b>{level === 'transversal' ? '∞' : levelNo}</b>
                </span>
                <div className="grow">
                  <h2 id={`level-${level}`}>
                    {title} <span className="pill level-count">{group.length} {group.length === 1 ? 'trilha' : 'trilhas'}</span>
                  </h2>
                  <p>{description}</p>
                </div>
                <div className="home-level-prog">
                  <span className="count">{ln.phases} fases · {ln.lessons} lições · {lt.percent}%</span>
                  <div className="bar" role="progressbar" aria-label={`Progresso no nível ${LEVEL_NAME[level]}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={lt.percent}>
                    <div className="bar-fill" style={{ width: `${lt.percent}%` }} />
                  </div>
                </div>
              </header>
              <div className="journey">
                {group.map((d, k) => (
                  <Trail key={d.id} d={d} number={disciplines.indexOf(d) + 1} delay={k} />
                ))}
              </div>
            </section>
          );
        })}
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Blocos                                                              */
/* ------------------------------------------------------------------ */

function ProgressPanel({ t, next }: { t: ReturnType<typeof totals>; next?: NextAction }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <section className="card home-progress home-in" aria-label="Seu progresso" style={{ ['--i' as string]: 0 }}>
      <div className="home-ring" role="img" aria-label={`${t.percent}% da jornada concluída`}>
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <circle className="ring-bg" cx="32" cy="32" r={r} />
          <circle className="ring-fg" cx="32" cy="32" r={r} strokeDasharray={`${(c * t.percent) / 100} ${c}`} />
        </svg>
        <b>{t.percent}%</b>
      </div>
      <div className="home-progress-stats">
        <span className="label">Bom te ver de volta</span>
        <div className="home-progress-nums">
          <span><b>{t.percent}%</b> da jornada</span>
          <span><b>{t.challengesPassed}/{t.challenges}</b> desafios aprovados</span>
          <span><b>{t.lessonsDone}/{t.lessons}</b> lições</span>
        </div>
      </div>
      {next ? (
        <a className={`home-next tone-${next.discipline.color}`} href={next.href}>
          <span className="home-next-text">
            <span className="label">Próxima ação · {next.verb}</span>
            <b>{next.title}</b>
            <span className="home-next-where">{next.where}</span>
          </span>
          <span className="home-next-go" aria-hidden="true"><ArrowRight /></span>
        </a>
      ) : (
        <a className="home-next tone-green" href="#/progresso">
          <span className="home-next-text">
            <span className="label">Próxima ação</span>
            <b>Tudo concluído. Que tal refazer um desafio?</b>
          </span>
          <span className="home-next-go" aria-hidden="true"><ArrowRight /></span>
        </a>
      )}
    </section>
  );
}

function Stat({ i, icon: Icon, value, label, sub }: { i: number; icon: LucideIcon; value: number; label: string; sub: string }) {
  return (
    <li className="home-stat home-in" style={{ ['--i' as string]: i }}>
      <span className="home-stat-icon" aria-hidden="true"><Icon /></span>
      <span className="home-stat-text">
        <b>{value}</b>
        <span className="home-stat-label">{label}</span>
        <span className="home-stat-sub">{sub}</span>
      </span>
    </li>
  );
}

const STEPS: { icon: LucideIcon; tone: string; title: string; text: (pass: number) => string }[] = [
  {
    icon: MonitorPlay,
    tone: 'green',
    title: 'Lição com palco animado',
    text: () => 'Cada passo vira uma cena: pacotes viajando entre servidores, estruturas mudando, código executando. Dá para repetir e pausar.',
  },
  {
    icon: ListChecks,
    tone: 'violet',
    title: 'Checagens na hora',
    text: () => 'Perguntas curtas no meio da lição confirmam se a ideia ficou antes de seguir, com explicação do porquê.',
  },
  {
    icon: Trophy,
    tone: 'orange',
    title: 'Desafio da fase',
    text: (pass) => `No fim de cada fase, um desafio misto: escolha, saída de código, achar o bug, cenários. Tire ${pass}% ou mais para passar.`,
  },
  {
    icon: LockOpen,
    tone: 'coral',
    title: 'Próxima fase liberada',
    text: () => 'Aprovou? A fase seguinte abre no mapa e a trilha avança. Refaça o desafio quando quiser para subir a nota.',
  },
];

function HowItWorks({ freeMode }: { freeMode: boolean }) {
  return (
    <section className="home-how" aria-labelledby="how-title">
      <header className="home-section-head">
        <span className="label">Como funciona</span>
        <h2 id="how-title">Aprender, conferir, provar, avançar</h2>
      </header>
      <ol className="home-steps">
        {STEPS.map((s, i) => (
          <li key={s.title} className={`card home-step tone-${s.tone} home-in`} style={{ ['--i' as string]: i }}>
            <div className="home-step-top">
              <span className="home-step-icon" aria-hidden="true"><s.icon /></span>
              <span className="home-step-no" aria-hidden="true">0{i + 1}</span>
            </div>
            <h3>{s.title}</h3>
            <p>{s.text(DEFAULT_PASS_PERCENT)}</p>
            {i === 2 && (
              <div className="home-meter" aria-hidden="true">
                <span className="home-meter-fill" />
                <span className="home-meter-mark" style={{ left: `${DEFAULT_PASS_PERCENT}%` }}>{DEFAULT_PASS_PERCENT}%</span>
              </div>
            )}
          </li>
        ))}
      </ol>
      <MissionNote />
      <ProjectCard variant="home" />
      <p className="home-free">
        <LockOpen aria-hidden="true" />
        {freeMode ? (
          <span><strong>Modo livre ligado:</strong> todas as fases e desafios estão abertos. Desligue em <a href="#/progresso">Progresso</a>.</span>
        ) : (
          <span>Prefere explorar fora de ordem? Ligue o <a href="#/progresso">modo livre</a> e todas as fases ficam abertas.</span>
        )}
      </p>
    </section>
  );
}

/** Passo extra de "Como funciona": a Missão com IA de cada trilha. */
function MissionNote() {
  const withMission = disciplines.filter((d) => d.mission);
  if (withMission.length === 0) return null;
  return (
    <div className="card home-mission tone-violet">
      <span className="home-step-icon" aria-hidden="true"><Bot /></span>
      <div className="home-mission-text">
        <span className="label">Extra · depois da Fase 1 de cada trilha</span>
        <h3>Missão com IA: use a IA, mas quem pensa é você</h3>
        <p>
          Um desafio com números sorteados só para você: planeje antes, escreva o prompt, entregue o resultado (o app roda seu
          código contra testes ocultos ou confere a capacidade calculada), ache os erros plantados numa resposta de IA, encare uma
          mudança de requisito e explique com suas palavras. Nada sai do seu navegador.
        </p>
      </div>
      <a className="btn btn-sm" href="#/desafios">
        Ver missões ({withMission.length}) <ArrowRight aria-hidden="true" />
      </a>
    </div>
  );
}

function Trail({ d, number, delay }: { d: DisciplineMeta; number: number; delay: number }) {
  const p = useProgress();
  const Icon = getIcon(d.icon);
  const dt = disciplineTotals(p, d);
  const tn = trackNumbers(d);
  const states = d.phases.map((ph) => phaseState(p, ph.id));
  return (
    <section className={`card trail home-trail tone-${d.color} home-in`} aria-labelledby={`trail-${d.id}`} style={{ ['--i' as string]: delay }}>
      <div className="trail-head">
        <span className="trail-icon" aria-hidden="true"><Icon /></span>
        <div className="grow">
          <span className="trail-num">Trilha {number} · {tn.phases} fases · {tn.lessons} lições · ~{tn.hours} h</span>
          <h2 id={`trail-${d.id}`}><a href={`#/d/${d.id}`}>{d.title}</a></h2>
          <p>{d.tagline}</p>
        </div>
        <div className="trail-prog">
          <span className="count">{dt.percent}% concluído</span>
          <div className="bar tone"><div className="bar-fill" style={{ width: `${dt.percent}%` }} /></div>
          <a className="btn btn-sm home-trail-open" href={`#/d/${d.id}`} aria-label={`Abrir a trilha ${d.title}`}>
            Abrir trilha <ArrowRight aria-hidden="true" />
          </a>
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
      {d.mission && <MissionLink d={d} p={p} variant="trail" />}
    </section>
  );
}

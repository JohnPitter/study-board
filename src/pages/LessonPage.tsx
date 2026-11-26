import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft, ArrowRight, CheckCheck, Circle, CircleCheck, CircleDot, Clock, Eye, Gauge, Info, Keyboard,
  Lightbulb, ListOrdered, Lock, Map as MapIcon, RotateCcw, Sparkles, Trophy,
} from 'lucide-react';
import { getLesson, nextLessonInPhase } from '../content';
import { completeLesson, useProgress, visitStep } from '../lib/progress';
import { navigate } from '../lib/router';
import { isChallengeUnlocked, isLessonUnlocked } from '../lib/unlock';
import { QuestionView } from '../ui/QuestionView';
import { isWideCheck, WideCheckPointer, WideLessonCheck } from '../ui/LessonCheck';
import { renderInline } from '../ui/RichText';
import { CourseTree, useSidebarCollapsed, useUi } from '../ui/shell';
import { ChangesList, LearnCard, PseudoCard, Stepper } from '../ui/visuals/LessonParts';
import { Stage } from '../ui/visuals/Stage';
import { visualAt } from '../ui/visuals/stageInfo';
import { KIND_META, LockedScreen, NotFound } from './common';

function isTyping(el: EventTarget | null) {
  const t = el as HTMLElement | null;
  if (!t) return false;
  return t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName);
}

function calloutIcon(label: string) {
  const l = label.toLowerCase();
  if (l.includes('ideia')) return <Lightbulb aria-hidden="true" />;
  if (l.includes('repare')) return <Eye aria-hidden="true" />;
  return <Info aria-hidden="true" />;
}

export function LessonPage({ id, step }: { id: string; step: number }) {
  const p = useProgress();
  const { overlayOpen } = useUi();
  const collapsed = useSidebarCollapsed();
  const ref = getLesson(id);
  const total = ref?.lesson.steps.length ?? 0;
  const idx = Math.min(Math.max(step - 1, 0), Math.max(total - 1, 0));
  const unlocked = !!ref && isLessonUnlocked(p, id);
  const [showDone, setShowDone] = useState(false);
  const [paused, setPaused] = useState(false);
  const [replay, setReplay] = useState(0);
  const sideRef = useRef<HTMLDivElement>(null);

  useEffect(() => setShowDone(false), [id, idx]);
  useEffect(() => {
    sideRef.current?.scrollTo({ top: 0 });
  }, [id, idx]);

  // Corrige URLs com passo fora do intervalo.
  useEffect(() => {
    if (ref && total > 0 && step !== idx + 1) navigate(`#/l/${id}/${idx + 1}`, true);
  }, [ref, id, step, idx, total]);

  useEffect(() => {
    if (ref && unlocked) visitStep(id, idx);
  }, [ref, unlocked, id, idx]);

  const go = useCallback((i: number) => navigate(`#/l/${id}/${i + 1}`), [id]);
  const doReplay = useCallback(() => setReplay((r) => r + 1), []);
  const togglePause = useCallback(() => setPaused((x) => !x), []);

  const finish = useCallback(() => {
    completeLesson(id);
    setShowDone(true);
    sideRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  useEffect(() => {
    if (!ref || !unlocked) return;
    const onKey = (e: KeyboardEvent) => {
      if (overlayOpen || e.altKey || e.ctrlKey || e.metaKey || isTyping(e.target)) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (idx < total - 1) go(idx + 1);
        else if (!showDone) finish();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (showDone) setShowDone(false);
        else if (idx > 0) go(idx - 1);
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        doReplay();
      } else if (e.key === ' ' || e.code === 'Space') {
        // Espaço em botão/link mantém o comportamento nativo.
        if ((e.target as HTMLElement | null)?.closest?.('button, a, summary, [role="button"]')) return;
        e.preventDefault();
        togglePause();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ref, unlocked, overlayOpen, idx, total, go, finish, showDone, doReplay, togglePause]);

  if (!ref) return <NotFound what="Lição" />;
  if (!unlocked) return <LockedScreen phaseId={ref.phase.id} target="phase" />;

  const { discipline, phase, lesson, index } = ref;
  const s = lesson.steps[idx];
  const kind = KIND_META[s.kind];
  const isLast = idx === total - 1;
  const lessonDone = !!p.lessons[id]?.done;
  const visual = visualAt(lesson, idx);
  const nextLesson = nextLessonInPhase(id);
  const challengeOpen = isChallengeUnlocked(p, phase.id);
  const firstPending = phase.lessons.find((l) => !p.lessons[l.id]?.done);
  const phaseNum = String(discipline.phases.indexOf(phase) + 1).padStart(2, '0');

  return (
    <div className={`lesson-shell tone-${discipline.color}${collapsed ? ' is-collapsed' : ''}`}>
      <div className="lesson-tree">
        <CourseTree currentLesson={id} />
      </div>

      <div className="lesson-center">
        <div className="lesson-main">
          <header className="lesson-head">
            <div className="lesson-head-text">
              <nav className="crumbs" aria-label="Você está em">
                <a href={`#/d/${discipline.id}`}>{discipline.title}</a>
                <span aria-hidden="true">/</span>
                <span>{phaseNum}. {phase.title}</span>
                <span aria-hidden="true">/</span>
                <span>Lição {index + 1} de {phase.lessons.length}</span>
              </nav>
              <h1>{lesson.title}</h1>
              <p className="lesson-sub">{lesson.summary}</p>
            </div>
            <div className="pills">
              <span className="pill tone-orange tone"><Clock aria-hidden="true" />{lesson.minutes} min</span>
              <span className="pill tone-green tone"><Gauge aria-hidden="true" />{lesson.level}</span>
              <span className="pill tone-violet tone"><ListOrdered aria-hidden="true" />{total} {total === 1 ? 'passo' : 'passos'}</span>
              {lessonDone && <span className="pill tone tone-ok"><CheckCheck aria-hidden="true" />Concluída</span>}
            </div>
          </header>
          <Stage
            lesson={lesson}
            idx={idx}
            visual={visual}
            paused={paused}
            replay={replay}
            onPause={togglePause}
            onReplay={doReplay}
          />
        </div>

        {/* Bloco largo das questões abertas/cenário (motor de questões) */}
        {!showDone && isWideCheck(s.check) && (
          <WideLessonCheck key={`${id}-${idx}`} lessonId={id} step={idx} question={s.check} color={discipline.color} />
        )}

        <Stepper lesson={lesson} idx={idx} done={lessonDone} onGo={go} />
      </div>

      <div className="lesson-side" ref={sideRef}>
        {showDone ? (
          <section className="card done-panel" aria-live="polite">
            <span className="done-badge"><Sparkles aria-hidden="true" /></span>
            <h2>Lição concluída!</h2>
            <p className="muted">
              Você terminou <strong>{lesson.title}</strong>.{' '}
              {nextLesson ? 'Bora para a próxima?' : challengeOpen ? 'Agora é hora do desafio da fase.' : 'Faltam lições nesta fase para liberar o desafio.'}
            </p>
            <div className="done-actions">
              {nextLesson && !p.lessons[nextLesson.id]?.done ? (
                <a className="btn btn-primary" href={`#/l/${nextLesson.id}/1`}>
                  Próxima lição <span className="btn-sub">{nextLesson.title}</span> <ArrowRight aria-hidden="true" />
                </a>
              ) : challengeOpen && phase.challenge ? (
                <a className="btn btn-primary" href={`#/c/${phase.id}`}>
                  <Trophy aria-hidden="true" /> Fazer o desafio da fase
                </a>
              ) : firstPending ? (
                <a className="btn btn-primary" href={`#/l/${firstPending.id}/1`}>
                  Lição pendente <span className="btn-sub">{firstPending.title}</span> <ArrowRight aria-hidden="true" />
                </a>
              ) : null}
              {nextLesson && p.lessons[nextLesson.id]?.done && challengeOpen && phase.challenge && (
                <a className="btn" href={`#/c/${phase.id}`}><Trophy aria-hidden="true" /> Desafio da fase</a>
              )}
              <button type="button" className="btn" onClick={() => go(0)}><RotateCcw aria-hidden="true" /> Rever</button>
              <a className="btn btn-ghost" href="#/"><MapIcon aria-hidden="true" /> Mapa</a>
            </div>
          </section>
        ) : (
          <section className="card step-card" aria-live="polite">
            <div className="step-anim" key={`${id}-${idx}`}>
              <div className="step-head">
                <span className="label">Passo {idx + 1} / {total}</span>
                <span className={`tag ${kind.tone}`}>{kind.label}</span>
              </div>
              <h2 className="step-title">{s.title}</h2>
              <div className="step-body">
                {s.body.map((para, i) => <p key={i}>{renderInline(para)}</p>)}
              </div>
              {s.callout && (
                <div className={`callout ${s.callout.label.toLowerCase().includes('repare') ? 'tone-orange' : 'tone-green'}`}>
                  <span className="callout-icon">{calloutIcon(s.callout.label)}</span>
                  <div>
                    <span className="label">{s.callout.label}</span>
                    <div>{renderInline(s.callout.text)}</div>
                  </div>
                </div>
              )}
              <ChangesList lesson={lesson} idx={idx} />
              {s.check && isWideCheck(s.check) && <WideCheckPointer lessonId={id} step={idx} question={s.check} />}
              {s.check && !isWideCheck(s.check) && (
                <div className="check-box">
                  <span className="label">Teste rápido · não vale nota</span>
                  <QuestionView question={s.check} seed={`${id}-${idx}`} compact />
                </div>
              )}
            </div>
            <div className="step-foot">
              <div className="step-nav">
                <button type="button" className="btn" onClick={() => go(idx - 1)} disabled={idx === 0}>
                  <ArrowLeft aria-hidden="true" /> Voltar
                </button>
                {isLast ? (
                  <button type="button" className="btn btn-primary" onClick={finish}>
                    <CheckCheck aria-hidden="true" /> Concluir lição
                  </button>
                ) : (
                  <button type="button" className="btn btn-primary" onClick={() => go(idx + 1)}>
                    <span className="btn-stack">Próximo: <span className="btn-sub">{lesson.steps[idx + 1].title}</span></span>
                    <ArrowRight aria-hidden="true" />
                  </button>
                )}
              </div>
              <div className="key-hint">
                <Keyboard aria-hidden="true" />
                <span className="kbd">←</span><span className="kbd">→</span> passo ·
                <span className="kbd">R</span> repetir ·
                <span className="kbd">Espaço</span> pausar
              </div>
            </div>
          </section>
        )}

        <LearnCard lesson={lesson} idx={idx} done={lessonDone} />
        <PseudoCard lesson={lesson} idx={idx} />

        <section className="card aux-card only-undocked">
          <span className="label">Nesta fase</span>
          <ul className="phase-lessons">
            {phase.lessons.map((l) => {
              const done = p.lessons[l.id]?.done;
              return (
                <li key={l.id} className={done ? 'is-done' : undefined}>
                  <a href={`#/l/${l.id}/1`} className={l.id === id ? 'is-current' : undefined} aria-current={l.id === id ? 'page' : undefined}>
                    {done ? <CircleCheck aria-hidden="true" /> : l.id === id ? <CircleDot aria-hidden="true" /> : <Circle aria-hidden="true" />}
                    {l.title}
                  </a>
                </li>
              );
            })}
            {phase.challenge && (
              <li className={p.challenges[phase.id]?.passed ? 'is-done' : undefined}>
                <a href={`#/c/${phase.id}`}>
                  {p.challenges[phase.id]?.passed ? <CircleCheck aria-hidden="true" /> : challengeOpen ? <Trophy aria-hidden="true" /> : <Lock aria-hidden="true" />}
                  Desafio da fase
                  {p.challenges[phase.id] && <span className="count" style={{ marginLeft: 'auto' }}>melhor: {p.challenges[phase.id].best}%</span>}
                </a>
              </li>
            )}
          </ul>
        </section>
      </div>
    </div>
  );
}

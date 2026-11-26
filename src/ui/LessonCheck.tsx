/**
 * `check` de lição dos tipos `aberta`/`cenario`: grandes demais para o card
 * lateral, então vão em largura total abaixo do palco. Salvam a resposta no
 * progresso (`licao:<id>:<passo>`) e reabrem já respondidos, com "Refazer".
 */
import { ArrowDown } from 'lucide-react';
import type { DisciplineColor, OpenQuestion, Question, ScenarioQuestion } from '../content/types';
import { answerKey, saveAnswer, useProgress } from '../lib/progress';
import { isAnswerCompatible } from './ExerciseViews';
import { QuestionView } from './QuestionView';
import '../styles/exercises.css';

export function isWideCheck(q: Question | undefined): q is OpenQuestion | ScenarioQuestion {
  return !!q && (q.type === 'aberta' || q.type === 'cenario');
}

const anchorId = (lessonId: string, step: number) => `check-${lessonId}-${step}`;

/** Aviso dentro do card do passo, apontando para o exercício abaixo do palco. */
export function WideCheckPointer({ lessonId, step, question }: { lessonId: string; step: number; question: Question }) {
  const go = () => {
    const el = document.getElementById(anchorId(lessonId, step));
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    el?.focus({ preventScroll: true });
  };
  return (
    <div className="wide-check-pointer">
      <span>{question.type === 'aberta' ? 'Exercício de resposta escrita' : 'Simulação de decisões'} logo abaixo do palco · não vale nota.</span>
      <button type="button" className="btn btn-sm" onClick={go}>
        Ir para o exercício <ArrowDown aria-hidden="true" />
      </button>
    </div>
  );
}

export function WideLessonCheck({
  lessonId, step, question, color,
}: { lessonId: string; step: number; question: OpenQuestion | ScenarioQuestion; color: DisciplineColor }) {
  const p = useProgress();
  const key = answerKey('licao', lessonId, step);
  const saved = p.answers[key];
  // Lê só na montagem: depois de salvar, o componente já mostra o estado certo.
  const initial = saved && isAnswerCompatible(question, saved.value) ? saved.value : undefined;
  return (
    <section
      id={anchorId(lessonId, step)}
      tabIndex={-1}
      className={`card wide-check tone-${color}`}
      aria-label="Exercício do passo"
    >
      <span className="label">Teste rápido · não vale nota</span>
      <QuestionView
        question={question}
        seed={`${lessonId}-${step}`}
        initial={initial}
        retryable
        onAnswered={(ok, value) => {
          if (value.type === 'aberta' || value.type === 'cenario') saveAnswer(key, value, ok);
        }}
      />
    </section>
  );
}

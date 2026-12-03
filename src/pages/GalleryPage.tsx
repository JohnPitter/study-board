import { questionSamples as rawQuestions, visualSamples as rawVisuals } from '../dev/samples';
import { QuestionView } from '../ui/QuestionView';
import { VisualView } from '../ui/visuals/Visual';

/** Galeria de desenvolvimento (`#/dev/galeria`): um exemplo de cada visual e questão. */
/**
 * `localize` vem do App (resolve a linguagem como nas trilhas): importar o motor aqui puxaria as
 * amostras para o chunk principal.
 */
export function GalleryPage({ localize }: { localize: <T extends object>(tree: T) => T }) {
  const questionSamples = localize(rawQuestions);
  const visualSamples = localize(rawVisuals);
  return (
    <div className="gallery">
      <section className="card card-pad">
        <span className="label">Dev · galeria</span>
        <h1>Visuais e questões</h1>
        <p className="muted">Um exemplo mínimo de cada tipo. Confira nos dois temas e em telas estreitas.</p>
        {import.meta.env.DEV && (
          <p className="muted" style={{ marginTop: 8, fontSize: 14 }}>
            Fixture (só em dev) com <code>aberta</code> e <code>cenario</code> nas telas reais:{' '}
            <a href="#/l/dev-exercicios/1">lição com checks largos</a> · <a href="#/c/dev-f1">desafio com revisão</a>{' '}
            (o desafio abre após concluir a lição ou no modo livre).
          </p>
        )}
      </section>
      {visualSamples.map((s) => (
        <section key={s.title} className="card card-pad gallery-item" style={{ maxWidth: 820 }}>
          <h3>visual: {s.title}</h3>
          <div className="stage-canvas">
            <div className="visual">
              <VisualView visual={s.visual} />
            </div>
          </div>
        </section>
      ))}
      {questionSamples.map((q, i) => (
        <section key={i} className="card card-pad" style={{ maxWidth: 820 }}>
          <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: 13, marginBottom: 10 }}>questão: {q.type}</h3>
          <QuestionView question={q} seed={`gallery-${i}`} retryable />
        </section>
      ))}
    </div>
  );
}

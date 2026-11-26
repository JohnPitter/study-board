import { CloudOff, LoaderCircle, RotateCw } from 'lucide-react';
import type { ContentState } from '../content/loader';

/**
 * Estado discreto do conteúdo de uma trilha enquanto o chunk dela chega:
 * "carregando" (spinner + texto curto) ou erro de rede com "Tentar de novo".
 * Mostrado no próprio palco/coluna, sem trocar o layout da tela.
 */
export function ContentStatus({ state, retry, what }: { state: ContentState; retry: () => void; what: string }) {
  if (state.status === 'error') {
    return (
      <div className="content-status is-error" role="alert">
        <CloudOff aria-hidden="true" />
        <strong>Não deu para carregar {what}.</strong>
        <span className="muted">Confira a conexão e tente de novo.</span>
        <div className="chip-row">
          <button type="button" className="btn btn-primary btn-sm" onClick={retry}>
            <RotateCw aria-hidden="true" /> Tentar de novo
          </button>
          {state.attempts > 1 && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => window.location.reload()}>
              Recarregar a página
            </button>
          )}
        </div>
      </div>
    );
  }
  return (
    <div className="content-status" role="status" aria-live="polite">
      <LoaderCircle className="spin" aria-hidden="true" />
      <span>Carregando {what}…</span>
    </div>
  );
}

/** Linhas cinzas no lugar do texto (coluna lateral da lição enquanto carrega). */
export function SkeletonLines({ lines = 5 }: { lines?: number }) {
  return (
    <div className="skeleton" aria-hidden="true">
      {Array.from({ length: lines }, (_, i) => (
        <span key={i} style={{ width: `${[92, 100, 84, 96, 70, 88][i % 6]}%` }} />
      ))}
    </div>
  );
}

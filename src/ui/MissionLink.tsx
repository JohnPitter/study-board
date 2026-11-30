/** Nó/linha "Missão com IA" no mapa, na página da trilha e na página de desafios (só manifesto + progresso). */
import { ArrowRight, Bot, Check, Lock } from 'lucide-react';
import { getPhase, type DisciplineMeta } from '../content';
import type { Progress } from '../lib/progress';
import { missionGatePhase, missionState, type MissionState } from '../lib/unlock';

export const MISSION_STATE_LABEL: Record<MissionState, string> = {
  locked: 'Travada',
  available: 'Disponível',
  'in-progress': 'Em andamento',
  passed: 'Aprovada',
  failed: 'Reprovada',
};

/** Texto curto do estado da missão (nota, o que falta para abrir…). */
export function missionDetail(p: Progress, d: DisciplineMeta): string {
  const m = d.mission;
  if (!m) return '';
  const st = missionState(p, d);
  const rec = p.missions[m.id];
  if (st === 'locked') {
    const gate = missionGatePhase(d);
    const ref = gate ? getPhase(gate.id) : undefined;
    return `Abre ao passar no desafio da Fase ${ref?.number ?? 1}`;
  }
  if (st === 'passed') return `Melhor nota ${rec!.best}% · ${rec!.attempts} tentativa${rec!.attempts === 1 ? '' : 's'}`;
  if (st === 'failed') return `Última nota ${rec!.last}% · melhor ${rec!.best}%`;
  if (st === 'in-progress') return 'Em andamento: seu rascunho está salvo';
  return `~${m.minutes} min · ${m.kind === 'code' ? 'código testado' : 'capacidade e escolhas'}`;
}

/** Nó especial no fim do caminho da trilha (mapa) ou linha na página da trilha. */
export function MissionLink({ d, p, variant }: { d: DisciplineMeta; p: Progress; variant: 'trail' | 'row' }) {
  const m = d.mission;
  if (!m) return null;
  const st = missionState(p, d);
  const label = MISSION_STATE_LABEL[st];
  const icon = st === 'passed' ? <Check aria-hidden="true" /> : st === 'locked' ? <Lock aria-hidden="true" /> : <Bot aria-hidden="true" />;
  return (
    <a
      className={`mission-link is-${variant} ms-st-${st}`}
      href={`#/m/${d.id}`}
      aria-label={`Missão com IA: ${m.title} — ${label}`}
    >
      <span className="mission-dot">{icon}</span>
      <span className="mission-text">
        <span className="trail-state">Missão com IA · {label}</span>
        <span className="mission-title">{m.title.replace(/^Missão com IA:\s*/, '')}</span>
        <span className="trail-meta">{missionDetail(p, d)}</span>
      </span>
      <ArrowRight aria-hidden="true" className="mission-go" />
    </a>
  );
}

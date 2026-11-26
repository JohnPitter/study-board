import { ArrowRight, Cog } from 'lucide-react';
import type { IoVisual } from '../../content/types';

export function IoView({ v }: { v: IoVisual }) {
  const cls = (part: 'input' | 'process' | 'output') =>
    `v-io-part v-io-${part}${v.active === part ? ' is-active' : ''}${v.active && v.active !== part ? ' is-dim' : ''}`;
  return (
    <div className="v-io">
      <div className={`${cls('input')} tone-violet`}>
        <span className="label">Entrada</span>
        {v.inputs.map((i) => (
          <div className="v-io-item" key={i.label}>
            <span className="k">{i.label}</span>
            <span className="val" key={i.value}>{i.value}</span>
          </div>
        ))}
      </div>
      <span className="v-io-arrow" aria-hidden="true"><ArrowRight /></span>
      <div className={`${cls('process')} tone-orange`}>
        <span className="label">Processamento</span>
        <span className="v-io-gear" aria-hidden="true"><Cog /></span>
        <p className="v-io-proc">{v.process}</p>
      </div>
      <span className="v-io-arrow" aria-hidden="true"><ArrowRight /></span>
      <div className={`${cls('output')} tone-green`}>
        <span className="label">Saída</span>
        {v.outputs.map((o) => (
          <div className="v-io-item" key={o.label}>
            <span className="k">{o.label}</span>
            <span className="val" key={o.value}>{o.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

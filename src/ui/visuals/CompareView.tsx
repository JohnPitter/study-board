import { ChevronRight } from 'lucide-react';
import type { CompareVisual, Tone } from '../../content/types';
import { renderInline } from '../RichText';

function Side({ s, fallback }: { s: CompareVisual['left']; fallback: Tone }) {
  return (
    <div className={`v-compare-side tone-${s.tone ?? fallback}`}>
      <h4>{s.title}</h4>
      <ul>
        {s.points.map((p, i) => (
          <li key={i}>
            <ChevronRight aria-hidden="true" />
            <span>{renderInline(p)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function CompareView({ v }: { v: CompareVisual }) {
  return (
    <div className="v-compare">
      <Side s={v.left} fallback="coral" />
      <span className="v-compare-vs" aria-hidden="true">vs</span>
      <Side s={v.right} fallback="green" />
    </div>
  );
}

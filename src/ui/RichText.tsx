import { Fragment, type ReactNode } from 'react';

/** Renderiza `**negrito**` e `` `código` `` inline. Sem HTML arbitrário. */
export function renderInline(text: string): ReactNode {
  const out: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith('**')) out.push(<strong key={k++}>{tok.slice(2, -2)}</strong>);
    else out.push(<code key={k++}>{tok.slice(1, -1)}</code>);
    last = m.index + tok.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out.map((n, i) => <Fragment key={i}>{n}</Fragment>);
}

export function RichText({ text, as: Tag = 'span' }: { text: string; as?: 'span' | 'p' | 'div' }) {
  return <Tag>{renderInline(text)}</Tag>;
}

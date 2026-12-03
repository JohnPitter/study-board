import { Check, ChevronDown, Code2 } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import type { CodeLang } from '../content/types';
import { LANG_INFO, LANGS } from '../lib/langs';
import { setLang, skipLang, useLang, useProgress } from '../lib/progress';

/** Uma linha de "olá" em cada linguagem: o cartão mostra a cara do código. */
const HELLO: Record<CodeLang, string> = {
  javascript: 'console.log("olá");',
  python: 'print("olá")',
  java: 'System.out.println("olá");',
  csharp: 'Console.WriteLine("olá");',
};

/** Os 4 cartões de linguagem (escolher = salvar e já trocar todo o código do app). */
export function LangCards({ onPicked }: { onPicked?: (l: CodeLang) => void }) {
  const p = useProgress();
  const current = p.lang;
  return (
    <div className="lang-cards" role="radiogroup" aria-label="Linguagem do código">
      {LANGS.map((l) => {
        const info = LANG_INFO[l];
        const on = current === l;
        return (
          <button
            key={l}
            type="button"
            role="radio"
            aria-checked={on}
            className={`lang-card lang-${info.ext}${on ? ' is-on' : ''}`}
            onClick={() => {
              setLang(l);
              onPicked?.(l);
            }}
          >
            <span className="lang-card-head">
              <span className="lang-badge" aria-hidden="true">{info.short}</span>
              <span className="lang-card-name">{info.label}</span>
              {on && <Check className="lang-card-check" aria-hidden="true" />}
            </span>
            <span className="lang-card-blurb">{info.blurb}</span>
            <code className="lang-card-code" aria-hidden="true">{HELLO[l]}</code>
          </button>
        );
      })}
    </div>
  );
}

/**
 * Escolha da linguagem no primeiro acesso: na página inicial (`home`) e, se o aluno abrir uma
 * lição/desafio/missão direto pelo link, no lugar da página (`gate`). "Pular" usa JavaScript.
 */
export function LangChoice({ variant }: { variant: 'home' | 'gate' }) {
  const titleId = useId();
  return (
    <section className={`card lang-choice is-${variant}`} aria-labelledby={titleId}>
      <span className="label"><Code2 aria-hidden="true" /> Antes de começar</span>
      <h2 id={titleId}>Em que linguagem você quer ver o código?</h2>
      <p className="lang-choice-lead">
        Exemplos, exercícios e missões aparecem na linguagem escolhida. O pseudocódigo das primeiras lições continua em português,
        e dá para trocar a qualquer momento no seletor do topo.
      </p>
      <LangCards />
      <div className="lang-choice-foot">
        <button type="button" className="btn btn-ghost btn-sm" onClick={skipLang}>
          Pular (usar JavaScript)
        </button>
      </div>
    </section>
  );
}

/** Seletor sempre visível na barra do topo. Se o aluno pulou a escolha, um ponto discreto lembra. */
export function LangSelect() {
  const p = useProgress();
  const lang = useLang();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const reminder = !!p.langSkipped && !p.lang;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        ref.current?.querySelector<HTMLButtonElement>('.lang-chip')?.focus();
      }
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  useEffect(() => {
    if (open) ref.current?.querySelector<HTMLButtonElement>('.lang-option[aria-checked="true"]')?.focus();
  }, [open]);

  const info = LANG_INFO[lang];
  return (
    <div className="lang-select" ref={ref}>
      <button
        type="button"
        className={`lang-chip lang-${info.ext}${reminder ? ' has-reminder' : ''}`}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`Linguagem do código: ${info.label}${reminder ? ' (padrão; você ainda não escolheu)' : ''}. Trocar`}
        title={reminder ? 'Usando JavaScript por padrão: escolha a sua linguagem' : `Código em ${info.label}`}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="lang-badge" aria-hidden="true">{info.short}</span>
        <span className="lang-chip-name">{info.label}</span>
        <ChevronDown className="lang-chip-caret" aria-hidden="true" />
        {reminder && <span className="lang-chip-dot" aria-hidden="true" />}
      </button>
      {open && (
        <div className="lang-menu" id={menuId} role="radiogroup" aria-label="Linguagem do código">
          <p className="lang-menu-title">Código em</p>
          {LANGS.map((l) => (
            <button
              key={l}
              type="button"
              role="radio"
              aria-checked={l === lang}
              className={`lang-option lang-${LANG_INFO[l].ext}${l === lang ? ' is-on' : ''}`}
              onClick={() => {
                setLang(l);
                setOpen(false);
              }}
            >
              <span className="lang-badge" aria-hidden="true">{LANG_INFO[l].short}</span>
              <span className="lang-option-name">{LANG_INFO[l].label}</span>
              {l === lang && <Check aria-hidden="true" />}
            </button>
          ))}
          {reminder && <p className="lang-menu-hint">Você pulou a escolha: o app está usando JavaScript. Escolha acima para trocar.</p>}
          <p className="lang-menu-hint">Pseudocódigo continua em português.</p>
        </div>
      )}
    </div>
  );
}

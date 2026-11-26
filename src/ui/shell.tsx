import {
  createContext, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import {
  BookOpen, ChartNoAxesColumn, Check, ChevronRight, Circle, CircleDot, Clock, CornerDownLeft, FileText, Flag, Folder, FolderOpen,
  GraduationCap, Lock, Map as MapIcon, Menu, Moon, Search, Sun, Swords, Trophy, X,
} from 'lucide-react';
import { allLessons, allPhases, disciplines, isReady } from '../content';
import { setTheme, useProgress, type Theme } from '../lib/progress';
import { navigate, type Route } from '../lib/router';
import { foldText } from '../lib/text';
import {
  disciplineTotals, isChallengeUnlocked, isLessonUnlocked, phaseLessonsDone, phaseState, type PhaseState,
} from '../lib/unlock';
import { getIcon } from './icons';

/* ------------------------------------------------------------------ */
/* Contexto de UI (menu / busca abertos)                               */
/* ------------------------------------------------------------------ */

type Ui = { openSearch: () => void; openMenu: () => void; overlayOpen: boolean };
export const UiContext = createContext<Ui>({ openSearch: () => {}, openMenu: () => {}, overlayOpen: false });
export const useUi = () => useContext(UiContext);

/* ------------------------------------------------------------------ */
/* Tema                                                                */
/* ------------------------------------------------------------------ */

function systemTheme(): Theme {
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function useTheme(): Theme {
  const p = useProgress();
  const [sys, setSys] = useState<Theme>(systemTheme);
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!mq) return;
    const on = () => setSys(mq.matches ? 'dark' : 'light');
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  const theme = p.theme ?? sys;
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);
  return theme;
}

/* ------------------------------------------------------------------ */
/* Ícone de estado de fase                                             */
/* ------------------------------------------------------------------ */

export const PHASE_STATE_LABEL: Record<PhaseState, string> = {
  soon: 'Em breve',
  locked: 'Travada',
  available: 'Disponível',
  'in-progress': 'Em andamento',
  done: 'Concluída',
};

export function PhaseDotContent({ state, number }: { state: PhaseState; number: number }) {
  if (state === 'done') return <Check aria-hidden="true" strokeWidth={3} />;
  if (state === 'locked') return <Lock aria-hidden="true" />;
  if (state === 'soon') return <Clock aria-hidden="true" />;
  return <span>{number}</span>;
}

/* ------------------------------------------------------------------ */
/* Barra superior                                                      */
/* ------------------------------------------------------------------ */

/* ---- Árvore lateral recolhível (estado do desktop, separado do menu-gaveta) ---- */

const SIDEBAR_KEY = 'study-board:ui-sidebar';
let sidebarCollapsed = (() => {
  try {
    return localStorage.getItem(SIDEBAR_KEY) === 'collapsed';
  } catch {
    return false;
  }
})();
const sidebarListeners = new Set<() => void>();

export function toggleSidebar() {
  sidebarCollapsed = !sidebarCollapsed;
  try {
    localStorage.setItem(SIDEBAR_KEY, sidebarCollapsed ? 'collapsed' : 'open');
  } catch {
    /* sem armazenamento: só nesta sessão */
  }
  sidebarListeners.forEach((l) => l());
}

export function useSidebarCollapsed(): boolean {
  return useSyncExternalStore(
    (cb) => {
      sidebarListeners.add(cb);
      return () => sidebarListeners.delete(cb);
    },
    () => sidebarCollapsed,
    () => false,
  );
}

/** Largura a partir da qual a árvore do curso fica fixa ao lado (abaixo vira gaveta). */
export const DOCK_QUERY = '(min-width: 1200px)';

/** Destino da aba "Desafios": o primeiro desafio liberado e ainda não vencido. */
function challengeTarget(p: ReturnType<typeof useProgress>): string {
  const phases = allPhases().filter((r) => isReady(r.phase) && r.phase.challenge);
  const open = phases.find((r) => isChallengeUnlocked(p, r.phase.id) && !p.challenges[r.phase.id]?.passed);
  const any = open ?? phases.find((r) => isChallengeUnlocked(p, r.phase.id)) ?? phases[0];
  return any ? `#/c/${any.phase.id}` : '#/progresso';
}

export function TopBar({ route, theme }: { route: Route; theme: Theme }) {
  const { openMenu, openSearch } = useUi();
  const p = useProgress();
  const tab = route.name === 'progress' ? 'progress' : route.name === 'challenge' ? 'challenges' : 'learn';
  const onMenu = () => {
    if (route.name === 'lesson' && window.matchMedia?.(DOCK_QUERY).matches) toggleSidebar();
    else openMenu();
  };
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="topbar-left">
          <button type="button" className="icon-btn" onClick={onMenu} aria-label="Mostrar ou esconder a árvore do curso">
            <Menu />
          </button>
          <a className="brand" href="#/" aria-label="Study Board — início">
            <span className="brand-mark" aria-hidden="true"><BookOpen /></span>
            <span className="brand-text">study<b>_</b>board</span>
          </a>
        </div>
        <nav className="tabs" aria-label="Seções">
          <a className={`tab${tab === 'learn' ? ' is-active' : ''}`} href="#/" aria-current={tab === 'learn' ? 'page' : undefined}>
            <GraduationCap aria-hidden="true" />Aprender
          </a>
          <a className={`tab${tab === 'challenges' ? ' is-active' : ''}`} href={challengeTarget(p)} aria-current={tab === 'challenges' ? 'page' : undefined}>
            <Swords aria-hidden="true" />Desafios
          </a>
          <a className={`tab${tab === 'progress' ? ' is-active' : ''}`} href="#/progresso" aria-current={tab === 'progress' ? 'page' : undefined}>
            <ChartNoAxesColumn aria-hidden="true" />Progresso
          </a>
        </nav>
        <div className="topbar-right">
        <button type="button" className="search-btn" onClick={openSearch} aria-label="Buscar lições e fases (Ctrl+K)">
          <Search aria-hidden="true" />
          <span className="grow">Buscar lição…</span>
          <span className="kbd">Ctrl K</span>
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          aria-label={theme === 'dark' ? 'Mudar para tema claro' : 'Mudar para tema escuro'}
          title={theme === 'dark' ? 'Tema claro' : 'Tema escuro'}
        >
          {theme === 'dark' ? <Sun /> : <Moon />}
        </button>
        </div>
      </div>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* Árvore do curso (coluna esquerda da lição)                          */
/* ------------------------------------------------------------------ */

export function CourseTree({ currentLesson }: { currentLesson: string }) {
  const p = useProgress();
  const cur = allLessons().find((r) => r.lesson.id === currentLesson);
  const [openD, setOpenD] = useState<Set<string>>(() => new Set(cur ? [cur.discipline.id] : []));
  const [openP, setOpenP] = useState<Set<string>>(() => new Set(cur ? [cur.phase.id] : []));
  const navRef = useRef<HTMLElement>(null);

  // Ao trocar de lição, abre o caminho até ela.
  useEffect(() => {
    if (!cur) return;
    setOpenD((s) => (s.has(cur.discipline.id) ? s : new Set(s).add(cur.discipline.id)));
    setOpenP((s) => (s.has(cur.phase.id) ? s : new Set(s).add(cur.phase.id)));
  }, [cur?.discipline.id, cur?.phase.id]);
  useEffect(() => {
    navRef.current?.querySelector('.is-current')?.scrollIntoView({ block: 'nearest' });
  }, [currentLesson]);

  const toggle = (set: Set<string>, id: string) => {
    const n = new Set(set);
    if (n.has(id)) n.delete(id);
    else n.add(id);
    return n;
  };
  const all = allLessons();
  const doneCount = all.filter((r) => p.lessons[r.lesson.id]?.done).length;

  return (
    <aside className="course" aria-label="Árvore do curso">
      <div className="course-head">
        <FolderOpen aria-hidden="true" />
        <span className="grow">Curso</span>
        <span className="count">{all.length} lições</span>
      </div>
      <nav className="course-body" ref={navRef}>
        {disciplines.map((d) => {
          const Icon = getIcon(d.icon);
          const isOpen = openD.has(d.id);
          const t = disciplineTotals(p, d);
          return (
            <div key={d.id} className={`course-disc tone-${d.color}${isOpen ? ' is-open' : ''}`}>
              <button type="button" className="course-row is-disc" onClick={() => setOpenD((s) => toggle(s, d.id))} aria-expanded={isOpen}>
                <ChevronRight className="chev" aria-hidden="true" />
                <span className="course-disc-icon"><Icon aria-hidden="true" /></span>
                <span className="grow">{d.title}</span>
                <span className="count">{t.percent}%</span>
              </button>
              {isOpen && (
                <ul className="course-phases">
                  {d.phases.map((ph, i) => {
                    const st = phaseState(p, ph.id);
                    const ready = isReady(ph);
                    const pOpen = openP.has(ph.id) && ready;
                    const num = String(i + 1).padStart(2, '0');
                    return (
                      <li key={ph.id} className={`course-phase is-${st}${pOpen ? ' is-open' : ''}`}>
                        <button
                          type="button"
                          className="course-row is-phase"
                          onClick={() => ready && setOpenP((s) => toggle(s, ph.id))}
                          aria-expanded={ready ? pOpen : undefined}
                          disabled={!ready}
                        >
                          <ChevronRight className="chev" aria-hidden="true" />
                          {pOpen ? <FolderOpen className="folder" aria-hidden="true" /> : <Folder className="folder" aria-hidden="true" />}
                          <span className="grow">{num}. {ph.title}</span>
                          <span className="count">{ready ? `${phaseLessonsDone(p, ph)}/${ph.lessons.length}` : 'em breve'}</span>
                        </button>
                        {pOpen && (
                          <ul className="course-lessons">
                            {ph.lessons.map((l) => {
                              const done = p.lessons[l.id]?.done;
                              const locked = !isLessonUnlocked(p, l.id);
                              const isCur = l.id === currentLesson;
                              return (
                                <li key={l.id}>
                                  <a
                                    href={`#/l/${l.id}/1`}
                                    className={`course-lesson${isCur ? ' is-current' : ''}${done ? ' is-done' : ''}${locked ? ' is-locked' : ''}`}
                                    aria-current={isCur ? 'page' : undefined}
                                  >
                                    {done ? <Check aria-hidden="true" /> : locked ? <Lock aria-hidden="true" /> : <FileText aria-hidden="true" />}
                                    <span>{l.title}</span>
                                  </a>
                                </li>
                              );
                            })}
                            {ph.challenge && (
                              <li>
                                <a href={`#/c/${ph.id}`} className={`course-lesson is-challenge${p.challenges[ph.id]?.passed ? ' is-done' : ''}`}>
                                  <Trophy aria-hidden="true" />
                                  <span>Desafio da fase</span>
                                </a>
                              </li>
                            )}
                          </ul>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>
      <a className="course-foot" href="#/progresso">
        <span className="label">Progresso</span>
        <span className="course-foot-bar" aria-hidden="true"><i style={{ width: `${(doneCount / Math.max(all.length, 1)) * 100}%` }} /></span>
        <span className="count">{doneCount} / {all.length}</span>
        <ChevronRight aria-hidden="true" />
      </a>
    </aside>
  );
}

/* ------------------------------------------------------------------ */
/* Menu lateral                                                        */
/* ------------------------------------------------------------------ */

export function Drawer({ open, onClose, route }: { open: boolean; onClose: () => void; route: Route }) {
  const p = useProgress();
  const closeRef = useRef<HTMLButtonElement>(null);
  const asideRef = useRef<HTMLElement>(null);
  const currentLesson = route.name === 'lesson' ? route.id : undefined;

  useEffect(() => {
    // `inert` tira o menu fechado da ordem de foco (React 18 não tipa o atributo).
    asideRef.current?.toggleAttribute('inert', !open);
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <>
      <div className={`drawer-overlay${open ? ' is-open' : ''}`} onClick={onClose} aria-hidden="true" />
      <aside ref={asideRef} className={`drawer${open ? ' is-open' : ''}`} aria-label="Disciplinas e lições">
        <div className="drawer-head">
          <span className="label">Sua jornada</span>
          <button ref={closeRef} type="button" className="icon-btn" onClick={onClose} aria-label="Fechar menu">
            <X />
          </button>
        </div>
        <nav className="drawer-body" onClick={(e) => (e.target as HTMLElement).closest('a') && onClose()}>
          {disciplines.map((d) => {
            const Icon = getIcon(d.icon);
            const t = disciplineTotals(p, d);
            return (
              <div key={d.id} className={`tree-disc tone-${d.color}`}>
                <a className="tree-disc-head" href={`#/d/${d.id}`}>
                  <span className="tree-disc-icon"><Icon aria-hidden="true" /></span>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span className="tree-disc-title">{d.title}</span>
                    <div className="bar tone"><div className="bar-fill" style={{ width: `${t.percent}%` }} /></div>
                  </span>
                  <span className="count">{t.percent}%</span>
                </a>
                {d.phases.map((ph, i) => {
                  const st = phaseState(p, ph.id);
                  const ready = isReady(ph);
                  return (
                    <div key={ph.id} className={`tree-phase is-${st}`}>
                      {ready ? (
                        <a className="tree-phase-head" href={`#/d/${d.id}`}>
                          {st === 'locked' ? <Lock /> : st === 'done' ? <Trophy /> : <Flag />}
                          <span className="grow">F{i + 1} · {ph.title}</span>
                          <span className="count">{phaseLessonsDone(p, ph)}/{ph.lessons.length}</span>
                        </a>
                      ) : (
                        <div className="tree-phase-head">
                          <Clock />
                          <span className="grow">F{i + 1} · {ph.title}</span>
                          <span className="count">em breve</span>
                        </div>
                      )}
                      {ready && st !== 'locked' && (
                        <ul className="tree-lessons">
                          {ph.lessons.map((l) => {
                            const done = p.lessons[l.id]?.done;
                            return (
                              <li key={l.id} className="tree-lesson">
                                <a
                                  href={`#/l/${l.id}/1`}
                                  className={`${currentLesson === l.id ? 'is-current' : ''}${done ? ' is-done' : ''}`}
                                  aria-current={currentLesson === l.id ? 'page' : undefined}
                                >
                                  {done ? <Check /> : currentLesson === l.id ? <CircleDot /> : <Circle />}
                                  {l.title}
                                </a>
                              </li>
                            );
                          })}
                          {ph.challenge && (
                            <li className="tree-lesson">
                              <a href={`#/c/${ph.id}`} className={p.challenges[ph.id]?.passed ? 'is-done' : ''}>
                                {p.challenges[ph.id]?.passed ? <Check /> : <Trophy />}
                                Desafio da fase
                              </a>
                            </li>
                          )}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
          <div className="tree-disc">
            <a className="tree-disc-head" href="#/progresso">
              <span className="tree-disc-icon tone-ink"><MapIcon aria-hidden="true" /></span>
              <span className="tree-disc-title">Meu progresso</span>
            </a>
          </div>
        </nav>
      </aside>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Busca (Ctrl+K)                                                      */
/* ------------------------------------------------------------------ */

type Hit = { kind: 'lesson' | 'phase' | 'discipline'; title: string; sub: string; href: string; locked: boolean };

export function SearchDialog({ onClose }: { onClose: () => void }) {
  const p = useProgress();
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const index = useMemo<(Hit & { text: string })[]>(() => {
    const out: (Hit & { text: string })[] = [];
    for (const d of disciplines) {
      out.push({ kind: 'discipline', title: d.title, sub: d.tagline, href: `#/d/${d.id}`, locked: false, text: foldText(`${d.title} ${d.tagline}`) });
    }
    for (const ref of allPhases()) {
      const st = phaseState(p, ref.phase.id);
      out.push({
        kind: 'phase',
        title: `Fase ${ref.number}: ${ref.phase.title}`,
        sub: `${ref.discipline.title} · ${PHASE_STATE_LABEL[st]}`,
        href: `#/d/${ref.discipline.id}`,
        locked: st === 'locked' || st === 'soon',
        text: foldText(`${ref.phase.title} ${ref.phase.summary} ${ref.discipline.title}`),
      });
    }
    for (const ref of allLessons()) {
      out.push({
        kind: 'lesson',
        title: ref.lesson.title,
        sub: `${ref.discipline.title} · F${ref.discipline.phases.indexOf(ref.phase) + 1} ${ref.phase.title}`,
        href: `#/l/${ref.lesson.id}/1`,
        locked: !isLessonUnlocked(p, ref.lesson.id),
        text: foldText(`${ref.lesson.title} ${ref.lesson.summary} ${ref.phase.title}`),
      });
    }
    return out;
  }, [p]);

  const hits = useMemo(() => {
    const terms = foldText(q).split(' ').filter(Boolean);
    if (terms.length === 0) return index.filter((h) => h.kind !== 'discipline').slice(0, 8);
    return index
      .filter((h) => terms.every((t) => h.text.includes(t)))
      .sort((a, b) => Number(foldText(b.title).includes(terms[0])) - Number(foldText(a.title).includes(terms[0])))
      .slice(0, 12);
  }, [q, index]);

  useEffect(() => {
    inputRef.current?.focus();
    const prev = document.activeElement as HTMLElement | null;
    return () => prev?.focus?.();
  }, []);
  useEffect(() => setActive(0), [q]);
  useEffect(() => {
    listRef.current?.querySelector('.is-active')?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const go = (h: Hit) => {
    onClose();
    navigate(h.href);
  };

  const onKey = (e: ReactKeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); onClose(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(hits.length - 1, a + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (e.key === 'Enter' && hits[active]) { e.preventDefault(); go(hits[active]); }
  };

  const KindIcon = { lesson: BookOpen, phase: Flag, discipline: MapIcon };

  return (
    <div className="dialog-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="search-dialog" role="dialog" aria-modal="true" aria-label="Buscar" onKeyDown={onKey}>
        <div className="search-input-row">
          <Search aria-hidden="true" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar lição, fase ou disciplina…"
            aria-label="Buscar"
            role="combobox"
            aria-expanded="true"
            aria-controls="search-results"
            aria-activedescendant={hits[active] ? `hit-${active}` : undefined}
          />
          <span className="kbd">Esc</span>
        </div>
        {hits.length === 0 ? (
          <div className="search-empty">Nada encontrado para “{q}”.</div>
        ) : (
          <ul className="search-results" id="search-results" role="listbox" ref={listRef}>
            {hits.map((h, i) => {
              const I = KindIcon[h.kind];
              return (
                <li key={h.href + h.title} className="search-item" role="option" id={`hit-${i}`} aria-selected={i === active}>
                  <a
                    href={h.href}
                    className={i === active ? 'is-active' : undefined}
                    onMouseEnter={() => setActive(i)}
                    onClick={(e) => { e.preventDefault(); go(h); }}
                    tabIndex={-1}
                  >
                    <span className="kind pill"><I aria-hidden="true" />{h.kind === 'lesson' ? 'lição' : h.kind === 'phase' ? 'fase' : 'trilha'}</span>
                    <span className="grow">
                      <div className="title">{h.title}</div>
                      <div className="sub">{h.sub}</div>
                    </span>
                    {h.locked ? <Lock aria-label="travada" style={{ width: 15, color: 'var(--muted)' }} /> : <ChevronRight aria-hidden="true" style={{ width: 16, color: 'var(--muted)' }} />}
                  </a>
                </li>
              );
            })}
          </ul>
        )}
        <div className="search-foot">
          <span><span className="kbd">↑</span> <span className="kbd">↓</span> navegar</span>
          <span><span className="kbd"><CornerDownLeft style={{ width: 11, height: 11 }} /></span> abrir</span>
        </div>
      </div>
    </div>
  );
}

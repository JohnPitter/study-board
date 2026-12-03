import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useRoute } from './lib/router';
import { ChallengePage } from './pages/ChallengePage';
import { ChallengesPage } from './pages/ChallengesPage';
import { NotFound } from './pages/common';
import { DisciplinePage } from './pages/DisciplinePage';
import { LessonPage } from './pages/LessonPage';
import { MapPage } from './pages/MapPage';
import { MissionPage } from './pages/MissionPage';
import { ProgressPage } from './pages/ProgressPage';
import { DEFAULT_LANG, localize } from './lib/langs';
import { needsLangChoice, useProgress } from './lib/progress';
import { LangChoice } from './ui/LangPicker';
import { Drawer, SearchDialog, TopBar, UiContext, useTheme } from './ui/shell';

// Galeria de dev: chunk próprio (amostras não entram no chunk principal).
const GalleryPage = lazy(() => import('./pages/GalleryPage').then((m) => ({ default: m.GalleryPage })));
// Projeto final: chunk próprio (conteúdo das 7 etapas + motor das missões).
const ProjectPage = lazy(() => import('./pages/project/ProjectPage').then((m) => ({ default: m.ProjectPage })));

export function App() {
  const route = useRoute();
  const theme = useTheme();
  const progress = useProgress();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const openSearch = useCallback(() => {
    setMenuOpen(false);
    setSearchOpen(true);
  }, []);
  const openMenu = useCallback(() => setMenuOpen(true), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((o) => !o);
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Rola para o topo ao trocar de tela (não a cada passo da mesma lição).
  const screenKey = route.name === 'lesson' ? `l:${route.id}` : JSON.stringify(route);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screenKey]);

  useEffect(() => {
    const titles: Record<string, string> = {
      map: 'Jornada',
      progress: 'Progresso',
      gallery: 'Galeria',
      lesson: 'Lição',
      challenge: 'Desafio',
      challenges: 'Desafios',
      mission: 'Missão com IA',
      project: 'Projeto final',
      discipline: 'Disciplina',
    };
    const t = titles[route.name];
    document.title = t ? `${t} · Study Board` : 'Study Board';
  }, [route.name]);

  const ui = useMemo(() => ({ openSearch, openMenu, overlayOpen: menuOpen || searchOpen }), [openSearch, openMenu, menuOpen, searchOpen]);

  let page;
  switch (route.name) {
    case 'map': page = <MapPage />; break;
    case 'discipline': page = <DisciplinePage id={route.id} />; break;
    case 'lesson': page = <LessonPage id={route.id} step={route.step} />; break;
    case 'challenge': page = <ChallengePage id={route.id} />; break;
    case 'mission': page = <MissionPage id={route.id} />; break;
    case 'progress': page = <ProgressPage />; break;
    case 'challenges': page = <ChallengesPage />; break;
    case 'project': page = <Suspense fallback={<div className="narrow"><p className="muted">Carregando o projeto…</p></div>}><ProjectPage stage={route.stage} /></Suspense>; break;
    case 'gallery': page = <Suspense fallback={null}><GalleryPage localize={(tree) => localize(tree, progress.lang ?? DEFAULT_LANG)} /></Suspense>; break;
    default: page = <NotFound />;
  }
  // Primeiro acesso direto numa lição/desafio/missão: escolher a linguagem antes (ou pular = JavaScript).
  if ((route.name === 'lesson' || route.name === 'challenge' || route.name === 'mission' || (route.name === 'project' && route.stage)) && needsLangChoice(progress)) {
    page = <div className="lang-gate"><LangChoice variant="gate" /></div>;
  }

  return (
    <UiContext.Provider value={ui}>
      <a className="skip-link" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>
        Pular para o conteúdo
      </a>
      <TopBar route={route} theme={theme} />
      <Drawer open={menuOpen} onClose={closeMenu} route={route} />
      {searchOpen && <SearchDialog onClose={closeSearch} />}
      <main id="main" className="page" tabIndex={-1}>
        {page}
      </main>
    </UiContext.Provider>
  );
}

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import './styles/tokens.css';
import './styles/base.css';
import './styles/app.css';
import './styles/visuals.css';
import './styles/langs.css';
// Palco e exercícios no CSS principal: a tela de carregamento da lição usa as mesmas classes.
import './styles/iso.css';
import './styles/exercises.css';
import './styles/home.css';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

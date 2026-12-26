import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles/base.css';

import '@fontsource-variable/fredoka';
import '@fontsource-variable/nunito';
import '@fontsource/lilita-one/latin.css';
import './styles/play.css';
import { enablePlayMotion } from './playMotion';
enablePlayMotion();
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/pixel-theme.css';
import './styles/balatro-motion.css';
import './styles/v15-ui.css';
import './styles/v16-endgame.css';
import './styles/font-modes.css';
import './styles/responsive.css';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

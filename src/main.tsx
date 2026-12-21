import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './fonts';
import './styles/app.css';
import './styles/screens.css';
import './styles/landing.css';
import { App } from './App';
import { EnvLabel } from './components/EnvLabel';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    <EnvLabel />
  </StrictMode>,
);

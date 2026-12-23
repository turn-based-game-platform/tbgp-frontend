import '@tbgp/ui/tokens.css';
import './app.css';
import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './App';

const root = document.getElementById('root');
if (!root) {
  throw new Error('index.html has no #root');
}

const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

// A built page holds its markup already (scripts/prerender.mjs); the development server's root is empty.
if (root.firstElementChild) {
  hydrateRoot(root, app);
} else {
  createRoot(root).render(app);
}

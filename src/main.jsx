import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/figtree';
import '@fontsource/instrument-serif/400-italic.css';
import './index.css';
import App from './App.jsx';

// A refresh starts at the top of the page. Checkout stays open.
history.scrollRestoration = 'auto';
addEventListener('pagehide', () => { history.scrollRestoration = 'manual'; });
if (performance.getEntriesByType('navigation')[0]?.type === 'reload' && location.hash && location.hash !== '#checkout') {
  location.replace(location.pathname + location.search); // without the section, or the browser jumps back to it
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

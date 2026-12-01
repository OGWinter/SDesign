import '@fontsource-variable/instrument-sans/wdth.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import '@fontsource/ibm-plex-mono/latin-500.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import './styles/base.css';
import './styles/intro.css';
import './styles/cursor.css';
import './styles/sitenav.css';
import './styles/sections.css';
import './styles/rails.css';
import './styles/companion.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

const mount = () =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );

if ('fonts' in document) {
  document.fonts.load('500 11px "IBM Plex Mono"').then(mount, mount);
} else {
  mount();
}

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import '@fontsource/barlow/400.css';
import '@fontsource/barlow/600.css';
import '@fontsource/barlow/700.css';
import './style.css';
import { App } from './App.jsx';
import { SpielProvider } from './SpielContext.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <SpielProvider>
        <App />
      </SpielProvider>
    </BrowserRouter>
  </StrictMode>,
);
import './gibtsnicht.js';

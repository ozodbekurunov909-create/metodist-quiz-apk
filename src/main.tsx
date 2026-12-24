import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {LanguageProvider} from './features/i18n/LanguageContext.tsx';
import {
  applyFontGlobally,
  loadSavedFontId,
} from './features/fonts/fontCatalog.ts';
import './index.css';

applyFontGlobally(loadSavedFontId());

createRoot(document.getElementById('root')!).render(
  <LanguageProvider>
    <App />
  </LanguageProvider>,
);

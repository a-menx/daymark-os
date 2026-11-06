import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { registerSW } from 'virtual:pwa-register';

// Register PWA service worker with automatic prompt-less update and full offline caching
registerSW({ immediate: true });

createRoot(document.getElementById('root')!).render(<App />);

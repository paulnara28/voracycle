import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { initializeLocalStorageFirebaseBridge } from './lib/firebase.ts';

// Initialize the automatic Firebase real-time bridge
initializeLocalStorageFirebaseBridge();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

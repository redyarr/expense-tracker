import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import { registerAuthHandlers } from './services/api';
import { useAuthStore } from './store/useAuthStore';
import { useExpenseStore } from './store/useExpenseStore';

registerAuthHandlers({
  getToken: () => useAuthStore.getState().token,
  onUnauthorized: () => {
    useAuthStore.getState().clearAuth();
    useExpenseStore.getState().reset();
  },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

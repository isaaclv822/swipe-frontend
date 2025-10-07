// main.tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { PanierProvider } from './contexts/PanierContext'; // 👈 ne pas oublier

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <PanierProvider> {/* 👈 très important */}
      <App />
    </PanierProvider>
  </React.StrictMode>
);

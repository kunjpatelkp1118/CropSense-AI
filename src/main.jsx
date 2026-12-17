import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

// Register Offline Service Worker for CropSense PWA offline support in production
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw_offline.js')
      .then((reg) => {
        console.log('CropSense Offline Service Worker registered:', reg.scope);
      })
      .catch((err) => {
        console.error('Offline Service Worker registration failed:', err);
      });
  });
}

// Unregister service worker in development mode to avoid caching issues
if (import.meta.env.DEV && 'serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then((registrations) => {
    for (const registration of registrations) {
      registration.unregister();
      console.log('Unregistered active development service worker');
    }
  });
}

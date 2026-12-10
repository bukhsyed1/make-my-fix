import './styles.css';
import { mountApp } from './app';
import { loadLicence } from './licence/entitlement';

loadLicence().finally(() => mountApp(document.getElementById('app')!));

// Offline support after first load (production builds only). Static assets only - no data leaves the device.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => undefined));
}

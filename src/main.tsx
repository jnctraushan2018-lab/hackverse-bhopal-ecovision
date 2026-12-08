import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const rootEl = document.getElementById('root');

function showFatalError(err: unknown) {
  if (!rootEl || rootEl.childElementCount > 0) return;
  const message = err instanceof Error ? err.message : String(err);
  rootEl.innerHTML = '';
  const box = document.createElement('div');
  box.style.cssText =
    'max-width:560px;margin:64px auto;padding:24px;border-radius:12px;border:1px solid #fecaca;background:#fef2f2;color:#7f1d1d;font-family:system-ui,sans-serif;font-size:14px;line-height:1.5;';
  const title = document.createElement('h2');
  title.style.cssText = 'margin:0 0 8px;font-size:16px;font-weight:700;';
  title.textContent = 'EcoVision AI failed to render';
  const detail = document.createElement('pre');
  detail.style.cssText =
    'margin:0;white-space:pre-wrap;word-break:break-word;font-size:12px;background:#fff;padding:12px;border-radius:8px;border:1px solid #fecaca;';
  detail.textContent = message;
  box.appendChild(title);
  box.appendChild(detail);
  rootEl.appendChild(box);
}

window.addEventListener('error', (event) => showFatalError(event.error ?? event.message));
window.addEventListener('unhandledrejection', (event) => showFatalError(event.reason));

if (rootEl) {
  try {
    createRoot(rootEl).render(<App />);
  } catch (err) {
    showFatalError(err);
  }
}

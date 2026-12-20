import { setPrefs } from './common.js';

const root = document.documentElement;
const anchor = document.querySelector('#a11y-open, .oyun-araclar #ttsBtn, .simsek #calm');
if (anchor) {
  const button = document.createElement('button');
  button.type = 'button';
  button.id = 'theme-toggle';
  button.setAttribute('aria-label', 'Koyu tema');
  button.innerHTML = `<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
    <path class="moon" d="M21 13A9.2 9.2 0 1 1 11 3a7.2 7.2 0 0 0 10 10Z"/>
    <g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></g>
  </svg>`;
  anchor.before(button);
  const dark = () => root.classList.contains('dark');
  function sync() {
    button.setAttribute('aria-pressed', String(dark()));
    button.title = dark() ? 'Açık temaya geç' : 'Koyu temaya geç';
    const box = document.querySelector('.a11y-dialog [name=dark]');
    if (box) box.checked = dark();
  }
  button.onclick = () => setPrefs({dark: !dark()});
  window.addEventListener('storage', e => {
    if (e.key === 'denk-theme') {
      root.classList.toggle('dark', e.newValue === 'dark');
      sync();
    }
  });
  document.addEventListener('es:prefs', sync);
  sync();
}

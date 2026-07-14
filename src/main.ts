/* ============================================================
   CRUX — interactions
   Progressive enhancement: the page reads fully without JS.
   Signature: the trace-a-route wall (src/wall.ts).
   ============================================================ */

import { TraceWall, bindTracing } from './wall';
import { initReveals, initCounters } from './reveal';

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;

/* ---------- theme toggle ---------- */
const themeBtn = document.getElementById('themeBtn');
const themeMeta = document.querySelector('meta[name="theme-color"]');
const syncTheme = (): void => {
  const dark = root.dataset.theme === 'dark';
  themeBtn?.setAttribute('aria-pressed', String(dark));
  themeBtn?.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  themeMeta?.setAttribute('content', dark ? '#14171c' : '#f3f1ec');
};
syncTheme();
themeBtn?.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try {
    localStorage.setItem('crux-theme', root.dataset.theme);
  } catch {
    /* private mode — theme just won't persist */
  }
  syncTheme();
});

/* ---------- hero intro ---------- */
const hero = document.querySelector('.hero');
requestAnimationFrame(() => hero?.classList.add('loaded'));

/* ---------- reveals + counters ---------- */
initReveals();
initCounters(reduce);

/* ---------- the wall ---------- */
const wallEl = document.getElementById('wall');
const betaEl = document.getElementById('wallBeta');
const pickerEl = document.getElementById('routePicker');
if (wallEl && betaEl && pickerEl) {
  const wall = new TraceWall(wallEl, betaEl, reduce);
  bindTracing(wall, pickerEl, reduce);
}

/* ---------- grade filter on the route board ---------- */
const filterEl = document.getElementById('gradeFilter');
const gridEl = document.getElementById('problemGrid');
const countEl = document.getElementById('boardCount');
if (filterEl && gridEl && countEl) {
  const bands: Record<string, [number, number]> = {
    all: [0, 99],
    v0: [0, 2],
    v3: [3, 5],
    v6: [6, 99],
  };
  const buttons = [...filterEl.querySelectorAll<HTMLButtonElement>('.gf-btn')];
  const cards = [...gridEl.querySelectorAll<HTMLElement>('.problem')];

  for (const b of buttons) {
    b.addEventListener('click', () => {
      const [lo, hi] = bands[b.dataset.band ?? 'all'] ?? bands.all;
      let shown = 0;
      for (const c of cards) {
        const g = Number(c.dataset.grade ?? 0);
        const hide = g < lo || g > hi;
        c.classList.toggle('is-hidden', hide);
        if (!hide) shown++;
      }
      for (const other of buttons) {
        const on = other === b;
        other.classList.toggle('is-active', on);
        other.setAttribute('aria-pressed', String(on));
      }
      countEl.textContent = `${shown} problem${shown === 1 ? '' : 's'} shown`;
    });
  }
}

/* ---------- join demo form ---------- */
const form = document.getElementById('joinForm') as HTMLFormElement | null;
if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.querySelector<HTMLInputElement>('#jName');
    const email = form.querySelector<HTMLInputElement>('#jEmail');
    if (name && !name.checkValidity()) {
      name.reportValidity();
      return;
    }
    if (email && !email.checkValidity()) {
      email.reportValidity();
      return;
    }
    form.innerHTML =
      '<div class="join-done"><strong>See you at the wall.</strong>' +
      '<span class="mono">demo only — nothing was sent. shoes are by the desk, chalk’s by the door.</span></div>';
  });
}

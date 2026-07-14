/* ============================================================
   The trace-a-route wall — the signature flourish.
   Pick a problem: its holds latch on in climbing order, start
   mat to top-out, while a line traces the route through them.
   Everyone else's holds fall back into the plywood.
   Reduced motion: the whole line lights at once, no sequence.
   ============================================================ */

import { byId } from './routes';

interface Hold {
  el: SVGGElement;
  step: number;
  x: number;
  y: number;
}

const STEP_MS = 130; // per-hold stagger while tracing

export class TraceWall {
  private wall: HTMLElement;
  private path: SVGPathElement;
  private beta: HTMLElement;
  private holds = new Map<string, Hold[]>();
  private allHolds: SVGGElement[] = [];
  private active = '';
  private reduce: boolean;

  constructor(wall: HTMLElement, beta: HTMLElement, reduce: boolean) {
    this.wall = wall;
    this.beta = beta;
    this.reduce = reduce;
    this.path = wall.querySelector('#routePath') as SVGPathElement;

    for (const g of wall.querySelectorAll<SVGGElement>('.hold[data-route]')) {
      const route = g.dataset.route ?? '';
      const hold: Hold = {
        el: g,
        step: Number(g.dataset.step ?? 0),
        x: Number(g.dataset.x ?? 0),
        y: Number(g.dataset.y ?? 0),
      };
      const list = this.holds.get(route) ?? [];
      list.push(hold);
      this.holds.set(route, list);
      this.allHolds.push(g);
    }
    for (const list of this.holds.values()) list.sort((a, b) => a.step - b.step);
  }

  /** Trace a problem by id; '' clears back to the full wall. */
  select(id: string): void {
    this.active = id;
    const seq = this.holds.get(id);

    // clear previous state
    for (const g of this.allHolds) {
      g.classList.remove('is-on', 'is-start', 'is-top');
      g.style.removeProperty('--d');
    }

    if (!id || !seq) {
      this.wall.classList.remove('is-tracing');
      this.path.setAttribute('d', '');
      this.beta.textContent =
        'Every hold on the wall. Pick a problem to trace its line, mat to top-out.';
      return;
    }

    this.wall.classList.add('is-tracing');

    // the line: a soft polyline through the holds, bottom to top
    const d = seq
      .map((h, i) => `${i === 0 ? 'M' : 'L'}${h.x} ${h.y}`)
      .join(' ');
    this.path.setAttribute('d', d);
    this.path.style.stroke = `var(--r-${id})`;

    const len = this.path.getTotalLength();
    this.path.style.strokeDasharray = String(len);

    if (this.reduce) {
      // one static frame: whole line + all holds, no sequence
      this.path.style.transition = 'none';
      this.path.style.strokeDashoffset = '0';
      for (const h of seq) h.el.classList.add('is-on');
    } else {
      this.path.style.transition = 'none';
      this.path.style.strokeDashoffset = String(len);
      // force a reflow so the dashoffset transition restarts cleanly
      void this.path.getBoundingClientRect();
      this.path.style.transition = `stroke-dashoffset ${seq.length * STEP_MS}ms linear`;
      requestAnimationFrame(() => {
        this.path.style.strokeDashoffset = '0';
      });
      seq.forEach((h, i) => {
        h.el.style.setProperty('--d', `${i * STEP_MS}ms`);
        h.el.classList.add('is-on');
      });
    }

    seq[0]?.el.classList.add('is-start');
    seq[seq.length - 1]?.el.classList.add('is-top');

    const p = byId(id);
    if (p) {
      this.beta.textContent =
        `${p.name} — ${p.grade} · ${seq.length} moves · set by ${p.setter}. ${p.beta}`;
    }
  }

  get current(): string {
    return this.active;
  }
}

/** Wire the picker buttons + any "trace this line" buttons on the page. */
export function bindTracing(wall: TraceWall, picker: HTMLElement, reduce: boolean): void {
  const buttons = [...picker.querySelectorAll<HTMLButtonElement>('.rp-btn')];

  const setActive = (id: string) => {
    wall.select(id);
    for (const b of buttons) {
      const on = (b.dataset.trace ?? '') === id;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    }
  };

  for (const b of buttons) {
    b.addEventListener('click', () => setActive(b.dataset.trace ?? ''));
  }

  // roving arrow keys inside the picker
  picker.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    e.preventDefault();
    const next = e.key === 'ArrowRight' ? (i + 1) % buttons.length : (i - 1 + buttons.length) % buttons.length;
    buttons[next].focus();
  });

  // "Trace this line" buttons on the route board scroll up and trace
  for (const b of document.querySelectorAll<HTMLButtonElement>('.p-trace[data-trace]')) {
    b.addEventListener('click', () => {
      setActive(b.dataset.trace ?? '');
      document.getElementById('wall')?.scrollIntoView({
        behavior: reduce ? 'auto' : 'smooth',
        block: 'center',
      });
    });
  }
}

/* Scroll reveals + animated counters. Progressive: everything is
   visible without JS (the hidden states are gated behind `.js`). */

export function initReveals(): void {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      }
    },
    { threshold: 0.14, rootMargin: '0px 0px -6% 0px' },
  );
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
}

export function initCounters(reduce: boolean): void {
  const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target as HTMLElement;
        const to = parseFloat(el.dataset.to ?? '0');
        io.unobserve(el);
        if (reduce) {
          el.textContent = to.toLocaleString('en-GB');
          continue;
        }
        const dur = 1300;
        const t0 = performance.now();
        const tick = (t: number) => {
          const p = clamp((t - t0) / dur, 0, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(to * eased).toLocaleString('en-GB');
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    },
    { threshold: 0.6 },
  );
  document.querySelectorAll('.c-num').forEach((el) => io.observe(el));
}

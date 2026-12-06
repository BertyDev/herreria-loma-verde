// Lateral millimeter scroll ruler (desktop >= 1280px only, single global ScrollTrigger)

export const RULER_STOPS = [
  { mm: 0, label: 'PLANO' },
  { mm: 950, label: 'SERVICIOS' },
  { mm: 1850, label: 'OBRAS' },
  { mm: 2900, label: 'PROCESO' },
  { mm: 3650, label: 'RESPALDO' },
  { mm: 4300, label: 'COTIZADOR' },
];

export function computeRulerState(progress, stops = RULER_STOPS) {
  const clamped = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));
  const mm = Math.round(clamped * 4800);
  const formatted = `${String(mm).padStart(4, '0')} MM`;
  let label = stops[0]?.label ?? 'PLANO';
  for (const stop of stops) {
    if (mm >= stop.mm) label = stop.label;
  }
  return { mm, formatted, label, ratio: clamped };
}

export function initScrollRuler(ctx = {}) {
  const ruler = document.getElementById('scroll-ruler');
  const valueEl = document.getElementById('ruler-value');
  const sectionEl = document.getElementById('ruler-section');
  const needle = document.getElementById('ruler-needle');
  if (!ruler || !valueEl || !sectionEl || !needle || !ctx.mm || !ctx.ScrollTrigger || ctx.reducedMotion) {
    return () => {};
  }

  ctx.mm.add('(min-width: 1280px) and (prefers-reduced-motion: no-preference)', () => {
    let lastMm = -1;
    let lastLabel = '';

    const st = ctx.ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        const state = computeRulerState(self.progress, RULER_STOPS);
        if (state.mm !== lastMm) {
          lastMm = state.mm;
          valueEl.textContent = state.formatted;
        }
        if (state.label !== lastLabel) {
          lastLabel = state.label;
          sectionEl.textContent = state.label;
        }
        const travel = Math.max(0, ruler.clientHeight - 24);
        needle.style.transform = `translateY(${(state.ratio * travel).toFixed(1)}px)`;
      },
    });

    return () => st.kill();
  });

  return () => {};
}

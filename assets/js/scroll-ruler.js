// Lateral millimeter scroll ruler (desktop >= 1280px only, single global ScrollTrigger)

export const RULER_STOPS = [
  { mm: 0, label: 'PLANO' },
  { mm: 950, label: 'SERVICIOS' },
  { mm: 1850, label: 'OBRAS' },
  { mm: 2900, label: 'PROCESO' },
  { mm: 3650, label: 'RESPALDO' },
  { mm: 4300, label: 'COTIZADOR' },
];

const DOM_SECTIONS = [
  ['inicio', 'PLANO'],
  ['servicios', 'SERVICIOS'],
  ['obras', 'OBRAS'],
  ['visualizador', 'VISUALIZADOR'],
  ['proceso', 'PROCESO'],
  ['respaldo', 'RESPALDO'],
  ['preguntas', 'PREGUNTAS'],
  ['presupuesto', 'COTIZADOR'],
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
    const targets = DOM_SECTIONS
      .map(([id, label]) => ({ el: document.getElementById(id), label }))
      .filter((t) => t.el);

    let lastMm = -1;
    let lastLabel = '';

    const resolveLiveLabel = (fallback) => {
      if (!targets.length) return fallback;
      const pivot = window.innerHeight * 0.4;
      let active = targets[0].label;
      for (const t of targets) {
        if (t.el.getBoundingClientRect().top <= pivot) active = t.label;
      }
      return active;
    };

    const st = ctx.ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        const state = computeRulerState(self.progress, RULER_STOPS);
        const liveLabel = resolveLiveLabel(state.label);
        if (state.mm !== lastMm) {
          lastMm = state.mm;
          valueEl.textContent = state.formatted;
        }
        if (liveLabel !== lastLabel) {
          lastLabel = liveLabel;
          sectionEl.textContent = liveLabel;
        }
        const travel = Math.max(0, ruler.clientHeight - 135);
        needle.style.transform = `translateY(${(state.ratio * travel).toFixed(1)}px)`;
      },
    });

    return () => st.kill();
  });

  return () => {};
}

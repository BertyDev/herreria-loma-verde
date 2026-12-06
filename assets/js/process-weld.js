// Process vertical SVG welded line (scrub: 0.6) & Cold-Stamping metrics

export function initProcessWeld(ctx = {}) {
  const track = document.getElementById('process-track');
  const weldPath = document.getElementById('weld-path');
  const weldTip = document.getElementById('weld-tip');
  const steps = track ? [...track.querySelectorAll('.process-step')] : [];
  const plate = document.getElementById('stats-plate');
  const cells = plate ? [...plate.querySelectorAll('.stat-cell')] : [];
  const cleanups = [];

  if (!ctx.gsap || !ctx.ScrollTrigger || ctx.reducedMotion) {
    for (const step of steps) step.classList.add('is-active');
    if (weldTip) weldTip.setAttribute('cy', '1000');
    for (const cell of cells) cell.classList.add('is-stamped');
    return () => {};
  }

  // 1. Welded vertical SVG line (desktop & mobile)
  if (track && weldPath) {
    const length = typeof weldPath.getTotalLength === 'function' ? weldPath.getTotalLength() : 1000;
    ctx.gsap.set(weldPath, { strokeDasharray: length, strokeDashoffset: length });

    const thresholds = [0, 0.28, 0.58, 0.86];
    const tween = ctx.gsap.to(weldPath, {
      strokeDashoffset: 0,
      ease: 'none',
      scrollTrigger: {
        trigger: track,
        start: 'top 72%',
        end: 'bottom 68%',
        scrub: 0.6,
        onUpdate: (self) => {
          const p = self.progress;
          if (weldTip) weldTip.setAttribute('cy', (p * 1000).toFixed(1));
          for (let i = 0; i < steps.length; i += 1) {
            steps[i].classList.toggle('is-active', p >= (thresholds[i] ?? 0));
          }
        },
      },
    });
    cleanups.push(() => tween.kill());
  }

  // 2. Cold-Stamping for verified key numbers (+15 AÑOS, 24 HS, 20 KM, 5.0 ★)
  if (plate && cells.length) {
    const nums = cells.map((c) => c.querySelector('.stat-cell__num')).filter(Boolean);
    const tl = ctx.gsap.timeline({
      scrollTrigger: {
        trigger: plate,
        start: 'top 82%',
        once: true,
      },
    });

    nums.forEach((num, idx) => {
      const cell = cells[idx];
      tl.fromTo(
        num,
        { scale: 1.25 },
        {
          scale: 1,
          duration: 0.12,
          ease: 'power4.in',
          onComplete: () => {
            cell.classList.add('is-stamped', 'is-impact');
            window.setTimeout(() => cell.classList.remove('is-impact'), 120);
          },
        },
        idx * 0.1,
      );
    });
    cleanups.push(() => tl.kill());
  }

  return () => {
    for (const fn of cleanups) fn();
  };
}

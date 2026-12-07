// Process vertical SVG welded line (scrub: 0.6), live MIG electric-arc + sparks Canvas & Cold-Stamping metrics
import { computeWeldCycle, stepSparkParticle } from './hero-sparks.js';

const WELD_ON_MS = 1400;
const WELD_CYCLE_MS = 3000;

export function createWeldSparks(count, origin = { x: 0, y: 0 }, { boost = 1 } = {}) {
  const total = Math.max(1, Math.min(30, Math.round(Number(count) || 8)));
  const particles = [];
  for (let i = 0; i < total; i += 1) {
    // Realistic vertical-seam MIG spray: mostly outward-right & downward-outward, some upward-right & left scatter
    const roll = Math.random();
    const angle = roll < 0.72
      ? (-Math.PI * 0.36) + Math.random() * (Math.PI * 0.88) // right & down-right arc
      : (Math.PI * 0.68) + Math.random() * (Math.PI * 0.56); // left / down-left scatter
    const speed = (2.1 + Math.random() * 5.6) * boost;
    const maxLife = 20 + Math.floor(Math.random() * 28);
    particles.push({
      x: origin.x,
      y: origin.y,
      px: origin.x,
      py: origin.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.6,
      gravity: 0.23 + Math.random() * 0.14,
      restitution: 0.38 + Math.random() * 0.16,
      life: maxLife,
      maxLife,
      hot: i % 3 === 0,
    });
  }
  return particles;
}

export function initProcessWeld(ctx = {}) {
  const section = document.getElementById('proceso');
  const track = document.getElementById('process-track');
  const canvas = document.getElementById('process-sparks-canvas');
  const svg = track?.querySelector('.process-svg');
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

  let progress = 0;
  let lastScrollTime = 0;
  let activeStepIdx = 0;
  let onStepIgnite = null;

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
          const next = self.progress;
          if (Math.abs(next - progress) > 0.0006) {
            lastScrollTime = performance.now();
          }
          progress = next;
          if (weldTip) weldTip.setAttribute('cy', (progress * 1000).toFixed(1));

          let currentIdx = 0;
          for (let i = 0; i < steps.length; i += 1) {
            const reached = progress >= (thresholds[i] ?? 0);
            steps[i].classList.toggle('is-active', reached);
            if (reached) currentIdx = i;
          }

          if (currentIdx !== activeStepIdx) {
            activeStepIdx = currentIdx;
            onStepIgnite?.(currentIdx);
          }
        },
      },
    });
    cleanups.push(() => tween.kill());
  }

  // 2. Live MIG Electric Arc + Hot Bead + Ricochet Sparks along the vertical welded seam
  if (section && track && canvas && svg && ctx.mm) {
    ctx.mm.add(
      {
        isDesktop: '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
        isMobile: '(max-width: 1023px) and (prefers-reduced-motion: no-preference)',
      },
      (mmCtx) => {
        const { isDesktop } = mmCtx.conditions;
        const context2d = canvas.getContext('2d');
        if (!context2d) return undefined;

        const maxDpr = isDesktop ? 2 : 1.5;
        const maxSparks = isDesktop ? 42 : 24;
        const arcScale = isDesktop ? 0.92 : 0.72;

        let rafId = 0;
        let inView = false;
        let tabVisible = !document.hidden;
        let startTime = 0;
        let sparks = [];
        let canvasW = 1;
        let canvasH = 1;
        let lastWeldStep = -1;

        const resize = () => {
          const rect = canvas.getBoundingClientRect();
          const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
          canvasW = Math.max(1, rect.width);
          canvasH = Math.max(1, rect.height);
          canvas.width = Math.max(1, Math.floor(canvasW * dpr));
          canvas.height = Math.max(1, Math.floor(canvasH * dpr));
          context2d.setTransform(dpr, 0, 0, dpr, 0, 0);
        };

        const getTipGeometry = () => {
          const canvasRect = canvas.getBoundingClientRect();
          const svgRect = svg.getBoundingClientRect();
          const x = svgRect.left - canvasRect.left + svgRect.width * 0.5;
          const topY = svgRect.top - canvasRect.top;
          const y = topY + Math.max(0, Math.min(1, progress)) * svgRect.height;
          return {
            origin: { x, y },
            topY,
            bottomY: topY + svgRect.height,
          };
        };

        const setStepWelding = (idx) => {
          if (idx === lastWeldStep) return;
          lastWeldStep = idx;
          steps.forEach((step, i) => {
            step.classList.toggle('is-welding', i === idx);
          });
        };

        const drawMoltenBead = (origin, topY, intensity) => {
          const trailLen = Math.min(origin.y - topY, 64 * arcScale);
          if (trailLen < 4) return;
          const grad = context2d.createLinearGradient(origin.x, origin.y, origin.x, origin.y - trailLen);
          grad.addColorStop(0, `rgba(255, 241, 230, ${(0.95 * intensity).toFixed(2)})`);
          grad.addColorStop(0.28, `rgba(255, 90, 31, ${(0.88 * intensity).toFixed(2)})`);
          grad.addColorStop(0.7, `rgba(127, 29, 29, ${(0.55 * intensity).toFixed(2)})`);
          grad.addColorStop(1, 'rgba(127, 29, 29, 0)');
          context2d.strokeStyle = grad;
          context2d.lineWidth = isDesktop ? 4.2 : 3.4;
          context2d.lineCap = 'round';
          context2d.beginPath();
          context2d.moveTo(origin.x, origin.y);
          context2d.lineTo(origin.x, origin.y - trailLen);
          context2d.stroke();
        };

        const drawArcFlash = (origin, intensity) => {
          // Outer cyan electric-arc bloom + forge heat aura (matches Hero MIG effect)
          const radius = 64 * arcScale * intensity;
          const outer = context2d.createRadialGradient(origin.x, origin.y, 1, origin.x, origin.y, radius);
          outer.addColorStop(0, `rgba(255, 250, 245, ${(0.98 * intensity).toFixed(2)})`);
          outer.addColorStop(0.2, `rgba(56, 189, 248, ${(0.82 * intensity).toFixed(2)})`);
          outer.addColorStop(0.5, `rgba(255, 90, 31, ${(0.42 * intensity).toFixed(2)})`);
          outer.addColorStop(1, 'rgba(255, 90, 31, 0)');
          context2d.fillStyle = outer;
          context2d.beginPath();
          context2d.arc(origin.x, origin.y, radius, 0, Math.PI * 2);
          context2d.fill();

          // Crisp electric-arc star crossflare
          const flare = 22 * arcScale * intensity;
          context2d.strokeStyle = `rgba(224, 242, 254, ${(0.86 * intensity).toFixed(2)})`;
          context2d.lineWidth = isDesktop ? 1.6 : 1.3;
          context2d.beginPath();
          context2d.moveTo(origin.x - flare * 0.7, origin.y);
          context2d.lineTo(origin.x + flare, origin.y);
          context2d.moveTo(origin.x, origin.y - flare * 0.75);
          context2d.lineTo(origin.x, origin.y + flare * 0.75);
          context2d.stroke();

          // White-hot molten bead core
          context2d.fillStyle = `rgba(255, 255, 255, ${(0.98 * intensity).toFixed(2)})`;
          context2d.beginPath();
          context2d.arc(origin.x, origin.y, (3.2 + intensity * 2.4) * arcScale, 0, Math.PI * 2);
          context2d.fill();
        };

        onStepIgnite = () => {
          if (!inView || !tabVisible) return;
          const { origin } = getTipGeometry();
          const burst = isDesktop ? 14 : 9;
          sparks.push(...createWeldSparks(burst, origin, { boost: 1.15 }));
          if (sparks.length > maxSparks + 12) {
            sparks = sparks.slice(-(maxSparks + 12));
          }
        };

        const tick = (now) => {
          if (!inView || !tabVisible) {
            rafId = 0;
            setStepWelding(-1);
            return;
          }
          if (!startTime) startTime = now;

          const { origin, topY, bottomY } = getTipGeometry();
          const scrollingNow = (now - lastScrollTime) < 260;
          const cycle = computeWeldCycle(now - startTime);
          const weldingActive = scrollingNow || cycle.active;
          const intensity = scrollingNow
            ? Math.max(0.75, 0.8 + 0.2 * Math.abs(Math.sin(now * 0.06)))
            : cycle.intensity;

          setStepWelding(weldingActive ? activeStepIdx : -1);
          context2d.clearRect(0, 0, canvasW, canvasH);

          if (weldingActive) {
            drawMoltenBead(origin, topY, intensity);
            drawArcFlash(origin, intensity);
            if (sparks.length < maxSparks) {
              const emitCount = scrollingNow
                ? (isDesktop ? 3 : 2)
                : (isDesktop ? (Math.random() < 0.65 ? 2 : 1) : 1);
              sparks.push(...createWeldSparks(emitCount, origin, { boost: scrollingNow ? 1.12 : 0.92 }));
            }
          } else {
            // Cooling cherry-red weld ember right after each burst
            const coolProgress = (cycle.phase - (WELD_ON_MS / WELD_CYCLE_MS)) / (1 - (WELD_ON_MS / WELD_CYCLE_MS));
            const coolAlpha = Math.max(0, 1 - coolProgress * 1.45);
            if (coolAlpha > 0.02) {
              drawMoltenBead(origin, topY, coolAlpha * 0.65);
              const emberR = 18 * arcScale;
              const ember = context2d.createRadialGradient(origin.x, origin.y, 1, origin.x, origin.y, emberR);
              ember.addColorStop(0, `rgba(255, 90, 31, ${(0.78 * coolAlpha).toFixed(2)})`);
              ember.addColorStop(0.5, `rgba(127, 29, 29, ${(0.45 * coolAlpha).toFixed(2)})`);
              ember.addColorStop(1, 'rgba(127, 29, 29, 0)');
              context2d.fillStyle = ember;
              context2d.beginPath();
              context2d.arc(origin.x, origin.y, emberR, 0, Math.PI * 2);
              context2d.fill();
            }
          }

          const alive = [];
          for (const p of sparks) {
            if (!stepSparkParticle(p, bottomY + 12)) continue;
            const alpha = p.life / p.maxLife;
            context2d.strokeStyle = p.hot
              ? `rgba(255, 246, 236, ${alpha.toFixed(2)})`
              : alpha > 0.55
                ? `rgba(255, 138, 64, ${alpha.toFixed(2)})`
                : `rgba(255, 90, 31, ${(alpha * 0.92).toFixed(2)})`;
            context2d.lineWidth = p.hot ? 2.1 : 1.4;
            context2d.lineCap = 'round';
            context2d.beginPath();
            context2d.moveTo(p.x - p.vx * 2.3, p.y - p.vy * 2.3);
            context2d.lineTo(p.x, p.y);
            context2d.stroke();
            alive.push(p);
          }
          sparks = alive;

          rafId = requestAnimationFrame(tick);
        };

        const startLoop = () => {
          if (!inView || !tabVisible || rafId) return;
          rafId = requestAnimationFrame(tick);
        };

        const observer = new IntersectionObserver(
          (entries) => {
            inView = entries[0]?.isIntersecting ?? false;
            if (!inView && rafId) {
              cancelAnimationFrame(rafId);
              rafId = 0;
              setStepWelding(-1);
            } else if (inView) {
              resize();
              if (!sparks.length) {
                const { origin } = getTipGeometry();
                sparks = createWeldSparks(isDesktop ? 14 : 9, origin);
              }
              startLoop();
            }
          },
          { threshold: 0.05 },
        );

        const resizeObserver = typeof ResizeObserver !== 'undefined'
          ? new ResizeObserver(() => resize())
          : null;

        const onVisibility = () => {
          tabVisible = !document.hidden;
          if (!tabVisible && rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
            setStepWelding(-1);
          } else if (tabVisible) {
            startLoop();
          }
        };

        resize();
        observer.observe(track);
        resizeObserver?.observe(track);
        window.addEventListener('resize', resize, { passive: true });
        document.addEventListener('visibilitychange', onVisibility);

        return () => {
          onStepIgnite = null;
          observer.disconnect();
          resizeObserver?.disconnect();
          window.removeEventListener('resize', resize);
          document.removeEventListener('visibilitychange', onVisibility);
          if (rafId) cancelAnimationFrame(rafId);
          setStepWelding(-1);
          context2d.clearRect(0, 0, canvasW, canvasH);
        };
      },
    );
  }

  // 3. Cold-Stamping for verified key numbers (+15 AÑOS, 24 HS, 20 KM, 5.0 ★)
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

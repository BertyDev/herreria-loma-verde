// Hero electric-arc SVG entrance + intermittent MIG welding Canvas 2D sparks (desktop + lightweight mobile)

const WELD_ON_MS = 1400;
const WELD_CYCLE_MS = 3000;

export function computeWeldCycle(elapsedMs) {
  const t = ((Number(elapsedMs) || 0) % WELD_CYCLE_MS + WELD_CYCLE_MS) % WELD_CYCLE_MS;
  if (t >= WELD_ON_MS) {
    return { active: false, intensity: 0, phase: t / WELD_CYCLE_MS };
  }
  const edgeFade = Math.min(1, t / 90, (WELD_ON_MS - t) / 140);
  const flicker = 0.62 + 0.38 * Math.abs(Math.sin(t * 0.055) * Math.cos(t * 0.023));
  return {
    active: true,
    intensity: Math.max(0.15, Math.min(1, edgeFade * flicker)),
    phase: t / WELD_ON_MS,
  };
}

export function createSparkParticles(count, origin = { x: 0, y: 0 }, { clamp = true } = {}) {
  const n = Math.round(Number(count) || 20);
  const total = clamp ? Math.max(15, Math.min(25, n)) : Math.max(1, n);
  const particles = [];
  for (let i = 0; i < total; i += 1) {
    // Ricochet spray off the inner bottom-right steel seam: mostly back-left, down-left & upward-left
    const angle = (Math.PI * 0.62) + Math.random() * (Math.PI * 0.92);
    const speed = 2.6 + Math.random() * 6.4;
    const maxLife = 24 + Math.floor(Math.random() * 32);
    particles.push({
      x: origin.x,
      y: origin.y,
      px: origin.x,
      py: origin.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.8,
      gravity: 0.24 + Math.random() * 0.14,
      restitution: 0.4 + Math.random() * 0.18,
      life: maxLife,
      maxLife,
      hot: i % 4 === 0,
    });
  }
  return particles;
}

export function stepSparkParticle(p, floorY) {
  p.px = p.x;
  p.py = p.y;
  p.x += p.vx;
  p.y += p.vy;
  p.vy += p.gravity;
  p.vx *= 0.986;

  if (Number.isFinite(floorY) && p.y >= floorY && p.vy > 0) {
    p.y = floorY;
    p.vy = -p.vy * (p.restitution ?? 0.42);
    p.vx *= 0.78;
  }

  p.life -= 1;
  return p.life > 0;
}

export function initHeroSparks(ctx = {}) {
  const hero = document.getElementById('inicio');
  const canvas = document.getElementById('hero-sparks-canvas');
  const arcRect = document.querySelector('#hero-arc-svg .hero__arc-rect');
  const frame = hero?.querySelector('.hero__frame');
  const specbar = hero?.querySelector('.hero__specbar');
  const welder = document.getElementById('hero-welder');
  if (!hero || !canvas || !arcRect || !frame || !ctx.mm || !ctx.gsap || ctx.reducedMotion) {
    return () => {};
  }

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
      const maxSparks = isDesktop ? 44 : 24;
      const arcScale = isDesktop ? 1 : 0.78;
      const initialBurst = isDesktop ? 24 : 16;

      let rafId = 0;
      let inView = true;
      let tabVisible = !document.hidden;
      let loopStarted = false;
      let startTime = 0;
      let sparks = [];
      let lastWelding = false;
      let canvasW = 1;
      let canvasH = 1;

      const resize = () => {
        const rect = hero.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
        canvasW = Math.max(1, rect.width);
        canvasH = Math.max(1, rect.height);
        canvas.width = Math.max(1, Math.floor(canvasW * dpr));
        canvas.height = Math.max(1, Math.floor(canvasH * dpr));
        context2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      const getGeometry = () => {
        const heroRect = hero.getBoundingClientRect();
        const frameRect = frame.getBoundingClientRect();
        const welderImg = welder?.querySelector('img');
        const welderRect = welderImg ? welderImg.getBoundingClientRect() : null;
        const origin = welderRect && welderRect.width > 0
          ? {
              x: welderRect.left - heroRect.left + welderRect.width * 0.992,
              y: welderRect.top - heroRect.top + welderRect.height * 0.842,
            }
          : {
              x: Math.max(24, frameRect.right - heroRect.left - 2),
              y: Math.max(24, frameRect.bottom - heroRect.top - 2),
            };
        return {
          origin,
          floorY: Math.max(origin.y + 8, frameRect.bottom - heroRect.top - 1),
        };
      };

      const setWeldingClass = (active) => {
        if (active === lastWelding) return;
        lastWelding = active;
        frame.classList.toggle('is-welding', active);
        welder?.classList.toggle('is-welding', active);
      };

      const drawArcFlash = (origin, intensity) => {
        // Soft outer cyan electric-arc bloom + forge heat aura
        const radius = 74 * arcScale * intensity;
        const outer = context2d.createRadialGradient(origin.x, origin.y, 1, origin.x, origin.y, radius);
        outer.addColorStop(0, `rgba(255, 250, 245, ${(0.98 * intensity).toFixed(2)})`);
        outer.addColorStop(0.18, `rgba(56, 189, 248, ${(0.82 * intensity).toFixed(2)})`);
        outer.addColorStop(0.48, `rgba(255, 90, 31, ${(0.42 * intensity).toFixed(2)})`);
        outer.addColorStop(1, 'rgba(255, 90, 31, 0)');
        context2d.fillStyle = outer;
        context2d.beginPath();
        context2d.arc(origin.x, origin.y, radius, 0, Math.PI * 2);
        context2d.fill();

        // Crisp electric-arc star crossflare
        const flare = 24 * arcScale * intensity;
        context2d.strokeStyle = `rgba(224, 242, 254, ${(0.85 * intensity).toFixed(2)})`;
        context2d.lineWidth = isDesktop ? 1.6 : 1.4;
        context2d.beginPath();
        context2d.moveTo(origin.x - flare, origin.y);
        context2d.lineTo(origin.x + flare * 0.45, origin.y);
        context2d.moveTo(origin.x, origin.y - flare * 0.75);
        context2d.lineTo(origin.x, origin.y + flare * 0.75);
        context2d.stroke();

        // White-hot weld bead core
        context2d.fillStyle = `rgba(255, 255, 255, ${(0.98 * intensity).toFixed(2)})`;
        context2d.beginPath();
        context2d.arc(origin.x, origin.y, (3.6 + intensity * 2.6) * arcScale, 0, Math.PI * 2);
        context2d.fill();
      };

      const tick = (now) => {
        if (!inView || !tabVisible) {
          rafId = 0;
          setWeldingClass(false);
          return;
        }
        if (!startTime) startTime = now;

        const { origin, floorY } = getGeometry();
        const cycle = computeWeldCycle(now - startTime);
        setWeldingClass(cycle.active);

        context2d.clearRect(0, 0, canvasW, canvasH);

        if (cycle.active) {
          drawArcFlash(origin, cycle.intensity);
          if (sparks.length < maxSparks) {
            const emitCount = isDesktop
              ? (Math.random() < 0.6 ? 2 : 3)
              : (Math.random() < 0.65 ? 1 : 2);
            sparks.push(...createSparkParticles(emitCount, origin, { clamp: false }));
          }
        } else {
          // Cooling cherry-red weld bead glow right after each MIG burst
          const coolProgress = (cycle.phase - (WELD_ON_MS / WELD_CYCLE_MS)) / (1 - (WELD_ON_MS / WELD_CYCLE_MS));
          const coolAlpha = Math.max(0, 1 - coolProgress * 1.45);
          if (coolAlpha > 0.02) {
            const emberR = 20 * arcScale;
            const ember = context2d.createRadialGradient(origin.x, origin.y, 1, origin.x, origin.y, emberR);
            ember.addColorStop(0, `rgba(255, 90, 31, ${(0.75 * coolAlpha).toFixed(2)})`);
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
          if (!stepSparkParticle(p, floorY)) continue;
          const alpha = p.life / p.maxLife;
          context2d.strokeStyle = p.hot
            ? `rgba(255, 246, 236, ${alpha.toFixed(2)})`
            : alpha > 0.55
              ? `rgba(255, 138, 64, ${alpha.toFixed(2)})`
              : `rgba(255, 90, 31, ${(alpha * 0.92).toFixed(2)})`;
          context2d.lineWidth = p.hot ? 2.2 : 1.5;
          context2d.lineCap = 'round';
          context2d.beginPath();
          context2d.moveTo(p.x - p.vx * 2.4, p.y - p.vy * 2.4);
          context2d.lineTo(p.x, p.y);
          context2d.stroke();
          alive.push(p);
        }
        sparks = alive;

        rafId = requestAnimationFrame(tick);
      };

      const startLoop = () => {
        if (!loopStarted || !inView || !tabVisible || rafId) return;
        rafId = requestAnimationFrame(tick);
      };

      const observer = new IntersectionObserver(
        (entries) => {
          inView = entries[0]?.isIntersecting ?? false;
          if (!inView && rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
            setWeldingClass(false);
          } else if (inView) {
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
          setWeldingClass(false);
        } else if (tabVisible) {
          startLoop();
        }
      };

      resize();
      observer.observe(hero);
      resizeObserver?.observe(hero);

      // Ignite MIG welding immediately while the blueprint arc traces the frame
      const { origin } = getGeometry();
      sparks = createSparkParticles(initialBurst, origin);
      loopStarted = true;
      startTime = 0;
      startLoop();

      ctx.gsap.set(arcRect, { strokeDasharray: 100, strokeDashoffset: 100, opacity: 1 });
      const tl = ctx.gsap.timeline({ defaults: { ease: 'power2.out' } });
      tl.to(arcRect, {
        strokeDashoffset: 0,
        duration: 0.75,
      }).to(arcRect, {
        opacity: 0,
        duration: 0.35,
        ease: 'power1.in',
      });

      window.addEventListener('resize', resize, { passive: true });
      document.addEventListener('visibilitychange', onVisibility);

      return () => {
        tl.kill();
        observer.disconnect();
        resizeObserver?.disconnect();
        window.removeEventListener('resize', resize);
        document.removeEventListener('visibilitychange', onVisibility);
        if (rafId) cancelAnimationFrame(rafId);
        setWeldingClass(false);
        context2d.clearRect(0, 0, canvasW, canvasH);
      };
    },
  );

  return () => {};
}

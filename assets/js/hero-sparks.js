// Hero electric-arc SVG entrance + 2D Canvas spark burst (desktop >= 1024px only)

export function createSparkParticles(count, origin = { x: 0, y: 0 }) {
  const clamped = Math.max(15, Math.min(25, Math.round(Number(count) || 20)));
  const particles = [];
  for (let i = 0; i < clamped; i += 1) {
    const angle = (-Math.PI * 0.85) + Math.random() * (Math.PI * 1.35);
    const speed = 2.2 + Math.random() * 5.2;
    const maxLife = 28 + Math.floor(Math.random() * 26);
    particles.push({
      x: origin.x,
      y: origin.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.2,
      gravity: 0.22 + Math.random() * 0.12,
      life: maxLife,
      maxLife,
      hot: i % 3 === 0,
    });
  }
  return particles;
}

export function initHeroSparks(ctx = {}) {
  const hero = document.getElementById('inicio');
  const canvas = document.getElementById('hero-sparks-canvas');
  const arcRect = document.querySelector('#hero-arc-svg .hero__arc-rect');
  const frame = hero?.querySelector('.hero__frame');
  if (!hero || !canvas || !arcRect || !frame || !ctx.mm || !ctx.gsap || ctx.reducedMotion) {
    return () => {};
  }

  ctx.mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
    const context2d = canvas.getContext('2d');
    if (!context2d) return undefined;

    let rafId = 0;
    let inView = true;
    let sparks = [];
    let running = false;

    const resize = () => {
      const rect = hero.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      context2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const getOrigin = () => {
      const heroRect = hero.getBoundingClientRect();
      const frameRect = frame.getBoundingClientRect();
      return {
        x: Math.max(24, frameRect.right - heroRect.left - 8),
        y: Math.max(24, frameRect.top - heroRect.top + 12),
      };
    };

    const tick = () => {
      if (!inView) {
        rafId = 0;
        return;
      }
      context2d.clearRect(0, 0, canvas.width, canvas.height);
      const alive = [];
      for (const p of sparks) {
        const px = p.x;
        const py = p.y;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= 0.985;
        p.life -= 1;
        if (p.life <= 0) continue;

        const alpha = p.life / p.maxLife;
        context2d.strokeStyle = p.hot
          ? `rgba(56, 189, 248, ${alpha.toFixed(2)})`
          : `rgba(255, 116, 64, ${alpha.toFixed(2)})`;
        context2d.lineWidth = p.hot ? 2 : 1.5;
        context2d.beginPath();
        context2d.moveTo(px, py);
        context2d.lineTo(p.x, p.y);
        context2d.stroke();
        alive.push(p);
      }
      sparks = alive;
      if (sparks.length > 0) {
        rafId = requestAnimationFrame(tick);
      } else {
        running = false;
        rafId = 0;
        context2d.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? false;
        if (!inView && rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        } else if (inView && running && !rafId && sparks.length > 0) {
          rafId = requestAnimationFrame(tick);
        }
      },
      { threshold: 0.05 },
    );

    resize();
    observer.observe(hero);

    ctx.gsap.set(arcRect, { strokeDasharray: 100, strokeDashoffset: 100, opacity: 1 });
    const tl = ctx.gsap.timeline({ defaults: { ease: 'power2.out' } });
    tl.to(arcRect, {
      strokeDashoffset: 0,
      duration: 0.85,
      onComplete: () => {
        sparks = createSparkParticles(20, getOrigin());
        running = true;
        if (inView && !rafId) rafId = requestAnimationFrame(tick);
      },
    }).to(arcRect, {
      opacity: 0,
      duration: 0.35,
      ease: 'power1.in',
    });

    window.addEventListener('resize', resize, { passive: true });

    return () => {
      tl.kill();
      observer.disconnect();
      window.removeEventListener('resize', resize);
      if (rafId) cancelAnimationFrame(rafId);
      context2d.clearRect(0, 0, canvas.width, canvas.height);
    };
  });

  return () => {};
}

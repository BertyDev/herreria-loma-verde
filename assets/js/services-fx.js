// Services structural assembly, radial workshop border glow & asymmetric thermal cooldown

export function initServicesFx(ctx = {}) {
  const section = document.getElementById('servicios');
  const grid = document.getElementById('services-grid');
  const cleanups = [];

  // 0. Service card CTAs -> pre-select work type and scroll smoothly to Quote form
  if (grid) {
    const onServiceCtaClick = (e) => {
      const btn = e.target.closest('[data-preselect-service]');
      if (!btn) return;
      const type = btn.dataset.preselectService;
      if (type) {
        window.dispatchEvent(new CustomEvent('hlv:preselect-service', { detail: { type } }));
      }
      document.getElementById('presupuesto')?.scrollIntoView({
        behavior: ctx.reducedMotion ? 'auto' : 'smooth',
      });
    };
    grid.addEventListener('click', onServiceCtaClick);
    cleanups.push(() => grid.removeEventListener('click', onServiceCtaClick));
  }

  // 1. Thermal cooldown (.is-cooling on pointerleave) across all .fx-thermal elements
  const canHover = typeof window !== 'undefined' && window.matchMedia?.('(hover: hover)').matches;
  if (canHover && !ctx.reducedMotion) {
    const thermals = [...document.querySelectorAll('.fx-thermal')];
    for (const el of thermals) {
      let timer = 0;
      const onEnter = () => {
        if (timer) clearTimeout(timer);
        el.classList.remove('is-cooling');
      };
      const onLeave = () => {
        el.classList.remove('is-cooling');
        void el.offsetWidth;
        el.classList.add('is-cooling');
        timer = window.setTimeout(() => el.classList.remove('is-cooling'), 1650);
      };
      el.addEventListener('pointerenter', onEnter);
      el.addEventListener('pointerleave', onLeave);
      cleanups.push(() => {
        if (timer) clearTimeout(timer);
        el.removeEventListener('pointerenter', onEnter);
        el.removeEventListener('pointerleave', onLeave);
      });
    }
  }

  // 2. Radial workshop light over 1px steel borders (desktop hover only, rAF-throttled)
  if (grid && canHover && !ctx.reducedMotion) {
    const cards = [...grid.querySelectorAll('.service-card')];
    let frameId = 0;
    let lastEvent = null;

    const applyLight = () => {
      frameId = 0;
      if (!lastEvent) return;
      const rect = grid.getBoundingClientRect();
      const x = lastEvent.clientX - rect.left;
      const y = lastEvent.clientY - rect.top;
      grid.style.setProperty('--mouse-x', `${x.toFixed(1)}px`);
      grid.style.setProperty('--mouse-y', `${y.toFixed(1)}px`);
      for (const card of cards) {
        const cr = card.getBoundingClientRect();
        card.style.setProperty('--card-x', `${(cr.left - rect.left).toFixed(1)}px`);
        card.style.setProperty('--card-y', `${(cr.top - rect.top).toFixed(1)}px`);
      }
    };

    const onMove = (e) => {
      lastEvent = e;
      if (!frameId) frameId = requestAnimationFrame(applyLight);
    };

    const onLeave = () => {
      lastEvent = null;
      grid.style.setProperty('--mouse-x', '-999px');
      grid.style.setProperty('--mouse-y', '-999px');
    };

    grid.addEventListener('pointermove', onMove, { passive: true });
    grid.addEventListener('pointerleave', onLeave);
    cleanups.push(() => {
      if (frameId) cancelAnimationFrame(frameId);
      grid.removeEventListener('pointermove', onMove);
      grid.removeEventListener('pointerleave', onLeave);
    });
  }

  // 3. GSAP ScrollTrigger structural beams + micro-impact + rivets (desktop) / dry fade-up (mobile)
  if (section && grid && ctx.mm && ctx.gsap && !ctx.reducedMotion) {
    const beamTop = section.querySelector('.service-beam--top');
    const beamBottom = section.querySelector('.service-beam--bottom');
    const rivets = [...section.querySelectorAll('.rivet')];
    const cards = [...section.querySelectorAll('.service-card')];

    ctx.mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const tl = ctx.gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 75%',
          once: true,
        },
      });
      if (beamTop) tl.from(beamTop, { xPercent: -100, duration: 0.65, ease: 'power3.out' }, 0);
      if (beamBottom) tl.from(beamBottom, { xPercent: 100, duration: 0.65, ease: 'power3.out' }, 0);
      tl.add(() => {
        grid.classList.remove('is-impact');
        void grid.offsetWidth;
        grid.classList.add('is-impact');
      });
      tl.to(rivets, { opacity: 1, scale: 1, duration: 0.2, stagger: 0.03, ease: 'power2.out' }, '-=0.04');
      return () => tl.kill();
    });

    ctx.mm.add('(max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
      ctx.gsap.set(rivets, { opacity: 1 });
      const tween = ctx.gsap.from(cards, {
        y: 20,
        opacity: 0,
        duration: 0.4,
        stagger: 0.06,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: section,
          start: 'top 82%',
          once: true,
        },
      });
      return () => tween.kill();
    });
  }

  return () => {
    for (const fn of cleanups) fn();
  };
}

// Sticky navigation + Mobile "Portón Corredizo" drawer with focus trap & scroll lock

export function shouldCloseDrawerOnWidth(width) {
  return Number(width) >= 1024;
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function initNavDrawer(ctx = {}) {
  const nav = document.getElementById('site-nav');
  const toggle = document.getElementById('nav-toggle');
  const overlay = document.getElementById('mobile-gate');
  if (!nav || !toggle || !overlay) return () => {};

  const panel = overlay.querySelector('.gate-panel');
  const closeBtn = document.getElementById('mobile-gate-close');
  const wheels = [...overlay.querySelectorAll('.gate-wheel')];
  const bgLandmarks = [
    document.getElementById('site-nav'),
    document.getElementById('contenido'),
    document.querySelector('.site-footer'),
    document.getElementById('wa-fab'),
    document.querySelector('.skip-link'),
  ].filter(Boolean);

  let isOpen = false;
  let openRafId = 0;

  const setScrollLock = (locked) => {
    document.documentElement.classList.toggle('is-locked', locked);
    document.body.classList.toggle('is-locked', locked);
    for (const el of bgLandmarks) {
      if (el.id === 'wa-fab') {
        el.inert = locked || !el.classList.contains('is-visible');
      } else {
        el.inert = locked;
      }
    }
  };

  const updateScroll = () => {
    nav.classList.toggle('is-scrolled', window.scrollY > 80);
  };

  const setWheelAngle = (deg) => {
    for (const w of wheels) w.style.setProperty('--wheel-deg', `${deg}deg`);
  };

  const openDrawer = () => {
    if (isOpen) return;
    isOpen = true;
    overlay.hidden = false;
    setScrollLock(true);
    toggle.setAttribute('aria-expanded', 'true');

    if (openRafId) cancelAnimationFrame(openRafId);
    openRafId = requestAnimationFrame(() => {
      openRafId = 0;
      if (!isOpen) return;
      overlay.classList.add('is-open');
      if (ctx.gsap && !ctx.reducedMotion && panel) {
        const state = { deg: -260 };
        ctx.gsap.killTweensOf(panel);
        ctx.gsap.fromTo(
          panel,
          { xPercent: 100 },
          {
            xPercent: 0,
            duration: 0.65,
            ease: 'power4.out',
            onUpdate() {
              const p = this.progress();
              setWheelAngle(Math.round(state.deg * (1 - p)));
            },
          },
        );
      } else {
        setWheelAngle(0);
      }
      closeBtn?.focus();
    });
  };

  const closeDrawer = ({ restoreFocus = true } = {}) => {
    if (!isOpen) return;
    isOpen = false;
    if (openRafId) {
      cancelAnimationFrame(openRafId);
      openRafId = 0;
    }
    toggle.setAttribute('aria-expanded', 'false');
    setScrollLock(false);

    const finalize = () => {
      if (isOpen) return;
      overlay.classList.remove('is-open');
      overlay.hidden = true;
      if (restoreFocus) toggle.focus();
    };

    if (ctx.gsap && !ctx.reducedMotion && panel) {
      ctx.gsap.killTweensOf(panel);
      ctx.gsap.to(panel, {
        xPercent: 100,
        duration: 0.35,
        ease: 'power3.in',
        onUpdate() {
          setWheelAngle(Math.round(220 * this.progress()));
        },
        onComplete: finalize,
      });
    } else {
      finalize();
    }
  };

  const onKeyDown = (e) => {
    if (!isOpen) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeDrawer();
      return;
    }
    if (e.key === 'Tab') {
      const nodes = [...overlay.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (!overlay.contains(document.activeElement)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      } else if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  const onResize = () => {
    if (isOpen && shouldCloseDrawerOnWidth(window.innerWidth)) {
      closeDrawer({ restoreFocus: false });
    }
  };

  const onOverlayClick = (e) => {
    if (e.target.closest('[data-close-drawer]') || e.target.closest('.gate-drawer__link')) {
      closeDrawer({ restoreFocus: !e.target.closest('.gate-drawer__link') });
    }
  };

  const onToggleClick = () => (isOpen ? closeDrawer() : openDrawer());
  const onCloseClick = () => closeDrawer();

  // Scroll-spy active section highlight across desktop & mobile nav
  const navLinks = [
    ...nav.querySelectorAll('.site-nav__link[href^="#"]'),
    ...overlay.querySelectorAll('.gate-drawer__link[href^="#"]'),
  ];
  const spyIds = ['servicios', 'obras', 'proceso', 'opiniones', 'preguntas', 'presupuesto'];
  const spyTargets = spyIds.map((id) => document.getElementById(id)).filter(Boolean);
  let spyObserver = null;

  const setActiveSection = (activeId) => {
    for (const link of navLinks) {
      const match = Boolean(activeId) && link.getAttribute('href') === `#${activeId}`;
      link.classList.toggle('is-active', match);
      if (match) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  };

  const updateScrollSpyTop = () => {
    if (window.scrollY < 180) setActiveSection('');
  };

  if (typeof IntersectionObserver !== 'undefined' && spyTargets.length && navLinks.length) {
    const visibleRatios = new Map();
    spyObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visibleRatios.set(entry.target.id, entry.intersectionRatio);
          else visibleRatios.delete(entry.target.id);
        }
        if (window.scrollY < 180) {
          setActiveSection('');
          return;
        }
        let bestId = '';
        let bestRatio = -1;
        for (const id of spyIds) {
          if (visibleRatios.has(id)) {
            const ratio = visibleRatios.get(id);
            if (ratio > bestRatio) {
              bestRatio = ratio;
              bestId = id;
            }
          }
        }
        if (bestId) setActiveSection(bestId);
      },
      { rootMargin: '-22% 0px -55% 0px', threshold: [0, 0.15, 0.4] },
    );
    for (const target of spyTargets) spyObserver.observe(target);
  }

  const handleScroll = () => {
    updateScroll();
    updateScrollSpyTop();
  };

  handleScroll();
  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  document.addEventListener('keydown', onKeyDown);
  toggle.addEventListener('click', onToggleClick);
  closeBtn?.addEventListener('click', onCloseClick);
  overlay.addEventListener('click', onOverlayClick);

  return () => {
    if (openRafId) cancelAnimationFrame(openRafId);
    spyObserver?.disconnect();
    window.removeEventListener('scroll', handleScroll);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('keydown', onKeyDown);
    toggle.removeEventListener('click', onToggleClick);
    closeBtn?.removeEventListener('click', onCloseClick);
    overlay.removeEventListener('click', onOverlayClick);
    setScrollLock(false);
  };
}

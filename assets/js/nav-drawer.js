// Sticky navigation + Mobile "Portón Corredizo" drawer with focus trap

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
  let isOpen = false;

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
    document.body.classList.add('is-locked');
    toggle.setAttribute('aria-expanded', 'true');

    requestAnimationFrame(() => {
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
    toggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('is-locked');

    const finalize = () => {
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
      if (e.shiftKey && document.activeElement === first) {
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

  updateScroll();
  window.addEventListener('scroll', updateScroll, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  document.addEventListener('keydown', onKeyDown);
  toggle.addEventListener('click', onToggleClick);
  closeBtn?.addEventListener('click', onCloseClick);
  overlay.addEventListener('click', onOverlayClick);

  return () => {
    window.removeEventListener('scroll', updateScroll);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('keydown', onKeyDown);
    toggle.removeEventListener('click', onToggleClick);
    closeBtn?.removeEventListener('click', onCloseClick);
    overlay.removeEventListener('click', onOverlayClick);
    document.body.classList.remove('is-locked');
  };
}

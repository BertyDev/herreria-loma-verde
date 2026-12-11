// Main orchestrator: GSAP + ScrollTrigger setup, gsap.matchMedia() & safe degradation
import { initNavDrawer } from './nav-drawer.js';
import { initHeroSparks } from './hero-sparks.js';
import { initServicesFx } from './services-fx.js';
import { initGalleryComparator } from './gallery-comparator.js';
import { initProcessWeld } from './process-weld.js';
import { initScrollRuler } from './scroll-ruler.js';
import { initFinishesQuote } from './finishes-quote.js';
import { initVisualizer } from './visualizer.js';

function boot() {
  const gsap = window.gsap ?? null;
  const ScrollTrigger = window.ScrollTrigger ?? null;
  const reducedMotion = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  if (gsap && ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  const mm = gsap ? gsap.matchMedia() : null;
  if (gsap && !reducedMotion) {
    document.documentElement.classList.add('js-gsap');
  }

  const ctx = { gsap, ScrollTrigger, mm, reducedMotion };

  initNavDrawer(ctx);
  initHeroSparks(ctx);
  initServicesFx(ctx);
  initGalleryComparator(ctx);
  initProcessWeld(ctx);
  initScrollRuler(ctx);
  initFinishesQuote(ctx);
  initVisualizer(ctx);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}

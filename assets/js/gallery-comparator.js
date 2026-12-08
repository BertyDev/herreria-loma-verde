// Blueprint vs. Finished Work Plasma Comparator, Accessible Gallery Tabs & Sliding-Gate Lightbox

const VALID_CATEGORIES = new Set(['all', 'portones', 'cerramientos', 'techos', 'diseno']);
const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function clampSplit(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 48;
  return Math.max(5, Math.min(95, Math.round(n)));
}

export function filterWorks(category, items) {
  if (!category || category === 'all') {
    return [...items];
  }
  const cats = String(category)
    .split(',')
    .map((c) => c.trim())
    .filter((c) => c && c !== 'all' && VALID_CATEGORIES.has(c));
  if (!cats.length) {
    return [...items];
  }
  const allowed = new Set(cats);
  return items.filter((item) => allowed.has(item.category));
}

export function nextIndex(current, delta, length) {
  if (!length || length <= 1) return 0;
  return ((current + delta) % length + length) % length;
}

export function initGalleryComparator(ctx = {}) {
  const comparator = document.getElementById('comparator');
  const handle = document.getElementById('comparator-handle');
  const compCta = document.getElementById('comparator-cta');
  const tabsWrap = document.getElementById('gallery-tabs');
  const grid = document.getElementById('gallery-grid');
  const lightbox = document.getElementById('work-lightbox');
  const cleanups = [];

  // 1. Blueprint vs. Finished Work Comparator
  if (comparator && handle) {
    const tagLeft = document.getElementById('comparator-tag-left');
    const tagRight = document.getElementById('comparator-tag-right');
    let currentSplit = 48;
    let dragging = false;
    let sweepTween = null;

    const setSplit = (pct) => {
      currentSplit = clampSplit(pct);
      comparator.style.setProperty('--split', `${currentSplit}%`);
      handle.setAttribute('aria-valuenow', String(currentSplit));
      handle.setAttribute(
        'aria-valuetext',
        `${currentSplit}% plano técnico, ${100 - currentSplit}% obra terminada`,
      );
      tagLeft?.classList.toggle('is-dimmed', currentSplit < 24);
      tagRight?.classList.toggle('is-dimmed', currentSplit > 76);
    };

    const stopSweep = () => {
      if (sweepTween) {
        sweepTween.kill();
        sweepTween = null;
      }
    };

    const splitFromClientX = (clientX) => {
      const rect = comparator.getBoundingClientRect();
      if (!rect.width) return;
      const pct = ((clientX - rect.left) / rect.width) * 100;
      setSplit(pct);
    };

    const onPointerDown = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      stopSweep();
      dragging = true;
      try { handle.setPointerCapture?.(e.pointerId); } catch {}
      splitFromClientX(e.clientX);
    };

    const onPointerMove = (e) => {
      if (!dragging) return;
      splitFromClientX(e.clientX);
    };

    const onPointerUp = (e) => {
      if (!dragging) return;
      dragging = false;
      try { handle.releasePointerCapture?.(e.pointerId); } catch {}
    };

    const onKeyDown = (e) => {
      stopSweep();
      if (e.key === 'ArrowLeft') { e.preventDefault(); setSplit(currentSplit - 5); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); setSplit(currentSplit + 5); }
      else if (e.key === 'Home') { e.preventDefault(); setSplit(5); }
      else if (e.key === 'End') { e.preventDefault(); setSplit(95); }
    };

    setSplit(48);
    comparator.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    handle.addEventListener('keydown', onKeyDown);

    if (ctx.gsap && ctx.ScrollTrigger && !ctx.reducedMotion) {
      const anim = { v: 82 };
      sweepTween = ctx.gsap.to(anim, {
        v: 42,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: comparator,
          start: 'top 78%',
          once: true,
          onEnter: () => setSplit(82),
        },
        onUpdate: () => setSplit(anim.v),
      });
    }

    cleanups.push(() => {
      stopSweep();
      comparator.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      handle.removeEventListener('keydown', onKeyDown);
    });
  }

  // 2. Featured work CTA pre-selects Pérgola / Techo de Galería in Quote form
  if (compCta) {
    const onCtaClick = () => {
      window.dispatchEvent(new CustomEvent('hlv:preselect-service', { detail: { type: 'Pérgola / Techo de Galería' } }));
      document.getElementById('presupuesto')?.scrollIntoView({
        behavior: ctx.reducedMotion ? 'auto' : 'smooth',
      });
    };
    compCta.addEventListener('click', onCtaClick);
    cleanups.push(() => compCta.removeEventListener('click', onCtaClick));
  }

  // 3. Accessible WAI-ARIA Gallery Tabs + Sliding-Gate Lightbox
  if (tabsWrap && grid) {
    const tabs = [...tabsWrap.querySelectorAll('button[data-filter]')];
    const galleryStatus = document.getElementById('gallery-status');
    const cards = [...grid.querySelectorAll('.work-card')];
    const items = cards.map((el) => ({
      el,
      category: el.dataset.category || 'all',
      service: el.dataset.service || 'Herrería a medida',
      full: el.dataset.full || '',
      title: el.dataset.title || '',
      meta: el.dataset.meta || '',
      alt: el.querySelector('img')?.alt || el.dataset.title || '',
    }));

    let visibleItems = [...items];

    const activateTab = (btn, { focus = false } = {}) => {
      const category = btn.dataset.filter || 'all';
      for (const t of tabs) {
        const active = t === btn;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
        t.setAttribute('tabindex', active ? '0' : '-1');
      }
      if (focus) btn.focus();

      visibleItems = filterWorks(category, items);
      const visibleSet = new Set(visibleItems.map((x) => x.el));
      for (const it of items) it.el.hidden = !visibleSet.has(it.el);
      grid.dataset.activeFilter = category;

      if (galleryStatus) {
        const label = btn.textContent.replace(/\s*\(\d+\)\s*$/, '').trim();
        const noun = visibleItems.length === 1 ? 'obra' : 'obras';
        galleryStatus.textContent = `Mostrando ${visibleItems.length} ${noun} en ${label}.`;
      }

      if (!ctx.reducedMotion) {
        grid.classList.remove('is-impact');
        void grid.offsetWidth;
        grid.classList.add('is-impact');
      }
    };

    const onTabClick = (e) => {
      const btn = e.target.closest('button[data-filter]');
      if (btn) activateTab(btn);
    };

    const onTabKeyDown = (e) => {
      const idx = tabs.indexOf(e.target.closest('button[data-filter]'));
      if (idx === -1) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        activateTab(tabs[nextIndex(idx, 1, tabs.length)], { focus: true });
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        activateTab(tabs[nextIndex(idx, -1, tabs.length)], { focus: true });
      } else if (e.key === 'Home') {
        e.preventDefault();
        activateTab(tabs[0], { focus: true });
      } else if (e.key === 'End') {
        e.preventDefault();
        activateTab(tabs[tabs.length - 1], { focus: true });
      }
    };

    tabsWrap.addEventListener('click', onTabClick);
    tabsWrap.addEventListener('keydown', onTabKeyDown);
    cleanups.push(() => {
      tabsWrap.removeEventListener('click', onTabClick);
      tabsWrap.removeEventListener('keydown', onTabKeyDown);
    });

    if (lightbox) {
      const panel = lightbox.querySelector('.gate-panel--lightbox');
      const wheels = [...lightbox.querySelectorAll('.gate-wheel')];
      const imgEl = document.getElementById('lightbox-img');
      const titleEl = document.getElementById('lightbox-title');
      const metaEl = document.getElementById('lightbox-meta');
      const statusEl = document.getElementById('lightbox-status');
      const counterEl = document.getElementById('lightbox-counter');
      const quoteBtn = document.getElementById('lightbox-quote');
      const waEl = document.getElementById('lightbox-wa');
      const prevBtn = document.getElementById('lightbox-prev');
      const nextBtn = document.getElementById('lightbox-next');
      const closeBtn = document.getElementById('lightbox-close');
      const bgLandmarks = [
        document.getElementById('site-nav'),
        document.getElementById('contenido'),
        document.querySelector('.site-footer'),
        document.getElementById('wa-fab'),
        document.querySelector('.skip-link'),
      ].filter(Boolean);

      let open = false;
      let openRafId = 0;
      let activeIndex = 0;
      let triggerEl = null;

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

      const setWheels = (deg) => {
        for (const w of wheels) w.style.setProperty('--wheel-deg', `${deg}deg`);
      };

      const renderItem = (idx) => {
        if (!visibleItems.length) return;
        activeIndex = nextIndex(idx, 0, visibleItems.length);
        const item = visibleItems[activeIndex];
        if (imgEl) {
          imgEl.src = item.full;
          imgEl.alt = item.alt;
        }
        if (titleEl) titleEl.textContent = item.title;
        if (metaEl) metaEl.textContent = item.meta;
        if (counterEl) {
          const cur = String(activeIndex + 1).padStart(2, '0');
          const tot = String(visibleItems.length).padStart(2, '0');
          counterEl.textContent = `${cur} / ${tot}`;
        }
        if (statusEl) {
          statusEl.textContent = `Obra ${activeIndex + 1} de ${visibleItems.length}: ${item.title}`;
        }
        if (waEl) {
          const msg = `Hola Julio! Vi la obra "${item.title}" en la web y quiero consultar por un trabajo similar.`;
          waEl.href = `https://wa.me/5493484368634?text=${encodeURIComponent(msg)}`;
        }
      };

      const openLightbox = (cardEl) => {
        const idx = visibleItems.findIndex((it) => it.el === cardEl);
        if (idx === -1) return;
        triggerEl = cardEl;
        open = true;
        renderItem(idx);
        lightbox.hidden = false;
        setScrollLock(true);

        if (openRafId) cancelAnimationFrame(openRafId);
        openRafId = requestAnimationFrame(() => {
          openRafId = 0;
          if (!open) return;
          lightbox.classList.add('is-open');
          if (ctx.gsap && !ctx.reducedMotion && panel) {
            ctx.gsap.killTweensOf(panel);
            ctx.gsap.fromTo(
              panel,
              { xPercent: 18, opacity: 0.2 },
              {
                xPercent: 0,
                opacity: 1,
                duration: 0.55,
                ease: 'power4.out',
                onUpdate() {
                  setWheels(Math.round(-240 * (1 - this.progress())));
                },
              },
            );
          } else {
            setWheels(0);
          }
          closeBtn?.focus();
        });
      };

      const closeLightbox = ({ restoreFocus = true } = {}) => {
        if (!open) return;
        open = false;
        if (openRafId) {
          cancelAnimationFrame(openRafId);
          openRafId = 0;
        }
        setScrollLock(false);

        const finalize = () => {
          if (open) return;
          lightbox.classList.remove('is-open');
          lightbox.hidden = true;
          if (restoreFocus) triggerEl?.focus();
          triggerEl = null;
        };

        if (ctx.gsap && !ctx.reducedMotion && panel) {
          ctx.gsap.killTweensOf(panel);
          ctx.gsap.to(panel, {
            xPercent: 16,
            opacity: 0,
            duration: 0.28,
            ease: 'power3.in',
            onUpdate() {
              setWheels(Math.round(180 * this.progress()));
            },
            onComplete: () => {
              ctx.gsap.set(panel, { clearProps: 'transform,opacity' });
              finalize();
            },
          });
        } else {
          finalize();
        }
      };

      const onGridClick = (e) => {
        const card = e.target.closest('.work-card');
        if (card) openLightbox(card);
      };

      const onLightboxClick = (e) => {
        if (e.target.closest('[data-close-lightbox]')) closeLightbox();
      };

      const onPrev = () => renderItem(nextIndex(activeIndex, -1, visibleItems.length));
      const onNext = () => renderItem(nextIndex(activeIndex, 1, visibleItems.length));
      const onCloseClick = () => closeLightbox();
      const onQuoteClick = () => {
        const item = visibleItems[activeIndex];
        closeLightbox({ restoreFocus: false });
        if (item) {
          window.dispatchEvent(
            new CustomEvent('hlv:preselect-service', {
              detail: { type: item.service, note: `Referencia: ${item.title}` },
            }),
          );
        }
        document.getElementById('presupuesto')?.scrollIntoView({
          behavior: ctx.reducedMotion ? 'auto' : 'smooth',
        });
      };

      const onKeyDown = (e) => {
        if (!open) return;
        if (e.key === 'Escape') { e.preventDefault(); closeLightbox(); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); onPrev(); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); onNext(); }
        else if (e.key === 'Tab') {
          const nodes = [...lightbox.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
          if (!nodes.length) return;
          const first = nodes[0];
          const last = nodes[nodes.length - 1];
          if (!lightbox.contains(document.activeElement)) {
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

      grid.addEventListener('click', onGridClick);
      lightbox.addEventListener('click', onLightboxClick);
      prevBtn?.addEventListener('click', onPrev);
      nextBtn?.addEventListener('click', onNext);
      quoteBtn?.addEventListener('click', onQuoteClick);
      closeBtn?.addEventListener('click', onCloseClick);
      document.addEventListener('keydown', onKeyDown);

      cleanups.push(() => {
        if (openRafId) cancelAnimationFrame(openRafId);
        grid.removeEventListener('click', onGridClick);
        lightbox.removeEventListener('click', onLightboxClick);
        prevBtn?.removeEventListener('click', onPrev);
        nextBtn?.removeEventListener('click', onNext);
        quoteBtn?.removeEventListener('click', onQuoteClick);
        closeBtn?.removeEventListener('click', onCloseClick);
        document.removeEventListener('keydown', onKeyDown);
        setScrollLock(false);
      });
    }
  }

  return () => {
    for (const fn of cleanups) fn();
  };
}

// Blueprint vs. Finished Work Plasma Comparator, Manual Works Showcase & Sliding-Gate Lightbox

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function clampSplit(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 48;
  return Math.max(5, Math.min(95, Math.round(n)));
}

export function nextIndex(current, delta, length) {
  if (!length || length <= 1) return 0;
  return ((current + delta) % length + length) % length;
}

export function initGalleryComparator(ctx = {}) {
  const comparator = document.getElementById('comparator');
  const handle = document.getElementById('comparator-handle');
  const compCta = document.getElementById('comparator-cta');
  const showcase = document.getElementById('works-showcase');
  const grid = document.getElementById('works-track');
  const lightbox = document.getElementById('work-lightbox');
  const cleanups = [];

  // 1. Blueprint vs. Finished Work Comparator
  if (comparator && handle) {
    const blueprintPane = comparator.querySelector('.comparator__blueprint');
    const lineEl = comparator.querySelector('.comparator__line');
    const tagLeft = document.getElementById('comparator-tag-left');
    const tagRight = document.getElementById('comparator-tag-right');
    let currentSplit = 48;
    let activePointerId = null;
    let sweepTween = null;

    const setSplit = (pct) => {
      currentSplit = clampSplit(pct);
      if (blueprintPane) blueprintPane.style.clipPath = `inset(0 ${100 - currentSplit}% 0 0)`;
      if (lineEl) lineEl.style.left = `${currentSplit}%`;
      handle.style.left = `${currentSplit}%`;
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
      if (activePointerId !== null) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      stopSweep();
      activePointerId = e.pointerId;
      try { handle.setPointerCapture?.(e.pointerId); } catch {}
      splitFromClientX(e.clientX);
    };

    const onPointerMove = (e) => {
      if (activePointerId === null || e.pointerId !== activePointerId) return;
      splitFromClientX(e.clientX);
    };

    const onPointerUp = (e) => {
      if (activePointerId === null || e.pointerId !== activePointerId) return;
      activePointerId = null;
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

  // 3. Manual Works Showcase + Sliding-Gate Lightbox
  if (grid && showcase) {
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

    const visibleItems = [...items];
    const slides = items.map((item) => item.el);
    const thumbs = [...showcase.querySelectorAll('[data-showcase-thumb]')];
    const serviceEl = document.getElementById('showcase-service');
    const titleEl = document.getElementById('showcase-title');
    const metaEl = document.getElementById('showcase-meta');
    const descEl = document.getElementById('showcase-desc');
    const counterEl = document.getElementById('showcase-counter');
    const statusEl = document.getElementById('showcase-status');
    const prevBtn = document.getElementById('showcase-prev');
    const nextBtn = document.getElementById('showcase-next');
    const ctaBtn = document.getElementById('showcase-cta');
    let activeIndex = 0;

    const infoEl = showcase.querySelector('.works-showcase__info');
    const mobileShowcase = window.matchMedia?.('(max-width: 767px)');
    let flight = null;
    let loadToken = 0;
    let preloadObserver = null;

    // La altura del panel cambia con el largo de cada ficha y mueve las flechas
    // justo cuando el visitante vuelve a pulsarlas. En móvil se reserva la altura
    // de la ficha más alta para que la fila de acciones no se desplace.
    const syncShowcaseInfoHeight = () => {
      if (!infoEl) return;
      if (!mobileShowcase?.matches) {
        infoEl.style.minHeight = '';
        return;
      }
      const current = items[activeIndex];
      infoEl.style.minHeight = '';
      let maxHeight = 0;
      for (const item of items) {
        if (serviceEl) serviceEl.textContent = item.service;
        if (titleEl) titleEl.textContent = item.title;
        if (metaEl) metaEl.textContent = item.meta;
        if (descEl) descEl.textContent = item.alt;
        maxHeight = Math.max(maxHeight, infoEl.getBoundingClientRect().height);
      }
      if (serviceEl) serviceEl.textContent = current.service;
      if (titleEl) titleEl.textContent = current.title;
      if (metaEl) metaEl.textContent = current.meta;
      if (descEl) descEl.textContent = current.alt;
      infoEl.style.minHeight = maxHeight ? `${Math.ceil(maxHeight)}px` : '';
    };

    // Las tarjetas ocultas no disparan la carga diferida: se precalientan al acercarse.
    // shortcut: son 8 fotos (≈420 KB); si crece el catálogo, precargar solo la activa y la siguiente.
    const preloadShowcaseImages = () => {
      for (const item of items) {
        const img = item.el.querySelector('img');
        if (!img) continue;
        img.loading = 'eager';
        img.decode?.().catch(() => {});
      }
    };
    if ('IntersectionObserver' in window) {
      preloadObserver = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        preloadObserver?.disconnect();
        preloadShowcaseImages();
      }, { rootMargin: '400px 0px' });
      preloadObserver.observe(showcase);
    } else {
      preloadShowcaseImages();
    }

    const revealMobileSlide = (activeEl) => {
      showcase.classList.remove('is-loading');
      if (!ctx.reducedMotion && activeEl.animate) {
        activeEl.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: 'ease-out' });
      }
    };

    // Si la foto todavía no está lista, el aviso evita que el escenario quede vacío.
    const prepareMobileSlide = (activeEl) => {
      const token = (loadToken += 1);
      const img = activeEl.querySelector('img');
      if (!img) {
        revealMobileSlide(activeEl);
        return;
      }
      const needsLoad = !img.complete || !img.naturalWidth;
      if (!needsLoad) {
        showcase.classList.remove('is-loading');
        return;
      }
      img.loading = 'eager';
      showcase.classList.add('is-loading');
      const ready = img.decode
        ? img.decode().catch(() => {})
        : new Promise((resolve) => {
          img.addEventListener('load', resolve, { once: true });
          img.addEventListener('error', resolve, { once: true });
        });
      ready.then(() => {
        if (token !== loadToken) return;
        revealMobileSlide(activeEl);
      });
    };

    const render = (idx, { animate = true } = {}) => {
      if (!mobileShowcase?.matches || !animate) {
        loadToken += 1;
        showcase.classList.remove('is-loading');
      }
      activeIndex = nextIndex(idx, 0, slides.length);
      const item = items[activeIndex];
      const origin = animate && !mobileShowcase?.matches && thumbs[activeIndex]
        ? thumbs[activeIndex].getBoundingClientRect()
        : null;

      for (let i = 0; i < slides.length; i += 1) {
        const el = slides[i];
        const isActive = i === activeIndex;
        el.classList.toggle('is-active', isActive);
        el.hidden = !isActive;
        el.tabIndex = isActive ? 0 : -1;
        el.setAttribute('aria-hidden', String(!isActive));
        if (isActive) el.setAttribute('aria-label', `${item.title}. Abrir ficha ampliada`);
        else el.removeAttribute('aria-label');
      }

      for (let i = 0; i < thumbs.length; i += 1) {
        const thumb = thumbs[i];
        const isActive = i === activeIndex;
        thumb.classList.toggle('is-active', isActive);
        if (isActive) thumb.setAttribute('aria-current', 'true');
        else thumb.removeAttribute('aria-current');
      }

      if (serviceEl) serviceEl.textContent = item.service;
      if (titleEl) titleEl.textContent = item.title;
      if (metaEl) metaEl.textContent = item.meta;
      if (descEl) descEl.textContent = item.alt;
      if (counterEl) counterEl.textContent = `${String(activeIndex + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
      if (statusEl) statusEl.textContent = `Obra ${activeIndex + 1} de ${slides.length}: ${item.title}`;

      // Continuidad índice -> obra: la card activa viaja desde su miniatura.
      const activeEl = slides[activeIndex];
      if (!origin) {
        // En móvil el vuelo desde la miniatura se percibe como un cambio de
        // tamaño del carrusel: se espera la foto y se revela con un fundido.
        if (animate && mobileShowcase?.matches) {
          prepareMobileSlide(activeEl);
        }
        return;
      }
      if (!activeEl.animate) return;
      flight?.cancel();
      const to = activeEl.getBoundingClientRect();
      if (!to.width) return;
      if (ctx.reducedMotion) {
        flight = activeEl.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120 });
      } else {
        const scale = origin.width / to.width;
        const dx = origin.left + origin.width / 2 - (to.left + to.width / 2);
        const dy = origin.top + origin.height / 2 - (to.top + to.height / 2);
        flight = activeEl.animate(
          [
            { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, opacity: 0 },
            { transform: 'none', opacity: 1 }
          ],
          { duration: 420, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'both' }
        );
        infoEl?.animate(
          [{ opacity: 0.4, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }],
          { duration: 220, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
        );
      }
      // La foto viaja con la card: no se arranca hasta que la imagen está decodificada.
      flight.pause();
      const mine = flight;
      const go = () => {
        if (flight === mine && mine.playState === 'paused') mine.play();
      };
      const img = activeEl.querySelector('img');
      const ready = img && img.decode ? img.decode().catch(() => {}) : Promise.resolve();
      const timer = setTimeout(go, 1200);
      ready.then(() => {
        clearTimeout(timer);
        go();
      });
      // Precalienta la próxima obra para que el próximo vuelo no espere la imagen.
      setTimeout(() => {
        const nextImg = slides[nextIndex(activeIndex, 1, slides.length)]?.querySelector('img');
        if (nextImg?.decode) nextImg.decode().catch(() => {});
      }, 700);
    };

    const onPrev = () => render(nextIndex(activeIndex, -1, slides.length));
    const onNext = () => render(nextIndex(activeIndex, 1, slides.length));

    const onThumbClick = (e) => {
      const btn = e.target.closest('[data-showcase-thumb]');
      if (!btn) return;
      const idx = Number(btn.dataset.showcaseThumb);
      if (idx === activeIndex) return;
      render(idx);
    };

    const onShowcaseKeyDown = (e) => {
      const fromCard = Boolean(e.target.closest('.work-card'));
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        onNext();
        if (fromCard) slides[activeIndex].focus();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onPrev();
        if (fromCard) slides[activeIndex].focus();
      } else if (e.key === 'Home') {
        e.preventDefault();
        render(0);
        if (fromCard) slides[activeIndex].focus();
      } else if (e.key === 'End') {
        e.preventDefault();
        render(slides.length - 1);
        if (fromCard) slides[activeIndex].focus();
      }
    };

    const onStageClick = (e) => {
      const card = e.target.closest('.work-card');
      if (!card) return;
      const idx = slides.indexOf(card);
      if (idx === -1 || idx === activeIndex) return;
      e.preventDefault();
      e.stopPropagation();
      render(idx);
    };

    const onCtaClick = () => {
      const item = items[activeIndex];
      window.dispatchEvent(new CustomEvent('hlv:preselect-service', {
        detail: { type: item.service, note: `Referencia: ${item.title}` },
      }));
      document.getElementById('presupuesto')?.scrollIntoView({
        behavior: ctx.reducedMotion ? 'auto' : 'smooth',
      });
    };

    let infoHeightRaf = 0;
    const onShowcaseResize = () => {
      if (infoHeightRaf) return;
      infoHeightRaf = requestAnimationFrame(() => {
        infoHeightRaf = 0;
        if (!mobileShowcase?.matches) {
          loadToken += 1;
          showcase.classList.remove('is-loading');
        }
        syncShowcaseInfoHeight();
      });
    };

    showcase.classList.add('is-ready');
    syncShowcaseInfoHeight();
    render(0, { animate: false });

    prevBtn?.addEventListener('click', onPrev);
    nextBtn?.addEventListener('click', onNext);
    ctaBtn?.addEventListener('click', onCtaClick);
    showcase.addEventListener('click', onThumbClick);
    showcase.addEventListener('keydown', onShowcaseKeyDown);
    grid.addEventListener('click', onStageClick, true);
    window.addEventListener('resize', onShowcaseResize);
    document.fonts?.ready.then(syncShowcaseInfoHeight);

    cleanups.push(() => {
      prevBtn?.removeEventListener('click', onPrev);
      nextBtn?.removeEventListener('click', onNext);
      ctaBtn?.removeEventListener('click', onCtaClick);
      showcase.removeEventListener('click', onThumbClick);
      showcase.removeEventListener('keydown', onShowcaseKeyDown);
      grid.removeEventListener('click', onStageClick, true);
      window.removeEventListener('resize', onShowcaseResize);
      if (infoHeightRaf) cancelAnimationFrame(infoHeightRaf);
      preloadObserver?.disconnect();
      loadToken += 1;
      showcase.classList.remove('is-loading');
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
        const wasHidden = lightbox.hidden;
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
            if (wasHidden) ctx.gsap.set(panel, { scale: 0.96, opacity: 0 });
            ctx.gsap.to(panel, {
              scale: 1,
              opacity: 1,
              duration: 0.28,
              ease: 'power3.out',
              onUpdate() {
                setWheels(Math.round(-180 * (1 - this.progress())));
              },
            });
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
            scale: 0.96,
            opacity: 0,
            duration: 0.2,
            ease: 'power3.out',
            onUpdate() {
              setWheels(Math.round(140 * this.progress()));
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

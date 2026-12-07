// Interactive Finishes Swatch, WhatsApp Pre-Qualifier ("El Sello en Caliente") & Post-Hero FAB

const WA_BASE = 'https://wa.me/5493484398634?text=';

export function buildWhatsAppUrl({ type, measures, finish, zone, notes } = {}) {
  const clean = (val, fallback) => {
    const s = String(val ?? '').trim();
    return s.length ? s : fallback;
  };

  const parts = [
    `Hola Julio! Quiero pedir presupuesto por: ${clean(type, 'Herrería a medida')}.`,
    `Medidas aprox: ${clean(measures, 'Necesito que midan')}.`,
    `Terminación: ${clean(finish, 'A definir con Julio')}.`,
    `Zona: ${clean(zone, 'Escobar / Zona Norte')}.`,
  ];

  const extra = String(notes ?? '').trim();
  if (extra) parts.push(`Comentarios: ${extra}`);

  return `${WA_BASE}${encodeURIComponent(parts.join(' '))}`;
}

export function openWhatsAppUrl(url, win = window) {
  const popup = win.open(url, '_blank');
  if (popup) {
    popup.opener = null;
  } else {
    win.location.href = url;
  }
}

export function initFinishesQuote(ctx = {}) {
  const swatchesWrap = document.getElementById('finish-swatches');
  const previewBar = document.getElementById('finish-preview-bar');
  const previewTitle = document.getElementById('finish-preview-title');
  const previewUse = document.getElementById('finish-preview-use');
  const previewCare = document.getElementById('finish-preview-care');
  const finishDisplay = document.getElementById('quote-finish-display');
  const finishReset = document.getElementById('quote-finish-reset');

  const form = document.getElementById('quote-form');
  const chipsWrap = document.getElementById('quote-chips');
  const measuresInput = document.getElementById('quote-measures');
  const zoneInput = document.getElementById('quote-zone');
  const notesInput = document.getElementById('quote-notes');
  const submitBtn = document.getElementById('quote-submit');

  const hero = document.getElementById('inicio');
  const footer = document.querySelector('.site-footer');
  const fab = document.getElementById('wa-fab');

  const cleanups = [];
  let selectedType = 'Pérgola / Techo de Galería';
  let selectedFinish = 'Negro Mate (Antióxido + Sintético)';

  // 1. Finishes Swatch -> Preview + Quote sync
  if (swatchesWrap) {
    const swatches = [...swatchesWrap.querySelectorAll('button[data-finish]')];
    const chipClasses = [
      'swatch-chip--negro-mate',
      'swatch-chip--poliuretano',
      'swatch-chip--grafito',
      'swatch-chip--semimate',
    ];

    const onSwatchClick = (e) => {
      const btn = e.target.closest('button[data-finish]');
      if (!btn) return;
      for (const s of swatches) s.classList.toggle('is-active', s === btn);
      selectedFinish = btn.dataset.finish || 'A definir con Julio';
      if (finishDisplay) finishDisplay.textContent = selectedFinish;
      if (previewTitle) previewTitle.textContent = selectedFinish;
      if (previewUse) previewUse.textContent = btn.dataset.use || '';
      if (previewCare) previewCare.textContent = btn.dataset.care || '';
      if (previewBar && btn.dataset.chipClass) {
        previewBar.classList.remove(...chipClasses);
        previewBar.classList.add(btn.dataset.chipClass);
      }
      if (!ctx.reducedMotion) {
        btn.classList.remove('is-impact');
        void btn.offsetWidth;
        btn.classList.add('is-impact');
      }
    };

    const onResetFinish = () => {
      for (const s of swatches) s.classList.remove('is-active');
      selectedFinish = 'A definir con Julio';
      if (finishDisplay) finishDisplay.textContent = selectedFinish;
    };

    swatchesWrap.addEventListener('click', onSwatchClick);
    finishReset?.addEventListener('click', onResetFinish);
    cleanups.push(() => {
      swatchesWrap.removeEventListener('click', onSwatchClick);
      finishReset?.removeEventListener('click', onResetFinish);
    });
  }

  // 2. Work-type chips + cross-section preselect listener
  if (chipsWrap) {
    const chips = [...chipsWrap.querySelectorAll('button[data-type]')];

    const selectChip = (typeLabel) => {
      const target = chips.find((c) => c.dataset.type === typeLabel);
      if (!target) return;
      selectedType = typeLabel;
      for (const c of chips) {
        const active = c === target;
        c.classList.toggle('is-active', active);
        c.setAttribute('aria-pressed', String(active));
      }
      if (!ctx.reducedMotion) {
        target.classList.remove('is-impact');
        void target.offsetWidth;
        target.classList.add('is-impact');
      }
    };

    const onChipClick = (e) => {
      const btn = e.target.closest('button[data-type]');
      if (btn?.dataset.type) selectChip(btn.dataset.type);
    };

    const onPreselect = (e) => {
      if (e.detail?.type) selectChip(e.detail.type);
    };

    chipsWrap.addEventListener('click', onChipClick);
    window.addEventListener('hlv:preselect-service', onPreselect);
    cleanups.push(() => {
      chipsWrap.removeEventListener('click', onChipClick);
      window.removeEventListener('hlv:preselect-service', onPreselect);
    });
  }

  // 3. Submit -> WhatsApp structured URL (safe popup without double navigation)
  if (form) {
    const onSubmit = (e) => {
      e.preventDefault();
      const url = buildWhatsAppUrl({
        type: selectedType,
        measures: measuresInput?.value,
        finish: selectedFinish,
        zone: zoneInput?.value,
        notes: notesInput?.value,
      });
      openWhatsAppUrl(url, window);
    };
    form.addEventListener('submit', onSubmit);
    cleanups.push(() => form.removeEventListener('submit', onSubmit));
  }

  // 4. "El Sello en Caliente" pointer radial glow (desktop) / inview flash (mobile)
  if (submitBtn && !ctx.reducedMotion) {
    const canHover = window.matchMedia?.('(hover: hover)').matches;
    if (canHover) {
      const onMove = (e) => {
        const rect = submitBtn.getBoundingClientRect();
        submitBtn.style.setProperty('--mouse-x', `${(e.clientX - rect.left).toFixed(1)}px`);
        submitBtn.style.setProperty('--mouse-y', `${(e.clientY - rect.top).toFixed(1)}px`);
      };
      submitBtn.addEventListener('pointermove', onMove, { passive: true });
      cleanups.push(() => submitBtn.removeEventListener('pointermove', onMove));
    }

    const sealObs = new IntersectionObserver(
      (entries) => {
        submitBtn.classList.toggle('is-inview', Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.6 },
    );
    sealObs.observe(submitBtn);
    cleanups.push(() => sealObs.disconnect());
  }

  // 5. Floating WhatsApp button visible ONLY between Hero and Footer
  if (hero && fab) {
    let heroVisible = true;
    let footerVisible = false;
    const syncFab = () => {
      const hide = heroVisible || footerVisible;
      fab.classList.toggle('is-visible', !hide);
      fab.inert = hide;
    };
    syncFab();

    const fabObs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target === hero) heroVisible = entry.isIntersecting;
          if (entry.target === footer) footerVisible = entry.isIntersecting;
        }
        syncFab();
      },
      { threshold: 0.1 },
    );
    fabObs.observe(hero);
    if (footer) fabObs.observe(footer);
    cleanups.push(() => fabObs.disconnect());
  }

  return () => {
    for (const fn of cleanups) fn();
  };
}

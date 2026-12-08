// Interactive Finishes Swatch, WhatsApp Pre-Qualifier ("El Sello en Caliente") & Post-Hero FAB

const WA_BASE = 'https://wa.me/5493484368634?text=';
const DRAFT_KEY = 'hlv_quote_draft_v1';

export function buildWhatsAppMessage({ type, measures, finish, zone, notes } = {}) {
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

  return parts.join(' ');
}

export function buildWhatsAppUrl(payload = {}) {
  return `${WA_BASE}${encodeURIComponent(buildWhatsAppMessage(payload))}`;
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
  const previewNote = document.getElementById('finish-preview-note');
  const finishDisplay = document.getElementById('quote-finish-display');
  const finishReset = document.getElementById('quote-finish-reset');
  const finishPick = document.getElementById('quote-finish-pick');

  const form = document.getElementById('quote-form');
  const chipsWrap = document.getElementById('quote-chips');
  const measuresInput = document.getElementById('quote-measures');
  const zoneInput = document.getElementById('quote-zone');
  const notesInput = document.getElementById('quote-notes');
  const previewText = document.getElementById('quote-preview-text');
  const submitBtn = document.getElementById('quote-submit');
  const submitLabel = document.getElementById('quote-submit-label');
  const copyBtn = document.getElementById('quote-copy');
  const statusEl = document.getElementById('quote-status');
  const refEl = document.getElementById('quote-ref');
  const recoveryEl = document.getElementById('quote-recovery');
  const recoveryCopy = document.getElementById('quote-recovery-copy');

  const hero = document.getElementById('inicio');
  const footer = document.querySelector('.site-footer');
  const fab = document.getElementById('wa-fab');

  const cleanups = [];
  let selectedType = 'Pérgola / Techo de Galería';
  let selectedFinish = 'Negro Mate (Antióxido + Sintético)';
  let copyTimer = 0;
  let submitTimer = 0;
  let recoveryTimer = 0;
  let lastSentMsg = '';

  const getPayload = () => ({
    type: selectedType,
    measures: measuresInput?.value,
    finish: selectedFinish,
    zone: zoneInput?.value,
    notes: notesInput?.value,
  });

  const syncPreview = ({ save = true } = {}) => {
    const payload = getPayload();
    if (previewText) previewText.textContent = buildWhatsAppMessage(payload);
    if (save) {
      try {
        window.sessionStorage?.setItem(DRAFT_KEY, JSON.stringify(payload));
      } catch {}
    }
  };

  // 1. Finishes Swatch -> Preview + Quote sync
  const swatches = swatchesWrap ? [...swatchesWrap.querySelectorAll('button[data-finish]')] : [];
  const chipClasses = [
    'swatch-chip--negro-mate',
    'swatch-chip--poliuretano',
    'swatch-chip--grafito',
    'swatch-chip--semimate',
    'swatch-chip--neutral',
  ];

  const applySwatch = (btn, { impact = true, save = true } = {}) => {
    if (!btn) return;
    for (const s of swatches) {
      const active = s === btn;
      s.classList.toggle('is-active', active);
      s.setAttribute('aria-pressed', String(active));
    }
    selectedFinish = btn.dataset.finish || 'A definir con Julio';
    if (finishDisplay) finishDisplay.textContent = selectedFinish;
    if (previewTitle) previewTitle.textContent = selectedFinish;
    if (previewUse) previewUse.textContent = btn.dataset.use || '';
    if (previewCare) previewCare.textContent = btn.dataset.care || '';
    if (previewNote) previewNote.textContent = 'SE PRE-CARGA AUTOMÁTICAMENTE EN TU CONSULTA ↓';
    if (previewBar && btn.dataset.chipClass) {
      previewBar.classList.remove(...chipClasses);
      previewBar.classList.add(btn.dataset.chipClass);
    }
    if (finishReset) finishReset.hidden = false;
    if (finishPick) finishPick.hidden = true;
    if (impact && !ctx.reducedMotion) {
      btn.classList.remove('is-impact');
      void btn.offsetWidth;
      btn.classList.add('is-impact');
    }
    syncPreview({ save });
  };

  const resetFinish = ({ save = true } = {}) => {
    for (const s of swatches) {
      s.classList.remove('is-active');
      s.setAttribute('aria-pressed', 'false');
    }
    selectedFinish = 'A definir con Julio';
    if (finishDisplay) finishDisplay.textContent = selectedFinish;
    if (previewTitle) previewTitle.textContent = selectedFinish;
    if (previewUse) {
      previewUse.textContent = 'Julio te recomienda la mejor pintura según el uso y exposición de tu obra.';
    }
    if (previewCare) {
      previewCare.textContent = 'Trabajamos con pintura antióxido, sintético y poliuretano en taller.';
    }
    if (previewNote) previewNote.textContent = 'SIN PREFERENCIA FIJA · LO DEFINÍS CON JULIO EN LA VISITA';
    if (previewBar) {
      previewBar.classList.remove(...chipClasses);
      previewBar.classList.add('swatch-chip--neutral');
    }
    if (finishReset) finishReset.hidden = true;
    if (finishPick) finishPick.hidden = false;
    syncPreview({ save });
  };

  if (swatchesWrap) {
    const onSwatchClick = (e) => {
      const btn = e.target.closest('button[data-finish]');
      if (btn) applySwatch(btn);
    };
    const onResetFinish = () => resetFinish();

    swatchesWrap.addEventListener('click', onSwatchClick);
    finishReset?.addEventListener('click', onResetFinish);
    cleanups.push(() => {
      swatchesWrap.removeEventListener('click', onSwatchClick);
      finishReset?.removeEventListener('click', onResetFinish);
    });
  }

  // 2. Work-type chips + cross-section preselect listener
  const chips = chipsWrap ? [...chipsWrap.querySelectorAll('button[data-type]')] : [];

  const selectChip = (typeLabel, { impact = true, save = true } = {}) => {
    const target = chips.find((c) => c.dataset.type === typeLabel);
    if (!target) return;
    selectedType = typeLabel;
    for (const c of chips) {
      const active = c === target;
      c.classList.toggle('is-active', active);
      c.setAttribute('aria-pressed', String(active));
    }
    if (impact && !ctx.reducedMotion) {
      target.classList.remove('is-impact');
      void target.offsetWidth;
      target.classList.add('is-impact');
    }
    syncPreview({ save });
  };

  if (chipsWrap) {
    const onChipClick = (e) => {
      const btn = e.target.closest('button[data-type]');
      if (btn?.dataset.type) selectChip(btn.dataset.type);
    };

    const onPreselect = (e) => {
      if (e.detail?.type) selectChip(e.detail.type);
      const refNote = String(e.detail?.note ?? '').trim();
      if (!refNote) return;
      if (refEl) refEl.textContent = refNote;
      if (notesInput) {
        const current = notesInput.value.trim();
        if (!current) {
          notesInput.value = refNote;
        } else if (!current.includes(refNote)) {
          const combined = `${refNote}. ${current}`;
          notesInput.value = combined.slice(0, notesInput.maxLength > 0 ? notesInput.maxLength : 500);
        }
        syncPreview();
      }
    };

    chipsWrap.addEventListener('click', onChipClick);
    window.addEventListener('hlv:preselect-service', onPreselect);
    cleanups.push(() => {
      chipsWrap.removeEventListener('click', onChipClick);
      window.removeEventListener('hlv:preselect-service', onPreselect);
    });
  }

  // 3. Live input sync, sessionStorage draft restore, Submit & Copy
  const inputs = [measuresInput, zoneInput, notesInput].filter(Boolean);
  const onInput = () => {
    if (statusEl && statusEl.textContent) statusEl.textContent = '';
    // La referencia confirmada no puede quedar en pantalla si el visitante la borró de la consulta.
    if (refEl?.textContent && notesInput && !notesInput.value.includes(refEl.textContent)) {
      refEl.textContent = '';
    }
    syncPreview();
  };
  for (const input of inputs) input.addEventListener('input', onInput);
  cleanups.push(() => {
    for (const input of inputs) input.removeEventListener('input', onInput);
  });

  try {
    const rawDraft = window.sessionStorage?.getItem(DRAFT_KEY);
    if (rawDraft) {
      const draft = JSON.parse(rawDraft);
      if (draft && typeof draft === 'object') {
        if (measuresInput && typeof draft.measures === 'string') measuresInput.value = draft.measures;
        if (zoneInput && typeof draft.zone === 'string') zoneInput.value = draft.zone;
        if (notesInput && typeof draft.notes === 'string') notesInput.value = draft.notes;
        if (typeof draft.type === 'string') selectChip(draft.type, { impact: false, save: false });
        if (typeof draft.finish === 'string') {
          if (draft.finish === 'A definir con Julio') {
            resetFinish({ save: false });
          } else {
            const match = swatches.find((s) => s.dataset.finish === draft.finish);
            if (match) applySwatch(match, { impact: false, save: false });
          }
        }
      }
    }
  } catch {}
  syncPreview({ save: false });

  const copyText = async (msg) => {
    try {
      if (!navigator.clipboard?.writeText) return false;
      await navigator.clipboard.writeText(msg);
      return true;
    } catch {
      return false;
    }
  };

  if (form) {
    const defaultSubmitLabel = submitLabel?.textContent ?? '';
    const onSubmit = (e) => {
      e.preventDefault();
      // La tarea primaria sale primero y sin demoras: el texto copiable es exactamente el que se envía.
      const payload = getPayload();
      lastSentMsg = buildWhatsAppMessage(payload);
      openWhatsAppUrl(buildWhatsAppUrl(payload), window);
      if (submitLabel) {
        submitLabel.textContent = 'Abriendo WhatsApp...';
        if (submitTimer) clearTimeout(submitTimer);
        submitTimer = window.setTimeout(() => {
          submitLabel.textContent = defaultSubmitLabel;
          submitTimer = 0;
        }, 2600);
      }
      if (recoveryEl) recoveryEl.hidden = false;
      if (statusEl) {
        statusEl.textContent =
          'Abriendo WhatsApp con tu consulta. Si no se abrió, copiá la consulta o llamá al 03484-368634.';
      }
    };
    form.addEventListener('submit', onSubmit);
    cleanups.push(() => {
      if (submitTimer) clearTimeout(submitTimer);
      form.removeEventListener('submit', onSubmit);
    });
  }

  if (recoveryCopy) {
    const defaultLabel = recoveryCopy.textContent;
    const onRecoveryCopy = async () => {
      if (await copyText(lastSentMsg)) {
        recoveryCopy.textContent = 'Copiado';
        if (statusEl) {
          statusEl.textContent = 'Consulta copiada. Pegala en WhatsApp al 03484-368634.';
        }
        if (recoveryTimer) clearTimeout(recoveryTimer);
        recoveryTimer = window.setTimeout(() => {
          recoveryCopy.textContent = defaultLabel;
          recoveryTimer = 0;
        }, 2400);
      } else if (statusEl) {
        statusEl.textContent =
          'Copiá el texto de la vista previa arriba y envialo por WhatsApp al 03484-368634.';
      }
    };
    recoveryCopy.addEventListener('click', onRecoveryCopy);
    cleanups.push(() => {
      if (recoveryTimer) clearTimeout(recoveryTimer);
      recoveryCopy.removeEventListener('click', onRecoveryCopy);
    });
  }

  if (copyBtn) {
    const defaultLabel = copyBtn.textContent;
    const onCopyClick = async () => {
      const copied = await copyText(buildWhatsAppMessage(getPayload()));

      if (copied) {
        copyBtn.textContent = 'Mensaje copiado ✓';
        if (statusEl) {
          statusEl.textContent = 'Mensaje copiado. Pegalo en WhatsApp al 03484-368634.';
        }
        if (copyTimer) clearTimeout(copyTimer);
        copyTimer = window.setTimeout(() => {
          copyBtn.textContent = defaultLabel;
          copyTimer = 0;
        }, 2400);
      } else if (statusEl) {
        statusEl.textContent =
          'Copiá el texto de la vista previa arriba y envialo por WhatsApp al 03484-368634.';
      }
    };
    copyBtn.addEventListener('click', onCopyClick);
    cleanups.push(() => {
      if (copyTimer) clearTimeout(copyTimer);
      copyBtn.removeEventListener('click', onCopyClick);
    });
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

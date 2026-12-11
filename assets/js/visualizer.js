import { buildWhatsAppUrl, openWhatsAppUrl } from './finishes-quote.js';
import { clampSplit } from './gallery-comparator.js';
import { stepSparkParticle } from './hero-sparks.js';

export const WORKER_URL = 'https://herrerialomaverde-visualizador.estudiosxarg.workers.dev';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TEL_ALLOWED_RE = /^[\d\s+\-()]+$/;
const MIN_RECT_RATIO = 0.05;
const MAX_FILE_BYTES = 12 * 1024 * 1024;
const MIN_SIDE_PX = 512;
const MAX_SIDE_PX = 1024;
const THUMB_SIDE_PX = 512;
const REQUEST_TIMEOUT_MS = 65000;
const LOGO_SRC = 'assets/img/logo-monograma.png';

export function normalizeRect({ x, y, w, h } = {}) {
  if (
    typeof x !== 'number' || !Number.isFinite(x) ||
    typeof y !== 'number' || !Number.isFinite(y) ||
    typeof w !== 'number' || !Number.isFinite(w) ||
    typeof h !== 'number' || !Number.isFinite(h)
  ) {
    return null;
  }
  if (w <= 0 || h <= 0) return null;

  const nx = Math.max(0, Math.min(1, x));
  const ny = Math.max(0, Math.min(1, y));
  const nw = Math.min(1 - nx, Math.max(0, x + w - nx));
  const nh = Math.min(1 - ny, Math.max(0, y + h - ny));

  if (nw < MIN_RECT_RATIO || nh < MIN_RECT_RATIO) return null;
  return { x: nx, y: ny, w: nw, h: nh };
}

export function validateContact({ nombre = '', email = '', telefono = '' } = {}) {
  const errores = {};
  const n = String(nombre).trim();
  if (n.length < 2 || n.length > 80) {
    errores.nombre = 'Ingresá tu nombre (entre 2 y 80 caracteres).';
  }

  const e = String(email).trim().toLowerCase();
  if (e.length > 120 || !EMAIL_RE.test(e)) {
    errores.email = 'Ingresá un email válido.';
  }

  const t = String(telefono).trim();
  const digits = t.replace(/[\s+\-()]/g, '');
  if (!TEL_ALLOWED_RE.test(t) || digits.length < 7 || digits.length > 15) {
    errores.telefono = 'Ingresá un teléfono válido (7 a 15 dígitos).';
  }

  return { ok: Object.keys(errores).length === 0, errores };
}

export function buildVisualizerWhatsAppUrl({ producto, terminacion, nombre } = {}) {
  const cleanName = String(nombre ?? '').trim();
  const notes = cleanName
    ? `Soy ${cleanName}. Te adjunto la imagen preliminar.`
    : 'Te adjunto la imagen preliminar.';
  return buildWhatsAppUrl({
    type: producto,
    finish: terminacion,
    notes,
  });
}

export function shouldUseSliderComparator(origW, origH, genW, genH) {
  if (
    !Number.isFinite(origW) || !Number.isFinite(origH) ||
    !Number.isFinite(genW) || !Number.isFinite(genH) ||
    origW <= 0 || origH <= 0 || genW <= 0 || genH <= 0
  ) {
    return false;
  }
  const origRatio = origW / origH;
  const genRatio = genW / genH;
  return Math.abs(origRatio - genRatio) / origRatio < 0.05;
}

function loadImageFromBlob(blob) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('decode_failed'));
    };
    img.src = url;
  });
}

function loadImageFromUrl(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('logo_failed'));
    img.src = src;
  });
}

function canvasToJpegBlob(canvas, quality = 0.85) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('encode_failed'))),
      'image/jpeg',
      quality
    );
  });
}

async function encodeWithinLimit(canvas, maxBytes, startQuality = 0.85) {
  let q = startQuality;
  let blob = await canvasToJpegBlob(canvas, q);
  while (blob.size > maxBytes && q > 0.45) {
    q = Math.max(0.45, q - 0.12);
    blob = await canvasToJpegBlob(canvas, q);
  }
  return blob;
}

function scaleDimensions(w, h, maxSide) {
  const longest = Math.max(w, h);
  if (longest <= maxSide) return { width: w, height: h };
  const ratio = maxSide / longest;
  return {
    width: Math.max(1, Math.round(w * ratio)),
    height: Math.max(1, Math.round(h * ratio)),
  };
}

async function renderScaledCanvas(img, maxSide) {
  const { width, height } = scaleDimensions(img.naturalWidth || img.width, img.naturalHeight || img.height, maxSide);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, width, height);
  return canvas;
}

async function composeWithLogo(resultBlob) {
  const resultImg = await loadImageFromBlob(resultBlob);
  const canvas = document.createElement('canvas');
  canvas.width = resultImg.naturalWidth || resultImg.width;
  canvas.height = resultImg.naturalHeight || resultImg.height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(resultImg, 0, 0, canvas.width, canvas.height);

  try {
    const logo = await loadImageFromUrl(LOGO_SRC);
    const logoW = Math.round(canvas.width * 0.14);
    const logoH = Math.round(logoW * ((logo.naturalHeight || logo.height) / (logo.naturalWidth || logo.width)));
    const margin = Math.round(canvas.width * 0.03);
    const x = canvas.width - logoW - margin;
    const y = canvas.height - logoH - margin;

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
    ctx.shadowBlur = Math.max(6, Math.round(canvas.width * 0.012));
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 2;
    ctx.drawImage(logo, x, y, logoW, logoH);
    ctx.restore();
  } catch {
    // If logo fails to load, still deliver the generated image
  }

  const finalBlob = await canvasToJpegBlob(canvas, 0.9);
  return { canvas, blob: finalBlob, width: canvas.width, height: canvas.height };
}

export function initVisualizer(ctx = {}) {
  const app = document.getElementById('viz-app');
  if (!app) return () => {};

  const nojs = document.getElementById('viz-nojs');
  const form = document.getElementById('viz-form');
  const stepContact = document.getElementById('viz-step-contact');
  const contactBar = document.getElementById('viz-contact-bar');
  const contactSummary = document.getElementById('viz-contact-summary');
  const editarDatosBtn = document.getElementById('viz-editar-datos');
  const continuarBtn = document.getElementById('viz-continuar');
  const stepWorkspace = document.getElementById('viz-step-workspace');
  const nombreInput = document.getElementById('viz-nombre');
  const emailInput = document.getElementById('viz-email');
  const telefonoInput = document.getElementById('viz-telefono');
  const consentInput = document.getElementById('viz-consentimiento');
  const contactHintEl = document.getElementById('viz-contact-hint');
  const fotoInput = document.getElementById('viz-foto');
  const uploadLabel = document.getElementById('viz-upload-label') || form?.querySelector('.viz-upload-label');
  const productoGroup = document.getElementById('viz-producto');
  const terminacionGroup = document.getElementById('viz-terminacion');
  const cubiertaGroup = document.getElementById('viz-cubierta-group');
  const cubiertaChips = document.getElementById('viz-cubierta');
  const generarBtn = document.getElementById('viz-generar');
  const generarLabel = document.getElementById('viz-generar-label');
  const genSparksCanvas = document.getElementById('viz-gen-sparks');
  const estadoEl = document.getElementById('viz-estado');
  const errorEl = document.getElementById('viz-error');
  const previewEmpty = document.getElementById('viz-preview-empty');
  const previewBox = document.getElementById('viz-preview-box');
  const previewCanvas = document.getElementById('viz-preview');
  const limpiarRectBtn = document.getElementById('viz-limpiar-rect');
  const resultadoBox = document.getElementById('viz-resultado');
  const viewToggle = document.getElementById('viz-view-toggle');
  const compareEl = document.getElementById('viz-compare');
  const compareHandle = document.getElementById('viz-compare-handle');
  const tagLeft = document.getElementById('viz-tag-left');
  const tagRight = document.getElementById('viz-tag-right');
  const originalImg = document.getElementById('viz-original');
  const resultadoImg = document.getElementById('viz-resultado-img');
  const descargarBtn = document.getElementById('viz-descargar');
  const reintentarBtn = document.getElementById('viz-reintentar');
  const whatsappBtn = document.getElementById('viz-whatsapp');

  if (!form || !nombreInput || !emailInput || !telefonoInput || !consentInput || !fotoInput || !generarBtn) {
    return () => {};
  }

  app.hidden = false;
  if (nojs) nojs.hidden = true;

  const state = {
    busy: false,
    step2Unlocked: false,
    leadSentSig: '',
    producto: 'Pérgola',
    terminacion: 'Negro Mate (Antióxido + Sintético)',
    cubierta: 'Policarbonato',
    lastResultMeta: null,
    baseCanvas: null,
    fotoBlob: null,
    miniaturaBlob: null,
    ancho: 0,
    alto: 0,
    genAncho: 0,
    genAlto: 0,
    originalUrl: null,
    resultUrl: null,
    resultBlob: null,
    rect: null,
    rectInvalid: false,
    activePointerId: null,
    dragStart: null,
    dragCurrent: null,
    compareSplit: 50,
    compareDragging: false,
    sliderEligible: true,
    compareView: 'slider',
  };

  const listeners = [];
  const on = (el, ev, fn, opts) => {
    if (!el) return;
    el.addEventListener(ev, fn, opts);
    listeners.push(() => el.removeEventListener(ev, fn, opts));
  };

  const setStatus = (msg) => {
    if (estadoEl) estadoEl.textContent = msg;
  };

  const clearError = () => {
    if (!errorEl) return;
    errorEl.hidden = true;
    errorEl.replaceChildren();
  };

  const showError = (msg, { withRetry = false } = {}) => {
    if (!errorEl) return;
    errorEl.replaceChildren();
    const p = document.createElement('p');
    p.textContent = msg;
    errorEl.appendChild(p);
    if (withRetry) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn--ghost btn--sm';
      btn.textContent = 'Reintentar';
      btn.addEventListener('click', () => {
        clearError();
        if (state.fotoBlob && !state.busy) {
          form.requestSubmit();
        }
      });
      errorEl.appendChild(btn);
    }
    errorEl.hidden = false;
  };

  const getContact = () => ({
    nombre: nombreInput.value.trim(),
    email: emailInput.value.trim().toLowerCase(),
    telefono: telefonoInput.value.trim(),
  });

  const isContactReady = () => {
    const check = validateContact(getContact());
    return check.ok && consentInput.checked;
  };

  const syncCubiertaVisibility = () => {
    if (!cubiertaGroup) return;
    cubiertaGroup.hidden = state.producto !== 'Pérgola';
  };

  const syncControls = () => {
    const contactOk = isContactReady();
    fotoInput.disabled = state.busy || !contactOk;
    if (uploadLabel) {
      uploadLabel.classList.toggle('is-disabled', fotoInput.disabled);
      uploadLabel.setAttribute('aria-disabled', String(fotoInput.disabled));
    }
    if (generarLabel) {
      generarLabel.textContent = state.busy ? 'Generando imagen…' : 'Generar imagen preliminar';
    }
    generarBtn.classList.toggle('is-loading', state.busy);
    generarBtn.setAttribute('aria-busy', String(state.busy));
    generarBtn.disabled = state.busy || !contactOk || !state.fotoBlob || state.rectInvalid;
    syncCubiertaVisibility();
  };

  let sparkRaf = 0;
  let sparkParticles = [];

  const stopButtonSparks = () => {
    if (sparkRaf) {
      cancelAnimationFrame(sparkRaf);
      sparkRaf = 0;
    }
    sparkParticles = [];
    if (genSparksCanvas) {
      const sCtx = genSparksCanvas.getContext('2d');
      sCtx?.clearRect(0, 0, genSparksCanvas.width, genSparksCanvas.height);
    }
  };

  const startButtonSparks = () => {
    stopButtonSparks();
    if (!genSparksCanvas || ctx.reducedMotion) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = generarBtn.getBoundingClientRect();
    const w = Math.max(120, Math.round(rect.width));
    const h = Math.max(44, Math.round(rect.height));
    genSparksCanvas.width = Math.round(w * dpr);
    genSparksCanvas.height = Math.round(h * dpr);
    const sCtx = genSparksCanvas.getContext('2d');
    if (!sCtx) return;

    const spinnerEl = generarBtn.querySelector('.viz-gen-btn__spinner');
    const tick = () => {
      if (!state.busy) {
        stopButtonSparks();
        return;
      }
      sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sCtx.clearRect(0, 0, w, h);

      let ox = 28;
      let oy = h * 0.5;
      if (spinnerEl) {
        const bRect = generarBtn.getBoundingClientRect();
        const spRect = spinnerEl.getBoundingClientRect();
        if (spRect.width > 0) {
          ox = spRect.left - bRect.left + spRect.width * 0.5;
          oy = spRect.top - bRect.top + spRect.height * 0.5;
        }
      }

      // Electric MIG arc flash around spinner
      const pulse = 0.55 + Math.random() * 0.45;
      const glow = sCtx.createRadialGradient(ox, oy, 1, ox, oy, 22);
      glow.addColorStop(0, `rgba(255, 241, 230, ${(0.55 * pulse).toFixed(2)})`);
      glow.addColorStop(0.38, `rgba(56, 189, 248, ${(0.28 * pulse).toFixed(2)})`);
      glow.addColorStop(0.7, `rgba(255, 90, 31, ${(0.22 * pulse).toFixed(2)})`);
      glow.addColorStop(1, 'rgba(255, 90, 31, 0)');
      sCtx.fillStyle = glow;
      sCtx.beginPath();
      sCtx.arc(ox, oy, 22, 0, Math.PI * 2);
      sCtx.fill();

      // Emit 2-3 MIG sparks per frame
      const emitCount = 2 + (Math.random() > 0.5 ? 1 : 0);
      for (let i = 0; i < emitCount && sparkParticles.length < 42; i++) {
        const angle = -Math.PI * 0.45 + Math.random() * (Math.PI * 1.1);
        const speed = 1.6 + Math.random() * 3.8;
        const maxLife = 12 + Math.floor(Math.random() * 16);
        sparkParticles.push({
          x: ox,
          y: oy,
          px: ox,
          py: oy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.5,
          gravity: 0.22 + Math.random() * 0.1,
          restitution: 0.45,
          life: maxLife,
          maxLife,
          hot: Math.random() < 0.35,
        });
      }

      const alive = [];
      for (const p of sparkParticles) {
        if (stepSparkParticle(p, h - 2)) {
          const alpha = Math.max(0, p.life / p.maxLife);
          sCtx.strokeStyle = p.hot
            ? `rgba(255, 241, 230, ${alpha.toFixed(2)})`
            : `rgba(255, 90, 31, ${alpha.toFixed(2)})`;
          sCtx.lineWidth = p.hot ? 1.6 : 1.1;
          sCtx.beginPath();
          sCtx.moveTo(p.px, p.py);
          sCtx.lineTo(p.x, p.y);
          sCtx.stroke();
          alive.push(p);
        }
      }
      sparkParticles = alive;
      sparkRaf = requestAnimationFrame(tick);
    };

    sparkRaf = requestAnimationFrame(tick);
  };

  const sendLeadIfNeeded = () => {
    if (!isContactReady()) return;
    const c = getContact();
    const sig = `${c.nombre}|${c.email}|${c.telefono}`;
    if (state.leadSentSig === sig) return;
    state.leadSentSig = sig;
    const fd = new FormData();
    fd.append('nombre', c.nombre);
    fd.append('email', c.email);
    fd.append('telefono', c.telefono);
    fd.append('consentimiento', 'si');
    try {
      fetch(`${WORKER_URL}/lead`, { method: 'POST', body: fd, keepalive: true }).catch(() => {});
    } catch {
      // Fire-and-forget
    }
  };

  let contactTouched = false;

  const updateContactHint = () => {
    if (!contactHintEl) return;
    if (!contactTouched) {
      contactHintEl.textContent = '';
      return;
    }
    const check = validateContact(getContact());
    if (!check.ok) {
      contactHintEl.textContent =
        check.errores.nombre || check.errores.email || check.errores.telefono || '';
      return;
    }
    if (!consentInput.checked) {
      contactHintEl.textContent = 'Marcá la casilla de aceptación para continuar.';
      return;
    }
    contactHintEl.textContent = '';
  };

  const collapseContactToBar = () => {
    const c = getContact();
    if (contactSummary) {
      contactSummary.textContent = `${c.nombre} · ${c.email} · ${c.telefono}`;
    }
    if (stepContact) stepContact.hidden = true;
    if (contactBar) contactBar.hidden = false;
    if (stepWorkspace) stepWorkspace.hidden = false;
    state.step2Unlocked = true;
    syncControls();
  };

  on(continuarBtn, 'click', () => {
    contactTouched = true;
    const check = validateContact(getContact());
    updateContactHint();
    if (!check.ok) {
      if (check.errores.nombre) nombreInput.focus();
      else if (check.errores.email) emailInput.focus();
      else if (check.errores.telefono) telefonoInput.focus();
      return;
    }
    if (!consentInput.checked) {
      consentInput.focus();
      return;
    }
    sendLeadIfNeeded();
    collapseContactToBar();
  });

  on(editarDatosBtn, 'click', () => {
    if (stepContact) stepContact.hidden = false;
    if (contactBar) contactBar.hidden = true;
    nombreInput.focus();
  });

  const drawPreview = (draftRect = null) => {
    if (!previewCanvas || !state.baseCanvas) return;
    const pCtx = previewCanvas.getContext('2d');
    pCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
    pCtx.drawImage(state.baseCanvas, 0, 0, previewCanvas.width, previewCanvas.height);

    const active = draftRect || state.rect;
    if (active) {
      const rx = active.x * previewCanvas.width;
      const ry = active.y * previewCanvas.height;
      const rw = active.w * previewCanvas.width;
      const rh = active.h * previewCanvas.height;
      pCtx.save();
      pCtx.fillStyle = 'rgba(255, 90, 31, 0.28)';
      pCtx.strokeStyle = '#FF5A1F';
      pCtx.lineWidth = Math.max(2, Math.round(previewCanvas.width * 0.004));
      pCtx.fillRect(rx, ry, rw, rh);
      pCtx.strokeRect(rx, ry, rw, rh);
      pCtx.restore();
    }
    if (limpiarRectBtn) {
      limpiarRectBtn.hidden = !state.rect && !state.rectInvalid;
    }
  };

  const bindChipGroup = (groupEl, attr, onSelect) => {
    if (!groupEl) return;
    const handler = (e) => {
      if (state.busy) return;
      const btn = e.target.closest(`button[${attr}]`);
      if (!btn || !groupEl.contains(btn)) return;
      for (const chip of groupEl.querySelectorAll(`button[${attr}]`)) {
        const active = chip === btn;
        chip.classList.toggle('is-active', active);
        chip.setAttribute('aria-pressed', String(active));
      }
      onSelect(btn.getAttribute(attr) || '');
      syncControls();
    };
    on(groupEl, 'click', handler);
  };

  bindChipGroup(productoGroup, 'data-viz-producto', (val) => {
    state.producto = val;
  });
  bindChipGroup(terminacionGroup, 'data-viz-terminacion', (val) => {
    state.terminacion = val;
  });
  bindChipGroup(cubiertaChips, 'data-viz-cubierta', (val) => {
    state.cubierta = val;
  });

  const handleContactChange = () => {
    contactTouched = true;
    clearError();
    updateContactHint();
    syncControls();
  };

  on(nombreInput, 'input', handleContactChange);
  on(emailInput, 'input', handleContactChange);
  on(telefonoInput, 'input', handleContactChange);
  on(consentInput, 'change', handleContactChange);

  // Before/After Comparator (matching Obra Destacada)
  const setCompareSplit = (pct) => {
    if (!compareEl || !compareHandle) return;
    state.compareSplit = clampSplit(pct);
    compareEl.style.setProperty('--split', `${state.compareSplit}%`);
    compareHandle.setAttribute('aria-valuenow', String(state.compareSplit));
    compareHandle.setAttribute(
      'aria-valuetext',
      `${state.compareSplit}% foto original, ${100 - state.compareSplit}% preliminar generada con IA`
    );
    tagLeft?.classList.toggle('is-dimmed', state.compareSplit < 24);
    tagRight?.classList.toggle('is-dimmed', state.compareSplit > 76);
  };

  const applyCompareView = (mode) => {
    if (!compareEl) return;
    const resolved = mode === 'slider' && state.sliderEligible ? 'slider' : 'side';
    state.compareView = resolved;
    compareEl.classList.toggle('viz-compare--slider', resolved === 'slider');
    compareEl.classList.toggle('viz-compare--side', resolved === 'side');
    if (resolved === 'slider' && state.genAncho > 0 && state.genAlto > 0) {
      compareEl.style.aspectRatio = `${state.genAncho} / ${state.genAlto}`;
      setCompareSplit(state.compareSplit);
    } else {
      compareEl.style.removeProperty('aspect-ratio');
    }
    if (viewToggle) {
      viewToggle.hidden = !state.sliderEligible;
      for (const btn of viewToggle.querySelectorAll('button[data-viz-view]')) {
        const active = btn.getAttribute('data-viz-view') === resolved;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      }
    }
  };

  on(viewToggle, 'click', (e) => {
    const btn = e.target.closest('button[data-viz-view]');
    if (!btn) return;
    applyCompareView(btn.getAttribute('data-viz-view'));
  });

  if (compareEl && compareHandle) {
    const splitFromClientX = (clientX) => {
      const box = compareEl.getBoundingClientRect();
      if (!box.width) return;
      setCompareSplit(((clientX - box.left) / box.width) * 100);
    };

    on(compareEl, 'pointerdown', (e) => {
      if (state.compareView !== 'slider') return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      state.compareDragging = true;
      try { compareHandle.setPointerCapture?.(e.pointerId); } catch {}
      splitFromClientX(e.clientX);
    });

    on(window, 'pointermove', (e) => {
      if (!state.compareDragging) return;
      splitFromClientX(e.clientX);
    }, { passive: true });

    const stopCompareDrag = (e) => {
      if (!state.compareDragging) return;
      state.compareDragging = false;
      try { compareHandle.releasePointerCapture?.(e.pointerId); } catch {}
    };

    on(window, 'pointerup', stopCompareDrag);
    on(window, 'pointercancel', stopCompareDrag);

    on(compareHandle, 'keydown', (e) => {
      if (state.compareView !== 'slider') return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); setCompareSplit(state.compareSplit - 5); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); setCompareSplit(state.compareSplit + 5); }
      else if (e.key === 'Home') { e.preventDefault(); setCompareSplit(5); }
      else if (e.key === 'End') { e.preventDefault(); setCompareSplit(95); }
    });
  }

  on(fotoInput, 'change', async () => {
    clearError();
    setStatus('');
    const file = fotoInput.files?.[0];
    if (!file) return;

    sendLeadIfNeeded();

    if (file.size > MAX_FILE_BYTES) {
      fotoInput.value = '';
      showError('La foto pesa más de 12 MB. Elegí una más liviana.');
      syncControls();
      return;
    }

    let img;
    try {
      img = await loadImageFromBlob(file);
    } catch {
      fotoInput.value = '';
      showError('No pudimos abrir esta foto. Sacá una nueva o probá con otra imagen.');
      syncControls();
      return;
    }

    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    if (Math.max(w, h) < MIN_SIDE_PX) {
      fotoInput.value = '';
      showError('La foto es muy pequeña. Necesitamos una de al menos 512 px de lado mayor.');
      syncControls();
      return;
    }

    try {
      const mainCanvas = await renderScaledCanvas(img, MAX_SIDE_PX);
      const thumbCanvas = await renderScaledCanvas(img, THUMB_SIDE_PX);
      const fotoBlob = await encodeWithinLimit(mainCanvas, 400 * 1024, 0.85);
      const miniaturaBlob = await encodeWithinLimit(thumbCanvas, 80 * 1024, 0.8);

      state.baseCanvas = mainCanvas;
      state.fotoBlob = fotoBlob;
      state.miniaturaBlob = miniaturaBlob;
      state.ancho = mainCanvas.width;
      state.alto = mainCanvas.height;
      state.rect = null;
      state.rectInvalid = false;

      if (state.originalUrl) URL.revokeObjectURL(state.originalUrl);
      state.originalUrl = URL.createObjectURL(fotoBlob);

      if (uploadLabel) uploadLabel.textContent = 'Cambiar foto';
      if (previewEmpty) previewEmpty.hidden = true;
      if (previewCanvas && previewBox) {
        previewCanvas.width = mainCanvas.width;
        previewCanvas.height = mainCanvas.height;
        previewBox.hidden = false;
        drawPreview();
      }
      if (resultadoBox) resultadoBox.hidden = true;
      setStatus('Foto lista. Elegí las opciones y tocá "Generar imagen preliminar".');
    } catch {
      fotoInput.value = '';
      showError('No pudimos abrir esta foto. Sacá una nueva o probá con otra imagen.');
    }
    syncControls();
  });

  // Pointer-event rectangle marking (single pointer, touch-action: none only while drawing)
  const canvasPoint = (e) => {
    const box = previewCanvas.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - box.left) / (box.width || 1)));
    const y = Math.max(0, Math.min(1, (e.clientY - box.top) / (box.height || 1)));
    return { x, y };
  };

  const makeBox = (a, b) => ({
    x: Math.min(a.x, b.x),
    y: Math.min(a.y, b.y),
    w: Math.abs(b.x - a.x),
    h: Math.abs(b.y - a.y),
  });

  const endDrag = () => {
    state.activePointerId = null;
    state.dragStart = null;
    state.dragCurrent = null;
    previewCanvas?.classList.remove('is-drawing');
  };

  on(previewCanvas, 'pointerdown', (e) => {
    if (state.busy || !state.baseCanvas || state.activePointerId !== null) return;
    state.activePointerId = e.pointerId;
    state.dragStart = canvasPoint(e);
    state.dragCurrent = state.dragStart;
    previewCanvas.classList.add('is-drawing');
    try {
      previewCanvas.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture unavailable
    }
  });

  on(previewCanvas, 'pointermove', (e) => {
    if (e.pointerId !== state.activePointerId || !state.dragStart) return;
    state.dragCurrent = canvasPoint(e);
    drawPreview(makeBox(state.dragStart, state.dragCurrent));
  });

  on(previewCanvas, 'pointerup', (e) => {
    if (e.pointerId !== state.activePointerId || !state.dragStart) return;
    const raw = makeBox(state.dragStart, canvasPoint(e));
    endDrag();
    const norm = normalizeRect(raw);
    if (!norm) {
      state.rect = null;
      state.rectInvalid = true;
      showError('Marcá un área más grande para la herrería.');
    } else {
      state.rect = norm;
      state.rectInvalid = false;
      clearError();
    }
    drawPreview();
    syncControls();
  });

  on(previewCanvas, 'pointercancel', (e) => {
    if (e.pointerId !== state.activePointerId) return;
    endDrag();
    drawPreview();
  });

  on(limpiarRectBtn, 'click', () => {
    state.rect = null;
    state.rectInvalid = false;
    clearError();
    drawPreview();
    syncControls();
  });

  async function buildMarkedBlob() {
    if (!state.baseCanvas || !state.rect) return null;
    const c = document.createElement('canvas');
    c.width = state.baseCanvas.width;
    c.height = state.baseCanvas.height;
    const mCtx = c.getContext('2d');
    mCtx.drawImage(state.baseCanvas, 0, 0);
    mCtx.fillStyle = 'rgba(255, 0, 0, 0.35)';
    mCtx.fillRect(
      state.rect.x * c.width,
      state.rect.y * c.height,
      state.rect.w * c.width,
      state.rect.h * c.height
    );
    return encodeWithinLimit(c, 400 * 1024, 0.85);
  }

  on(form, 'submit', async (e) => {
    e.preventDefault();
    if (state.busy) return;
    if (!isContactReady() || !state.fotoBlob) {
      showError('Revisá el nombre, el email y el teléfono.');
      return;
    }
    if (state.rectInvalid) {
      showError('Marcá un área más grande para la herrería.');
      return;
    }

    const contact = getContact();
    const snapshot = {
      producto: state.producto,
      terminacion: state.terminacion,
      cubierta: state.producto === 'Pérgola' ? state.cubierta : '',
      nombre: contact.nombre,
    };

    state.busy = true;
    clearError();
    syncControls();
    startButtonSparks();
    setStatus('Generando tu imagen preliminar… puede tardar hasta 30 segundos.');

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const fd = new FormData();
      fd.append('nombre', contact.nombre);
      fd.append('email', contact.email);
      fd.append('telefono', contact.telefono);
      fd.append('consentimiento', 'si');
      fd.append('foto', state.fotoBlob, 'foto.jpg');
      fd.append('miniatura', state.miniaturaBlob, 'miniatura.jpg');
      fd.append('ancho', String(state.ancho));
      fd.append('alto', String(state.alto));
      fd.append('producto', snapshot.producto);
      fd.append('terminacion', snapshot.terminacion);
      fd.append('cubierta', snapshot.cubierta);

      if (state.rect) {
        const markedBlob = await buildMarkedBlob();
        if (markedBlob) {
          fd.append('foto_marcada', markedBlob, 'foto_marcada.jpg');
          fd.append('rect', JSON.stringify(state.rect));
        }
      }

      const res = await fetch(`${WORKER_URL}/visualizar`, {
        method: 'POST',
        body: fd,
        signal: controller.signal,
      });

      if (!res.ok) {
        let mensaje = 'No pudimos generar la imagen. Probá de nuevo.';
        try {
          const data = await res.json();
          if (typeof data?.mensaje === 'string' && data.mensaje.trim()) {
            mensaje = data.mensaje.trim();
          }
        } catch {
          // Fallback message
        }
        setStatus('');
        showError(mensaje, { withRetry: true });
        return;
      }

      const rawBlob = await res.blob();
      const { blob: finalBlob, width: genW, height: genH } = await composeWithLogo(rawBlob);

      if (state.resultUrl) URL.revokeObjectURL(state.resultUrl);
      state.resultBlob = finalBlob;
      state.resultUrl = URL.createObjectURL(finalBlob);
      state.genAncho = genW;
      state.genAlto = genH;
      state.lastResultMeta = snapshot;
      state.sliderEligible = shouldUseSliderComparator(state.ancho, state.alto, genW, genH);
      state.compareSplit = 50;

      if (originalImg && state.originalUrl) {
        originalImg.src = state.originalUrl;
      }
      if (resultadoImg) {
        resultadoImg.src = state.resultUrl;
        resultadoImg.alt = `Imagen preliminar generada con IA: ${snapshot.producto} con terminación ${snapshot.terminacion} en tu espacio`;
      }
      applyCompareView(state.sliderEligible ? 'slider' : 'side');
      if (resultadoBox) {
        resultadoBox.hidden = false;
        resultadoBox.scrollIntoView({ behavior: ctx.reducedMotion ? 'auto' : 'smooth', block: 'nearest' });
      }
      setStatus('Imagen preliminar lista.');
    } catch {
      setStatus('');
      showError('No pudimos generar la imagen. Probá de nuevo.', { withRetry: true });
    } finally {
      clearTimeout(timer);
      state.busy = false;
      stopButtonSparks();
      syncControls();
    }
  });

  on(descargarBtn, 'click', () => {
    if (!state.resultUrl) return;
    const a = document.createElement('a');
    a.href = state.resultUrl;
    a.download = 'herreria-loma-verde-preliminar.jpg';
    document.body.appendChild(a);
    a.click();
    a.remove();
  });

  on(reintentarBtn, 'click', () => {
    if (!previewBox) return;
    previewBox.hidden = false;
    previewCanvas?.scrollIntoView({ behavior: ctx.reducedMotion ? 'auto' : 'smooth', block: 'center' });
    setStatus('Arrastrá sobre la vista previa para marcar la zona exacta y volvé a generar.');
  });

  on(whatsappBtn, 'click', () => {
    const meta = state.lastResultMeta || {
      producto: state.producto,
      terminacion: state.terminacion,
      nombre: getContact().nombre,
    };
    const url = buildVisualizerWhatsAppUrl(meta);
    openWhatsAppUrl(url);
  });

  syncControls();

  return () => {
    stopButtonSparks();
    for (const off of listeners) off();
    if (state.originalUrl) URL.revokeObjectURL(state.originalUrl);
    if (state.resultUrl) URL.revokeObjectURL(state.resultUrl);
  };
}

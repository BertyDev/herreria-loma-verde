import { buildWhatsAppUrl } from './finishes-quote.js';

export const WORKER_URL = 'https://herrerialomaverde-visualizador.workers.dev';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TEL_ALLOWED_RE = /^[\d\s+\-()]+$/;
const MIN_RECT_RATIO = 0.05;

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

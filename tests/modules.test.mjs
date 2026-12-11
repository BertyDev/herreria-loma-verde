import test from 'node:test';
import assert from 'node:assert/strict';

import { shouldCloseDrawerOnWidth } from '../assets/js/nav-drawer.js';
import { createSparkParticles, stepSparkParticle, computeWeldCycle } from '../assets/js/hero-sparks.js';
import { computeRulerState, RULER_STOPS } from '../assets/js/scroll-ruler.js';
import { clampSplit, nextIndex } from '../assets/js/gallery-comparator.js';
import { buildWhatsAppMessage, buildWhatsAppUrl, openWhatsAppUrl } from '../assets/js/finishes-quote.js';
import { createWeldSparks } from '../assets/js/process-weld.js';
import {
  WORKER_URL,
  DEFAULT_MARK_RECT,
  normalizeRect,
  applyRectDrag,
  validateContact,
  buildVisualizerWhatsAppUrl,
  shouldUseSliderComparator,
} from '../assets/js/visualizer.js';

test('shouldCloseDrawerOnWidth closes drawer at desktop breakpoint >= 1024px', () => {
  assert.equal(shouldCloseDrawerOnWidth(390), false);
  assert.equal(shouldCloseDrawerOnWidth(1023), false);
  assert.equal(shouldCloseDrawerOnWidth(1024), true);
  assert.equal(shouldCloseDrawerOnWidth(1440), true);
});

test('createSparkParticles clamps burst count to [15, 25] with non-zero velocity and gravity', () => {
  const low = createSparkParticles(4, { x: 100, y: 50 });
  const mid = createSparkParticles(20, { x: 200, y: 80 });
  const high = createSparkParticles(99, { x: 300, y: 120 });

  assert.equal(low.length, 15);
  assert.equal(mid.length, 20);
  assert.equal(high.length, 25);

  for (const p of mid) {
    assert.equal(p.x, 200);
    assert.equal(p.y, 80);
    assert.ok(Math.hypot(p.vx, p.vy) > 0, 'spark must have velocity');
    assert.ok(p.gravity > 0, 'spark must have positive gravity');
    assert.ok(p.life > 0 && p.maxLife >= p.life);
  }
});

test('computeRulerState clamps progress to 0000..4800 MM and resolves active section cota', () => {
  const neg = computeRulerState(-0.2, RULER_STOPS);
  assert.equal(neg.mm, 0);
  assert.equal(neg.formatted, '0000 MM');
  assert.equal(neg.label, 'PLANO');

  const mid = computeRulerState(0.5, RULER_STOPS);
  assert.equal(mid.mm, 2400);
  assert.equal(mid.formatted, '2400 MM');
  assert.equal(mid.label, 'OBRAS');

  const over = computeRulerState(1.4, RULER_STOPS);
  assert.equal(over.mm, 4800);
  assert.equal(over.formatted, '4800 MM');
  assert.equal(over.label, 'COTIZADOR');
});

test('clampSplit bounds comparator slider strictly to [5, 95] with NaN fallback', () => {
  assert.equal(clampSplit(-10), 5);
  assert.equal(clampSplit(0), 5);
  assert.equal(clampSplit(42.4), 42);
  assert.equal(clampSplit(100), 95);
  assert.equal(clampSplit(Number.NaN), 48);
});

test('nextIndex wraps cleanly forward and backward across the 8 works', () => {
  assert.equal(nextIndex(7, 1, 8), 0);
  assert.equal(nextIndex(0, -1, 8), 7);
  assert.equal(nextIndex(0, 1, 1), 0);
  assert.equal(nextIndex(2, -1, 5), 1);
});

test('buildWhatsAppMessage formats readable live preview matching URL payload', () => {
  const msg = buildWhatsAppMessage({
    type: 'Pérgola / Techo de Galería',
    measures: '4m x 3m',
    finish: 'A definir con Julio',
    zone: 'Loma Verde',
    notes: 'Referencia: Pérgola Cochera',
  });
  assert.ok(msg.includes('Pérgola / Techo de Galería'));
  assert.ok(msg.includes('4m x 3m'));
  assert.ok(msg.includes('A definir con Julio'));
  assert.ok(msg.includes('Loma Verde'));
  assert.ok(msg.includes('Comentarios: Referencia: Pérgola Cochera'));
  assert.equal(
    buildWhatsAppUrl({
      type: 'Pérgola / Techo de Galería',
      measures: '4m x 3m',
      finish: 'A definir con Julio',
      zone: 'Loma Verde',
      notes: 'Referencia: Pérgola Cochera',
    }),
    `https://wa.me/5493484368634?text=${encodeURIComponent(msg)}`,
  );
});

test('buildWhatsAppUrl encodes full payload cleanly on Julio verified WhatsApp number', () => {
  const url = buildWhatsAppUrl({
    type: 'Portón / Automatización',
    measures: '3.2m x 2.1m',
    finish: 'Poliuretano Satinado (Alta Resistencia)',
    zone: 'Loma Verde, Escobar',
    notes: 'Tengo plano & fotos #1? Con urgencia\nSegunda línea',
  });
  assert.ok(url.startsWith('https://wa.me/5493484368634?text='));
  const rawQuery = url.slice('https://wa.me/5493484368634?text='.length);
  assert.doesNotMatch(rawQuery, /[&#?]/, 'special query chars must be encoded');
  const decoded = decodeURIComponent(rawQuery);
  assert.ok(decoded.includes('Portón / Automatización'));
  assert.ok(decoded.includes('3.2m x 2.1m'));
  assert.ok(decoded.includes('Poliuretano Satinado (Alta Resistencia)'));
  assert.ok(decoded.includes('Loma Verde, Escobar'));
  assert.ok(decoded.includes('Tengo plano & fotos #1? Con urgencia'));
});

test('buildWhatsAppUrl applies clean defaults for empty inputs and never emits undefined', () => {
  const url = buildWhatsAppUrl({ type: '', measures: '   ', finish: '', zone: '', notes: '   ' });
  const decoded = decodeURIComponent(url.split('?text=')[1]);
  assert.ok(decoded.includes('Herrería a medida'));
  assert.ok(decoded.includes('Necesito que midan'));
  assert.ok(decoded.includes('A definir con Julio'));
  assert.ok(decoded.includes('Escobar / Zona Norte'));
  assert.doesNotMatch(decoded, /undefined|null|Comentarios:/i);
});

test('openWhatsAppUrl avoids noopener window-feature bug and does not double-navigate current tab', () => {
  let openedArgs = null;
  const fakePopup = { opener: 'initial' };
  const fakeWin = {
    open: (...args) => { openedArgs = args; return fakePopup; },
    location: { href: 'https://example.com/' },
  };
  openWhatsAppUrl('https://wa.me/5493484368634?text=Hola', fakeWin);
  assert.deepEqual(openedArgs, ['https://wa.me/5493484368634?text=Hola', '_blank']);
  assert.equal(fakePopup.opener, null, 'must null out popup opener safely');
  assert.equal(fakeWin.location.href, 'https://example.com/', 'must NOT navigate current tab when popup opened');

  const blockedWin = {
    open: () => null,
    location: { href: 'https://example.com/' },
  };
  openWhatsAppUrl('https://wa.me/5493484368634?text=Hola', blockedWin);
  assert.equal(blockedWin.location.href, 'https://wa.me/5493484368634?text=Hola', 'must fallback when popup blocked');
});

test('computeWeldCycle alternates 1.4s active MIG weld burst and 1.6s pause', () => {
  const start = computeWeldCycle(200);
  assert.equal(start.active, true);
  assert.ok(start.intensity > 0 && start.intensity <= 1);

  const pause = computeWeldCycle(1800);
  assert.equal(pause.active, false);
  assert.equal(pause.intensity, 0);

  const secondBurst = computeWeldCycle(3300);
  assert.equal(secondBurst.active, true);
  assert.ok(secondBurst.intensity > 0);
});

test('stepSparkParticle applies gravity and bounces off floorY with damped upward velocity', () => {
  const p = { x: 100, y: 198, vx: -3, vy: 5, gravity: 0.3, life: 20, maxLife: 20, restitution: 0.45, hot: false };
  const alive = stepSparkParticle(p, 200);
  assert.equal(alive, true);
  assert.equal(p.y, 200, 'spark should clamp at floorY on impact');
  assert.ok(p.vy < 0, 'vertical velocity must reflect upward on floor bounce');
  assert.ok(Math.abs(p.vy) < 5.3, 'bounce velocity must be damped');
  assert.equal(p.life, 19);
});

test('createWeldSparks spawns clamped vertical-seam MIG sparks with gravity and boost', () => {
  const normal = createWeldSparks(12, { x: 22, y: 180 });
  const boosted = createWeldSparks(99, { x: 22, y: 360 }, { boost: 1.2 });

  assert.equal(normal.length, 12);
  assert.equal(boosted.length, 30, 'count should clamp safely at 30');
  for (const p of normal) {
    assert.equal(p.x, 22);
    assert.equal(p.y, 180);
    assert.ok(Math.hypot(p.vx, p.vy) > 0);
    assert.ok(p.gravity > 0);
    assert.ok(p.life > 0 && p.maxLife === p.life);
  }
});

test('normalizeRect clamps to image bounds and rejects rectangles below 5% or non-positive', () => {
  assert.deepEqual(normalizeRect({ x: 0.1, y: 0.1, w: 0.5, h: 0.5 }), {
    x: 0.1,
    y: 0.1,
    w: 0.5,
    h: 0.5,
  });
  const clamped = normalizeRect({ x: 0.8, y: 0.5, w: 0.5, h: 0.2 });
  assert.ok(clamped !== null);
  assert.ok(Math.abs(clamped.w - 0.2) < 1e-9);
  assert.equal(normalizeRect({ x: 0.1, y: 0.1, w: 0.04, h: 0.5 }), null);
  assert.equal(normalizeRect({ x: 0.1, y: 0.1, w: 0.5, h: 0.04 }), null);
  assert.equal(normalizeRect({ x: 0.1, y: 0.1, w: -0.2, h: 0.5 }), null);
  assert.equal(normalizeRect({ x: 0.1, y: 0.1, w: 0.5, h: -0.2 }), null);
});

test('validateContact validates nombre, email and telefono with same rules as Worker', () => {
  assert.deepEqual(
    validateContact({ nombre: 'Ana Ruiz', email: 'ana@example.com', telefono: '+54 9 3484 368634' }),
    { ok: true, errores: {} },
  );
  const badName = validateContact({ nombre: 'A', email: 'ana@example.com', telefono: '+54 9 3484 368634' });
  assert.equal(badName.ok, false);
  assert.ok(badName.errores.nombre);

  const badEmail = validateContact({ nombre: 'Ana Ruiz', email: 'anaexample.com', telefono: '+54 9 3484 368634' });
  assert.equal(badEmail.ok, false);
  assert.ok(badEmail.errores.email);

  const badTelLetters = validateContact({ nombre: 'Ana Ruiz', email: 'ana@example.com', telefono: '3484-abc-123' });
  assert.equal(badTelLetters.ok, false);
  assert.ok(badTelLetters.errores.telefono);

  const badTelShort = validateContact({ nombre: 'Ana Ruiz', email: 'ana@example.com', telefono: '12345' });
  assert.equal(badTelShort.ok, false);
  assert.ok(badTelShort.errores.telefono);
});

test('buildVisualizerWhatsAppUrl builds Julio wa.me URL with product, finish and name but never email or phone', () => {
  assert.match(WORKER_URL, /^https:\/\//);
  const url = buildVisualizerWhatsAppUrl({
    producto: 'Pérgola',
    terminacion: 'Negro Mate (Antióxido + Sintético)',
    nombre: 'Ana Ruiz',
    email: 'ana@example.com',
    telefono: '+54 9 3484 368634',
  });
  assert.ok(url.startsWith('https://wa.me/5493484368634?text='));
  const decoded = decodeURIComponent(url.slice('https://wa.me/5493484368634?text='.length));
  assert.ok(decoded.includes('Pérgola'));
  assert.ok(decoded.includes('Negro Mate (Antióxido + Sintético)'));
  assert.ok(decoded.includes('Ana Ruiz'));
  assert.ok(!decoded.includes('ana@example.com'));
  assert.ok(!decoded.includes('3484 368634'));
});

test('shouldUseSliderComparator enables slider when aspect ratios match within 5% and falls back otherwise', () => {
  assert.equal(shouldUseSliderComparator(1024, 768, 1200, 896), true);
  assert.equal(shouldUseSliderComparator(768, 1024, 896, 1200), true);
  assert.equal(shouldUseSliderComparator(1000, 1000, 1024, 1024), true);
  assert.equal(shouldUseSliderComparator(1024, 460, 1024, 576), false);
  assert.equal(shouldUseSliderComparator(0, 768, 1200, 896), false);
});

test('applyRectDrag moves and resizes 4-corner box within [0,1] respecting 5% minimum', () => {
  assert.deepEqual(DEFAULT_MARK_RECT, { x: 0.25, y: 0.275, w: 0.5, h: 0.45 });

  // Move clamped to right/bottom edge
  const moved = applyRectDrag({ x: 0.25, y: 0.25, w: 0.5, h: 0.5 }, 'move', 0.4, 0.4);
  assert.ok(Math.abs(moved.x - 0.5) < 1e-9);
  assert.ok(Math.abs(moved.y - 0.5) < 1e-9);
  assert.equal(moved.w, 0.5);
  assert.equal(moved.h, 0.5);

  // Resize NW corner clamped to minimum 5% width/height
  const nwMin = applyRectDrag({ x: 0.2, y: 0.2, w: 0.3, h: 0.3 }, 'nw', 0.4, 0.4);
  assert.ok(Math.abs(nwMin.x - 0.45) < 1e-9);
  assert.ok(Math.abs(nwMin.y - 0.45) < 1e-9);
  assert.ok(Math.abs(nwMin.w - 0.05) < 1e-9);
  assert.ok(Math.abs(nwMin.h - 0.05) < 1e-9);

  // Resize SE corner clamped to image edge 1.0
  const seMax = applyRectDrag({ x: 0.2, y: 0.2, w: 0.5, h: 0.5 }, 'se', 0.5, 0.5);
  assert.ok(Math.abs(seMax.w - 0.8) < 1e-9);
  assert.ok(Math.abs(seMax.h - 0.8) < 1e-9);
});

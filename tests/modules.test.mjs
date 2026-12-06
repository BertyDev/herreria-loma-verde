import test from 'node:test';
import assert from 'node:assert/strict';

import { shouldCloseDrawerOnWidth } from '../assets/js/nav-drawer.js';
import { createSparkParticles } from '../assets/js/hero-sparks.js';
import { computeRulerState, RULER_STOPS } from '../assets/js/scroll-ruler.js';
import { clampSplit, filterWorks, nextIndex } from '../assets/js/gallery-comparator.js';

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

test('filterWorks filters all 5 gallery tabs and falls back safely for unknown categories', () => {
  const sample = [
    { id: 1, category: 'techos' },
    { id: 2, category: 'portones' },
    { id: 3, category: 'diseno' },
    { id: 4, category: 'diseno' },
    { id: 5, category: 'cerramientos' },
    { id: 6, category: 'cerramientos' },
    { id: 7, category: 'cerramientos' },
    { id: 8, category: 'diseno' },
    { id: 9, category: 'techos' },
  ];
  assert.equal(filterWorks('all', sample).length, 9);
  assert.equal(filterWorks('portones', sample).length, 1);
  assert.equal(filterWorks('cerramientos', sample).length, 3);
  assert.equal(filterWorks('techos', sample).length, 2);
  assert.equal(filterWorks('diseno', sample).length, 3);
  assert.equal(filterWorks('inexistente', sample).length, 9);
});

test('nextIndex wraps cleanly forward and backward across filtered works', () => {
  assert.equal(nextIndex(8, 1, 9), 0);
  assert.equal(nextIndex(0, -1, 9), 8);
  assert.equal(nextIndex(0, 1, 1), 0);
  assert.equal(nextIndex(2, -1, 5), 1);
});

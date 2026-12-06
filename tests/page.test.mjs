import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const at = (p) => new URL(`../${p}`, import.meta.url);
const read = (p) => readFileSync(at(p), 'utf8');
const exists = (p) => existsSync(at(p));

const pngSize = (p) => {
  const b = readFileSync(at(p));
  assert.equal(b.toString('ascii', 1, 4), 'PNG', `${p} must be PNG`);
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
};

const jpegSize = (p) => {
  const b = readFileSync(at(p));
  assert.equal(b[0], 0xff, `${p} must be JPEG`);
  assert.equal(b[1], 0xd8, `${p} must be JPEG`);
  let i = 2;
  while (i < b.length) {
    if (b[i] !== 0xff) break;
    const marker = b[i + 1];
    const len = b.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    }
    i += 2 + len;
  }
  return assert.fail(`Could not parse JPEG dimensions for ${p}`);
};

const webpSize = (p) => {
  const b = readFileSync(at(p));
  assert.equal(b.toString('ascii', 0, 4), 'RIFF', `${p} must be RIFF`);
  assert.equal(b.toString('ascii', 8, 12), 'WEBP', `${p} must be WEBP`);
  const chunk = b.toString('ascii', 12, 16);
  if (chunk === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (chunk === 'VP8L') {
    const bits = b.readUInt32LE(21);
    return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1];
  }
  if (chunk === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  return assert.fail(`unknown WebP chunk ${chunk} in ${p}`);
};

const OBRAS = [
  ['obra-01-techo-loma-verde', 1080],
  ['obra-02-porton-metal-desplegado', 840],
  ['obra-03-mesa-base-geometrica', 960],
  ['obra-04-biblioteca-hierro-madera', 1080],
  ['obra-05-galeria-obra-loma-verde', 720],
  ['obra-06-ventanal-hierro-repartido', 768],
  ['obra-07-puerta-vidrio-repartido', 749],
  ['obra-08-vitral-hierro-artistico', 749],
  ['obra-09-techo-detalle-correas', 918],
];

test('legacy kit and Wikimedia stock files are removed', () => {
  const removed = [
    'assets/system.css',
    'assets/system.js',
    'assets/backgrounds',
    'assets/layout',
    'assets/moments',
    'assets/motion',
    'assets/ui',
    'assets/icons',
    'assets/css/brand.css',
    'assets/css/site.css',
    'assets/img/standins.json',
    'assets/img/credits.json',
    'creditos.html',
  ];
  for (const p of removed) assert.ok(!exists(p), `${p} should be deleted`);
  const imgFiles = readdirSync(at('assets/img'));
  const stockLeft = imgFiles.filter((f) => /^photo-f\d/.test(f));
  assert.deepEqual(stockLeft, [], `stock photos left behind: ${stockLeft.join(', ')}`);
});

test('brand logos, favicons, nojekyll and robots.txt stay intact', () => {
  assert.deepEqual(pngSize('assets/img/logo-monograma.png'), [512, 512]);
  assert.deepEqual(pngSize('assets/img/favicon-32.png'), [32, 32]);
  assert.deepEqual(pngSize('assets/img/favicon-192.png'), [192, 192]);
  assert.deepEqual(pngSize('assets/img/apple-touch-icon-180.png'), [180, 180]);
  assert.ok(exists('assets/img/logo-completo.png'));
  assert.ok(exists('assets/img/favicon.ico'));
  assert.ok(exists('.nojekyll'));
  assert.equal(read('robots.txt').replace(/\r\n/g, '\n').trim(), 'User-agent: *\nDisallow: /');
});

test('local GSAP vendor files exist and fit budget under 45 KB gzipped', () => {
  for (const p of ['assets/vendor/gsap.min.js', 'assets/vendor/ScrollTrigger.min.js']) {
    assert.ok(exists(p), `${p} missing`);
    assert.ok(readFileSync(at(p)).length > 5000, `${p} looks empty`);
  }
  const combined = Buffer.concat([
    readFileSync(at('assets/vendor/gsap.min.js')),
    readFileSync(at('assets/vendor/ScrollTrigger.min.js')),
  ]);
  const gzBytes = gzipSync(combined, { level: 9 }).length;
  assert.ok(gzBytes < 45 * 1024, `vendor GSAP gzipped ${gzBytes} bytes exceeds 45 KB`);
});

test('nine real WebP works exist with 480w variants, porton privacy crop and 1200x630 share image', () => {
  for (const [slug, expectedFull] of OBRAS) {
    const fullPath = `assets/img/obras/${slug}.webp`;
    const smallPath = `assets/img/obras/${slug}-480.webp`;
    assert.ok(exists(fullPath), `${fullPath} missing`);
    assert.ok(exists(smallPath), `${smallPath} missing`);
    const [fw, fh] = webpSize(fullPath);
    const [sw, sh] = webpSize(smallPath);
    assert.equal(fw, fh, `${fullPath} should be 1:1 (${fw}x${fh})`);
    assert.equal(fw, expectedFull, `${fullPath} expected ${expectedFull}px, got ${fw}px`);
    assert.deepEqual([sw, sh], [480, 480], `${smallPath} expected 480x480, got ${sw}x${sh}`);
  }
  assert.deepEqual(jpegSize('assets/share.jpg'), [1200, 630]);
});

const CSS_FILES = [
  'assets/css/tokens.css',
  'assets/css/base.css',
  'assets/css/layout.css',
  'assets/css/sections.css',
  'assets/css/effects.css',
];

test('design tokens match Spec §3 verbatim', () => {
  const css = read('assets/css/tokens.css');
  const required = [
    '--bg-canvas: #0D0F12',
    '--bg-surface: #151920',
    '--bg-surface-elevated: #1D222B',
    '--bg-blueprint-grid: rgba(148, 163, 184, 0.06)',
    '--border-subtle: #262C36',
    '--border-strong: #3B4454',
    '--border-blueprint: rgba(56, 189, 248, 0.22)',
    '--text-primary: #F1F5F9',
    '--text-secondary: #94A3B8',
    '--text-muted: #64748B',
    '--accent-forge: #FF5A1F',
    '--accent-forge-hot: #FFF1E6',
    '--accent-forge-hover: #FF7440',
    '--accent-forge-cool: #7F1D1D',
    '--accent-arc: #38BDF8',
    '--accent-whatsapp: #25D366',
    "'Barlow Condensed'",
    "'Inter'",
    "'JetBrains Mono'",
  ];
  for (const token of required) assert.ok(css.includes(token), `missing token ${token}`);
});

test('all 5 stylesheets exist and enforce WCAG AA, safe no-JS visibility and reduced-motion', () => {
  for (const f of CSS_FILES) assert.ok(exists(f), `${f} missing`);
  const base = read('assets/css/base.css');
  const layout = read('assets/css/layout.css');
  const sections = read('assets/css/sections.css');
  const effects = read('assets/css/effects.css');

  // Metal physics keyframes and reduced-motion override
  assert.match(effects, /@keyframes\s+forge-heat/);
  assert.match(effects, /@keyframes\s+forge-cool/);
  assert.match(effects, /@keyframes\s+mech-impact/);
  assert.match(effects, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  assert.match(effects, /\.is-stamped/);
  assert.match(effects, /--mouse-x/);

  // WCAG AA contrast: dark text (#0D0F12 / var(--bg-canvas)) on forge accent buttons
  assert.match(base, /\.btn--forge[\s\S]*?color:\s*var\(--bg-canvas\)/);
  assert.doesNotMatch(base, /\.btn--forge\s*\{[^}]*color:\s*(#fff|#ffffff|white|var\(--text-primary\))/i);
  assert.match(effects, /\.btn--seal[\s\S]*?color:\s*var\(--bg-canvas\)/);

  // Scroll ruler hidden below 1280px
  assert.match(layout, /@media\s*\(min-width:\s*1280px\)[\s\S]*?\.scroll-ruler/);

  // Safe no-JS visibility: content sections/cards must not use opacity: 0 outside html.js-gsap
  const contentCss = `${base}\n${sections}`;
  for (const m of contentCss.matchAll(/([^{}]+)\{[^}]*opacity\s*:\s*0\b[^}]*\}/g)) {
    const sel = m[1].trim();
    const allowed = /js-gsap|rivet|wa-fab|tooltip|gate-|backdrop|hero__arc|canvas|::before|::after/i.test(sel);
    assert.ok(allowed, `unsafe opacity: 0 on content selector without html.js-gsap guard: ${sel}`);
  }
});

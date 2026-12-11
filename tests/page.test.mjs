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
  ['obra-01-pergola-galeria-loma-verde', 1024],
  ['obra-02-porton-metal-desplegado', 1024],
  ['obra-03-mesa-base-geometrica', 1024],
  ['obra-04-biblioteca-hierro-madera', 1024],
  ['obra-05-galeria-obra-loma-verde', 1024],
  ['obra-06-ventanal-hierro-repartido', 1024],
  ['obra-07-cerco-pileta-escobar', 1024],
  ['obra-08-parrilla-quincho-hierro', 1024],
  ['obra-09-pergola-cochera-country', 1024],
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

test('brand logos, favicons, nojekyll, public robots.txt and sitemap.xml stay intact', () => {
  assert.deepEqual(pngSize('assets/img/logo-monograma.png'), [512, 512]);
  assert.deepEqual(pngSize('assets/img/favicon-32.png'), [32, 32]);
  assert.deepEqual(pngSize('assets/img/favicon-192.png'), [192, 192]);
  assert.deepEqual(pngSize('assets/img/apple-touch-icon-180.png'), [180, 180]);
  assert.ok(exists('assets/img/logo-completo.png'));
  assert.ok(exists('assets/img/favicon.ico'));
  assert.ok(exists('.nojekyll'));
  const robots = read('robots.txt').replace(/\r\n/g, '\n');
  assert.match(robots, /User-agent:\s*\*\nAllow:\s*\//);
  assert.doesNotMatch(robots, /^Disallow:\s*\/$/m, 'robots.txt must not block root crawling');
  assert.match(robots, /Sitemap:\s*https:\/\/herrerialomaverde\.com\.ar\/sitemap\.xml/);
  assert.ok(exists('sitemap.xml'), 'sitemap.xml missing');
  const sitemap = read('sitemap.xml');
  assert.match(sitemap, /<loc>https:\/\/herrerialomaverde\.com\.ar\/<\/loc>/);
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
  assert.ok(readFileSync(at('assets/share.jpg')).length < 300 * 1024, 'share.jpg must stay under WhatsApp 300 KB OG limit');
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
  for (const m of contentCss.matchAll(/([^{}]+)\{[^}]*opacity\s*:\s*0(?!\.\d)\b[^}]*\}/g)) {
    const sel = m[1].trim();
    const allowed = /js-gsap|rivet|wa-fab|tooltip|gate-|backdrop|hero__arc|canvas|is-dimmed|::before|::after/i.test(sel);
    assert.ok(allowed, `unsafe opacity: 0 on content selector without html.js-gsap guard: ${sel}`);
  }
});

const html = () => read('index.html');
const plainText = (s) => s
  .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&amp;/g, '&')
  .replace(/&nbsp;/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();

test('head carries approved production domain metadata, canonical, fonts and valid JSON-LD', () => {
  const doc = html();
  assert.match(doc, /<html lang="es">/);
  assert.match(doc, /<title>Herrería Loma Verde \| Herrería de Obra y Diseño en Escobar<\/title>/);
  assert.match(doc, /<meta name="theme-color" content="#0D0F12">/i);
  assert.doesNotMatch(doc, /noindex/i, 'production domain must be indexable');
  assert.doesNotMatch(doc, /github\.io/i, 'legacy github.io URL must not remain in index.html');
  assert.match(doc, /<meta name="robots" content="index, follow, max-image-preview:large">/);
  assert.match(doc, /<link rel="canonical" href="https:\/\/herrerialomaverde\.com\.ar\/">/);
  assert.match(doc, /<meta property="og:url" content="https:\/\/herrerialomaverde\.com\.ar\/">/);
  assert.match(doc, /<meta property="og:image" content="https:\/\/herrerialomaverde\.com\.ar\/assets\/share\.jpg">/);
  assert.match(doc, /<meta property="og:image:secure_url" content="https:\/\/herrerialomaverde\.com\.ar\/assets\/share\.jpg">/);
  assert.match(doc, /<meta property="og:image:width" content="1200">/);
  assert.match(doc, /<meta property="og:image:height" content="630">/);
  assert.match(doc, /<meta name="twitter:image" content="https:\/\/herrerialomaverde\.com\.ar\/assets\/share\.jpg">/);
  for (const font of ['barlow-condensed-700', 'barlow-condensed-800', 'inter-latin', 'jetbrains-mono-500']) {
    assert.match(doc, new RegExp(`<link rel="preload" as="font" type="font/woff2" crossorigin href="assets/fonts/${font}\\.woff2">`));
  }
  for (const f of CSS_FILES) assert.ok(doc.includes(f), `missing stylesheet link ${f}`);
  assert.match(doc, /assets\/vendor\/gsap\.min\.js/);
  assert.match(doc, /assets\/vendor\/ScrollTrigger\.min\.js/);
  assert.match(doc, /assets\/js\/main\.js/);

  const ldBlocks = [...doc.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  assert.equal(ldBlocks.length, 1);
  const graph = JSON.parse(ldBlocks[0][1])['@graph'];
  const biz = graph.find((x) => x['@type'] === 'HomeAndConstructionBusiness');
  assert.equal(biz.address.streetAddress, 'Los Tilos 686');
  assert.equal(biz.url, 'https://herrerialomaverde.com.ar/');
  assert.equal(biz.image, 'https://herrerialomaverde.com.ar/assets/share.jpg');
  assert.equal(biz.logo, 'https://herrerialomaverde.com.ar/assets/img/logo-monograma.png');
  assert.equal(biz.telephone, '+54 3484 368634');
  assert.equal(biz.openingHoursSpecification[0].opens, '07:00');
  assert.equal(biz.openingHoursSpecification[0].closes, '19:00');
  assert.ok(biz.sameAs.includes('https://www.instagram.com/herrerialomaverde/'));
  assert.ok(biz.sameAs.includes('https://maps.app.goo.gl/9cy97r3jextHqtVn6'));
  const faq = graph.find((x) => x['@type'] === 'FAQPage');
  assert.equal(faq.mainEntity.length, 5);
  assert.doesNotMatch(doc, /aggregateRating|"Review"/);
});

test('verified Julio facts are present and forbidden claims or stock are completely absent', () => {
  const doc = html();
  const txt = plainText(doc);
  const required = [
    'HIERRO A MEDIDA. ESTRUCTURAS QUE DURAN.',
    'VISITA SIN CARGO (HASTA 20 KM)',
    'SOLDADURA MIG / ELECTRODO',
    'PRESUPUESTO EN 24 HS',
    '+15 AÑOS',
    '24 HS',
    '20 KM',
    '5.0',
    'Valentin Nosiglia',
    'Excelentes trabajos el que hace Julio. Persona responsable, me entregó en tiempo y forma. Gracias.',
    'Carolina Rolon',
    'Excelente Julio. Muy responsable y súper prolijo.',
    'Pablo',
    'Muy buena herrería en Escobar. La mejor de la zona.',
    'Los Tilos 686',
    '03484-368634',
    'Pérgolas y Techos de Galería',
    'Cerco Perimetral de Pileta',
    'Frente de Parrilla y Bajoparrilla',
    'Parrillas a Medida',
    'Soldaduras y Reparaciones',
    'Portones y Automatización',
  ];
  for (const s of required) assert.ok(txt.includes(s), `missing required copy: ${s}`);

  // Forbidden terms & legacy stock guard
  assert.doesNotMatch(doc, /epoxi/i, 'must never mention epoxi');
  assert.doesNotMatch(txt, /\+300\s*obras/i, 'must not invent +300 obras');
  assert.doesNotMatch(doc, /wikimedia/i, 'must not mention Wikimedia');
  assert.doesNotMatch(doc, /viviendas\s+modulares/i, 'discontinued service must not appear');
  assert.doesNotMatch(doc, /photo-f\d/i, 'legacy stock filename found');
  assert.doesNotMatch(doc, /creditos\.html/i, 'legacy credits page link found');
  assert.doesNotMatch(doc, /398634/, 'wrong phone number 398634 must not appear');
});

test('nine real works, bespoke comparator blueprint SVG and four non-epoxy finishes exist', () => {
  const doc = html();
  assert.match(doc, /id="comparator"/);
  assert.match(doc, /id="comparator-handle"[^>]*role="slider"[^>]*aria-valuemin="5"[^>]*aria-valuemax="95"/);
  assert.match(doc, /<svg[^>]*class="comparator__svg"[^>]*viewBox="0 0 1000 1000"/);
  assert.match(doc, /src="assets\/img\/obras\/obra-01-pergola-galeria-loma-verde\.webp"[^>]*loading="lazy"/);
  assert.doesNotMatch(doc, /obra-01-pergola-galeria-loma-verde\.webp[^>]*fetchpriority="high"/);

  const cards = [...doc.matchAll(/<button[^>]*class="work-card[^"]*"[^>]*>/g)];
  assert.equal(cards.length, 8, `expected 8 showcase slides, got ${cards.length}`);
  for (const [slug] of OBRAS) {
    assert.ok(doc.includes(`assets/img/obras/${slug}.webp`), `missing full webp ${slug}`);
    assert.ok(doc.includes(`assets/img/obras/${slug}-480.webp`), `missing 480w webp ${slug}`);
  }
  const lazyGalleryImgs = [...doc.matchAll(/class="work-card__media"[\s\S]*?<img[^>]+loading="lazy"/g)];
  assert.equal(lazyGalleryImgs.length, 8);

  for (const finish of ['Negro Mate', 'Poliuretano Satinado', 'Gris Grafito Forja', 'Sintético Semimate']) {
    assert.ok(plainText(doc).includes(finish), `missing finish swatch ${finish}`);
  }
});

test('navigation, landmarks, internal anchors, overlays and WhatsApp links are valid', () => {
  const doc = html();
  assert.match(doc, /<a class="skip-link" href="#contenido">Saltar al contenido<\/a>/);
  assert.match(doc, /<main id="contenido">/);
  assert.equal((doc.match(/<h1\b/g) ?? []).length, 1);
  assert.match(doc, /id="mobile-gate"[^>]*role="dialog"[^>]*aria-modal="true"/);
  assert.match(doc, /id="work-lightbox"[^>]*role="dialog"[^>]*aria-modal="true"/);
  assert.match(doc, /id="scroll-ruler"[^>]*aria-hidden="true"/);

  const ids = new Set([...doc.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  for (const m of doc.matchAll(/href="#([^"]+)"/g)) {
    assert.ok(ids.has(m[1]), `broken internal anchor #${m[1]}`);
  }
  const waLinks = [...doc.matchAll(/href="(https:\/\/wa\.me\/[^"]+)"/g)].map((m) => m[1]);
  assert.ok(waLinks.length >= 4, 'expected at least 4 WhatsApp links');
  for (const link of waLinks) {
    assert.match(link, /^https:\/\/wa\.me\/5493484368634\?text=/, `wrong WhatsApp number in ${link}`);
  }
});

test('all 9 ES modules exist and total JS bundle stays under 80 KB gzipped', () => {
  const modules = [
    'assets/js/main.js',
    'assets/js/nav-drawer.js',
    'assets/js/hero-sparks.js',
    'assets/js/services-fx.js',
    'assets/js/gallery-comparator.js',
    'assets/js/process-weld.js',
    'assets/js/scroll-ruler.js',
    'assets/js/finishes-quote.js',
    'assets/js/visualizer.js',
  ];
  const allJs = ['assets/vendor/gsap.min.js', 'assets/vendor/ScrollTrigger.min.js', ...modules];
  for (const p of allJs) assert.ok(exists(p), `${p} missing`);
  const combined = Buffer.concat(allJs.map((p) => readFileSync(at(p))));
  const gzBytes = gzipSync(combined, { level: 9 }).length;
  assert.ok(gzBytes < 80 * 1024, `total JS gzipped ${gzBytes} bytes exceeds 80 KB budget`);

  assert.match(read('assets/js/main.js'), /initVisualizer\(ctx\)/);
  assert.match(read('assets/js/scroll-ruler.js'), /\['visualizador',\s*'VISUALIZADOR'\]/);
});

test('review fixes: scroll lock targets html, overlays guard rAF and trap focus, tabs support ARIA keyboard, and WCAG placeholder passes AA', () => {
  const layout = read('assets/css/layout.css');
  const sections = read('assets/css/sections.css');
  const doc = html();
  const navJs = read('assets/js/nav-drawer.js');
  const galJs = read('assets/js/gallery-comparator.js');
  const quoteJs = read('assets/js/finishes-quote.js');

  // 1. Viewport scroll lock works alongside html { overflow-x: clip }
  assert.match(layout, /html\.is-locked/);
  assert.match(navJs, /documentElement\.classList\.(add|remove|toggle)\('is-locked'/);
  assert.match(galJs, /documentElement\.classList\.(add|remove|toggle)\('is-locked'/);

  // 2. rAF open/close deadlock guard + focus trap fallback + background inert
  assert.match(navJs, /if\s*\(!isOpen\)\s*return/);
  assert.match(galJs, /if\s*\(!open\)\s*return/);
  assert.match(navJs, /!overlay\.contains\(document\.activeElement\)/);
  assert.match(galJs, /!lightbox\.contains\(document\.activeElement\)/);

  // 3. Manual works showcase: 8 slides, keyboard arrows, live status
  assert.match(doc, /id="works-showcase"[^>]*aria-roledescription="carrusel"/);
  assert.match(doc, /id="works-track"/);
  assert.match(doc, /id="showcase-status"[^>]*aria-live="polite"/);
  assert.match(galJs, /ArrowRight/);

  // 4. Quote form avoids window.open(..., 'noopener') double navigation + FAB hides on footer + landmark
  assert.doesNotMatch(quoteJs, /window\.open\([^)]*noopener/);
  assert.match(doc, /id="wa-fab"[^>]*role="region"/);
  assert.match(quoteJs, /site-footer/);

  // 5. Comparator 1:1 lock (no desktop max-height mismatch), clipped pane label, WCAG placeholder, drawer 06
  assert.doesNotMatch(sections, /\.comparator\s*\{[^}]*max-height:\s*640px/);
  assert.doesNotMatch(sections, /\.field__input::placeholder\s*\{[^}]*var\(--text-muted\)/);
  assert.match(doc, /Cotizador rápido<span>07<\/span>/);
  assert.doesNotMatch(doc, /y="42"[^>]*>CHAPA ACANALADA/);

  // 6. Desktop WhatsApp tooltip reveals on hover/focus-within (never obscures text while scrolling), mobile hero CTAs full width
  assert.match(layout, /\.wa-fab:hover\s+\.wa-fab__tooltip/);
  assert.match(layout, /\.wa-fab:focus-within\s+\.wa-fab__tooltip/);
  assert.match(sections, /@media\s*\(max-width:\s*639px\)\s*\{[\s\S]*?\.hero__actions\s+\.btn\s*\{[^}]*width:\s*100%/);
});

test('opinions section includes the verified Google write-review link and evergreen Maps label', () => {
  const doc = html();
  const txt = plainText(doc);
  assert.ok(txt.includes('Ver opiniones en Google Maps'), 'expected evergreen Maps reviews link label');
  assert.doesNotMatch(txt, /\b4 opiniones\b/i, 'must not hardcode small review count');
  assert.match(
    doc,
    /id="opiniones"[\s\S]*?href="https:\/\/search\.google\.com\/local\/writereview\?placeid=ChIJw0psLQBhu5URCBR-dVSWZ3o"[^>]*target="_blank"[^>]*rel="noopener"/,
  );
});

test('footer includes the BertyDev credit link to LinkedIn', () => {
  const doc = html();
  assert.match(
    doc,
    /<footer class="site-footer">[\s\S]*?Desarrollado por\s*<a[^>]*href="https:\/\/www\.linkedin\.com\/in\/bertydev\/"[^>]*target="_blank"[^>]*rel="noopener"[^>]*>BertyDev(?:<span class="sr-only">[^<]*<\/span>)?<\/a>[\s\S]*?<\/footer>/,
  );
});

test('hero includes optimized decorative welder WebP inside hero__frame with high fetch priority', () => {
  assert.ok(exists('assets/img/hero-welder.webp'), 'assets/img/hero-welder.webp missing');
  const [w, h] = webpSize('assets/img/hero-welder.webp');
  assert.equal(w, 660);
  assert.equal(h, 570);
  assert.ok(readFileSync(at('assets/img/hero-welder.webp')).length < 80 * 1024, 'hero-welder.webp should stay under 80 KB');
  const doc = html();
  assert.match(
    doc,
    /class="hero__frame"[\s\S]*?id="hero-welder"[^>]*>[\s\S]*?<img[^>]*src="assets\/img\/hero-welder\.webp"[^>]*loading="eager"[^>]*fetchpriority="high"/,
  );
});

test('every local assets/ path referenced in index.html exists on disk (zero stale 404s)', () => {
  const doc = html();
  const refs = new Set();
  for (const m of doc.matchAll(/(?:src|href|data-full)="(assets\/[^"]+)"/g)) {
    refs.add(m[1]);
  }
  for (const m of doc.matchAll(/srcset="([^"]+)"/g)) {
    for (const part of m[1].split(',')) {
      const p = part.trim().split(/\s+/)[0];
      if (p.startsWith('assets/')) refs.add(p);
    }
  }
  assert.ok(refs.size >= 25, `expected >= 25 local asset references, got ${refs.size}`);
  for (const p of refs) {
    assert.ok(exists(p), `broken local asset reference in index.html: ${p}`);
  }
});

test('methodology section includes live MIG welding sparks canvas inside process-track', () => {
  const doc = html();
  assert.match(doc, /id="process-track"[\s\S]*?<canvas[^>]*id="process-sparks-canvas"[^>]*aria-hidden="true"/);
});

test('critique polish fixes: conversion CTAs, live WhatsApp preview, balanced tabs, a11y and clean markup', () => {
  const doc = html();
  const effects = read('assets/css/effects.css');
  const navJs = read('assets/js/nav-drawer.js');
  const galJs = read('assets/js/gallery-comparator.js');
  const quoteJs = read('assets/js/finishes-quote.js');

  // Zero inline style attributes in index.html
  assert.doesNotMatch(doc, /\sstyle="[^"]*"/i, 'index.html should use CSS utility classes instead of inline styles');

  // Desktop submit CTA stays high-contrast forge accent at rest
  assert.match(effects, /\.btn--seal\s*\{[^}]*background:\s*var\(--accent-forge\)/);

  // All 6 service cards carry actionable preselect CTAs
  const serviceCtas = [...doc.matchAll(/data-preselect-service="[^"]+"/g)];
  assert.equal(serviceCtas.length, 6, `expected 6 service CTAs, got ${serviceCtas.length}`);

  // Comparator handle aria-valuetext + unclipped tags outside blueprint
  assert.match(doc, /id="comparator-handle"[^>]*aria-valuetext=/);
  assert.match(doc, /id="comparator-tag-left"/);
  assert.match(doc, /id="comparator-tag-right"/);

  // 8-slide manual showcase + 8-thumb index + live status region
  const showcaseSlides = [...doc.matchAll(/class="work-card fx-thermal"/g)];
  assert.equal(showcaseSlides.length, 8);
  const showcaseThumbs = [...doc.matchAll(/data-showcase-thumb="\d+"/g)];
  assert.equal(showcaseThumbs.length, 8);
  assert.match(doc, /id="showcase-status"[^>]*aria-live="polite"/);

  // Process aside card present
  assert.match(doc, /class="process-aside"/);

  // Swatches group + aria-pressed + synced reset note + pick link
  assert.match(doc, /id="finish-swatches"[^>]*role="group"/);
  assert.equal((doc.match(/class="swatch-btn[^"]*"[^>]*aria-pressed="/g) ?? []).length, 4);
  assert.match(doc, /id="finish-preview-note"/);
  assert.match(doc, /id="quote-finish-pick"/);

  // Quote form: 4 work-type chips, maxlength guards, live preview, copy & status
  assert.equal((doc.match(/class="chip[^"]*"[^>]*data-type="/g) ?? []).length, 4);
  assert.match(doc, /id="quote-measures"[^>]*maxlength="120"/);
  assert.match(doc, /id="quote-zone"[^>]*maxlength="120"/);
  assert.match(doc, /id="quote-notes"[^>]*maxlength="500"/);
  assert.match(doc, /id="quote-preview-text"/);
  assert.match(doc, /id="quote-copy"/);
  assert.match(doc, /id="quote-status"[^>]*aria-live="polite"/);
  assert.match(quoteJs, /swatch-chip--neutral/);

  // Lightbox h2 heading, aria-live status, quote CTA, and complete modal inert landmarks
  assert.match(doc, /<h2[^>]*id="lightbox-title"/);
  assert.match(doc, /id="lightbox-status"[^>]*aria-live="polite"/);
  assert.match(doc, /id="lightbox-quote"/);
  assert.match(navJs, /getElementById\('wa-fab'\)/);
  assert.match(navJs, /querySelector\('\.skip-link'\)/);
  assert.match(galJs, /getElementById\('wa-fab'\)/);
  assert.match(galJs, /querySelector\('\.skip-link'\)/);
});

test('visualizador section exists with contact fields, matching finishes, renumbered eyebrows and no-JS fallback', () => {
  const doc = html();
  assert.match(doc, /<section[^>]*id="visualizador"[^>]*aria-labelledby="visualizador-title"/);
  assert.match(doc, /<p class="eyebrow">03 \/\/ VISUALIZADOR<\/p>/);
  assert.match(doc, /id="visualizador-title"/);

  const swatchFinishes = [...doc.matchAll(/data-finish="([^"]+)"/g)].map((m) => m[1]);
  const vizFinishes = [...doc.matchAll(/data-viz-terminacion="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(swatchFinishes.length, 4);
  assert.deepEqual(vizFinishes, swatchFinishes);

  assert.match(doc, /id="viz-nombre"[^>]*autocomplete="name"/);
  assert.match(doc, /id="viz-email"[^>]*autocomplete="email"/);
  assert.match(doc, /id="viz-telefono"[^>]*autocomplete="tel"[^>]*inputmode="tel"|id="viz-telefono"[^>]*inputmode="tel"[^>]*autocomplete="tel"/);
  assert.match(doc, /id="viz-consentimiento"[^>]*type="checkbox"|type="checkbox"[^>]*id="viz-consentimiento"/);

  assert.match(doc, /Visualizador<span>03<\/span>/);
  assert.match(doc, /Cotizador rápido<span>07<\/span>/);
  assert.match(doc, /<p class="eyebrow">04 \/\/ METODOLOGÍA<\/p>/);
  assert.match(doc, /<p class="eyebrow">05 \/\/ RESPALDO DE TALLER<\/p>/);
  assert.match(doc, /<p class="eyebrow">06 \/\/ CONSULTAS FRECUENTES<\/p>/);
  assert.match(doc, /<p class="eyebrow">07 \/\/ TERMINACIONES Y COTIZADOR<\/p>/);

  assert.match(doc, /id="viz-app"[^>]*\bhidden\b/);
  assert.match(
    doc,
    /id="visualizador"[\s\S]*?href="https:\/\/wa\.me\/5493484368634\?text=[^"]+"[^>]*target="_blank"[^>]*rel="noopener"/,
  );

  // Every CSS custom property used in .viz-* rules must exist in tokens.css or be defined locally in the .viz-* block
  const tokensCss = read('assets/css/tokens.css');
  const sectionsCss = read('assets/css/sections.css');
  const vizBlock = sectionsCss.slice(sectionsCss.indexOf('VISUALIZADOR IA'));
  const definedTokens = new Set([
    ...[...tokensCss.matchAll(/(--[a-z0-9-]+)\s*:/gi)].map((m) => m[1]),
    ...[...vizBlock.matchAll(/(--[a-z0-9-]+)\s*:/gi)].map((m) => m[1]),
  ]);
  for (const m of vizBlock.matchAll(/var\((--[a-z0-9-]+)\)/gi)) {
    assert.ok(definedTokens.has(m[1]), `undefined CSS token in .viz-* styles: ${m[1]}`);
  }

  // Inline contact validation feedback container, 2-step controls and Before/After slider handle exist
  assert.match(doc, /id="viz-contact-hint"/);
  assert.match(doc, /id="viz-continuar"/);
  assert.match(doc, /id="viz-contact-bar"[^>]*\bhidden\b/);
  assert.match(doc, /id="viz-step-workspace"[^>]*\bhidden\b/);
  assert.match(doc, /id="viz-compare-handle"[^>]*role="slider"[^>]*aria-valuemin="5"[^>]*aria-valuemax="95"/);
  assert.match(doc, /id="viz-generar"[\s\S]*?<canvas[^>]*id="viz-gen-sparks"[^>]*aria-hidden="true"/);
  assert.match(doc, /id="viz-marcar-btn"/);
  assert.match(doc, /id="viz-rect-box"[^>]*\bhidden\b/);
  for (const corner of ['nw', 'ne', 'sw', 'se']) {
    assert.match(doc, new RegExp(`data-rect-handle="${corner}"`), `missing corner handle ${corner}`);
  }
  assert.doesNotMatch(read('assets/js/visualizer.js'), /\/lead\b/, 'Option A: visualizer must not call /lead');
});

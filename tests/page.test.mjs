import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const at = (p) => new URL(`../${p}`, import.meta.url);
const read = (p) => readFileSync(at(p), 'utf8');
const exists = (p) => existsSync(at(p));
const page = () => read('index.html');
const text = (s) => s
  .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&amp;/g, '&')
  .replace(/&nbsp;/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();
const imgs = (s = page()) => [...s.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
const attr = (tag, name) => tag.match(new RegExp(`${name}="([^"]*)"`))?.[1];
const section = (id, s = page()) => {
  const m = s.match(new RegExp(`<section\\b[^>]*\\bid="${id}"[^>]*>[\\s\\S]*?<\\/section>`));
  assert.ok(m, `section #${id}`);
  return m[0];
};
const pngSize = (p) => {
  const b = readFileSync(at(p));
  assert.equal(b.toString('ascii', 1, 4), 'PNG');
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
};
const webpSize = (p) => {
  const b = readFileSync(at(p));
  assert.equal(b.toString('ascii', 0, 4), 'RIFF');
  assert.equal(b.toString('ascii', 8, 12), 'WEBP');
  const chunk = b.toString('ascii', 12, 16);
  if (chunk === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (chunk === 'VP8L') {
    const bits = b.readUInt32LE(21);
    return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1];
  }
  if (chunk === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  return assert.fail(`unknown WebP chunk ${chunk}`);
};

const KIT = [
  'assets/system.css',
  'assets/ui/cards.css',
  'assets/motion/motion.css',
  'assets/backgrounds/backgrounds.css',
  'assets/layout/layout.css',
  'assets/icons/icon.css',
  'assets/system.js',
  'assets/ui/ui.js',
  'assets/motion/motion.js',
  'assets/layout/layout.js',
  'assets/backgrounds/backgrounds.js',
];

test('the design kit is copied at the paths the starter loads', () => {
  for (const p of KIT) assert.ok(exists(p), p);
});

test('the sample is blocked from indexing', () => {
  assert.equal(read('robots.txt').replace(/\r\n/g, '\n').trim(), 'User-agent: *\nDisallow: /');
});

test('working files stay out of git', () => {
  const g = read('.gitignore');
  for (const p of ['.agents/', '.taste-skill/', '.superpowers/', 'shots/', 'node_modules/']) {
    assert.ok(g.includes(p), p);
  }
});

test('GitHub Pages and handoff files exist', () => {
  for (const p of ['.nojekyll', 'README.md']) assert.ok(exists(p), p);
});

test('the logo keeps its approved sizes', () => {
  assert.deepEqual(pngSize('assets/img/logo-monograma.png'), [512, 512]);
  assert.deepEqual(pngSize('assets/img/favicon-32.png'), [32, 32]);
  assert.deepEqual(pngSize('assets/img/favicon-192.png'), [192, 192]);
  assert.deepEqual(pngSize('assets/img/apple-touch-icon-180.png'), [180, 180]);
  assert.ok(exists('assets/img/logo-completo.png'));
  assert.ok(exists('assets/img/favicon.ico'));
});

test('eight stand-ins are recorded with a source and licence', () => {
  const data = JSON.parse(read('assets/img/standins.json'));
  const slots = [
    'hero', 'servicios', 'nav-trabajos', 'trabajo-portones',
    'trabajo-escaleras', 'trabajo-techos', 'trabajo-parrillas', 'taller',
  ];
  assert.equal(data.length, 8);
  assert.deepEqual(new Set(data.map((x) => x.slot)), new Set(slots));
  assert.equal(new Set(data.map((x) => x.file)).size, 8);
  for (const x of data) {
    assert.ok(x.source && x.licence && x.url && x.photographer, x.slot);
    assert.ok(exists(x.file), x.file);
  }
  const size = (slot) => webpSize(data.find((x) => x.slot === slot).file);
  assert.equal(size('hero')[0], 1920, 'hero is 1920 wide');
  for (const slot of ['trabajo-portones', 'trabajo-escaleras', 'trabajo-techos', 'trabajo-parrillas']) {
    const [w, h] = size(slot);
    assert.ok(Math.abs(w / h - 16 / 9) < 0.01, `${slot} is 16:9 (${w}x${h})`);
    assert.ok(w >= 1280, `${slot} keeps a 1280-wide source (${w})`);
  }
  const [sw, sh] = size('servicios');
  assert.ok(
    Math.abs(sw / sh - 4 / 3) < 0.01 || Math.abs(sw / sh - 4 / 5) < 0.01,
    `servicios is 4:5 or 4:3 (${sw}x${sh})`,
  );
});

test('the page declares service, Spanish and the approved palette', () => {
  const html = page();
  assert.match(html, /<html lang="es" data-type="service" data-radius="soft" data-buttons="block" data-motion>/);
  assert.match(html, /<meta name="page-type" content="service">/);
  assert.match(html, /<meta name="site-kind" content="other">/);
  assert.match(html, /<meta name="robots" content="noindex">/);
  assert.doesNotMatch(html, /data-ground=/);
});

test('the head carries the approved title, description and share tags', () => {
  const html = page();
  assert.match(html, /<title>Herrería Loma Verde \| Herrería de obra en Zona Norte<\/title>/);
  assert.match(html, /<meta name="description" content="Herrería de obra en Escobar: portones, rejas, escaleras, techos y estructuras metálicas a medida\. Pedí presupuesto por WhatsApp\.">/);
  assert.match(html, /<meta property="og:image" content="assets\/share\.jpg">/);
  assert.match(html, /<meta name="twitter:card" content="summary_large_image">/);
  assert.match(html, /<meta name="twitter:image" content="assets\/share\.jpg">/);
  assert.match(html, /<meta name="theme-color" content="#0f1115">/i);
  assert.match(html, /assets\/img\/favicon-32\.png/);
  assert.doesNotMatch(html, /<link rel="canonical"/);
});

test('the brand tokens are loaded from their own file', () => {
  const css = read('assets/css/brand.css');
  assert.match(css, /--p-bg:\s*#0f1115/);
  assert.match(css, /--font-display:\s*"Zilla Slab"/);
  assert.match(css, /--font-text:\s*"Rethink Sans"/);
  assert.match(page(), /assets\/css\/brand\.css/);
});

test('the nav has the four words, the mega menu and the WhatsApp action', () => {
  const html = page();
  assert.match(html, /<header class="nav"/);
  assert.match(html, /<a class="skip-link" href="#top">Saltar al contenido<\/a>/);
  assert.match(html, /<main id="top">/);
  for (const id of ['servicios', 'trabajos', 'proceso', 'preguntas']) {
    assert.match(html, new RegExp(`href="#${id}"`));
  }
  assert.equal((html.match(/class="menu-col span-3"/g) ?? []).length, 3);
  assert.match(html, /class="menu-card span-3 start-10"/);
  for (const id of ['servicio-portones', 'servicio-escaleras', 'servicio-cerramientos', 'servicio-techos', 'servicio-entrepisos', 'servicio-parrillas', 'servicio-soldaduras']) {
    assert.match(html, new RegExp(`href="#${id}"`));
  }
  assert.match(html, /<button[^>]*class="nav__toggle"[^>]*aria-expanded="false"[^>]*aria-label="Menú"/);
  assert.match(html, /<button[^>]*class="nav__link nav__disclosure"[^>]*aria-expanded="false"[^>]*aria-controls="nav-servicios-menu"/);
  assert.match(html, /id="nav-servicios-menu"/);
  assert.match(html, /class="menu-all span-12" href="#servicios"/);
  assert.match(html, /href="https:\/\/wa\.me\/5493484398634\?text=/);
});

test('the hero names the trade and the place with one hard fact', () => {
  const html = page();
  const hero = section('inicio', html);
  assert.match(hero, /class="hero[^"]*"/);
  assert.match(hero, /data-enter/);
  assert.match(hero, /<h1[^>]*>Herrería de obra en Zona Norte<\/h1>/);
  assert.equal('Herrería de obra en Zona Norte'.length, 30);
  assert.match(text(hero), /Diseñamos, fabricamos y montamos estructuras metálicas para viviendas, comercios e industrias\. Estamos en Escobar\./);
  assert.match(text(hero), /Escobar · Lunes a viernes de 7 a 19/);
  assert.match(hero, /href="https:\/\/wa\.me\/5493484398634\?text=/);
  assert.match(hero, /href="#trabajos">Ver referencias</);
});

test('the hero photograph is eager, responsive and a stand-in', () => {
  const html = page();
  const img = imgs(html).find((i) => i.includes('data-slot="hero"'));
  assert.ok(img, 'hero image with data-slot');
  assert.match(img, /alt="[^"]+"/);
  assert.match(img, /width="\d+"/);
  assert.match(img, /height="\d+"/);
  assert.match(img, /data-source="stand-in"/);
  assert.match(html, /srcset="/);
  assert.match(html, /fetchpriority="high"/);
});

test('the seven services are rows with their own ids', () => {
  const html = page();
  const rows = [
    ['servicio-portones', 'Portones y rejas', 'Aberturas de hierro para casas y comercios.'],
    ['servicio-escaleras', 'Escaleras y barandas', 'Escaleras, barandas y pasamanos de hierro.'],
    ['servicio-cerramientos', 'Cerramientos metálicos', 'Cerramientos y estructuras para patios y frentes.'],
    ['servicio-techos', 'Techos y tinglados', 'Techos y tinglados metálicos para obras.'],
    ['servicio-entrepisos', 'Entrepisos y estructuras', 'Entrepisos y estructuras de hierro.'],
    ['servicio-parrillas', 'Parrillas y trabajos a medida', 'Parrillas y piezas a medida para el hogar.'],
    ['servicio-soldaduras', 'Soldaduras y reparaciones', 'Soldaduras y reparaciones de estructuras metálicas.'],
  ];
  for (const [id, name, line] of rows) {
    assert.match(html, new RegExp(`<li[^>]*id="${id}"`), id);
    assert.ok(text(html).includes(name), name);
    assert.ok(text(html).includes(line), line);
    assert.match(html, new RegExp(`href="#${id}"`), id);
  }
  assert.equal((html.match(/<li[^>]*id="servicio-/g) ?? []).length, 7);
});

test('the services section has one photo and no prices', () => {
  const html = page();
  const sec = section('servicios', html);
  assert.ok(text(sec).includes('Consultar por WhatsApp'));
  assert.match(sec, /data-slot="servicios"/);
  assert.match(sec, /loading="lazy"/);
  assert.match(sec, /href="https:\/\/wa\.me\/5493484398634\?text=/);
  assert.doesNotMatch(text(sec), /\$\s?\d|ARS\s?\d/i);
  assert.doesNotMatch(sec, /<figcaption/);
  assert.match(read('assets/css/site.css'), /#servicios[\s\S]*scroll-margin-top/);
});

test('the work chapters use four distinct stand-in photographs', () => {
  const html = page();
  assert.match(html, /id="trabajos"/);
  assert.match(html, /data-moment="photo-chapters"/);
  assert.ok(text(html).includes('Referencias de estilo'));
  assert.ok(text(html).includes('Portones, escaleras, techos y parrillas. Las imágenes son referencias, no obras del taller.'));
  for (const t of ['Portones', 'Escaleras', 'Techos', 'Parrillas']) {
    assert.ok(text(html).includes(t), t);
  }
  const workImgs = imgs(html).filter((i) => /data-slot="trabajo-/.test(i));
  assert.equal(workImgs.length, 4);
  assert.equal(new Set(workImgs.map((i) => attr(i, 'src'))).size, 4);
  for (const i of workImgs) {
    assert.match(i, /data-source="stand-in"/);
    assert.match(i, /loading="lazy"/);
  }
  assert.doesNotMatch(html, /<figcaption/);
  assert.match(html, /assets\/moments\/photo-chapters\/moment\.js/);
  assert.match(html, /mo-js/);
  assert.ok(!exists('assets/moments/photo-chapters/demo.html'));
  assert.ok(!exists('assets/moments/word-highlight/demo.html'));
});

test('the process is three typographic steps with no invented process photos', () => {
  const html = page();
  const sec = section('proceso', html);
  assert.ok(text(sec).includes('Tres pasos'));
  for (const s of ['01', 'Diseño', 'Definimos el proyecto con vos.', '02', 'Fabricación', 'La fabricamos en el taller.', '03', 'Montaje', 'La instalamos en tu obra.']) {
    assert.ok(text(sec).includes(s), s);
  }
  assert.doesNotMatch(sec, /<img/);
});

test('the workshop split uses the real copy and one photograph', () => {
  const html = page();
  const sec = section('taller', html);
  assert.ok(text(sec).includes('El taller'));
  assert.ok(text(sec).includes('Hierro que se nota.'));
  assert.ok(text(sec).includes('Somos una herrería de obra y artística. Diseñamos, fabricamos y montamos estructuras metálicas con materiales de primera calidad, asesoramiento personalizado y cumplimiento de plazos.'));
  assert.match(sec, /data-slot="taller"/);
  assert.match(sec, /loading="lazy"/);
  assert.doesNotMatch(sec, /<figcaption/);
  assert.equal((text(html).match(/Hierro que se nota\./g) ?? []).length, 1);
});

test('the opinions quote is real, attributed and linked to Google', () => {
  const html = page();
  assert.match(html, /id="opiniones"/);
  assert.match(html, /data-moment="word-highlight"/);
  assert.ok(text(html).includes('Excelentes trabajos el que hace Julio. Persona responsable, me entregó en tiempo y forma. Gracias.'));
  assert.ok(text(html).includes('Valentin Nosiglia'));
  assert.ok(text(html).includes('Excelente Julio. Muy responsable y súper prolijo.'));
  assert.ok(text(html).includes('Carolina Rolon'));
  assert.ok(text(html).includes('Muy buena herrería en Escobar. La mejor de la zona.'));
  assert.ok(text(html).includes('Pablo'));
  assert.ok(text(html).includes('Cliente en Google Maps'));
  assert.ok(text(html).includes('5.0'));
  assert.ok(text(html).includes('4 opiniones en Google Maps'));
  assert.match(html, /href="https:\/\/maps\.app\.goo\.gl\/9cy97r3jextHqtVn6"/);
  assert.match(html, /class="avatar"[^>]*>V</);
  assert.match(html, /aria-label="5 de 5 estrellas"/);
  assert.doesNotMatch(html, /aggregateRating|"Review"/);
  assert.doesNotMatch(html, /<img[^>]*(avatar|valentin)/i);
  assert.match(html, /assets\/moments\/word-highlight\/moment\.js/);
});

test('the five questions are open, real and answered', () => {
  const html = page();
  const sec = section('preguntas', html);
  assert.equal((sec.match(/class="faq__item"/g) ?? []).length, 5);
  const qa = [
    '¿Cómo pido un presupuesto?',
    'Escribinos por WhatsApp con lo que necesitás. Si tenés medidas o fotos, mandalas; coordinamos una visita si hace falta.',
    '¿Qué trabajos hacen?',
    'Portones y rejas, escaleras y barandas, cerramientos, techos y tinglados, entrepisos, parrillas y soldaduras. También trabajos a medida.',
    '¿Dónde están?',
    'En Los Tilos 686, Escobar. Trabajamos en Zona Norte; escribinos para confirmar tu zona.',
    '¿Hacen trabajos a medida?',
    'Sí. Diseñamos y fabricamos piezas a medida según lo que necesites.',
    '¿Trabajan en obras comerciales o industriales?',
    'Sí. Hacemos trabajos para viviendas, comercios e industrias.',
  ];
  for (const s of qa) assert.ok(text(sec).includes(s), s);
  assert.doesNotMatch(sec, /<details|<summary/);
  assert.match(sec, /href="https:\/\/wa\.me\/5493484398634\?text=[^"]+"[^>]*>Pedir presupuesto</);
});

test('the close and footer carry the real contact data', () => {
  const html = page();
  assert.match(html, /<footer class="footer closing" id="contacto"/);
  assert.ok(text(html).includes('Contanos qué necesitás.'));
  assert.ok(text(html).includes('Lunes a viernes de 7 a 19.'));
  assert.match(html, /class="btn btn--primary btn--xl"/);
  assert.doesNotMatch(html, /btn--wide/);
  assert.ok(text(html).includes('Los Tilos 686, Escobar'));
  assert.match(html, /tel:\+543484398634/);
  assert.ok(text(html).includes('03484-398634'));
  assert.match(html, /https:\/\/www\.instagram\.com\/herrerialomaverde\//);
  assert.match(html, /https:\/\/www\.google\.com\/maps\/dir\/\?api=1&amp;destination=Los\+Tilos\+686/);
  assert.match(html, /class="actionbar"/);
  assert.ok(text(html).includes('© 2026 Herrería Loma Verde.'));
  assert.match(text(html), /Fotografías vía Wikimedia Commons/);
  for (const credit of [
    'Mengqi Huang', 'Biswarup Ganguly', 'Ildar Sagdejev', 'Counselman Collection',
    'Jinilmarkose', 'Wasapl',
  ]) assert.ok(text(html).includes(credit), credit);
  assert.match(html, /href="creditos\.html">licencias<\/a>/);
  const credits = read('creditos.html');
  for (const credit of [
    'Mengqi Huang', 'Biswarup Ganguly', 'Ildar Sagdejev', 'Counselman Collection',
    'Jinilmarkose', 'Wikideas1', "Mary O'Neill", 'Wasapl',
  ]) assert.ok(text(credits).includes(credit), credit);
  for (const licence of ['CC BY-SA 4.0', 'CC BY 3.0', 'CC BY-SA 3.0', 'CC BY-SA 2.0', 'CC0', 'Public domain']) {
    assert.ok(text(credits).includes(licence), licence);
  }
  assert.doesNotMatch(html, /privacy\.html|terms\.html|mailto:/);
  assert.doesNotMatch(html, /Av\. Gral\. San Martín 57/);
});

test('every internal link lands on an id', () => {
  const html = page();
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  for (const m of html.matchAll(/href="#([^"]+)"/g)) {
    assert.ok(ids.has(m[1]), `#${m[1]}`);
  }
});

test('the WhatsApp action is one confirmed number', () => {
  const hrefs = [...page().matchAll(/href="(https:\/\/wa\.me\/[^"]+)"/g)].map((m) => m[1]);
  assert.ok(hrefs.length >= 4);
  for (const h of hrefs) {
    assert.match(h, /^https:\/\/wa\.me\/5493484398634\?text=/);
  }
});

test('the business JSON-LD uses the real address and hours', () => {
  const html = page();
  const data = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  const graph = data.flatMap((x) => x['@graph'] ?? [x]);
  const business = graph.find((x) => [].concat(x['@type']).includes('HomeAndConstructionBusiness'));
  assert.ok(business);
  assert.equal(business.address.streetAddress, 'Los Tilos 686');
  assert.equal(business.address.postalCode, 'B1628');
  assert.equal(business.address.addressLocality, 'Escobar');
  assert.equal(business.address.addressRegion, 'Provincia de Buenos Aires');
  assert.equal(business.address.addressCountry, 'AR');
  assert.equal(business.telephone, '+54 3484 398634');
  assert.equal(business.openingHoursSpecification[0].opens, '07:00');
  assert.equal(business.openingHoursSpecification[0].closes, '19:00');
  assert.ok(business.sameAs.includes('https://www.instagram.com/herrerialomaverde/'));
  assert.ok(business.sameAs.includes('https://maps.app.goo.gl/9cy97r3jextHqtVn6'));
  assert.equal(business.hasMap, 'https://maps.app.goo.gl/9cy97r3jextHqtVn6');
  const faq = graph.find((x) => x['@type'] === 'FAQPage');
  assert.ok(faq);
  assert.equal(faq.mainEntity.length, 5);
  assert.doesNotMatch(html, /aggregateRating|"Review"/);
});

test('the sample carries share, icon and noindex metadata', () => {
  const html = page();
  assert.ok(exists('assets/share.jpg'));
  assert.match(html, /<meta property="og:image" content="assets\/share\.jpg">/);
  assert.match(html, /<link rel="icon"[^>]*assets\/img\/favicon-32\.png/);
  assert.match(html, /<link rel="apple-touch-icon"[^>]*assets\/img\/apple-touch-icon-180\.png/);
  assert.match(html, /<meta name="robots" content="noindex">/);
  assert.doesNotMatch(html, /<link rel="canonical"/);
});

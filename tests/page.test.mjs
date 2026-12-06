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
  assert.equal(read('robots.txt').trim(), 'User-agent: *\nDisallow: /');
});

test('working files stay out of git', () => {
  const g = read('.gitignore');
  for (const p of ['.agents/', '.taste-skill/', 'shots/', 'node_modules/']) {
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
});

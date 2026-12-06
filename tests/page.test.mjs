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

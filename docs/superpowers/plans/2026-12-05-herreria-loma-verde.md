# Herrería Loma Verde — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publicar una página estática de Herrería Loma Verde que explique los servicios, muestre el trabajo y convierta visitas en consultas por WhatsApp, con la dirección, el teléfono y las opiniones reales.

**Architecture:** Un solo `index.html` estático servido desde la raíz, con el kit de `design-taste-frontend` copiado en `assets/` y los tokens del cliente en `assets/css/brand.css`. Las ocho secciones se montan con las recetas dealt (`nav-mega`, hero `photo`, `services-list`, `photo-chapters`, `steps`, split, `quote-stat` + `word-highlight`, `faq`, `footer.closing`). Un archivo `tests/page.test.mjs` con el runner nativo de Node fija copy, datos, links y assets; las comprobaciones de la skill cierran el ciclo visual y el gate.

**Tech Stack:** HTML5, CSS plano, JavaScript ES modules, Node 22+ (`node:test`/`node:assert`), kit y scripts de `design-taste-frontend`. Sin build, sin bundler, sin framework y sin dependencias de runtime.

**Spec:** `docs/superpowers/specs/2026-12-05-herreria-loma-verde-design.md`

## Global Constraints

- Una sola página: `index.html`, en español rioplatense, `lang="es"`, `data-type="service"`, `data-radius="soft"`, `data-buttons="block"`, `data-motion`; sin `data-ground` (el fondo oscuro es la identidad del cliente).
- Datos reales y únicos: **Herrería Loma Verde**, **Los Tilos 686, B1628 Escobar, Provincia de Buenos Aires**, **03484-398634**, **+54 9 3484 398634**, lunes a viernes **7:00–19:00**, Instagram `https://www.instagram.com/herrerialomaverde/`, Google Maps `https://maps.app.goo.gl/9cy97r3jextHqtVn6`.
- La dirección vieja **“Av. Gral. San Martín 57”** no puede aparecer en `index.html`, `README.md` ni en los links de “Cómo llegar”.
- WhatsApp confirmado: todos los CTA “Pedir presupuesto” usan `https://wa.me/5493484398634?text=Hola%2C%20quiero%20pedir%20un%20presupuesto%20para%20un%20trabajo%20de%20herrer%C3%ADa.` con `target="_blank"` y `rel="noopener"`; el respaldo telefónico es `tel:+543484398634`.
- Sin formulario, sin `mailto:`, sin email inventado, sin precios, años, garantías, tiempos, equipo, retratos de clientes ni una cuarta opinión inventada.
- Copy: usar literalmente la spec §6. El H1 tiene 30 caracteres. No parafrasear ni “mejorar” el copy; los tests de las tareas 3–9 lo fijan.
- Un solo acento de interfaz: `#F59E0B`; tokens exactos de la spec §4. Tipografía Zilla Slab + Rethink Sans. Sin violeta, gradientes, glass, grano, parallax ni efectos fuera del kit.
- Dos momentos dealt: `photo-chapters` en Trabajos y `word-highlight` en Opiniones, en secciones distintas. Con `prefers-reduced-motion` todo queda quieto y visible.
- Fotos: 8 stand-ins de stock licenciado, únicos, listados en `assets/img/standins.json` y en el `README`; `data-source="stand-in"` en cada `<img>`; `noindex` + `robots.txt` restrictivo hasta que el cliente entregue las 8 fotos propias. El hero necesita ≥1920 px reales; no upscalear.
- Logo: solo PNG; no redibujar. `logo-monograma.png` 512×512 para nav/favicon; `logo-completo.png` para el footer; favicons derivados.
- Rutas relativas. `.nojekyll`. GitHub Pages desde `main`/raíz. `.gitignore` excluye `.agents/`, `.taste-skill/`, `shots/`, `node_modules/` y los PNG originales pesados.
- No editar `.agents/skills/design-taste-frontend/` ni ocultar checks. Los falsos positivos se waivean en `.taste-skill/waivers.json` con la razón exacta de la spec §11.
- Node 22+ y Chrome/Edge/Chromium. Los scripts de la skill se corren desde la raíz, uno por vez, en foreground, con timeout de 10 minutos; nunca en background.
- El gate de la skill ya quedó armado en `.taste-skill/` por el deal anterior. No re-armar; correrlo al final.
- Los tests no necesitan navegador; las comprobaciones de la skill sí. Cada tarea termina con `node --test tests/page.test.mjs` en verde y un commit.

## Review Focus

1. **Un CTA de WhatsApp desde cualquier dispositivo:** todo “Pedir presupuesto” (nav, hero, servicios, cierre, footer y phone bar) debe abrir exactamente `wa.me/5493484398634` con el texto precargado, y el `tel:` debe marcar el número real. Un número mal formado o un `#contacto` que no sea WhatsApp rompe el objetivo entero; el test de la tarea 9 revisa todos los `href` y el gate los abre en el navegador.
2. **La dirección real en todos lados:** `Los Tilos 686, B1628 Escobar` en hero, FAQ, footer, “Cómo llegar” y JSON-LD; la dirección vieja no puede sobrevivir en un link o en el schema. El test de las tareas 9–10 la busca en todo `index.html`; si la ficha de Google aún muestra la vieja, se corrige en Google Business Profile, no en la web.
3. **Celular con nav fijo + phone bar:** a 320, 390, 768 y 820 nada se superpone, no hay overflow horizontal, el menú expande Servicios y el phone bar no tapa el footer. El test unitario fija el markup y `check.mjs`/`consistency.mjs` (tarea 11) lo verifican en un navegador real; es el fallo más probable en una página de una sola columna.
4. **Momentos con movimiento reducido:** `photo-chapters` y `word-highlight` no pueden dejar palabras ocultas ni exigir scroll para leer; con `prefers-reduced-motion` la cita queda entera y los capítulos apilados. `check.mjs` corre la emulación; si un momento queda en opacity 0, se corrige el montaje, no se waivea.
5. **Stock presentado como trabajo propio:** las 8 fotos provisorias tienen `data-source="stand-in"`, están listadas en `standins.json`/`README`, los créditos están en una línea del footer y `noindex` sigue activo. El test de la tarea 2 y el de la tarea 9 lo fijan; no se quita `noindex` hasta reemplazar las fotos.

---

## File Structure

```text
index.html                         # la página completa, una sola
assets/
  css/
    brand.css                      # :root exacto del cliente + fuentes
    site.css                       # solo lo que las recetas permiten (scroll-margin, avatar, stars, etc.)
  system.css                       # kit, copiado sin editar
  ui/cards.css                     # kit
  motion/motion.css                # kit
  layout/layout.css                # kit
  backgrounds/backgrounds.css      # kit
  icons/icon.css                   # kit
  system.js                        # kit
  motion/motion.js                 # kit
  layout/layout.js                 # kit
  backgrounds/backgrounds.js       # kit
  moments/
    moments.js                     # kit
    lib.js                         # kit
    photo-chapters/                # copiado del kit
    word-highlight/                # copiado del kit
  img/
    logo-completo.png
    logo-monograma.png
    favicon-32.png
    favicon-192.png
    apple-touch-icon-180.png
    favicon.ico
    standins.json                  # slot, archivo, fuente, licencia, URL, fotógrafo
    <archivos que imprime photos.mjs fetch>
  share.jpg                        # tile 1200×630 para OG
tests/
  page.test.mjs                    # node:test, sin dependencias
docs/
  superpowers/
    specs/2026-12-05-herreria-loma-verde-design.md
    plans/2026-12-05-herreria-loma-verde.md
.gitignore
.nojekyll
robots.txt
README.md
```

- El kit se carga con las rutas que espera `assets/starter.html`: `assets/system.js`, `assets/motion/motion.js` y `assets/layout/layout.js`. **No crear `assets/js/`**: las líneas `assets/js/*` del esbozo de la spec §9.2 quedan reemplazadas por estas rutas del kit, que son el contrato de carga.
- Los nombres de las fotos de stock son los que imprime `photos.mjs fetch`; no renombrar a mano. `standins.json` guarda el mapeo slot → archivo y es la fuente para los tests y el README.
- `assets/starter.html` es el shell de partida; se copian solo el nav, el hero dealt, las recetas y el footer.closing. No se copia el demo de features, el formulario, los templates de quote-stat/peek-list ni el `booking-form`.

---

## Tasks

### Task 1: Scaffold, kit copiado y harness de tests

**Files:**
- Create: `.gitignore`, `.nojekyll`, `robots.txt`, `README.md`, `tests/page.test.mjs`
- Copy: `assets/system.css`, `assets/ui/cards.css`, `assets/motion/motion.css`, `assets/backgrounds/backgrounds.css`, `assets/layout/layout.css`, `assets/icons/icon.css`, `assets/system.js`, `assets/motion/motion.js`, `assets/layout/layout.js`, `assets/backgrounds/backgrounds.js`

**Interfaces:**
- Consumes: nada.
- Produces: el comando `node --test tests/page.test.mjs` y los helpers `read()`, `exists()`, `page()`, `text()`, `imgs()`, `attr()`, `section()`, `pngSize()` para todas las tareas siguientes.

- [ ] **Step 1: Write the failing test**

Crear `tests/page.test.mjs` con los helpers y estos tests:

```js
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/page.test.mjs`
Expected: FAIL — missing `assets/system.css`, `robots.txt`, `.gitignore` (or ENOENT).

- [ ] **Step 3: Copy the kit and create the scaffold**

Desde la raíz del proyecto, copiar exactamente los archivos de `KIT` desde `.agents/skills/design-taste-frontend/assets/` manteniendo las rutas:

```powershell
$src = '.agents/skills/design-taste-frontend/assets'
Copy-Item "$src/system.css" assets/system.css
Copy-Item "$src/ui/cards.css" assets/ui/cards.css
Copy-Item "$src/motion/motion.css" assets/motion/motion.css
Copy-Item "$src/backgrounds/backgrounds.css" assets/backgrounds/backgrounds.css
Copy-Item "$src/layout/layout.css" assets/layout/layout.css
Copy-Item "$src/icons/icon.css" assets/icons/icon.css
Copy-Item "$src/system.js" assets/system.js
Copy-Item "$src/motion/motion.js" assets/motion/motion.js
Copy-Item "$src/layout/layout.js" assets/layout/layout.js
Copy-Item "$src/backgrounds/backgrounds.js" assets/backgrounds/backgrounds.js
```

Crear `.gitignore` exactamente con:

```text
.agents/
.taste-skill/
shots/
node_modules/
logo-metalico-original-transparente-*.png
```

Crear `robots.txt`:

```text
User-agent: *
Disallow: /
```

Crear `.nojekyll` vacío. Crear un `README.md` inicial con el nombre del proyecto, `node --test tests/page.test.mjs`, la nota de que las fotos son stand-ins temporales, `noindex` activo y la publicación prevista en GitHub Pages.

Inicializar el repo:

```powershell
git init -b main
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/page.test.mjs`
Expected: PASS (4 tests).

- [ ] **Step 5: Commit**

```powershell
git add .gitignore .nojekyll robots.txt README.md tests/page.test.mjs assets
git commit -m "chore: scaffold static site, design kit and test harness"
```

---

### Task 2: Logo PNG, favicons y ocho stand-ins de stock

**Files:**
- Create: `assets/img/logo-completo.png`, `assets/img/logo-monograma.png`, `assets/img/favicon-32.png`, `assets/img/favicon-192.png`, `assets/img/apple-touch-icon-180.png`, `assets/img/favicon.ico`
- Create: 8 archivos de foto que imprima `photos.mjs fetch` para los slots `hero`, `servicios`, `nav-trabajos`, `trabajo-portones`, `trabajo-escaleras`, `trabajo-techos`, `trabajo-parrillas`, `taller`
- Create: `assets/img/standins.json`
- Modify: `tests/page.test.mjs`

**Interfaces:**
- Consumes: los PNG originales en la raíz (`logo-metalico-original-transparente-4096.png`, etc.).
- Produces: los paths exactos de `logo-monograma.png` (512×512) y `logo-completo.png` para las tareas 3, 4, 5 y 9; los archivos de stock con `data-slot` para las tareas 3–7; `standins.json` con la forma `[{ slot, file, source, licence, url, photographer }]`.

- [ ] **Step 1: Write the failing test**

Agregar a `tests/page.test.mjs`:

```js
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/page.test.mjs`
Expected: FAIL — `logo-monograma.png` / `standins.json` missing.

- [ ] **Step 3: Prepare the logo and the stock**

1. Abrir el PNG original de 4096 px, recortar solo el monograma circular HL + yunque + chispas (sin el wordmark), con fondo transparente y encuadre cuadrado; guardar `assets/img/logo-monograma.png` a **512×512**. No redibujar.
2. Guardar el logo completo (monograma + “HERRERÍA LOMA VERDE”) como `assets/img/logo-completo.png`, desde la versión 1024, optimizado para ~220–260 px de ancho en el footer.
3. Derivar los favicons del monograma: `favicon-32.png` (32×32), `favicon-192.png` (192×192), `apple-touch-icon-180.png` (180×180) y `favicon.ico` (32×32).
4. Buscar y bajar los 8 stand-ins con la skill. Leer `references/photos.md` antes; usar `photos.mjs search` + `fetch`, guardar los ids y no usar una foto de otra empresa con nombre/logo legible, ni caras identificables. Consultas de partida (ajustar si no hay resultado):
   - `hero`: `"wrought iron gate"` / `"iron gate"`, horizontal, ≥1920 px, con una zona calma/oscura para la caja.
   - `servicios`: `"iron gate detail"`, 4:5 o 4:3.
   - `nav-trabajos`: `"metal workshop"` / `"iron gate detail"`, 3:2.
   - `trabajo-portones`: `"wrought iron gate"`, 16:9.
   - `trabajo-escaleras`: `"steel staircase"`, 16:9.
   - `trabajo-techos`: `"metal roof structure"`, 16:9.
   - `trabajo-parrillas`: `"barbecue grill"`, 16:9.
   - `taller`: `"blacksmith workshop"` / `"welding workshop"`, 4:3, sin caras.
   Comandos de referencia:

   ```powershell
   node .agents/skills/design-taste-frontend/scripts/photos.mjs search "wrought iron gate" --count 8 --min 1920 --out .
   node .agents/skills/design-taste-frontend/scripts/photos.mjs fetch <ids> --hero <hero-id> --out .
   ```

   Usar el `<img>`/`<picture>` que imprime `fetch` más adelante; guardar los archivos en `assets/img/`. Si el hero no llega a 1920 px reales, probar otra consulta; **no upscalear**. Si no hay ninguna foto horizontal con zona calma, elegir la mejor y registrar el ajuste de `object-position` en el README.
5. Escribir `assets/img/standins.json` con los 8 objetos y sus archivos reales, fuente, licencia, URL de la ficha y fotógrafo. Las 8 entradas deben ser archivos distintos.
6. Anotar en el README que son fotos de stock provisorias, que se reemplazan por las 8 fotos propias y que el sitio no se indexa hasta entonces.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/page.test.mjs`
Expected: PASS (6 tests).

- [ ] **Step 5: Commit**

```powershell
git add assets/img tests/page.test.mjs README.md
git commit -m "chore: add logo derivatives and temporary stock photographs"
```

---

### Task 3: Shell, head, tokens y nav-mega

**Files:**
- Create: `index.html`, `assets/css/brand.css`, `assets/css/site.css`
- Modify: `tests/page.test.mjs`

**Interfaces:**
- Consumes: `assets/img/logo-monograma.png`, `nav-trabajos` (stock), kit CSS/JS.
- Produces: `<html>`/`<head>` definitivos; `<main id="top">`; el nav con los ids de destino `#servicios`, `#trabajos`, `#proceso`, `#preguntas`; los 7 hrefs `#servicio-*` que la tarea 5 debe satisfacer; los estilos base para las tareas 4–11.

- [ ] **Step 1: Write the failing test**

Agregar:

```js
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
  assert.match(html, /href="https:\/\/wa\.me\/5493484398634\?text=/);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/page.test.mjs`
Expected: FAIL — `index.html` missing.

- [ ] **Step 3: Build the shell and nav**

Copiar el shell de `assets/starter.html` a `index.html` y borrar el demo de `features`, los templates `quote-stat`, `peek-list`, `visit`, `drawing`, `booking-form`, `close-photo`, `close-word`, `links-visit` y el `actionbar` comentado. Dejar `main#top` vacío por ahora (con un comentario de sección) y el footer fuera hasta la tarea 9.

Reemplazar el `<html>`:

```html
<html lang="es" data-type="service" data-radius="soft" data-buttons="block" data-motion>
```

Head:
- `charset`, `viewport` con `viewport-fit=cover`.
- Title y description de la spec §9.5; `og:type`, `og:title`, `og:description`, `og:image` = `assets/share.jpg`, `twitter:card` = `summary_large_image`; `theme-color` `#0F1115`.
- `meta name="site-kind" content="other"`, `meta name="page-type" content="service"`, `meta name="robots" content="noindex"`.
- Canonical comentado (sin dominio).
- Favicon: `/assets/img/favicon-32.png`, `/assets/img/favicon-192.png`, `/assets/img/apple-touch-icon-180.png`; el `.ico` como fallback.
- Preconnect + Google Fonts exactos de la spec §4.
- Links al kit en el orden del starter: `assets/system.css`, `assets/ui/cards.css`, `assets/motion/motion.css`, `assets/backgrounds/backgrounds.css`, `assets/layout/layout.css`, `assets/icons/icon.css`; después `assets/css/brand.css` y `assets/css/site.css`.
- La línea inline de `m-enter` del starter; el `<script src="assets/backgrounds/backgrounds.js">` del starter.
- Comentario al inicio de `<body>` con la plan line de la spec §4.

Crear `assets/css/brand.css` con el bloque `:root` **exacto** de la spec §4 (tal como está, incluido `--ly-scale`). Crear `assets/css/site.css` con un comentario y, por ahora, solo los estilos base necesarios para que las secciones siguientes no inventen un sistema paralelo.

Nav (receta `nav-mega`, starter lines 105–150):
- `<header class="nav">`; `<a class="skip-link" href="#top">Saltar al contenido</a>` como primer hijo.
- Logo: `<a class="nav__logo" href="#inicio"><img src="assets/img/logo-monograma.png" alt="" width="32" height="32">Herrería Loma Verde</a>`.
- `<nav class="nav__links" id="nav-menu" aria-label="Principal">` con:
  - **Servicios** (con chevron) → `#servicios`; panel `.nav__menu` con 3 `.menu-col.span-3`: Aberturas (Portones y rejas / Cerramientos), Estructuras (Escaleras y barandas / Techos y tinglados / Entrepisos), A medida (Parrillas / Soldaduras), cada link a su `#servicio-*` con la línea de la spec §5; y `.menu-card.span-3.start-10` → `#trabajos` con la foto `data-slot="nav-trabajos"`, “Trabajos recientes” y “Ver trabajos”.
  - **Trabajos** → `#trabajos`; **Proceso** → `#proceso`; **Preguntas** → `#preguntas`.
- `.nav__actions` solo con el CTA `class="btn btn--primary"` → WhatsApp, texto “Pedir presupuesto”; sin segunda acción.
- `<button class="nav__toggle" type="button" aria-expanded="false" aria-controls="nav-menu" aria-label="Menú">` con el SVG del starter.
- Al pie del body: `<script type="module" src="assets/system.js"></script>`, `<script type="module" src="assets/motion/motion.js"></script>`, `<script type="module" src="assets/layout/layout.js"></script>`.

No dejar brackets visibles (`[Name]`, `[Main action]`, etc.). No usar el `.mark` dibujado: el logo es el PNG del cliente.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/page.test.mjs`
Expected: PASS (10 tests). Los tests de secciones posteriores todavía no existen.

- [ ] **Step 5: Commit**

```powershell
git add index.html assets/css tests/page.test.mjs
git commit -m "feat: add page shell, brand tokens and mega navigation"
```

---

### Task 4: Hero photo

**Files:**
- Modify: `index.html`, `assets/css/site.css`, `tests/page.test.mjs`

**Interfaces:**
- Consumes: `#top`, nav, `hero` stock, brand tokens, `data-enter`.
- Produces: `section#inicio` con el H1/lead/dato/CTAs; el anchor `#trabajos` para el link secundario.

- [ ] **Step 1: Write the failing test**

Agregar:

```js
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
  assert.match(hero, /href="#trabajos">Ver trabajos</);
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/page.test.mjs`
Expected: FAIL — `section #inicio` not found.

- [ ] **Step 3: Implement the hero**

Copiar el markup de `assets/layout/hero-photo.html` dentro de `<main id="top">`, como primera y única sección de la primera pantalla. No copiar su nav, footer ni otras secciones. Reemplazar:
- `id="inicio"`; el `<h1 id="hero-h">Herrería de obra en Zona Norte</h1>`; el lead exacto; el dato duro `Escobar · Lunes a viernes de 7 a 19` en el slot de hechos/notice que use el template (si el template tiene tres facts, dejar solo los datos reales, sin inventar el tercero).
- CTA primario: `Pedir presupuesto` → WhatsApp (el href completo de la constricción global) con el `svg.m-arrow` del starter si el template lo pide; CTA secundario: `Ver trabajos` → `#trabajos`.
- Foto: usar el `<img>`/`<picture>` que imprimió `photos.mjs fetch`; `data-slot="hero"`, `data-source="stand-in"`, `data-subject` real; `sizes="100vw"`, `srcset`, `width`, `height`, `fetchpriority="high"`, eager; alt descriptivo de la foto, sin decir que es del cliente.
- Mantener `data-enter` y la caja sólida del template. Ajustar solo `object-position`/`--p-h` en `assets/css/site.css` si la zona calma de la stock lo exige; nunca agregar scrim, velo, gradiente ni caption.
- Ajustar `assets/css/site.css` para el layout mobile del template si hace falta; no duplicar el CSS del kit.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/page.test.mjs`
Expected: PASS (12 tests).

- [ ] **Step 5: Commit**

```powershell
git add index.html assets/css/site.css tests/page.test.mjs
git commit -m "feat: add photographic hero with WhatsApp action"
```

---

### Task 5: Servicios en siete filas

**Files:**
- Modify: `index.html`, `assets/css/site.css`, `tests/page.test.mjs`

**Interfaces:**
- Consumes: los 7 hrefs `#servicio-*` del nav y la foto `servicios`.
- Produces: `section#servicios`; las 7 filas con ids `servicio-portones`, `servicio-escaleras`, `servicio-cerramientos`, `servicio-techos`, `servicio-entrepisos`, `servicio-parrillas`, `servicio-soldaduras`; el link “Consultar por WhatsApp”.

- [ ] **Step 1: Write the failing test**

Agregar:

```js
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/page.test.mjs`
Expected: FAIL — `section #servicios` not found.

- [ ] **Step 3: Implement the services list**

Insertar después del hero, con la receta `services-list`:

```html
<section class="section" id="servicios" aria-labelledby="servicios-h">
  <div class="wrap">
    <div class="section-head">
      <h2 id="servicios-h">Servicios</h2>
      <p>Diseño, fabricación y montaje de estructuras metálicas.</p>
    </div>
    <div class="grid grid--top fill">
      <ul class="rows span-5">
        <li id="servicio-portones"><span class="rows__name">Portones y rejas</span><p>Aberturas de hierro para casas y comercios.</p></li>
        <!-- las otras seis filas con el copy exacto de la spec §6 -->
      </ul>
      <div class="frame frame--photo frame--fill span-6 start-7">
        <img ... data-slot="servicios" ...>
      </div>
    </div>
    <a class="link" href="https://wa.me/5493484398634?text=...">Consultar por WhatsApp</a>
  </div>
</section>
```

- Usar los nombres y las líneas exactas de la spec §6; sin `.rows__value`, sin precios.
- Foto: `<img>` que imprimió `fetch`, `data-slot="servicios"`, `data-source="stand-in"`, `loading="lazy"`, `decoding="async"`, `srcset`, `sizes`, `width`, `height`, alt; sin caption.
- En `assets/css/site.css` agregar `#servicios .rows > li { scroll-margin-top: 96px; }` (ajustar al alto real del nav en la tarea 11).
- El link “Consultar por WhatsApp” usa el href completo de WhatsApp.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/page.test.mjs`
Expected: PASS (14 tests).

- [ ] **Step 5: Commit**

```powershell
git add index.html assets/css/site.css tests/page.test.mjs
git commit -m "feat: add the seven service rows"
```

---

### Task 6: Trabajos con photo-chapters

**Files:**
- Copy: `assets/moments/photo-chapters/{demo.html,moment.css,moment.js,meta.json}`, `assets/moments/moments.js`, `assets/moments/lib.js`
- Modify: `index.html` (head guard + modulepreload + section), `assets/css/site.css`, `tests/page.test.mjs`

**Interfaces:**
- Consumes: los 4 stand-ins `trabajo-*`; `system.js`; el ejemplo `assets/moments/_demo/in-page.html` para el markup de `photo-chapters`.
- Produces: `section#trabajos` con 4 capítulos, el momento montado y su fallback de movimiento reducido.

- [ ] **Step 1: Write the failing test**

Agregar:

```js
test('the work chapters use four distinct stand-in photographs', () => {
  const html = page();
  assert.match(html, /id="trabajos"/);
  assert.match(html, /data-moment="photo-chapters"/);
  assert.ok(text(html).includes('Trabajos recientes'));
  assert.ok(text(html).includes('Obras fabricadas y montadas por el taller.'));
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
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/page.test.mjs`
Expected: FAIL — no `#trabajos`.

- [ ] **Step 3: Copy and adapt the moment**

1. Copiar `assets/moments/photo-chapters/` completa desde el kit y copiar `assets/moments/moments.js` y `assets/moments/lib.js` (el kit los necesita). No editar sus archivos.
2. Leer `references/moments.md` y `assets/moments/_demo/in-page.html`; copiar el bloque de `photo-chapters` **service** adaptando los capítulos a:
   - `01 Portones` — `Portones de hierro a medida.` / `Fabricados y montados por el taller.`
   - `02 Escaleras` — `Escaleras y barandas de hierro.` / `Terminaciones para interiores y exteriores.`
   - `03 Techos` — `Techos y tinglados metálicos.` / `Estructuras para viviendas y galpones.`
   - `04 Parrillas` — `Parrillas y trabajos a medida.` / `Hechos en el taller.`
3. La sección lleva `<h2>Trabajos recientes</h2>` y el lead del spec §6; el panel de cada capítulo es parte del momento, no un caption. Usar las 4 fotos `trabajo-*` con `data-slot`, `data-source="stand-in"`, lazy, `srcset`, dimensiones y alt; no repetir el hero ni servicios.
4. En el `<head>`, agregar el guard y los `modulepreload` del starter (líneas 63–68) con `assets/moments/moments.js`, `assets/moments/lib.js` y `assets/moments/photo-chapters/moment.js`; el guard `mo-js`/`mo-safe` es obligatorio. `system.js` ya está cargado al final.
5. No agregar scroll-jacking, carrusel, tabs ni JS propio; el momento del kit hace el trabajo. Confirmar que el `moment.css` copiado trae el bloque `prefers-reduced-motion`; no pisarlo.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/page.test.mjs`
Expected: PASS (15 tests).

- [ ] **Step 5: Commit**

```powershell
git add index.html assets/moments tests/page.test.mjs
git commit -m "feat: add work chapters moment"
```

---

### Task 7: Proceso y El taller

**Files:**
- Modify: `index.html`, `assets/css/site.css`, `tests/page.test.mjs`

**Interfaces:**
- Consumes: la foto `taller`, el kit `card.card--row.span-4`, los tokens.
- Produces: `section#proceso` tipográfica y `section#taller` split; la única brand line “Hierro que se nota.”.

- [ ] **Step 1: Write the failing test**

Agregar:

```js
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/page.test.mjs`
Expected: FAIL — `section #proceso` not found.

- [ ] **Step 3: Implement both sections**

Proceso, receta `steps` sin panel fotográfico:
- `section#proceso`; h2 `Tres pasos`; 3 `article.card.card--row.span-4`, cada uno con el número `01`/`02`/`03`, `h3` y una línea; sin `<img>` ni panel con stock.
- Copy exacto de la spec §6.
- En `assets/css/site.css` dar a las cards el espacio vertical que el panel quitado deja (sin imágenes, sin numerales gigantes); no agregar flechas ni conectores.

El taller:
- `section#taller`; split con h2 `El taller`, la brand line `Hierro que se nota.` y el párrafo exacto de la spec §6; foto `taller` en el lado opuesto, `data-slot="taller"`, `data-source="stand-in"`, lazy, `srcset`, dimensiones, alt descriptivo; sin caption.
- Sin nombres, años ni equipo. La brand line no se repite en el footer ni en el hero; el footer usa “Herrería de obra y artística.”.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/page.test.mjs`
Expected: PASS (17 tests).

- [ ] **Step 5: Commit**

```powershell
git add index.html assets/css/site.css tests/page.test.mjs
git commit -m "feat: add process steps and workshop section"
```

---

### Task 8: Opiniones con word-highlight

**Files:**
- Copy: `assets/moments/word-highlight/{demo.html,moment.css,moment.js,meta.json}`
- Modify: `index.html` (modulepreload + section), `assets/css/site.css`, `tests/page.test.mjs`

**Interfaces:**
- Consumes: `5.0`/`4 opiniones` reales, la cita de Valentin, el link de Google Maps, el momento `word-highlight`.
- Produces: `section#opiniones` con `figure.quote` + `stat-aside`, avatar inicial “V”, estrellas accesibles y el link a Maps.

- [ ] **Step 1: Write the failing test**

Agregar:

```js
test('the opinions quote is real, attributed and linked to Google', () => {
  const html = page();
  assert.match(html, /id="opiniones"/);
  assert.match(html, /data-moment="word-highlight"/);
  assert.ok(text(html).includes('Excelentes trabajos el que hace Julio. Persona responsable, me entregó en tiempo y forma. Gracias.'));
  assert.ok(text(html).includes('Valentin Nosiglia'));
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/page.test.mjs`
Expected: FAIL — `section #opiniones` not found.

- [ ] **Step 3: Copy and adapt the moment**

1. Copiar `assets/moments/word-highlight/` completa desde el kit. Agregar su `modulepreload` en el `<head>` (junto al de `photo-chapters`) y mantener el guard `mo-js`. No editar los archivos del momento.
2. Leer `references/moments.md` y el demo de `word-highlight`; montar el bloque en `section#opiniones` con `data-moment="word-highlight"`.
3. Grid: `figure.quote.span-8` + `div.stat-aside.span-3.start-10` desde la misma línea superior. Copiar la cita exacta de la spec §6 en el `blockquote`.
4. Persona: `<span class="avatar" aria-hidden="true">V</span>`, `Valentin Nosiglia`, `Cliente en Google Maps`; cinco estrellas con `aria-label="5 de 5 estrellas"` (texto visible o `★★★★★`), sin retrato ni `<img>`.
5. Stat: `5.0` con `t-stat`; `4 opiniones en Google Maps`; link `Ver las 4 opiniones en Google Maps` → el short link de Maps.
6. Agregar a `assets/css/site.css` solo el avatar, las estrellas y el ajuste mobile de la cita/stat; el resto lo da `quote-stat` + `word-highlight`. El momento debe descansar entero con `prefers-reduced-motion`; no agregar animación propia.
7. No usar `aggregateRating` ni `Review` en JSON-LD; el número se muestra en la página y se linkea a Google.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/page.test.mjs`
Expected: PASS (18 tests).

- [ ] **Step 5: Commit**

```powershell
git add index.html assets/moments/word-highlight assets/css/site.css tests/page.test.mjs
git commit -m "feat: add real Google opinions with word-highlight moment"
```

---

### Task 9: Preguntas, cierre, footer y phone bar

**Files:**
- Modify: `index.html`, `assets/css/site.css`, `tests/page.test.mjs`

**Interfaces:**
- Consumes: todos los ids anteriores, el logo completo, los datos reales, el `actionbar` del kit.
- Produces: `section#preguntas` con 5 FAQ abiertas; `footer.closing#contacto` con close-type + footer-columns; `.actionbar` mobile; la línea de créditos.

- [ ] **Step 1: Write the failing test**

Agregar:

```js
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
  assert.match(sec, /href="#contacto">Pedir presupuesto</);
});

test('the close and footer carry the real contact data', () => {
  const html = page();
  assert.match(html, /<footer class="footer closing" id="contacto"/);
  assert.ok(text(html).includes('Contanos qué necesitás.'));
  assert.ok(text(html).includes('Lunes a viernes de 7 a 19.'));
  assert.match(html, /class="btn btn--primary btn--xl btn--wide"/);
  assert.ok(text(html).includes('Los Tilos 686, Escobar'));
  assert.match(html, /tel:\+543484398634/);
  assert.match(html, /https:\/\/www\.instagram\.com\/herrerialomaverde\//);
  assert.match(html, /https:\/\/www\.google\.com\/maps\/dir\/\?api=1&amp;destination=Los\+Tilos\+686/);
  assert.match(html, /class="actionbar"/);
  assert.ok(text(html).includes('© 2026 Herrería Loma Verde.'));
  assert.match(text(html), /Fotografías vía /);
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/page.test.mjs`
Expected: FAIL — `section #preguntas` not found.

- [ ] **Step 3: Build FAQ, close, footer and phone bar**

FAQ (`faq`):
- `section#preguntas` con split: h2 `Preguntas`, línea `Si no encontrás la tuya, escribinos.`, link `Pedir presupuesto` → `#contacto`; a la derecha `.faq` con 5 `.faq__item` (h3 + p), abiertas, sin `<details>`.
- Las 5 preguntas/respuestas exactas de la spec §6; sin tiempos, garantías ni cobertura extra.

Footer (`footer.closing`, close-type + footer-columns):
- `<footer class="footer closing" id="contacto" aria-labelledby="close-h">` con `.wrap` y exactamente dos filas.
- Fila 1 `.closing__cta.close--type`: h2 `Contanos qué necesitás.`; línea chica `Lunes a viernes de 7 a 19.`; `a.btn.btn--primary.btn--xl.btn--wide` → WhatsApp `Pedir presupuesto`; sin segundo botón.
- Fila 2 `.closing__links`: company block `span-4` con `logo-completo.png` (alt `Herrería Loma Verde`, ancho ~220) y la línea `Herrería de obra y artística.`; cuatro `.footer__col.span-2`:
  - **Servicios**: Portones y rejas → `#servicio-portones`, Escaleras y barandas → `#servicio-escaleras`, Techos y tinglados → `#servicio-techos`, Trabajos a medida → `#servicio-parrillas`.
  - **Trabajos**: Trabajos → `#trabajos`, Proceso → `#proceso`, El taller → `#taller`, Preguntas → `#preguntas`.
  - **Visitanos**: `Los Tilos 686, Escobar`; `Lunes a viernes de 7 a 19`; `Cómo llegar` → `https://www.google.com/maps/dir/?api=1&destination=Los+Tilos+686,+B1628+Escobar,+Provincia+de+Buenos+Aires` (con `&amp;` en el HTML).
  - **Contacto**: WhatsApp → `wa.me`; Teléfono → `tel:+543484398634`; Instagram → el perfil; Opiniones → `#opiniones`.
- Legal: `© 2026 Herrería Loma Verde.` y la línea de créditos de las fotos (`Fotografías vía ...`) al final; sin Privacy/Terms, sin newsletter, sin iconos sociales dibujados.
- Agregar el `actionbar` del starter después del footer, mobile only, con `aria-label="Acciones rápidas"` y el CTA de WhatsApp; no agregar JS: `system.js` lo muestra/oculta. Agregar a `site.css` el `padding-bottom` mobile para que no tape contenido (usar `safe-area-inset-bottom`).
- Correr `photos.mjs credits --out . --text` y pegar la línea (traducida si hace falta) en el footer; la lista completa va al README/`standins.json`.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/page.test.mjs`
Expected: PASS (22 tests).

- [ ] **Step 5: Commit**

```powershell
git add index.html assets/css/site.css tests/page.test.mjs README.md
git commit -m "feat: add FAQs, closing, footer and mobile action bar"
```

---

### Task 10: JSON-LD, share image y metadatos finales

**Files:**
- Modify: `index.html`, `tests/page.test.mjs`
- Create: `assets/share.jpg`

**Interfaces:**
- Consumes: la página completa, el hero stock, los datos reales.
- Produces: JSON-LD `HomeAndConstructionBusiness` + `FAQPage`; `assets/share.jpg`; el head final `noindex`.

- [ ] **Step 1: Write the failing test**

Agregar:

```js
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/page.test.mjs`
Expected: FAIL — no JSON-LD / `assets/share.jpg` missing.

- [ ] **Step 3: Add the schema and share image**

1. Insertar un `<script type="application/ld+json">` con `@context` `https://schema.org` y `@graph`:
   - `HomeAndConstructionBusiness`: `name` Herrería Loma Verde; `description` de la spec; `address` con `streetAddress` `Los Tilos 686`, `postalCode` `B1628`, `addressLocality` `Escobar`, `addressRegion` `Provincia de Buenos Aires`, `addressCountry` `AR`; `telephone` `+54 3484 398634`; `openingHoursSpecification` lunes a viernes 07:00–19:00; `areaServed` `Zona Norte, Buenos Aires`; `sameAs` Instagram y el short link de Maps; `hasMap` el short link; `image` `assets/share.jpg`. Sin `url` hasta tener dominio.
   - `FAQPage` con las mismas 5 preguntas/respuestas visibles.
   - Sin `aggregateRating` ni `Review`.
2. Generar la imagen de compartir: correr `shoot.mjs` con el hero a 1440 y copiar el tile 1200×630 que imprime junto a la página como `assets/share.jpg`. Si el tile no existe, recortar el hero a 1200×630 con la caja/tipografía del sitio; no usar una foto distinta.
3. Verificar el head: `og:image` relativo `assets/share.jpg`; `og:title`/`og:description`; `twitter:card`; favicons; `theme-color`; canonical comentado; `noindex` activo. No agregar `og:url` ni `url` sin dominio.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/page.test.mjs`
Expected: PASS (24 tests).

- [ ] **Step 5: Commit**

```powershell
git add index.html assets/share.jpg tests/page.test.mjs
git commit -m "feat: add local business schema and share image"
```

---

### Task 11: Checks de la skill y correcciones visuales

**Files:**
- Modify: `index.html`, `assets/css/site.css` (solo correcciones), `README.md`
- Create/local: `.taste-skill/waivers.json`, `.taste-skill/chrome-check/`, `shots/`

**Interfaces:**
- Consumes: la página completa y los scripts de la skill.
- Produces: todos los checks sin FAIL inesperado; el set de waivers justificado; capturas para la revisión visual.

- [ ] **Step 1: Run the unit suite**

Run: `node --test tests/page.test.mjs`
Expected: PASS (24 tests).

- [ ] **Step 2: Copy-lint**

Run: `node .agents/skills/design-taste-frontend/scripts/copy-lint.mjs index.html --kind service`
Expected: fix every FAIL; keep only the WARNs explained by the spec (real quotes, real address/phone, stock, dark page). Re-run until stable.

- [ ] **Step 3: Consistency and layout checks**

Run one at a time, foreground:

```powershell
node .agents/skills/design-taste-frontend/scripts/consistency.mjs index.html --widths 1440,1024,820,768,390 --rhythm-widths 1440,820,768,390 --profile .taste-skill/chrome-check --page service --category "herrería de obra" --primary "Pedir presupuesto"
node .agents/skills/design-taste-frontend/assets/layout/check.mjs --url index.html --profile .taste-skill/chrome-check --sizes 1440x900,1024x768,820x1180,768x1024,390x844 --shots shots/layout
```

Expected: no FAIL except the documented false positives (dark page, real address/phone, stock, quote-stat without portrait, steps without photo). Fix layout, overflow, tap sizes, section heights, focus and reduced-motion issues.

- [ ] **Step 4: Screenshots and perf**

```powershell
node .agents/skills/design-taste-frontend/scripts/shoot.mjs --url index.html --w 1440 --out shots/1440.png --profile .taste-skill/chrome-check
node .agents/skills/design-taste-frontend/scripts/shoot.mjs --url index.html --w 390 --out shots/390.png --profile .taste-skill/chrome-check
node .agents/skills/design-taste-frontend/scripts/perf.mjs index.html --profile .taste-skill/chrome-check
```

Shoot also 1024, 820 and 768; review every shot at 100% against the checklist in the skill and the spec §7. Fix empty frames, overlaps, crops, the hero box/stock calm side, the services scroll offset and the phone bar/footer. Fix every `perf.mjs` FAIL (image weight, layout shift, contexts); no waivers for perf.

- [ ] **Step 5: Credits and waivers**

Run `node .agents/skills/design-taste-frontend/scripts/photos.mjs credits --out . --text`; paste the resulting line in the footer, then run the unit suite again. Create `.taste-skill/waivers.json` with one entry per false positive, using the checker's id and the exact reason from spec §11: dark page, `street-number`, `phone-number`, real quote copy, `quote-stat` without portrait, `steps` without photos, stock stand-ins, no form. Do not waive `photo-upscale`, overflow, reduced-motion hidden content, broken links or tap-size.

- [ ] **Step 6: Commit**

```powershell
git add index.html assets/css/site.css README.md tests/page.test.mjs
git commit -m "fix: pass copy, layout and performance checks"
```

---

### Task 12: Gate, GitHub Pages y entrega

**Files:**
- Modify: `README.md`, `index.html` (solo si el gate lo pide), `robots.txt`, `.nojekyll`
- Create: `.taste-skill/waivers.json` (ya local), commit final

**Interfaces:**
- Consumes: repo local, cuenta de GitHub del cliente, gate armado.
- Produces: `GATE: PASS`/`GATE: OPEN` reportado; URL pública de GitHub Pages; lista de stand-ins y pendientes para el cliente.

- [ ] **Step 1: Run the finish gate**

Run: `node .agents/skills/design-taste-frontend/scripts/gate.mjs index.html`
Expected: last line `GATE: PASS` or `GATE: OPEN`. Fix real FAILs and rerun (max 3 rounds); a false positive goes to `.taste-skill/waivers.json` with its reason. If the gate says `GATE: ERROR`/`GATE: OFF`, record the line and continue; do not rerun.

- [ ] **Step 2: Verify the unit suite and content**

Run: `node --test tests/page.test.mjs`
Expected: PASS (24 tests). Re-check the five Review Focus items manually: every WhatsApp CTA, the address, 390/320, reduced motion, stock/noindex.

- [ ] **Step 3: Publish to GitHub Pages**

Confirm `gh auth status` and ask the user for the repo owner only if it is not already known. Then:

```powershell
gh repo create <owner>/herreria-loma-verde --public --source . --remote origin --push
gh api repos/<owner>/herreria-loma-verde/pages -X POST -f "source[branch]=main" -f "source[path]=/"
```

If `gh` is unavailable, create the repo in the GitHub web UI, add the remote and push `main`, then enable Pages from `main` / root in Settings. Wait for the deploy.

- [ ] **Step 4: Verify the public sample**

```powershell
$url = "https://<owner>.github.io/herreria-loma-verde/"
curl.exe -sS $url | Select-String -Pattern '<title>Herrería Loma Verde','noindex','wa.me/5493484398634','Los Tilos 686'
curl.exe -sS "${url}robots.txt"
curl.exe -I "${url}assets/css/site.css"
curl.exe -I "${url}assets/share.jpg"
curl.exe -I "${url}.agents/"
curl.exe -I "${url}.taste-skill/"
```

Expected: 200 for the page/CSS/share; `robots.txt` with `Disallow: /`; `.agents/` and `.taste-skill/` 404; title/noindex/WhatsApp/address in the page. Check the `wa.me` link and the phone from a phone if possible. Do not remove `noindex`/`robots.txt`: the stock photos are still temporary.

- [ ] **Step 5: Update README and commit**

Actualizar el README con la URL, el `GATE:` line, la tabla de 8 stand-ins (slot, archivo, fuente, licencia), las 8 fotos que debe entregar el cliente, la instrucción de reemplazo y el recordatorio de quitar `noindex`/`robots.txt` recién después. Luego:

```powershell
git add README.md index.html robots.txt .nojekyll
git commit -m "docs: record sample URL, stand-ins and launch checklist"
git push
```

- [ ] **Step 6: Report**

Entregar al cliente: `GATE:` line primero; waivers con razón; FAILs abiertos si hay; la URL; las 8 fotos de stock y las 8 propias a conseguir; la dirección real y la nota de Google Business Profile; el estado de `noindex`; el dominio/canonical pendiente; la cuarta opinión no inventada; y el costo/estado del WhatsApp. No declarar terminado nada que el gate o los tests no confirmen.

---

## Self-Review

- **Cobertura de la spec:** resumen/objetivos (global constraints + tasks), datos reales (tasks 2, 9, 10), paleta/tipografía (task 3), nav (task 3), hero (task 4), servicios (task 5), trabajos/photo-chapters (task 6), proceso/taller (task 7), opiniones/word-highlight (task 8), FAQ (task 9), footer/phone bar (task 9), SEO/JSON-LD/share (task 10), accesibilidad/performance/checks (tasks 3–11), fotos/stock/noindex (tasks 2, 9, 11, 12), GitHub Pages (task 12), waivers (task 11).
- **Pasos:** cada tarea tiene test que falla, comando, implementación, test que pasa y commit; las tareas 11–12 usan los checks de la skill como verificación y no escriben código de producción nuevo.
- **Tipos/Interfaces:** los helpers `read`/`exists`/`page`/`text`/`imgs`/`attr`/`section`/`pngSize` se definen una vez en la tarea 1; los ids `#servicio-*` de la tarea 5 satisfacen los hrefs de la tarea 3; `standins.json` es la interfaz de assets para las tareas 4–7 y el README.
- **Review Focus:** cada uno de los cinco puntos tiene su test en la tarea que lo posee (9, 9–10, 11, 11, 2/9); los chequeos de navegador de la tarea 11 cubren los que no se pueden probar con strings.
- **Proporción:** el plan fija los valores, el copy y los tests; no transcribe el HTML/CSS final. Las tareas de layout delegan en las recetas del kit y en los checks de la skill.

## Execution Handoff

Plan completo. Revisarlo antes de implementar. El método de ejecución no está elegido todavía; el usuario debe elegir entre **subagent-driven** y **native**. Para este plan conviene **native**: las 12 tareas editan el mismo `index.html` y `site.css` en secuencia, y el gate de la skill hace la verificación independiente al final; subagentes paralelos chocarían en los mismos archivos.

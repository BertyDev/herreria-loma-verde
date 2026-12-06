# Herrería Loma Verde — "Precisión Industrial" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the Herrería Loma Verde static landing page on branch `redesign/industrial-precision` using the approved industrial-precision design system, 9 real photos from `@herrerialomaverde`, verified workshop data from Julio Fernández, GSAP/ScrollTrigger animations, and pure-frontend WhatsApp quote pre-qualification.

**Architecture:** Zero-build static site (HTML5, 5 layered native CSS files, 8 ES modules with clean `init*(ctx) -> cleanup()` contracts, and local vendored `gsap.min.js` + `ScrollTrigger.min.js`). Every motion feature is gated behind `gsap.matchMedia()` (`>=1280px`, `>=1024px`, `<=1023px`, `prefers-reduced-motion: reduce`) and degrades safely to a fully visible, functional page if JS or GSAP fails.

**Tech Stack:** HTML5, Native CSS Custom Properties, Vanilla ES Modules, GSAP 3 + ScrollTrigger (local vendor), `ffmpeg` (`libwebp` + `mjpeg` for local asset processing), Node `26.x` built-in `node:test` + `node:zlib`.

**Spec:** [docs/superpowers/specs/2026-12-06-herreria-loma-verde-industrial-design.md](file:///d:/BertyDev/Herreria%20Loma%20Verde/web/docs/superpowers/specs/2026-12-06-herreria-loma-verde-industrial-design.md)

## Global Constraints

- **Zero build:** HTML/CSS/JS plano con rutas relativas compatibles con GitHub Pages y nginx/OKE; sin bundler ni `package.json`.
- **Bundle JS total:** `< 80 KB` gzipped combinando `assets/vendor/*.js` y `assets/js/*.js`.
- **LCP y medios:** `< 1.8 s`; todas las fotos de obra en WebP (`loading="lazy"` en la grilla, `loading="eager"` solo en la obra destacada del comparador, sin `fetchpriority="high"` bajo el pliegue); texturas resueltas con CSS gradients + SVG noise inline `< 1 KB`.
- **Veracidad estricta:** Datos reales confirmados de Julio (`15 años`, `Los Tilos 686, Escobar`, `03484-398634` / `https://wa.me/5493484398634`, `Lun–Vie 7 a 19`, `visita sin cargo hasta 20 km`, `presupuesto en 24 hs`, `garantía por defectos de fabricación y colocación`, `MIG / electrodo`, `automatización`, `antióxido / sintético / poliuretano`, `5.0 ★ · 4 opiniones` con las 3 citas textuales reales).
- **Prohibiciones absolutas:** Cero menciones a `epoxi` como oferta, cero cifras inventadas (`+300 obras`), cero `viviendas modulares`, cero stock/créditos de `Wikimedia`, cero fotos del Post 10 de Instagram, y borde `1328` recortado en la foto del portón.
- **Logo e indexación:** Conservar `assets/img/logo-monograma.png`, `logo-completo.png` y favicons PNG existentes sin redibujar; mantener `<meta name="robots" content="noindex">` y `robots.txt` (`Disallow: /`) sin `<link rel="canonical">`.
- **Accesibilidad WCAG AA:** Texto `#0D0F12` obligatorio sobre `--accent-forge` (`#FF5A1F`, `6.15:1`); `--text-muted` (`#64748B`) solo decorativo (`aria-hidden="true"`); etiquetas legibles en `--text-secondary` (`#94A3B8`) o `--text-primary` (`#F1F5F9`); targets táctiles `>= 44×44 px`; `:focus-visible` nítido; `prefers-reduced-motion: reduce` sin animaciones.

## Review Focus

1. **Fallo de GSAP o `prefers-reduced-motion: reduce` ocultando contenido:** si el CSS base dejara elementos en `opacity: 0`, el sitio fallaría sin JS o con movimiento reducido. *Esperado:* cero `opacity: 0` fuera de `html.js-gsap` y override explícito en `@media (prefers-reduced-motion: reduce)`. (Pinned in Task 2)
2. **Inputs vacíos o caracteres especiales en el Cotizador WhatsApp (`&`, `?`, `#`, `%`, acentos, saltos de línea):** una URL mal armada rompe `wa.me` o imprime `undefined`. *Esperado:* `buildWhatsAppUrl()` aplica `encodeURIComponent`, reemplaza vacíos con defaults limpios y siempre genera una URL válida sobre `5493484398634`. (Pinned in Task 6)
3. **Drag/teclado fuera de rango en el Comparador "Plano Técnico vs. Obra":** arrastrar fuera del marco o abusar de flechas no puede romper `--split` ni desincronizar `aria-valuenow`. *Esperado:* `clampSplit()` acota `[5, 95]` incluso ante `NaN`/negativos/`>100` y mantiene sincronizados estilo y ARIA. (Pinned in Task 5)
4. **Foco escapado o scroll bloqueado al cerrar/redimensionar Drawer Mobile y Lightbox "Portón Corredizo":** cerrar con `Esc` o pasar a desktop (`>=1024px`) con el drawer abierto no puede dejar `body` bloqueado ni perder el foco del botón disparador. *Esperado:* cierre automático al cruzar `1024px`, restauración de foco y liberación de scroll. (Pinned in Task 4 & Task 5)
5. **Filtración de términos prohibidos, stock legacy, chapa `1328` o exceso de peso JS (`>= 80 KB`):** una regresión en copy o vendor rompería promesas de Julio o el presupuesto de carga. *Esperado:* tests automatizados verifican lista negra de términos, ausencia de archivos legacy/Wikimedia, recorte cuadrado del portón (`<= 840px`) y tamaño gzipped `< 80 KB`. (Pinned in Task 1, Task 3 & Task 6)

---

### Task 1: Limpieza legacy, vendor GSAP local y pipeline de las 9 fotografías reales WebP

**Files:**
- Delete: `assets/system.css`, `assets/system.js`, `assets/backgrounds/`, `assets/layout/`, `assets/moments/`, `assets/motion/`, `assets/ui/`, `assets/icons/`, `assets/css/brand.css`, `assets/css/site.css`, `assets/img/photo-f*.webp`, `assets/img/standins.json`, `assets/img/credits.json`, `creditos.html`
- Create: `assets/vendor/gsap.min.js`, `assets/vendor/ScrollTrigger.min.js`
- Create: `assets/img/obras/obra-01-techo-loma-verde.webp` (+ `-480.webp`) through `obra-09-techo-detalle-correas.webp` (+ `-480.webp`)
- Modify: `assets/share.jpg` (`1200×630` regenerated from `obra-01-techo-loma-verde`)
- Test: `tests/page.test.mjs` (asset, legacy-cleanup and vendor tests)

**Interfaces:**
- Consumes: Cached authentic photos in `C:\Users\el_be\.gemini\antigravity\brain\9e1735df-5a12-4181-acd8-95f52133aa96\scratch\ig-selected\` and existing PNG logos/favicons in `assets/img/`.
- Produces: Local `assets/vendor/gsap.min.js` and `assets/vendor/ScrollTrigger.min.js`; 9 paired WebP work photos (`assets/img/obras/<slug>.webp` + `<slug>-480.webp`) with `obra-02-porton-metal-desplegado` cropped `840x840` at `x=0,y=60` (excluding the `1328` plaque); real `assets/share.jpg` (`1200×630`).

- [ ] **Step 1: Write failing asset, legacy-cleanup, and vendor tests in `tests/page.test.mjs`**

Replace the old kit/stand-in tests at the top of `tests/page.test.mjs` with tests asserting:
- `legacy kit and stock files are removed`: none of `assets/system.css`, `assets/system.js`, `assets/moments`, `assets/img/standins.json`, `creditos.html`, or any `assets/img/photo-f*.webp` exist.
- `brand logos and favicons stay intact`: `logo-monograma.png` (`512×512`), `logo-completo.png`, `favicon-32.png`, `favicon-192.png`, `apple-touch-icon-180.png`, `favicon.ico`, `robots.txt` (`Disallow: /`), `.nojekyll`.
- `local GSAP vendor files exist and fit budget`: `assets/vendor/gsap.min.js` and `assets/vendor/ScrollTrigger.min.js` exist and their combined `zlib.gzipSync` byte length is `< 45 * 1024`.
- `nine real WebP works exist with 480w variants and porton privacy crop`: for all 9 slugs from Spec §5, both `<slug>.webp` and `<slug>-480.webp` exist as valid WebP (`1:1`, `480×480` for `-480.webp`), `obra-01-techo-loma-verde.webp` is `1080×1080`, `obra-02-porton-metal-desplegado.webp` is `<= 840×840` (proving the right-pillar crop), and `assets/share.jpg` is a valid `1200×630` JPEG.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/page.test.mjs`
Expected: FAIL on legacy files still present, missing `assets/vendor/*.js`, and missing `assets/img/obras/*.webp`.

- [ ] **Step 3: Delete legacy kit & Wikimedia stock files and fetch pinned local GSAP 3.12.7 + ScrollTrigger**

Remove all files listed in `Delete:` above (keeping `assets/img/logo-*.png` and `favicon*`). Download minified `gsap.min.js` and `ScrollTrigger.min.js` (GSAP `3.12.7` from jsDelivr/cdnjs) into `assets/vendor/` and verify valid JS headers and gzipped size `< 45 KB`.

- [ ] **Step 4: Process all 9 real photos into `assets/img/obras/` and regenerate `assets/share.jpg` via `ffmpeg`**

Convert each cached photo from `scratch/ig-selected/` using `ffmpeg -c:v libwebp -quality 82`:
- Map `02-techo-estructura-negra.webp` → `obra-01-techo-loma-verde` (`1080×1080` + `480×480`)
- Map `01-porton-metal-desplegado.jpg` → `obra-02-porton-metal-desplegado` with `-vf "crop=840:840:0:60"` (`840×840` + `480×480`)
- Map `04-mesa-base-geometrica.webp` → `obra-03-mesa-base-geometrica` (`960×960` + `480×480`)
- Map `06-biblioteca-hierro-madera.jpg` → `obra-04-biblioteca-hierro-madera` (`1080×1080` + `480×480`)
- Map `11-galeria-gran-escala-obra.webp` → `obra-05-galeria-obra-loma-verde` (`720×720` + `480×480`)
- Map `08-ventanal-hierro-repartido.jpg` → `obra-06-ventanal-hierro-repartido` (`768×768` + `480×480`)
- Map `09-puerta-interior-vidrio-repartido.webp` → `obra-07-puerta-vidrio-repartido` (`749×749` + `480×480`)
- Map `10-vitral-hierro-artistico.webp` → `obra-08-vitral-hierro-artistico` (`749×749` + `480×480`)
- Map `03-techo-detalle-correas.webp` → `obra-09-techo-detalle-correas` (`918×918` + `480×480`)
- Generate `assets/share.jpg` from `obra-01-techo-loma-verde.webp` (`-vf "scale=1200:-1,crop=1200:630:0:180" -q:v 3`).
- Inspect `obra-02-porton-metal-desplegado.webp` and `assets/share.jpg` via `read_file` to visually confirm `1328` is completely removed and framing is clean.

- [ ] **Step 5: Run tests and verify pass**

Run: `node --test tests/page.test.mjs`
Expected: PASS on all asset, vendor, privacy-crop, and legacy-cleanup tests.

- [ ] **Step 6: Commit**

```powershell
git add -A assets tests/page.test.mjs creditos.html
git commit -m "chore: replace legacy kit and stock photos with real workshop WebP assets and local GSAP"
```

---

### Task 2: Sistema visual CSS modular (`tokens.css`, `base.css`, `layout.css`, `sections.css`, `effects.css`)

**Files:**
- Create: `assets/css/tokens.css`, `assets/css/base.css`, `assets/css/layout.css`, `assets/css/sections.css`, `assets/css/effects.css`
- Test: `tests/page.test.mjs` (CSS tokens, WCAG contrast, safe no-JS visibility & reduced-motion contract)

**Interfaces:**
- Consumes: CSS tokens and layout/motion contracts from Spec §3, §6, §7.
- Produces: Semantic classes consumed by `index.html` and JS modules:
  - State hooks: `html.js-gsap`, `.site-nav.is-scrolled`, `.is-open` (drawer/lightbox), `.is-active` (tabs, swatches, chips, process milestones), `.is-cooling` (thermal hover cooldown), `.is-impact` (80ms `1.5px` bounce), `.is-stamped` (cold-stamping plate), `.is-visible` (WhatsApp FAB).
  - Dynamic CSS vars: `--mouse-x`, `--mouse-y` (services grid & hot-seal button), `--split` (comparator `%`, default `48%`), `--wheel-deg` (sliding-gate rail wheels).

- [ ] **Step 1: Add failing CSS contract tests to `tests/page.test.mjs`**

Add tests asserting:
- `design tokens match Spec §3 verbatim`: `tokens.css` defines `--bg-canvas: #0D0F12`, `--bg-surface: #151920`, `--bg-surface-elevated: #1D222B`, `--border-subtle: #262C36`, `--border-strong: #3B4454`, `--text-primary: #F1F5F9`, `--text-secondary: #94A3B8`, `--text-muted: #64748B`, `--accent-forge: #FF5A1F`, `--accent-forge-hot: #FFF1E6`, `--accent-forge-cool: #7F1D1D`, `--accent-arc: #38BDF8`, `--accent-whatsapp: #25D366`, `'Barlow Condensed'`, `'Inter'`, `'JetBrains Mono'`.
- `all 5 stylesheets exist and enforce WCAG AA and reduced-motion`: `effects.css` includes `@keyframes forge-heat`, `@keyframes forge-cool`, `@keyframes mech-impact`, and `@media (prefers-reduced-motion: reduce)` disabling animations/transitions; `sections.css` uses `var(--bg-canvas)` (never `#fff` or `#F1F5F9`) as text color on `.btn--forge` / mobile `.btn--seal`; `layout.css` hides `.scroll-ruler` below `1280px`; no CSS rule sets `opacity: 0` on content containers outside `html.js-gsap` or hidden overlay/FAB/tooltip states.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/page.test.mjs`
Expected: FAIL because `assets/css/tokens.css` and sibling stylesheets do not exist yet.

- [ ] **Step 3: Implement `tokens.css`, `base.css`, `layout.css`, `sections.css`, and `effects.css`**

- `assets/css/tokens.css`: exact `:root` tokens from Spec §3 + container/gutter scale.
- `assets/css/base.css`: box-sizing reset, dark steel canvas with CSS blueprint grid (`40px` cells using `--bg-blueprint-grid`) + inline SVG `feTurbulence` data-URI noise overlay (`< 1 KB`, `opacity: 0.035`), typography scale (`clamp()` matching Spec §3, body `>= 16px`, `max-width: 60ch`), `.skip-link`, `.sr-only`, `:focus-visible` (`2px solid var(--accent-forge)`, `2px` offset), buttons `.btn--forge` (`color: var(--bg-canvas)`), `.btn--ghost`.
- `assets/css/layout.css`: `.container` (`max-width: 1280px`), `.site-nav` (transparent at top, `.is-scrolled` `rgba(13,15,18,0.9)` + `blur(8px)` + `1px` border), `.scroll-ruler` (`display: none` `< 1280px`, fixed right edge `>= 1280px`), `.gate-drawer` & `.gate-lightbox` with visible top SVG rail + `.gate-wheel` rotating via `var(--wheel-deg)`, `.wa-fab` (`z-index: var(--z-fab)`, hidden/inert until `.is-visible`, `#25D366` indicator + desktop tooltip), 2-row `.site-footer`.
- `assets/css/sections.css`: Hero blueprint corners (`+`), framed H1 + SVG arc overlay + Canvas layer + 3-cell technical bar; Services 2×2 grid (`gap: 1px`) + 2-cell complementary strip + SVG beams + 4 corner rivets; Obras split comparator (`--split: 48%`, `clip-path: inset(0 calc(100% - var(--split)) 0 0)`, incandescent `2px` plasma divider + `44×44` slider handle) + blueprint title-block panel + filter tabs + 3-col `1:1` gallery grid; Proceso vertical SVG weld axis + 4 milestone rows; Respaldo 4-cell stamped spec sheet + 3 Google review cards + 5 open FAQ items; Muestrario 4 procedural finish swatches (CSS gradients + SVG noise) + preview panel + Cotizador chips/inputs + contact column.
- `assets/css/effects.css`: `@keyframes forge-heat` (`0.1s`, `#FFF1E6 -> #FF5A1F`), `@keyframes forge-cool` (`1.6s`, `#FF5A1F -> #7F1D1D 35% -> #262C36`), radial border illumination via `--mouse-x`/`--mouse-y` on `.services-grid` (`@media (hover: hover)`), `@keyframes mech-impact` (`1.5px / 80ms`), `.stat-cell.is-stamped` inset shadow/engrave, `.btn--seal` desktop pointer-tracking radial forge glow + mobile solid `--accent-forge` (`color: var(--bg-canvas)`), and comprehensive `@media (prefers-reduced-motion: reduce)` reset.

- [ ] **Step 4: Run tests and verify pass**

Run: `node --test tests/page.test.mjs`
Expected: PASS on all asset and CSS contract tests.

- [ ] **Step 5: Commit**

```powershell
git add assets/css tests/page.test.mjs
git commit -m "feat: add modular industrial precision CSS design system and metal physics styles"
```

---

### Task 3: `index.html` semántico completo (Secciones 0–7, Plano Técnico SVG a medida y JSON-LD)

**Files:**
- Modify: `index.html`
- Test: `tests/page.test.mjs` (HTML structure, real copy, forbidden terms, JSON-LD, accessibility & SVG blueprint assertions)

**Interfaces:**
- Consumes: All 5 CSS stylesheets from Task 2, all 9 WebP photos + logos from Task 1, local `assets/vendor/gsap.min.js` + `ScrollTrigger.min.js`, and `<script type="module" src="assets/js/main.js">`.
- Produces: Stable DOM hooks for Tasks 4–6:
  - Nav/Drawer: `#site-nav`, `#nav-toggle`, `#mobile-gate`, `#mobile-gate-close`
  - Hero: `#inicio`, `#hero-arc-svg`, `#hero-sparks-canvas`
  - Services: `#servicios`, `#services-grid`, `.service-beam--top`, `.service-beam--bottom`, `.service-card`, `.rivet`, `.fx-thermal`
  - Obras/Comparator/Lightbox: `#obras`, `#comparator`, `#comparator-handle` (`role="slider"`), `#comparator-cta`, `#gallery-tabs` (`button[data-filter]`), `#gallery-grid` (`.work-card[data-category]`), `#work-lightbox`, `#lightbox-img`, `#lightbox-title`, `#lightbox-meta`, `#lightbox-wa`, `#lightbox-prev`, `#lightbox-next`, `#lightbox-close`
  - Process/Respaldo/Opinions/FAQ: `#proceso`, `#weld-path`, `#weld-tip`, `.process-step`, `#respaldo`, `.stat-cell`, `#opiniones`, `#preguntas`
  - Finishes/Quote/Globals: `#presupuesto`, `#finish-swatches` (`button[data-finish]`), `#finish-preview-*`, `#quote-form`, `#quote-chips` (`button[data-type]`), `#quote-measures`, `#quote-zone`, `#quote-finish-display`, `#quote-notes`, `#quote-submit`, `#scroll-ruler`, `#ruler-value`, `#ruler-section`, `#ruler-needle`, `#wa-fab`

- [ ] **Step 1: Add failing HTML, copy, truth, JSON-LD, and accessibility tests to `tests/page.test.mjs`**

Add tests asserting:
- `metadata, fonts, noindex and JSON-LD`: `<title>`, meta description, `noindex`, no `<link rel="canonical">`, `theme-color="#0D0F12"`, `assets/share.jpg`, Google Fonts (`Barlow+Condensed`, `Inter`, `JetBrains+Mono`), valid JSON-LD `HomeAndConstructionBusiness` (`Los Tilos 686`, `+54 3484 398634`, `07:00`–`19:00`, Instagram + Maps) + `FAQPage` (5 updated questions), no `aggregateRating` or `Review`.
- `verified Julio data present and forbidden claims absent`: visible text contains `HIERRO A MEDIDA. ESTRUCTURAS QUE DURAN.`, `+15 AÑOS`, `24 HS`, `20 KM`, `5.0`, `MIG / ELECTRODO`, `Valentin Nosiglia`, `Carolina Rolon`, `Pablo`, `Los Tilos 686`, `03484-398634`, `Parrillas`, `Soldaduras y Reparaciones`, and **does NOT match** `/epoxi/i`, `/\+300\s*obras/i`, `/wikimedia/i`, `/viviendas\s+modulares/i`, `/photo-f\d/i`.
- `all 9 real works, comparator blueprint SVG and 4 non-epoxy finishes exist`: 9 `.work-card` items pointing to `assets/img/obras/obra-01..09*.webp` (`loading="lazy"`), featured comparator using `obra-01-techo-loma-verde.webp` (`loading="eager"`, no `fetchpriority="high"`) paired with inline `<svg viewBox="0 0 1000 1000"` containing structural callouts, 4 finish swatches (`Negro Mate`, `Poliuretano Satinado`, `Gris Grafito Forja`, `Sintético Semimate`), and `role="slider"` with `aria-valuemin="5"` `aria-valuemax="95"`.
- `navigation, a11y landmarks and WhatsApp links`: `.skip-link` → `#contenido`, single `<h1>`, no skipped heading levels, every `href="#..."` matches an `id`, drawer and lightbox carry `aria-controls` / `role="dialog"` / `aria-modal="true"`, and all `wa.me` links use `5493484398634`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/page.test.mjs`
Expected: FAIL against the old `index.html`.

- [ ] **Step 3: Author the new `index.html` implementing Spec §6 verbatim**

Write the complete semantic `index.html`:
- Head: meta tags, OG/Twitter `assets/share.jpg`, favicons, Google Fonts (`display=swap`), 5 stylesheets (`tokens.css` → `effects.css`), JSON-LD `HomeAndConstructionBusiness` + updated 5-item `FAQPage`.
- Body: Skip link, sticky header + mobile "Portón Corredizo" drawer (with inline SVG rail + 2 wheels), right-edge `.scroll-ruler` (`aria-hidden="true"`), `<main id="contenido">` with all sections (`#inicio`, `#servicios` with `MOD-01..06`, `#obras` with the custom `1000×1000` CAD SVG wireframe traced onto `obra-01-techo-loma-verde.webp` + title-block + 5 filter tabs + 9 `.work-card` buttons, `#proceso` with SVG vertical weld path + 4 steps, `#respaldo` with 4 stamped cells, `#opiniones` with 3 real Google reviews, `#preguntas` with 5 open FAQs, `#presupuesto` with 4 non-epoxy finish swatches + preview + pre-qualifying form + direct contact column), sliding-gate `#work-lightbox` dialog, `#wa-fab`, 2-row `<footer>`, and deferred vendor GSAP/ScrollTrigger + `assets/js/main.js`.

- [ ] **Step 4: Run tests and verify pass**

Run: `node --test tests/page.test.mjs`
Expected: PASS on all asset, CSS, HTML, copy, truth, JSON-LD, and accessibility tests.

- [ ] **Step 5: Commit**

```powershell
git add index.html tests/page.test.mjs
git commit -m "feat: rebuild index.html with industrial sections, custom blueprint SVG and verified data"
```

---

### Task 4: Interacciones globales y de apertura (`nav-drawer.js`, `hero-sparks.js`, `services-fx.js`, `scroll-ruler.js`)

**Files:**
- Create: `assets/js/nav-drawer.js`, `assets/js/hero-sparks.js`, `assets/js/services-fx.js`, `assets/js/scroll-ruler.js`
- Create: `tests/modules.test.mjs` (unit tests for pure module helpers)

**Interfaces:**
- Consumes: DOM IDs/classes from Task 3 and shared `ctx = { gsap, ScrollTrigger, mm, reducedMotion }` (where `mm` is the single `gsap.matchMedia()` instance or `null` if GSAP failed) passed once by Task 6's `main.js`.
- Produces:
  - `assets/js/nav-drawer.js`: `export function shouldCloseDrawerOnWidth(width)`, `export function initNavDrawer(ctx)` → `cleanup()`.
  - `assets/js/hero-sparks.js`: `export function createSparkParticles(count, origin)`, `export function initHeroSparks(ctx)` → `cleanup()`.
  - `assets/js/services-fx.js`: `export function initServicesFx(ctx)` → `cleanup()`.
  - `assets/js/scroll-ruler.js`: `export function computeRulerState(progress, stops)`, `export function initScrollRuler(ctx)` → `cleanup()`.

- [ ] **Step 1: Write failing unit tests in `tests/modules.test.mjs`**

Test pure helpers directly in Node:
- `shouldCloseDrawerOnWidth`: returns `false` at `390` and `1023`, `true` at `1024` and `1440`.
- `createSparkParticles`: produces `15..25` particles within origin bounds with non-zero velocity and positive gravity parameters; clamping count outside `[15, 25]`.
- `computeRulerState`: clamps `progress` (`-0.2` → `"0000 MM"`, `0` → `"0000 MM"`, `0.5` → `"2400 MM"`, `1.3` → `"4800 MM"`) and resolves the exact active section cota label across `stops` (`PLANO`, `SERVICIOS`, `OBRAS`, `PROCESO`, `RESPALDO`, `COTIZADOR`).

- [ ] **Step 2: Run unit tests to verify they fail**

Run: `node --test tests/modules.test.mjs`
Expected: FAIL with module-not-found errors.

- [ ] **Step 3: Implement `nav-drawer.js`, `hero-sparks.js`, `services-fx.js`, and `scroll-ruler.js`**

- `assets/js/nav-drawer.js`: toggles `.is-scrolled` at `scrollY > 80` (passive listener); opens/closes `#mobile-gate` sliding horizontally (`power4.out` via `ctx.gsap` when allowed, instant toggle under `ctx.reducedMotion`) rotating `.gate-wheel` (`--wheel-deg`), traps Tab focus inside the open drawer, closes on `Esc`, backdrop click, link click, or window resize `>= 1024px`, always unlocking `body` scroll and restoring focus to `#nav-toggle`.
- `assets/js/hero-sparks.js`: registers inside `ctx.mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', ...)`; animates `#hero-arc-svg` stroke dash (`1.2s`, `--accent-arc`) while emitting 18–22 gravity sparks on `#hero-sparks-canvas`; `IntersectionObserver` pauses/stops `rAF` immediately when `#inicio` exits the viewport and terminates `rAF` once all particles expire.
- `assets/js/services-fx.js`: inside `ctx.mm`, `(min-width: 1024px)` registers `ScrollTrigger` (`start: "top 75%"`, once) sliding top/bottom SVG beams (`power3.out`), applying `.is-impact` (`1.5px / 80ms`), and staggering `.rivet` (`0.08s`); `(max-width: 1023px)` applies a clean `y: 20 -> 0` (`0.4s`) fade-up without horizontal motion. Attaches `rAF`-throttled `pointermove` on `#services-grid` updating `--mouse-x`/`--mouse-y` when `(hover: hover)` matches, and binds `pointerleave` on `.fx-thermal` elements to toggle `.is-cooling` for `1.6s` thermal cooldown.
- `assets/js/scroll-ruler.js`: registers inside `ctx.mm.add('(min-width: 1280px) and (prefers-reduced-motion: no-preference)', ...)`; creates one global `ScrollTrigger` (`start: 0`, `end: "max"`) whose `onUpdate` calls `computeRulerState(self.progress, RULER_STOPS)` and updates `#ruler-value`, `#ruler-section`, and `#ruler-needle` (`transform: translateY(...)`) only when the formatted millimeter integer changes.

- [ ] **Step 4: Run unit tests and verify pass**

Run: `node --test tests/modules.test.mjs`
Expected: PASS on all Task 4 unit tests.

- [ ] **Step 5: Commit**

```powershell
git add assets/js/nav-drawer.js assets/js/hero-sparks.js assets/js/services-fx.js assets/js/scroll-ruler.js tests/modules.test.mjs
git commit -m "feat: add nav sliding drawer, hero sparks canvas, services metal physics and scroll ruler"
```

---

### Task 5: Comparador "Plano Técnico vs. Obra", Galería Filtrable y Lightbox "Portón Corredizo" (`gallery-comparator.js`)

**Files:**
- Create: `assets/js/gallery-comparator.js`
- Modify: `tests/modules.test.mjs` (unit tests for `clampSplit`, `filterWorks`, and lightbox cycling)

**Interfaces:**
- Consumes: Comparator, filter tab, gallery card, and lightbox DOM hooks from Task 3; `ctx` from Task 6's `main.js`.
- Produces: `export function clampSplit(value)`, `export function filterWorks(category, items)`, `export function nextIndex(current, delta, length)`, `export function initGalleryComparator(ctx)` → `cleanup()`.

- [ ] **Step 1: Add failing unit tests for comparator & gallery logic to `tests/modules.test.mjs`**

Add tests asserting:
- `clampSplit`: clamps `-10` → `5`, `0` → `5`, `42.4` → `42`, `100` → `95`, `NaN` → `48`.
- `filterWorks`: `'all'` returns all 9 items; `'portones'` returns 1; `'cerramientos'` returns 3; `'techos'` returns 2; `'diseno'` returns 3; unknown category safely falls back to all items.
- `nextIndex`: wraps forward (`8 + 1` → `0`) and backward (`0 - 1` → `8`) cleanly even for 1-item lists.

- [ ] **Step 2: Run unit tests to verify they fail**

Run: `node --test tests/modules.test.mjs`
Expected: FAIL with missing `assets/js/gallery-comparator.js`.

- [ ] **Step 3: Implement `assets/js/gallery-comparator.js`**

- Comparator: sets initial `--split: 48%`; when `!ctx.reducedMotion` and `ctx.ScrollTrigger` exists, runs a one-time `ScrollTrigger` plasma sweep (`82% -> 42%`, `0.9s`, active on desktop and mobile) that cancels immediately if the user grabs `#comparator-handle` first. Supports pointer drag (`setPointerCapture`, horizontal clientX mapped to `[5, 95]` via `clampSplit`), and keyboard (`ArrowLeft`/`ArrowRight` `±5`, `Home` `5`, `End` `95`), keeping `--split` and `aria-valuenow` strictly synchronized.
- Featured CTA `#comparator-cta`: dispatches a custom event `hlv:preselect-service` (`{ detail: { type: 'Techo / Pérgola' } }`) and scrolls smoothly to `#presupuesto`.
- Gallery filter tabs: clicking any tab updates `aria-selected`/`.is-active`, hides non-matching cards cleanly (`hidden`), and retriggers `.is-impact` (`1.5px / 80ms`) on `#gallery-grid` (skipped under `reducedMotion`).
- Lightbox "Portón Corredizo": clicking any `.work-card` opens `#work-lightbox`, animates the panel horizontally on its visible top SVG rail (`power4.out` + rotating `.gate-wheel`), populates full-res WebP, title, metadata, and pre-filled WhatsApp link (`Hola Julio! Vi la obra "[Título]" en la web y quiero consultar por un trabajo similar.`), cycles visible filtered works with `#lightbox-prev`/`#lightbox-next` and keyboard arrows, traps focus, locks `body` scroll, and restores focus to the triggering `.work-card` on close (`Esc`, close button, or backdrop click).

- [ ] **Step 4: Run unit tests and verify pass**

Run: `node --test tests/modules.test.mjs`
Expected: PASS on all Task 4 + Task 5 tests.

- [ ] **Step 5: Commit**

```powershell
git add assets/js/gallery-comparator.js tests/modules.test.mjs
git commit -m "feat: add blueprint plasma comparator, filterable gallery and sliding-gate lightbox"
```

---

### Task 6: Línea Soldada, Troquelado en Frío, Muestrario, Cotizador WhatsApp y Orquestador (`process-weld.js`, `finishes-quote.js`, `main.js`)

**Files:**
- Create: `assets/js/process-weld.js`, `assets/js/finishes-quote.js`, `assets/js/main.js`
- Modify: `tests/modules.test.mjs` (unit tests for `buildWhatsAppUrl`)
- Modify: `tests/page.test.mjs` (total JS gzipped `< 80 KB` budget check)

**Interfaces:**
- Consumes: Modules from Tasks 4–5 (`initNavDrawer`, `initHeroSparks`, `initServicesFx`, `initScrollRuler`, `initGalleryComparator`), DOM hooks from Task 3, and `window.gsap` / `window.ScrollTrigger`.
- Produces:
  - `assets/js/process-weld.js`: `export function initProcessWeld(ctx)` → `cleanup()`.
  - `assets/js/finishes-quote.js`: `export function buildWhatsAppUrl(payload)`, `export function initFinishesQuote(ctx)` → `cleanup()`.
  - `assets/js/main.js`: boots `gsap.matchMedia()` across all 4 responsive/motion contexts and guarantees zero uncaught errors if GSAP is absent.

- [ ] **Step 1: Add failing unit tests for `buildWhatsAppUrl` and total JS gzipped budget**

In `tests/modules.test.mjs`, test `buildWhatsAppUrl(payload)`:
- Full payload (`type`, `measures`, `finish`, `zone`, `notes`) starts with `https://wa.me/5493484398634?text=` and decodes cleanly to `Hola Julio! Quiero pedir presupuesto por: ...` with all fields intact.
- Empty/whitespace fields default `type` → `"Herrería a medida"`, `measures` → `"Necesito que midan"`, `finish` → `"A definir con Julio"`, `zone` → `"Escobar / Zona Norte"`, and omit empty `Comentarios:` (never contains `undefined` or `null`).
- Special characters (`&`, `?`, `#`, `%`, `ñ`, accents, newlines) are fully URL-encoded so the decoded message preserves them verbatim without corrupting the query string.

In `tests/page.test.mjs`, add test `total JS bundle stays under 80 KB gzipped`: reads every `.js` file in `assets/vendor/` and `assets/js/`, gzips their concatenation with `zlib.gzipSync({ level: 9 })`, and asserts `bytes < 80 * 1024`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `node --test tests/modules.test.mjs tests/page.test.mjs`
Expected: FAIL with missing `finishes-quote.js` / `process-weld.js` / `main.js`.

- [ ] **Step 3: Implement `process-weld.js`, `finishes-quote.js`, and `main.js`**

- `assets/js/process-weld.js`: calculates exact SVG path length of `#weld-path`, wires `ScrollTrigger` (`scrub: 0.6`, desktop & mobile) animating `strokeDashoffset` while moving `#weld-tip` along the path and lighting `.process-step` badges `01..04` as progress crosses each node; wires one-time `ScrollTrigger` on `#respaldo` executing cold-stamping (`scale: 1.25 -> 1`, `0.12s`, `stagger: 0.1`, adding `.is-stamped`). Under `reducedMotion`, marks all milestones active and all `.stat-cell` `.is-stamped` immediately.
- `assets/js/finishes-quote.js`:
  - `buildWhatsAppUrl({ type, measures, finish, zone, notes })`: pure formatter targeting `https://wa.me/5493484398634?text=`.
  - Swatch selector: clicking any of the 4 real finishes updates the preview card (texture class, title, description, ideal use, maintenance), toggles `.is-active`, and syncs `#quote-finish-display` (plus `"A definir con Julio"` reset button).
  - Quote form: chip selection with `.is-impact` (also listens for `hlv:preselect-service` from `#comparator-cta`), updates live fallback `href` and opens WhatsApp on submit via `buildWhatsAppUrl(...)`.
  - "El Sello en Caliente": `pointermove` on `#quote-submit` updates `--mouse-x`/`--mouse-y` on desktop `(hover: hover)` for radial forge glow; mobile gets a one-time subtle border flash on viewport enter.
  - WhatsApp FAB `#wa-fab`: `IntersectionObserver` watching `#inicio` sets `.is-visible` and toggles `inert`/`tabindex` only after the Hero scrolls out of view.
- `assets/js/main.js`: checks `window.gsap && window.ScrollTrigger` and `prefers-reduced-motion: reduce`; registers `ScrollTrigger`, creates a single `mm = gsap ? gsap.matchMedia() : null`, adds `html.js-gsap` only when `gsap && !reducedMotion`, and initializes each module **exactly once** with `ctx = { gsap, ScrollTrigger, mm, reducedMotion }` so core DOM listeners never duplicate across viewport resizes while GSAP cleanly reverts breakpoint-scoped animations.

- [ ] **Step 4: Run full test suite and verify pass + JS budget**

Run: `node --test tests/modules.test.mjs tests/page.test.mjs`
Expected: PASS on every unit and integration test, including total JS gzipped `< 80 KB`.

- [ ] **Step 5: Commit**

```powershell
git add assets/js/process-weld.js assets/js/finishes-quote.js assets/js/main.js tests/modules.test.mjs tests/page.test.mjs
git commit -m "feat: add welded process timeline, cold-stamping, finishes swatch, WhatsApp quote and GSAP orchestrator"
```

---

### Task 7: Actualización documental (`DESIGN.md`, `PRODUCT.md`, `README.md`) y verificación visual en navegador

**Files:**
- Modify: `DESIGN.md`, `PRODUCT.md`, `README.md`

**Interfaces:**
- Consumes: Final implemented site from Tasks 1–6 and full test suite.
- Produces: Synchronized project documentation and live multi-viewport browser verification report (`1440px`, `1280px`, `1024px`, `390px`, `prefers-reduced-motion`).

- [ ] **Step 1: Update `DESIGN.md`, `PRODUCT.md`, and `README.md`**

- `DESIGN.md`: document the approved industrial precision design system (tokens, typography, geometry `0–2px`, metal physics rules, `gsap.matchMedia()` matrix, WCAG AA contrast rules).
- `PRODUCT.md`: update confirmed business capabilities (`15 años`, `20 km` sin cargo, `24 hs`, garantía por defectos de fabricación/colocación, MIG/electrodo, automatización, muebles hierro/madera, pinturas sin epoxi), 9 real photos from `@herrerialomaverde`, and WhatsApp pre-qualifier.
- `README.md`: update stack notes, test command (`node --test tests/page.test.mjs tests/modules.test.mjs`), list of 9 real work photos, and simplified launch checklist (removing `noindex`/`robots.txt` once domain & final client confirmation are ready).

- [ ] **Step 2: Run full automated test suite**

Run: `node --test tests/page.test.mjs tests/modules.test.mjs`
Expected: 100% PASS with 0 failures.

- [ ] **Step 3: Perform live visual and interactive browser audit**

Serve the workspace locally (ephemeral static server) and inspect in a real browser across `1440×900`, `1280×800`, `1024×768`, and `390×844` plus `prefers-reduced-motion: reduce`:
- Confirm zero console errors, zero failed network requests (`404` images/scripts), zero horizontal overflow (`scrollWidth <= clientWidth`).
- Verify Hero sparks canvas pauses on scroll, Services radial light + thermal cooldown work cleanly, Comparator slider responds to drag/keyboard with aligned SVG blueprint lines over `obra-01-techo-loma-verde.webp`, Portón photo (`obra-02`) shows no `1328` number, Filter tabs + Lightbox "Portón Corredizo" + Mobile Drawer "Portón Corredizo" work with focus restoration, Scroll Ruler appears only `>= 1280px`, Finishes swatches pre-load into the WhatsApp quote URL, and FAB hides while Hero is visible.
- Fix any visual or interaction defects found, re-run tests, and confirm clean re-verification.

- [ ] **Step 4: Commit documentation and any final polish**

```powershell
git add DESIGN.md PRODUCT.md README.md
git commit -m "docs: update DESIGN, PRODUCT and README for industrial precision redesign"
```

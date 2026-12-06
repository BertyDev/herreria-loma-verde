# Herrería Loma Verde — Spec de Rediseño "Precisión Industrial"

**Fecha:** 2026-12-06  
**Rama:** `redesign/industrial-precision` (preserva `main` publicado en GitHub Pages)  
**Estado:** Aprobado en brainstorming — pendiente de revisión del documento antes de pasar a `writing-plans`  
**Stack:** HTML5 + CSS nativo + JavaScript ES Modules vanilla + GSAP/ScrollTrigger locales (cero build, cero bundler)  
**Despliegue:** Archivos estáticos con rutas relativas compatibles con GitHub Pages y futuro hosting Oracle Cloud / OKE / nginx  

---

## 1. Resumen ejecutivo y objetivo

Rediseño integral de la landing page de **Herrería Loma Verde** (Escobar, Zona Norte) hacia una estética de **precisión industrial**: fondo carbón de mesa de trabajo, bordes rectos (`0–2 px`), grilla técnica tipo plano CAD en baja opacidad, tipografía industrial condensada, física táctil del metal y acentos incandescentes reservados estrictamente a acciones y efectos de soldadura.

### Objetivo de negocio y criterios de éxito
- **Conversión principal:** que cualquier visitante comprenda en menos de 3 segundos qué hace el taller, dónde trabaja y pueda pedir presupuesto por WhatsApp (`+54 9 3484 398634`) en 1 toque directo (Hero / Nav / Botón flotante) o con consulta pre-calificada en 30 segundos (Muestrario + Cotizador).
- **100% trabajo real:** reemplazar por completo los 8 stand-ins de Wikimedia Commons por **9 fotografías reales** curadas del Instagram oficial `@herrerialomaverde`.
- **Veracidad estricta:** todo dato numérico, proceso técnico, cobertura, garantía y reseña debe corresponder a información confirmada por Julio Fernández o verificada en Google Maps.
- **Presupuesto técnico:** bundle JS total `< 80 KB` gzipped (GSAP + ScrollTrigger locales ~35 KB + módulos propios ~10–12 KB), LCP `< 1.8 s`, fluidez en mobile gama media mediante `gsap.matchMedia()` y degradación segura sin JS o con `prefers-reduced-motion: reduce`.

---

## 2. Datos reales confirmados y reglas de veracidad

### Datos confirmados del negocio (fuente de verdad)
| Dato | Valor confirmado |
|---|---|
| Nombre comercial | **Herrería Loma Verde** |
| Responsable visible en reseñas / atención | **Julio** (Julio Fernández — atención directa) |
| Rubro | Herrería de obra y artística; diseño, fabricación y montaje de estructuras metálicas |
| Experiencia | **15 años** (`+15 AÑOS`) |
| Dirección del taller | **Los Tilos 686, B1628 Escobar, Provincia de Buenos Aires** |
| Teléfono / WhatsApp | **03484-398634** (`tel:+543484398634` / `https://wa.me/5493484398634`) |
| Horarios | **Lunes a viernes de 7:00 a 19:00** |
| Cobertura y visita | **Escobar y Zona Norte — visita y medición sin cargo dentro de un radio de 20 km** |
| Tiempo de presupuesto | **Presupuestos en 24 hs** |
| Garantía | **Garantía por defectos de fabricación y colocación** (soldadura, nivelación y ajuste en montaje; excluye mal uso, golpes o falta de mantenimiento) |
| Soldadura | **MIG y electrodo** (completo) |
| Pinturas / terminaciones | **Antióxido, sintético y poliuretano** |
| Portones | Fabricación e instalación + **automatización completa** |
| Diseño / obra | **Herrería de obra completa** + mobiliario industrial combinado con madera y vidrio, parrillas y reparaciones |
| Instagram | `https://www.instagram.com/herrerialomaverde/` |
| Google Maps | `https://maps.app.goo.gl/9cy97r3jextHqtVn6` (**5.0 ★ · 4 opiniones**, captura diciembre 2026) |
| Reseñas textuales verificadas | Valentin Nosiglia (*"Excelentes trabajos el que hace Julio. Persona responsable, me entregó en tiempo y forma. Gracias."*), Carolina Rolon (*"Excelente Julio. Muy responsable y súper prolijo."*), Pablo (*"Muy buena herrería en Escobar. La mejor de la zona."*) |
| Logo | PNG metálico existente (`assets/img/logo-monograma.png` y `assets/img/logo-completo.png`) — **no redibujar** |

### Prohibiciones absolutas (no fabricar ni contradecir)
1. **Cero pintura epoxi:** Julio confirmó explícitamente *"todo menos pintura epoxi"*. La palabra `epoxi` no puede aparecer como servicio ni terminación ofrecida.
2. **Cero métricas de obras inventadas:** No usar `+300 OBRAS` ni cifras no confirmadas. El bloque de respaldo usa únicamente los 4 indicadores verificados: `+15 AÑOS`, `24 HS`, `20 KM` y `5.0 ★`.
3. **Cero viviendas modulares:** Servicio discontinuado; no mencionar.
4. **Cero stock de Wikimedia ni fotos dudosas:** Se eliminan los 8 stand-ins (`photo-f*.webp`), `standins.json`, `credits.json` y `creditos.html`. Se excluye el Post 10 de Instagram (`CEp-D4HBjDq`, 2020) por contener fotos de baja resolución y evidencia de material no propio (envase de marca mexicana *Comex*).
5. **Privacidad en obras:** En la foto del portón (`Post 9`), recortar el pilar derecho donde figura el número de calle `1328`.
6. **Indexación:** Mantener `<meta name="robots" content="noindex">` y `robots.txt` (`Disallow: /`) hasta definir dominio definitivo y confirmar publicación pública con Julio. No inventar URL canónica ni email.

---

## 3. Tokens de diseño y sistema tipográfico

Definidos en `assets/css/tokens.css` (CSS custom properties nativas, sin Tailwind):

```css
:root {
  /* Superficies */
  --bg-canvas: #0D0F12;
  --bg-surface: #151920;
  --bg-surface-elevated: #1D222B;
  --bg-blueprint-grid: rgba(148, 163, 184, 0.06);

  /* Bordes y líneas técnicas */
  --border-subtle: #262C36;
  --border-strong: #3B4454;
  --border-blueprint: rgba(56, 189, 248, 0.22);

  /* Texto */
  --text-primary: #F1F5F9;
  --text-secondary: #94A3B8;
  --text-muted: #64748B;

  /* Acentos (< 10% del viewport) */
  --accent-forge: #FF5A1F;
  --accent-forge-hot: #FFF1E6;
  --accent-forge-hover: #FF7440;
  --accent-forge-cool: #7F1D1D;
  --accent-forge-glow: rgba(255, 90, 31, 0.35);
  --accent-arc: #38BDF8;
  --accent-arc-glow: rgba(56, 189, 248, 0.45);
  --accent-whatsapp: #25D366;

  /* Tipografía */
  --font-display: 'Barlow Condensed', system-ui, sans-serif;
  --font-sans: 'Inter', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, monospace;

  /* Geometría */
  --radius-none: 0px;
  --radius-sm: 2px;
  --stroke-hairline: 1px;
  --stroke-beam: 2px;

  /* Motion */
  --dur-snap: 0.35s;
  --dur-weld: 1.2s;
  --dur-cut: 0.9s;
  --dur-heat: 0.1s;
  --dur-cool: 1.6s;
  --dur-impact: 0.08s;

  /* Capas */
  --z-ruler: 30;
  --z-nav: 40;
  --z-fab: 50;
  --z-overlay: 60;
}
```

### Escala tipográfica (Mobile → Desktop)
| Rol | Fuente | Tamaño (`clamp`) | Peso / Tracking | Uso |
|---|---|---|---|---|
| Display Hero (`H1`) | Barlow Condensed | `2.75rem → 5.25rem` | `800` / `-0.02em` | Titular principal uppercase |
| Sección (`H2`) | Barlow Condensed | `2rem → 3.25rem` | `700` / `-0.01em` | Encabezados de bloque uppercase |
| Tarjeta (`H3`) | Barlow Condensed | `1.35rem → 1.65rem` | `700` / `0` | Servicios, proyectos, pasos |
| Cuerpo | Inter | `0.95rem → 1.05rem` (`>= 16px` en body base) | `400` / `0` | Descripciones (`max-w: 60ch`) |
| Spec / Etiqueta | JetBrains Mono | `0.75rem` | `500` / `+0.08em` | `MOD-01`, cotas, materiales, regla |

**Regla de disciplina cromática y contraste WCAG AA:**
- Los acentos (`--accent-forge`, `--accent-arc`) ocupan menos del 10% del viewport. `--accent-whatsapp` se usa exclusivamente para el ícono/estado activo del acceso de WhatsApp.
- Todo texto sobre fondo `--accent-forge` (`#FF5A1F`) usa obligatoriamente `--bg-canvas` (`#0D0F12`, contraste `6.15:1`, WCAG AA), nunca blanco.
- `--text-muted` (`#64748B`) se reserva exclusivamente a cotas decorativas, marcas de grilla y graduaciones `aria-hidden="true"`; todas las etiquetas, eyebrows y metadatos legibles usan `--text-secondary` (`#94A3B8`, contraste `> 6.8:1`) o `--text-primary` (`#F1F5F9`).

---

## 4. Arquitectura de archivos e interfaces

### Árbol objetivo
```text
index.html
robots.txt
.nojekyll
DESIGN.md
PRODUCT.md
README.md
tests/
  page.test.mjs
assets/
  share.jpg                        (1200x630 regenerado desde obra real destacada)
  vendor/
    gsap.min.js                    (GSAP 3 local)
    ScrollTrigger.min.js           (ScrollTrigger local)
  css/
    tokens.css                     (Custom properties :root)
    base.css                       (Reset, grilla blueprint, SVG noise <1KB, tipografía, a11y)
    layout.css                     (Contenedor 1280px, nav sticky, regla lateral, drawer/lightbox, fab, footer)
    sections.css                   (Hero, Servicios, Comparador/Obras, Proceso, Respaldo/Opiniones, FAQ, Terminaciones/Cotizador)
    effects.css                    (Enfriamiento térmico, reflejo radial bordes, micro-impacto, troquelado, sello en caliente, reduced-motion)
  js/
    main.js                        (Orquestador, detección GSAP, gsap.matchMedia(), fallback seguro)
    nav-drawer.js                  (Nav sticky >80px + drawer mobile "Portón Corredizo" con focus trap)
    hero-sparks.js                 (Trazo SVG arco eléctrico + Canvas 2D 15-25 chispas con IntersectionObserver)
    services-fx.js                 (Vigas + remaches + micro-impacto + tracking --mouse-x/--mouse-y)
    gallery-comparator.js          (Comparador Plano SVG vs. Obra + filtros con micro-impacto + lightbox "Portón Corredizo")
    process-weld.js                (Línea soldada SVG scrub 0.6 + activación nodos + troquelado en frío)
    scroll-ruler.js                (Regla milimetrada lateral 0000->4800 MM solo >=1280px)
    finishes-quote.js              (Muestrario 4 terminaciones + cotizador wa.me + Sello en Caliente + FAB post-Hero)
  img/
    logo-monograma.png             (Conservado, 512x512)
    logo-completo.png              (Conservado)
    favicon-32.png                 (Conservado)
    favicon-192.png                (Conservado)
    apple-touch-icon-180.png       (Conservado)
    favicon.ico                    (Conservado)
    obras/
      obra-01-techo-loma-verde.webp       (1080w + -480.webp) — Obra destacada del Comparador
      obra-02-porton-metal-desplegado.webp (960w recortado sin "1328" + -480.webp)
      obra-03-mesa-base-geometrica.webp   (960w + -480.webp)
      obra-04-biblioteca-hierro-madera.webp (1080w + -480.webp)
      obra-05-galeria-obra-loma-verde.webp (720w + -480.webp)
      obra-06-ventanal-hierro-repartido.webp (768w + -480.webp)
      obra-07-puerta-vidrio-repartido.webp (749w + -480.webp)
      obra-08-vitral-hierro-artistico.webp (749w + -480.webp)
      obra-09-techo-detalle-correas.webp  (918w + -480.webp)
```

### Archivos legacy a eliminar en la rama
- Todo el kit anterior: `assets/system.css`, `assets/system.js`, `assets/backgrounds/`, `assets/layout/`, `assets/moments/`, `assets/motion/`, `assets/ui/`, `assets/icons/`, `assets/css/brand.css`, `assets/css/site.css`.
- Todo el material de stock: `assets/img/photo-f*.webp`, `assets/img/standins.json`, `assets/img/credits.json`, `creditos.html`.

### Contratos de los módulos JS y degradación segura
- Cada módulo exporta una función pura de montaje (`initNavDrawer()`, `initHeroSparks(ctx)`, `initServicesFx(ctx)`, `initGalleryComparator(ctx)`, `initProcessWeld(ctx)`, `initScrollRuler(ctx)`, `initFinishesQuote(ctx)`) que retorna una función de limpieza `cleanup()` compatible con `gsap.matchMedia()`.
- `main.js` evalúa `window.gsap && window.ScrollTrigger` y `window.matchMedia('(prefers-reduced-motion: reduce)').matches`. Solo añade `html.js-gsap` si GSAP está listo y el movimiento no está reducido.
- **Sin JS o si falla GSAP:** ningún elemento queda en `opacity: 0` ni desplazado; el comparador se muestra 50/50 legible; la grilla muestra las 9 obras; todos los enlaces de WhatsApp abren directamente `https://wa.me/5493484398634?text=...`.

---

## 5. Curación y procesamiento de las 9 fotografías reales

Origen: copias ya descargadas de `@herrerialomaverde` en caché local (`scratch/ig-selected/`), convertidas a WebP limpio (`quality: 82`) en versión completa + miniatura `480w` (`srcset`), todas `1:1` (excepto el portón, recortado a cuadrado `1:1` desplazado a la izquierda para excluir el pilar derecho con el número `1328`).

| Slug en `assets/img/obras/` | Título visible en galería | Categoría filtro | Metadata técnica (mono, 100% honesta) |
|---|---|---|---|
| `obra-01-techo-loma-verde` | Estructura de Techo Exterior | `techos` | `CAÑO ESTRUCTURAL • CHAPA ACANALADA • LOMA VERDE` |
| `obra-02-porton-metal-desplegado` | Portón Vehicular y Peatonal | `portones` | `CAÑO ESTRUCTURAL • METAL DESPLEGADO • ZONA NORTE` |
| `obra-03-mesa-base-geometrica` | Base Estructural para Mesa | `diseno` | `CAÑO ESTRUCTURAL • SINTÉTICO NEGRO MATE • A MEDIDA` |
| `obra-04-biblioteca-hierro-madera` | Biblioteca a Medida Hierro y Madera | `diseno` | `ESTRUCTURA HIERRO • TENSORES EN X • MADERA MACIZA` |
| `obra-05-galeria-obra-loma-verde` | Cerramiento de Galería en Obra | `cerramientos` | `HIERRO REPARTIDO • ESTRUCTURA DE OBRA • LOMA VERDE` |
| `obra-06-ventanal-hierro-repartido` | Ventanal de Hierro Repartido | `cerramientos` | `PERFILERÍA NEGRA • DOBLE HOJA DE ABRIR • A MEDIDA` |
| `obra-07-puerta-vidrio-repartido` | Puerta Interior con Vidrio Repartido | `cerramientos` | `HIERRO Y VIDRIO • ZÓCALO CIEGO • HERRAJE ARTESANAL` |
| `obra-08-vitral-hierro-artistico` | Ventana Interior con Vitral | `diseno` | `HERRERÍA ARTÍSTICA • VIDRIO DE COLOR • A MEDIDA` |
| `obra-09-techo-detalle-correas` | Estructura y Correas de Techo | `techos` | `SOLDADURA MIG • ESCUADRA Y CORREAS • LOMA VERDE` |

---

## 6. Especificación por sección (copy final y mecánicas)

### 0. Barra de Navegación Sticky (`<header class="site-nav">`)
- **Skip link:** `<a class="skip-link" href="#contenido">Saltar al contenido</a>`.
- **Desktop (`>= 1024 px`):**
  - Izquierda: `assets/img/logo-monograma.png` (`32×32`, `alt=""`) + `HERRERÍA LOMA VERDE` (`Barlow Condensed 700`).
  - Centro: `Servicios` (`#servicios`), `Obras` (`#obras`), `Proceso` (`#proceso`), `Presupuesto` (`#presupuesto`).
  - Derecha: badge monoespaciado `ESCOBAR · ZONA NORTE` + botón compacto `Presupuestar` (`#presupuesto`).
- **Scroll:** transparente sobre el Hero; al pasar `80 px` agrega clase `.is-scrolled` (`background: rgba(13, 15, 18, 0.90)`, `backdrop-filter: blur(8px)`, `border-bottom: 1px solid var(--border-subtle)`).
- **Mobile (`< 1024 px`):** botón hamburguesa (`>= 44×44 px`, `aria-expanded`, `aria-controls="mobile-gate"`) que despliega el menú con **transición "Portón Corredizo"**: un riel superior SVG fijo con dos rueditas/guías metálicas que giran mientras el panel entra desde la derecha con `power4.out`. Incluye focus trap, cierre por `Esc`, clic en overlay o al elegir un enlace, y CTA directo a WhatsApp al pie.

### 1. Hero — "El Plano y el Arco Eléctrico" (`#inicio`)
- **Eyebrow (mono):** `HERRERÍA DE OBRA Y ARTÍSTICA • ESCOBAR Y ZONA NORTE`
- **H1:** `HIERRO A MEDIDA. ESTRUCTURAS QUE DURAN.`
- **Subtítulo:** `Diseñamos, fabricamos e instalamos portones, cerramientos, techos, escaleras y herrería industrial con soldadura de precisión y 15 años de oficio.`
- **CTAs:**
  - Primario (`--accent-forge`): `Pedir presupuesto por WhatsApp` → `https://wa.me/5493484398634?text=Hola%20Julio%2C%20quiero%20pedir%20un%20presupuesto%20para%20un%20trabajo%20de%20herrer%C3%ADa.`
  - Secundario (borde estructural + enfriamiento térmico): `Ver obras terminadas` → `#obras`
- **Barra técnica inferior (3 celdas separadas por `1 px`):**
  - `VISITA SIN CARGO (HASTA 20 KM)`
  - `SOLDADURA MIG / ELECTRODO`
  - `PRESUPUESTO EN 24 HS`
- **Fondo y animación:**
  - Grilla blueprint CSS (`40×40 px`) + 4 marcas de registro (`+`) en las esquinas + cotas técnicas sutiles (`PLANO // HLV-01`, `ESCALA 1:100`, `ESCOBAR · BS. AS.`).
  - Entrada (`1.2 s`, solo `>= 1024 px` y sin `reduced-motion`): trazo SVG dibuja el marco perimetral del titular con destello breve en `--accent-arc` (`#38BDF8`) mientras un `<canvas>` 2D emite una única ráfaga de 15–25 chispas con gravedad desde la punta del trazo. Al extinguirse las partículas o salir `#inicio` del viewport (`IntersectionObserver`), el `requestAnimationFrame` se detiene completamente.

### 2. Servicios — "Ensamblaje Estructural + Física del Metal" (`#servicios`)
- **Cabecera:** Eyebrow `01 // CAPACIDADES DE TALLER` · H2 `SOLUCIONES EN HIERRO PARA HOGARES Y OBRAS`
- **Grilla principal (2×2 en desktop, 1 columna en mobile):**
  - `MOD-01` — **Portones y Automatización**: Corredizos, levadizos y batientes. Estructuras reforzadas con automatización completa, herrajes pesados y pintura antióxido/sintético. · Spec: `CAÑO ESTRUCTURAL • AUTOMATIZACIÓN`
  - `MOD-02` — **Rejas y Cerramientos**: Frentes de vivienda, cerramientos de galerías en hierro repartido y vidrio, ventanales, puertas y protecciones a medida. · Spec: `HIERRO MACIZO • HIERRO REPARTIDO`
  - `MOD-03` — **Estructuras y Techos**: Techos de chapa, tinglados, pérgolas, cocheras, entrepisos y escaleras metálicas calculadas para soportar carga y exigencia climática. · Spec: `PERFIL C / IPN • ANCLAJE EN OBRA`
  - `MOD-04` — **Herrería de Diseño y Artística**: Mobiliario industrial combinado con madera y vidrio, bibliotecas a medida, mesas, vitrales y detalles arquitectónicos. · Spec: `SINTÉTICO / POLIURETANO • A MEDIDA`
- **Franja complementaria inferior (2 columnas desktop, 1 mobile, dentro de la misma matriz de bordes `1 px`):**
  - `MOD-05` — **Parrillas a Medida**: Herrajes, guías, módulos y estructuras de hierro para quinchos y hogares. · Spec: `HIERRO MACIZO • A MEDIDA`
  - `MOD-06` — **Soldaduras y Reparaciones**: Refuerzos estructurales, arreglos en obra, cambio de herrajes y mantenimiento con soldadura MIG / electrodo. · Spec: `MIG / ELECTRODO • EN OBRA O TALLER`
- **Física del metal:**
  - **Ensamblaje (`>= 1024 px`, `ScrollTrigger start: "top 75%"`):** dos líneas/vigas SVG superior e inferior deslizan desde los bordes izquierdo y derecho (`power3.out`), rematan con **micro-impacto mecánico (`translateY(1.5px → 0)` en `80 ms`)**, y luego revelan los 4 remaches en las esquinas de cada tarjeta (`stagger: 0.08`). En `< 1024 px`: fade-up seco (`y: 20 → 0`, `0.4 s`), cero desplazamiento lateral.
  - **Reflejo de luz de taller (`hover: hover`, `>= 1024 px`):** el contenedor grilla actualiza `--mouse-x` y `--mouse-y` en `requestAnimationFrame`; cada tarjeta expone una capa radial sutil detrás de su borde `1 px` que ilumina tanto la arista activa como el borde adyacente de las tarjetas vecinas.
  - **Enfriamiento térmico real (CSS + 3 líneas JS opcionales):** al entrar en `:hover` sobre tarjetas de servicio o botones estructurales, `@keyframes forge-heat` (`0.1 s`) sube el borde de `#FFF1E6` a `#FF5A1F`; al salir (`pointerleave` agregando `.is-cooling` o fallback de `transition: 1.6s` sin JS), `@keyframes forge-cool` (`1.6 s`) recorre `#FF5A1F → #7F1D1D` (rojo cereza apagado al 35%) `→ #262C36`.

### 3. Obras — "Comparador Plano Técnico vs. Obra Terminada" + Galería + Lightbox (`#obras`)
- **Cabecera:** Eyebrow `02 // OBRAS REALIZADAS` · H2 `TRABAJOS TERMINADOS Y COLOCADOS`
- **Nivel 1 — Obra Destacada (Split: Comparador interactivo a la izquierda + Rótulo técnico a la derecha):**
  - **Columna izquierda (máx. `680 px`, relación `1:1`):**
    - **Capa derecha (obra real):** `obra-01-techo-loma-verde.webp` (`1080×1080`, `loading="eager"`, `decoding="async"` para evitar destello al llegar al bloque; como el Hero por encima del pliegue no usa fotografía raster, no se aplica `fetchpriority="high"` a recursos bajo el pliegue).
    - **Capa izquierda (plano técnico):** SVG inline con `viewBox="0 0 1000 1000"` trazado sobre la perspectiva y coordenadas exactas de `obra-01-techo-loma-verde.webp`: las 3 columnas en sus bases de hormigón, vigas perimetrales, correas transversales, trama técnica de chapa acanalada, ejes de proyección, marcas de soldadura y etiquetas técnicas reales (`COLUMNA ESTRUCTURAL`, `BASE ANCLADA EN HORMIGÓN`, `VIGA + CORREAS MIG`, `CHAPA ACANALADA`, `ESCUADRA EN TALLER`).
    - **Divisor "Corte con Plasma":** línea vertical incandescente de `2 px` (`--accent-forge` + `box-shadow: 0 0 18px var(--accent-forge-glow)`) que recorta la capa superior vía `clip-path: inset(0 calc(100% - var(--split)) 0 0)` y lleva una manija táctil (`>= 44×44 px`, `role="slider"`, `aria-label="Comparar plano técnico con obra terminada"`, `aria-valuemin="5"`, `aria-valuemax="95"`).
    - **Interacción:** Al entrar en pantalla (`ScrollTrigger`, una sola vez, tanto desktop como mobile), hace un barrido automático de revelación (`82% → 42%` en `0.9 s`) simulando el corte plasma; a partir de ahí responde libremente a drag con puntero/touch y flechas izquierda/derecha del teclado (`±5%`).
  - **Columna derecha (Rótulo de plano técnico):**
    - Código `OBRA DESTACADA // HLV-2024-01`, título `ESTRUCTURA DE TECHO EXTERIOR`, localidad `LOMA VERDE, ESCOBAR`, lista de especificaciones reales (estructura en caño negro, cubierta de chapa acanalada, anclaje en bases de hormigón, soldadura MIG) y botón directo `"Cotizar una estructura similar"` que pre-selecciona `Techo / Pérgola` y baja a `#presupuesto`.
- **Nivel 2 — Grilla filtrable (9 obras reales):**
  - **Tabs:** `Todos` (`all`), `Portones` (`portones`), `Cerramientos` (`cerramientos`), `Techos y Estructuras` (`techos`), `Diseño y Artística` (`diseno`). Al cambiar de filtro, la grilla aplica el **micro-impacto mecánico (`1.5 px / 80 ms`)**.
  - **Tarjetas:** grilla de 3 columnas en desktop, 2 en tablet, 1 en mobile; imágenes `1:1` con `loading="lazy"` y `decoding="async"`, botón semántico de apertura y ficha inferior (título + metadata monoespaciada).
  - **Lightbox "Portón Corredizo":** modal accesible (`role="dialog"`, `aria-modal="true"`) colgado de un riel SVG superior con 2 rueditas que giran mientras el diálogo desliza horizontalmente con `power4.out`. Muestra foto ampliada, título, metadata, flechas anterior/siguiente, cierre (`Esc` / botón / backdrop) y botón `"Consultar por un trabajo similar"` hacia WhatsApp con el nombre de la obra precargado.

### 4. Proceso de Trabajo — "La Línea Soldada" (`#proceso`)
- **Cabecera:** Eyebrow `03 // METODOLOGÍA` · H2 `DEL PLANO A LA COLOCACIÓN SIN VUELTAS`
- **4 hitos verticales sobre eje izquierdo:**
  1. `01 // RELEVAMIENTO Y MEDIDAS` — *"Nos pasás medidas aproximadas y fotos por WhatsApp para un estimado rápido, o coordinamos una visita y medición sin cargo dentro de los 20 km desde Escobar."*
  2. `02 // PRESUPUESTO EN 24 HS` — *"En menos de 24 horas recibís un presupuesto claro detallando materiales, perfilería, tipo de pintura y fecha estimada de entrega."*
  3. `03 // FABRICACIÓN EN TALLER` — *"Cortamos, soldamos con MIG o electrodo y aplicamos tratamiento antióxido y terminación en taller para minimizar molestias y suciedad en tu propiedad."*
  4. `04 // INSTALACIÓN Y GARANTÍA` — *"Colocamos la estructura, nivelamos herrajes y cerraduras, y verificamos el funcionamiento en obra con garantía por defectos de fabricación y colocación."*
- **Mecánica (`ScrollTrigger` con `scrub: 0.6`, activo en desktop y mobile):** Un `<path>` SVG vertical recorre los 4 nodos; el `stroke-dashoffset` avanza en `--accent-forge` liderado por un punto incandescente (cordón de soldadura). Al cruzar cada paso, el badge numérico (`01..04`) se ilumina con texto blanco y borde `--accent-forge`.

### 5. Respaldo ("Troquelado en Frío") + Opiniones + FAQ (`#respaldo`, `#opiniones`, `#preguntas`)
- **Franja Spec Sheet (4 celdas `1 px`):**
  1. `+15 AÑOS` — De experiencia en herrería de obra y artística
  2. `24 HS` — Respuesta y presupuesto por WhatsApp
  3. `20 KM` — Visita y medición sin cargo desde Escobar
  4. `5.0 ★` — Calificación verificada en Google Maps
- **Mecánica "Troquelado en Frío":** al entrar en viewport (`ScrollTrigger`, una vez), cada número cae frontalmente con `scale(1.25 → 1)` en `120 ms` (`stagger: 0.1`), emite un destello mínimo en el borde de la celda y adopta estado `.is-stamped` (`box-shadow: inset 0 2px 6px rgba(0,0,0,0.65)` y relieve metálico grabado).
- **Opiniones reales de Google Maps (`#opiniones`):**
  - Encabezado compacto con rating `5.0 · 4 opiniones en Google Maps` y link externo real `Ver las 4 opiniones en Google Maps`.
  - Grilla de 3 fichas técnicas con borde `1 px` conteniendo las 3 citas textuales exactas (Valentin Nosiglia, Carolina Rolon, Pablo) con inicial de avatar y 5 estrellas (`aria-label="5 de 5 estrellas"`). Sin `aggregateRating` ni `Review` en JSON-LD (mantiene criterio actual).
- **Preguntas frecuentes abiertas (`#preguntas`):**
  - 5 preguntas visibles sin acordeón (respuestas directas, sincronizadas con JSON-LD `FAQPage`):
    1. *¿Cómo pido un presupuesto y cuánto tardan?* → Escribinos por WhatsApp con lo que necesitás, medidas aproximadas o fotos; respondemos presupuestos en 24 hs.
    2. *¿Cobran la visita para tomar medidas?* → No. La visita y medición en obra es sin cargo dentro de un radio de 20 km desde Escobar.
    3. *¿Qué trabajos y terminaciones realizan?* → Portones y automatización, rejas, cerramientos de hierro repartido y vidrio, techos, escaleras, entrepisos, muebles hierro/madera, parrillas y soldaduras MIG/electrodo. Trabajamos con antióxido, sintético y poliuretano.
    4. *¿Los trabajos tienen garantía?* → Sí, garantía por defectos de fabricación y colocación (soldadura, nivelación y ajuste en obra). No cubre mal uso, golpes ni falta de mantenimiento.
    5. *¿Dónde están y a quiénes atienden?* → En Los Tilos 686, Escobar, lunes a viernes de 7 a 19. Atendemos viviendas, comercios e industrias en Zona Norte.

### 6. Muestrario de Terminaciones + Cotizador — "El Sello en Caliente" (`#presupuesto`)
- **Cabecera:** Eyebrow `04 // TERMINACIONES Y COTIZADOR` · H2 `ARMÁ TU CONSULTA EN 30 SEGUNDOS` · Subtítulo `Elegí la terminación si ya tenés preferencia, completá los datos básicos y abrí WhatsApp con tu consulta lista.`
- **Sub-bloque A — Muestrario interactivo de terminaciones (4 muestras reales, sin epoxi):**
  1. `Negro Mate (Antióxido + Sintético)` — Textura mate oscura sobre base antióxido. Uso: portones, rejas y cerramientos. Mantenimiento: retoque sencillo cada 2–3 años en exterior.
  2. `Poliuretano Satinado (Alta Resistencia)` — Película dura de alta resistencia a intemperie, sol y roce. Uso: portones exteriores, pérgolas y aberturas expuestas. Mantenimiento: limpieza simple; máxima durabilidad.
  3. `Gris Grafito Forja (Antióxido + Sintético)` — Tono acero cepillado de grano fino que disimula polvo y uso diario. Uso: frentes, estructuras y barandas. Mantenimiento: bajo mantenimiento y fácil repintado.
  4. `Sintético Semimate (Color a pedido)` — Terminación lisa protectora en negro, blanco o tono arquitectónico sobre fondo antióxido. Uso: interiores, bibliotecas y muebles hierro/madera. Mantenimiento: paño seco/húmedo.
  - Cada muestra renderiza un swatch procedural (CSS gradients + SVG noise inline `< 1 KB`), actualiza el panel de vista ampliada con uso/mantenimiento y sincroniza automáticamente el campo `Terminación` del cotizador (más botón `"A definir con Julio"`).
- **Sub-bloque B — Pre-calificador Frontend + Columna de Contacto Directo:**
  - **Tipo de trabajo (chips con micro-impacto):** `Portón / Automatización`, `Rejas / Cerramiento`, `Techo / Pérgola`, `Escalera / Entrepiso`, `Mueble / Diseño`, `Parrilla`, `Soldadura / Reparación`.
  - **Inputs:**
    - Medidas aproximadas (`placeholder="Ej: 3m de ancho x 2m de alto (o 'Necesito que midan')"`)
    - Localidad / Barrio (`placeholder="Ej: Escobar, Loma Verde, Maschwitz, Pilar..."`)
    - Terminación de interés (pre-cargada desde el muestrario, editable)
    - Comentarios opcionales (`placeholder="¿Tenés plano, foto de referencia o urgencia?"`)
  - **Botón "El Sello en Caliente" (`ENVIAR CONSULTA POR WHATSAPP`):**
    - Desktop (`hover: hover`): cuerpo metálico oscuro con borde `2 px`; en hover, un gradiente radial sigue las coordenadas del puntero sobre el botón, enciende el perímetro en `--accent-forge` con `box-shadow: 0 0 24px var(--accent-forge-glow)` y enfría al salir.
    - Mobile (`<= 1023 px`): fondo directo `--accent-forge` de alto contraste y destello sutil perimetral al entrar en pantalla.
  - **Salida generada:** abre `https://wa.me/5493484398634?text=...` con el mensaje codificado:
    `Hola Julio! Quiero pedir presupuesto por: [Tipo]. Medidas aprox: [Medidas]. Terminación: [Terminación]. Zona: [Localidad]. Comentarios: [Detalles].`
  - **Columna lateral de contacto directo:**
    - Teléfono / WhatsApp: `03484-398634` (`tel:+543484398634` + WhatsApp directo)
    - Taller: `Los Tilos 686, B1628 Escobar, Prov. de Buenos Aires` + enlace `Cómo llegar en Google Maps`
    - Horarios: `Lunes a viernes de 7:00 a 19:00`
    - Cobertura: `Escobar y Zona Norte (visita sin cargo hasta 20 km)`
    - Instagram: `@herrerialomaverde`

### 7. Elementos Globales
- **Regla Milimetrada Lateral (`>= 1280 px`, borde derecho fijo, `aria-hidden="true"`, `pointer-events: none`):**
  - Escala vertical minimalista con marcas de graduación y cursor en `--accent-forge`.
  - Un único `ScrollTrigger` global en `onUpdate` actualiza el valor entero en `0000 MM → 4800 MM` y la etiqueta de cota activa (`0000 MM // PLANO`, `0950 MM // SERVICIOS`, `1850 MM // OBRAS`, `2900 MM // PROCESO`, `3650 MM // RESPALDO`, `4300 MM // COTIZADOR`) usando solo `transform: translateY()` y evitando mutar `textContent` si no cambió el valor.
- **Botón flotante de WhatsApp (`z-50`, abajo a la derecha):**
  - Invisible e inerte mientras `#inicio` está en pantalla (`IntersectionObserver`); visible al bajar. Usa `--accent-whatsapp` (`#25D366`) en el ícono/indicador activo y muestra tooltip sutil en desktop: *"¿Tenés medidas? Escribinos"*.
- **Footer minimalista (2 filas):**
  - Fila 1: `assets/img/logo-completo.png` (escala limpia) + resumen de zona (`Los Tilos 686, Escobar · Lun a Vie 7 a 19`) + enlaces rápidos (`Servicios`, `Obras`, `Proceso`, `Preguntas`, `Presupuesto`).
  - Fila 2: `© 2026 Herrería Loma Verde · Fotografías reales de taller y obra.`

---

## 7. Matriz `gsap.matchMedia()`, rendimiento y accesibilidad

| Contexto | Efectos activos | Efectos desactivados |
|---|---|---|
| Desktop ancho (`>= 1280 px`, motion OK) | Todos + Regla milimetrada lateral + Canvas chispas + Vigas/remaches + Luz radial bordes + Enfriamiento térmico + Comparador plasma + Línea soldada + Troquelado + Portón corredizo + Sello en caliente | — |
| Desktop estándar (`1024–1279 px`, motion OK) | Todos los de desktop excepto regla lateral | Regla milimetrada lateral |
| Mobile / Tablet (`<= 1023 px`, motion OK) | Comparador plasma (scroll + touch), Línea soldada vertical (`scrub`), Troquelado, Menú/Lightbox Portón Corredizo, Fade-up seco en Servicios, CTA forge directo | Canvas chispas, Vigas laterales, Luz radial hover, Regla milimetrada |
| `prefers-reduced-motion: reduce` | Cambios de color/estado accesibles, comparador interactivo sin barrido automático, filtros, muestrario y cotizador | Toda animación GSAP, Canvas, keyframes, enfriamiento largo y traslaciones |

### Accesibilidad (WCAG AA)
- Contraste `>= 4.5:1` en cuerpo/labels y `>= 3:1` en display/componentes UI (texto `#0D0F12` sobre `--accent-forge` `#FF5A1F` o texto `#F1F5F9` sobre `#0D0F12` / `#151920`).
- Todos los controles interactivos `>= 44×44 px` en touch.
- `:focus-visible` nítido en `--accent-forge` (`2 px`, `2 px` offset) en todos los enlaces, botones, chips, tabs y slider del comparador.
- Jerarquía estricta de encabezados (`h1 → h2 → h3`) sin saltos, landmarks (`header`, `nav`, `main`, `footer`), focus trap en drawer mobile y lightbox.

---

## 8. Verificación, tests y actualización documental

1. **Suite automatizada (`node --test tests/page.test.mjs`):**
   - Valida tokens en `assets/css/tokens.css`, fuentes declaradas, estructura de archivos sin restos del kit anterior ni Wikimedia.
   - Verifica todos los datos reales de Julio (`15 años`, `20 km`, `24 hs`, `MIG`, `Los Tilos 686`, `03484-398634`, reseñas textuales, `5.0`) y **falla si aparece `epoxi`, `+300`, `Wikimedia` o `viviendas modulares`**.
   - Valida que existen los 9 WebP (full + `480w`) en `assets/img/obras/`, el nuevo `assets/share.jpg` y los logos PNG originales.
   - Verifica JSON-LD (`HomeAndConstructionBusiness` + `FAQPage`), `noindex` y `robots.txt`.
   - Verifica atributos de accesibilidad (`skip-link`, `role="slider"`, `aria-modal`, `aria-controls`, enlaces `#id` válidos).
   - Mide el tamaño gzipped de `assets/vendor/*.js` + `assets/js/*.js` y afirma que sea `< 80 KB`.
2. **Verificación visual en navegador real:**
   - Capturas e inspección a `1440×900`, `1280×800`, `1024×768` y `390×844`, más prueba funcional de comparador, filtros, lightbox Portón Corredizo, muestrario → cotizador WhatsApp, drawer mobile y `prefers-reduced-motion: reduce`.
3. **Documentación actualizada:**
   - Al completar la implementación en la rama, actualizar `DESIGN.md`, `PRODUCT.md` y `README.md` para reflejar fielmente la nueva arquitectura, las 9 obras propias y las nuevas instrucciones de lanzamiento.

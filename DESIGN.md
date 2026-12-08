---
name: Herrería Loma Verde — Precisión Industrial
description: Dark carbon steel blueprint grid, Barlow Condensed uppercase display, Inter UI, JetBrains Mono technical specs, and incandescent forge accents for a metalwork workshop in Escobar.
colors:
  bg-canvas: "#0D0F12"
  bg-surface: "#151920"
  bg-surface-elevated: "#1D222B"
  border-subtle: "#262C36"
  border-strong: "#3B4454"
  text-primary: "#F1F5F9"
  text-secondary: "#94A3B8"
  text-muted: "#64748B"
  accent-forge: "#FF5A1F"
  accent-arc: "#38BDF8"
  accent-whatsapp: "#25D366"
typography:
  display: "Barlow Condensed (700/800, uppercase)"
  sans: "Inter (400/500/600)"
  mono: "JetBrains Mono (500)"
---

# Design System: Herrería Loma Verde ("Precisión Industrial")

## 1. North Star
Estética industrial de precisión: mesa de trabajo en carbón oscuro (`#0D0F12`), grilla técnica estilo plano CAD en baja opacidad (`rgba(148, 163, 184, 0.06)`), bordes rectos (`0–2 px`), perfiles estructurales de `1–2 px` y acentos luminosos (`#FF5A1F` fragua, `#38BDF8` arco eléctrico) reservados estrictamente a acciones y efectos de soldadura (`< 10%` del viewport).

## 2. Reglas de color y WCAG AA
- **Texto sobre `--accent-forge` (`#FF5A1F`):** siempre `--bg-canvas` (`#0D0F12`, ratio `6.15:1`, WCAG AA), nunca blanco.
- **Jerarquía de texto:** `--text-primary` (`#F1F5F9`) para títulos y datos clave; `--text-secondary` (`#94A3B8`, contraste `> 6.8:1`) para cuerpo, eyebrows, labels y especificaciones legibles; `--text-muted` (`#64748B`) reservado solo a cotas decorativas y graduaciones `aria-hidden="true"`.
- **`--accent-whatsapp` (`#25D366`):** exclusivo para el ícono y borde activo del acceso flotante de WhatsApp.
- **Logo:** conserva intactos los PNG originales (`assets/img/logo-monograma.png` y `logo-completo.png`) sin redibujar.

## 3. Física del metal y arquitectura de motion (`gsap.matchMedia()`)
Cada efecto vive contenido en su propia sección para evitar sobrecarga visual:
- **Hero (`>= 1024 px`):** trazo SVG perimetral en `--accent-arc` + ráfaga breve `<canvas>` 2D (15–25 chispas con gravedad), pausado automáticamente al salir del viewport vía `IntersectionObserver`.
- **Servicios:** ensamblaje de vigas SVG + micro-impacto mecánico (`1.5 px / 80 ms`) + remaches (`>= 1024 px`), reflejo de luz radial sobre bordes `1 px` (`--mouse-x/--mouse-y` en `hover: hover`) y enfriamiento térmico asimétrico (`0.1 s` `#FFF1E6 → #FF5A1F`, `1.6 s` `#7F1D1D → #262C36`). En `< 1024 px`: fade-up seco sin desplazamientos laterales.
- **Obras:** comparador **Plano Técnico SVG vs. Obra Terminada** con divisor incandescente "Corte con Plasma" (`role="slider"`, `5..95%`), filtros con micro-impacto y lightbox **Portón Corredizo** sobre riel SVG superior con rueditas giratorias (`power4.out`).
- **Proceso y Respaldo:** línea soldada SVG vertical con `scrub: 0.6` (desktop y mobile) y troquelado en frío (`scale: 1.25 → 1`, `120 ms`, relieve `inset`) en los 4 indicadores verificados.
- **Terminaciones y Cotizador:** 4 muestras procedurales CSS + SVG noise (`< 1 KB`, sin PNG) conectadas al pre-calificador WhatsApp y botón **El Sello en Caliente**.
- **Regla milimetrada lateral (`>= 1280 px`):** lectura dinámica `0000 MM → 4800 MM` con cotas por sección mediante un único `ScrollTrigger` global.
- **`prefers-reduced-motion: reduce` y no-JS:** desactiva animaciones/Canvas/keyframes y muestra todo el contenido visible en reposo.

## 4. Referencia de archivos
- Tokens y hojas: `assets/css/tokens.css`, `base.css`, `layout.css`, `sections.css`, `effects.css`.
- Módulos JS: `assets/js/main.js`, `nav-drawer.js`, `hero-sparks.js`, `services-fx.js`, `gallery-comparator.js`, `process-weld.js`, `scroll-ruler.js`, `finishes-quote.js`.
- Spec completa: `docs/superpowers/specs/2026-12-06-herreria-loma-verde-industrial-design.md`.

## 5. Escala tipográfica
Los roles viven en `tokens.css` con nombres de propósito (`--text-display`, `--text-h2`, `--text-h3`, `--text-body`, `--text-meta`, `--text-label`, `--text-label-micro`, `--text-stat`, `--text-button*`, `--text-input`, `--text-brand`, `--text-drawer-link`), junto con `--measure-*`, `--leading-*` y `--tracking-*`. Ninguna hoja declara un tamaño, interlineado o tracking literal: todo sale de `var(...)`.

- **Display** (`--text-display`, Barlow Condensed 800): el h1 del hero usa `--text-display-hero`, una rampa monótona en todos los anchos (sin salto por breakpoint); `--text-display-hero-xs` solo por debajo de `360 px`.
- **Headings** (`--text-h2`, `--text-h2-featured`, `--text-h3`): Barlow Condensed 700, `text-wrap: balance`.
- **Cuerpo** (`--text-body`, Inter 400): `text-wrap: pretty`, medida `--measure-prose` (`52ch`, ~69 caracteres).
- **Meta** (`--text-meta`): links de navegación, labels de stats y valores del aside de proceso.
- **Rótulos** (`--text-label`, `--text-label-micro`): JetBrains Mono 500 para eyebrows, specs, cotas, chips y footer. JetBrains Mono se carga solo en 500: ningún rótulo pide 600/700.
- **Controles** (`--text-button`, `--text-button-sm`, `--text-button-lg`, `--text-input`): `1rem` en inputs evita el auto-zoom de iOS.

Dos excepciones deliberadas:
1. **Lead del hero en móvil** (`--text-body-hero-compact`, `--text-body-hero-compact-xs`): baja de `--text-body` por debajo de `640 px` porque el fold `390 × 844` es una restricción dura; el CTA y la specbar tienen que entrar en la primera pantalla.
2. **Medida del hero** (`--measure-hero: 60ch`): el lead del hero conserva `60ch` en lugar de `--measure-prose` para no alterar ese fold.

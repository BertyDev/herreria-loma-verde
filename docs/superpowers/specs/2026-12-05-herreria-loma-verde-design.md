# Herrería Loma Verde — Spec de diseño y sitio web

**Fecha:** 2026-12-05  
**Estado:** Borrador para revisión del cliente  
**Stack:** HTML5 + CSS + JavaScript plano, sin build  
**Primera muestra:** GitHub Pages, con `noindex`  
**Producción:** los mismos archivos estáticos pueden servirse en Oracle Cloud / OKE / nginx sin cambios

---

## 1. Resumen ejecutivo

Sitio de una página para **Herrería Loma Verde**, un taller de herrería de obra y artística en Escobar. El objetivo es **generar consultas por WhatsApp**, mostrando los servicios y trabajos con fotografías, la dirección/teléfono reales, los horarios y pruebas sociales reales de Google Maps.

La dirección visual está aprobada: paleta “Acero Crudo y Brasa” del cliente, un solo acento ámbar, **Zilla Slab + Rethink Sans**, hero fotográfico a sangre, dos momentos dealt por la skill (`photo-chapters` en Trabajos y `word-highlight` en Opiniones), secciones de una o dos pantallas y foco en fotografía real.

**Fotos:** el cliente todavía no tiene originales. Para la primera muestra se usan **stand-ins de stock licenciado**, claramente listados como provisorios y reemplazados antes de publicar/indexar.  
**Logo:** solo existe en PNG; se usa el PNG recortado para el monograma/favicon y el logo completo en el footer, sin redibujarlo.  
**WhatsApp:** confirmado por el cliente; el CTA principal usa `wa.me` con el número publicado.

---

## 2. Objetivo y criterios de éxito

### Objetivo principal

Que una persona que necesita un portón, una escalera, un techo, una parrilla o una reparación de herrería pueda **pedir un presupuesto por WhatsApp en menos de dos toques**, desde el celular.

### Objetivos secundarios

- Explicar en la primera pantalla qué hace el taller, dónde está y a quién atiende.
- Mostrar trabajos y servicios con fotografías y nombres claros.
- Dar confianza con datos reales: dirección, teléfono, horarios, Instagram y las 4 opiniones de Google Maps (5.0).
- Servir como primera muestra presentable en GitHub Pages y como base estática para el hosting definitivo.

### Criterios de éxito

- El CTA “Pedir presupuesto” abre el chat correcto de WhatsApp con mensaje precargado.
- La página se ve terminada en desktop y en celular, sin contenido cortado, superpuesto ni desbordado.
- La skill de diseño da `GATE: PASS` o un `GATE: OPEN` con waivers justificados y sin FAIL ocultos.
- Las fotos de stock quedan identificadas en el reporte y en una lista de reemplazo; el sitio no se indexa hasta cambiarlas.

### No objetivos de esta versión

- Formulario de contacto o backend.
- Email inventado o casilla de contacto.
- Precios, años de experiencia, garantías, tiempos de entrega o cobertura exacta que el cliente no dio.
- Página de equipo, nombres de empleados o retratos de clientes.
- Tienda, blog, multiidioma, analytics, cookies o login.
- Migración a Astro. La primera muestra es HTML/CSS/JS; Astro/OKE se evalúa después si el sitio crece.

---

## 3. Datos reales del negocio

Usar estos datos; no inventar otros.

| Dato | Valor |
|---|---|
| Nombre | **Herrería Loma Verde** |
| Rubro | Herrería de obra y artística; diseño, fabricación y montaje de estructuras metálicas |
| Dirección | **Los Tilos 686, B1628 Escobar, Provincia de Buenos Aires** |
| Teléfono / WhatsApp | **03484-398634** — confirmado por el cliente que tiene WhatsApp |
| Horarios publicados | **Lunes a viernes de 7:00 a 19:00** |
| Zona | **Escobar / Zona Norte** (la cobertura exacta se confirma por WhatsApp) |
| Instagram | `https://www.instagram.com/herrerialomaverde/` |
| Google Maps | `https://maps.app.goo.gl/9cy97r3jextHqtVn6` |
| Opiniones | **5.0 · 4 opiniones** en Google Maps (captura del cliente, diciembre 2026) |
| Logo | PNG transparente, monograma HL con yunque y chispas + wordmark; versiones 512, 1024 y 4096 px |
| Fotografías propias | Todavía no disponibles; se usan stand-ins de stock por ahora |

### Texto real de la web anterior (material de base)

> “En Herrería Loma Verde nos especializamos en el diseño, fabricación y montaje de estructuras metálicas, ofreciendo soluciones resistentes, seguras y de excelente terminación para proyectos residenciales, comerciales e industriales.”

Servicios reales: rejas y portones, techos y tinglados, escaleras y barandas, cerramientos metálicos, entrepisos y estructuras de hierro, parrillas y trabajos a medida, soldaduras y reparaciones, proyectos personalizados.

Compromiso publicado: materiales de primera calidad, asesoramiento personalizado y cumplimiento de plazos.

> **Nota:** la parte de “especialistas en estructuras para viviendas modulares” de la web anterior ya no se hace. No incluirla.

---

## 4. Dirección visual aprobada

### Paleta y tokens

El cliente definió la identidad. Se usa un **solo acento de interfaz**: ámbar `#F59E0B` con texto `#0F1115`. El naranja `#EA580C` y el bronce `#B45309` quedan como referencia de marca/fotografía, no como segundo acento.

```css
:root {
  --p-bg: #0f1115; --p-surface: #1a1d24; --p-ink: #f3f4f6; --p-muted: #9ca3af;
  --p-accent: #f59e0b; --p-accent-ink: #0f1115; --p-action: #f59e0b; --p-action-ink: #0f1115;
  --p-inv-bg: #f3f4f6; --p-inv-surface: #e1e2e4; --p-inv-ink: #0f1115; --p-inv-muted: #5b5d61;
  --p-inv-accent: #0f1115; --p-inv-accent-ink: #f3f4f6; --p-inv-action: #0f1115; --p-inv-action-ink: #f3f4f6;
  --font-display: "Zilla Slab", Georgia, serif;
  --font-text: "Rethink Sans", system-ui, sans-serif;
  --display-weight: 400;
  --display-tracking: -0.018em;
  --display-tracking-xl: -0.024em;
  --ly-scale: 1.02;
}
```

Fuentes:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Zilla+Slab:wght@400;500;600&family=Rethink+Sans:wght@400..600&display=swap" rel="stylesheet">
```

- Display: Zilla Slab 400; tracking negativo; nunca 700/800.
- Texto: Rethink Sans 400/500; body mínimo 16px; líneas ≤62 caracteres.
- Labels: 13px/500.
- Un solo acento; sin violeta; sin gradientes.

### Decisiones de la skill

- **page type:** `service`.
- **site-kind:** `other`.
- **kind:** `service`.
- **hero:** `photo`.
- **rhythm:** `space` (sin bandas alternadas; un ground oscuro y superficies `#1A1D24`).
- **buttons:** `block` (rectangulares; primario ámbar).
- **nav:** `nav-mega`.
- **footer:** `footer-columns`.
- **close:** `close-type`.
- **mark:** `stack` (el logo del cliente es apilado; el nav usa monograma + texto, el footer el logo completo).
- **radius:** `soft`.
- **momentos:** `photo-chapters` (Trabajos) + `word-highlight` (Opiniones).

Plan line 2 para la página y el comentario del `<body>`:

`service · hero photo · nav-mega · footer-columns · close-type · space · block · stack (logo del cliente, PNG) · moments photo-chapters (Trabajos) + word-highlight (Opiniones) · Zilla Slab/Rethink Sans · paleta de marca #0F1115/#1A1D24/#F59E0B · radius soft · stand-ins de stock temporales`

### Desviaciones visuales conscientes

1. **Página oscura.** La skill reserva el fondo oscuro para sitios tech; acá es la identidad del cliente. Se documenta y se waivea si el checker lo marca.
2. **Tipografía.** Zilla Slab + Rethink Sans reemplazan la propuesta original Space Grotesk/Inter y el primer pairing de la skill; la skill prohíbe esas fuentes y Zilla encaja con el taller y el logo metálico. Aprobado.
3. **Datos reales.** La skill pide calle y distrito sin número ni teléfono; el cliente necesita dirección y teléfono reales. Se usan y se waivean los checks de privacidad.
4. **Sin formulario.** La receta de la skill usa formulario; el objetivo es WhatsApp y no hay backend. Se omite el formulario y se documenta.
5. **Sin retratos de clientes.** La receta `quote-stat` pide una cara o logo; no hay permiso para usar fotos de reseñadores. Se usa la inicial del avatar de Google y se documenta.

---

## 5. Arquitectura de información

Una sola página con anclas. El nav fijo no cuenta como sección de contenido.

| # | Sección | id | Contenido | Pantallas |
|---|---|---|---|---|
| — | Nav fijo | — | Monograma + “Herrería Loma Verde”; Servicios (mega menú), Trabajos, Proceso, Preguntas; CTA “Pedir presupuesto” | — |
| 1 | Hero | `#inicio` | H1, lead, dato duro, CTA WhatsApp + “Ver trabajos”, foto real | 1 |
| 2 | Servicios | `#servicios` | 7 filas + una foto + link “Consultar por WhatsApp” | 1–2 |
| 3 | Trabajos | `#trabajos` | `photo-chapters`: 4 capítulos con foto y panel; momento 1 | 3–4 |
| 4 | Proceso | `#proceso` | 3 pasos tipográficos: Diseño / Fabricación / Montaje | 1 |
| 5 | El taller | `#taller` | Foto + texto real + brand line “Hierro que se nota.” | 1 |
| 6 | Opiniones | `#opiniones` | Cita real + 5.0 / 4 opiniones + link a Google Maps; momento 2 | 1 |
| 7 | Preguntas | `#preguntas` | 5 preguntas reales, respuestas abiertas, sin acordeón | 1 |
| 8 | Cierre + footer | `#contacto` | `footer.closing`: close-type + footer-columns; WhatsApp grande, dirección, horarios, contactos | 1–2 |
| — | Phone bar | — | “Pedir presupuesto” fijo en mobile; se oculta en el footer | — |

Total: **8 secciones principales** + nav + phone bar; **10–13 pantallas**. Dos momentos en secciones distintas.

### Orden del nav

- Servicios (mega menú)
- Trabajos
- Proceso
- Preguntas
- CTA “Pedir presupuesto” (WhatsApp)

### Mega menú de Servicios

Tres columnas + una card:

- **Aberturas**
  - Portones y rejas — “Portones, rejas y aberturas.”
  - Cerramientos — “Cerramientos metálicos.”
- **Estructuras**
  - Escaleras y barandas — “Escaleras, barandas y pasamanos.”
  - Techos y tinglados — “Techos y tinglados.”
  - Entrepisos — “Entrepisos y estructuras.”
- **A medida**
  - Parrillas — “Parrillas y piezas a medida.”
  - Soldaduras — “Soldaduras y reparaciones.”
- **Card**
  - Foto de un trabajo + “Trabajos recientes” + link “Ver trabajos” → `#trabajos`.

Cada link va al `id` de la fila correspondiente en Servicios. Las filas llevan `scroll-margin-top` por el nav fijo.

En mobile: sheet del sistema, filas de 56px, “Servicios” expande sus links en el lugar, botones full width al pie. El CTA del nav en mobile vive dentro del menú; el phone bar queda visible.

---

## 6. Copy final propuesto

### Hero

- **H1:** `Herrería de obra en Zona Norte` (30 caracteres).
- **Lead:** `Diseñamos, fabricamos y montamos estructuras metálicas para viviendas, comercios e industrias. Estamos en Escobar.`
- **Dato duro:** `Escobar · Lunes a viernes de 7 a 19`
- **Botón primario:** `Pedir presupuesto` → WhatsApp.
- **Link secundario:** `Ver trabajos` → `#trabajos`.

Sin caption debajo de la foto. La foto es el trabajo, no un mood.

### Servicios

- **H2:** `Servicios`
- **Línea:** `Diseño, fabricación y montaje de estructuras metálicas.`
- **Filas:**
  - Portones y rejas — `Aberturas de hierro para casas y comercios.`
  - Escaleras y barandas — `Escaleras, barandas y pasamanos de hierro.`
  - Cerramientos metálicos — `Cerramientos y estructuras para patios y frentes.`
  - Techos y tinglados — `Techos y tinglados metálicos para obras.`
  - Entrepisos y estructuras — `Entrepisos y estructuras de hierro.`
  - Parrillas y trabajos a medida — `Parrillas y piezas a medida para el hogar.`
  - Soldaduras y reparaciones — `Soldaduras y reparaciones de estructuras metálicas.`
- **Link:** `Consultar por WhatsApp` → `#contacto` o WhatsApp directo.
- Sin precios.

### Trabajos

- **H2:** `Trabajos recientes`
- **Lead:** `Obras fabricadas y montadas por el taller.`
- **Capítulos (4):**
  1. `Portones` — `Portones de hierro a medida.` / `Fabricados y montados por el taller.`
  2. `Escaleras` — `Escaleras y barandas de hierro.` / `Terminaciones para interiores y exteriores.`
  3. `Techos` — `Techos y tinglados metálicos.` / `Estructuras para viviendas y galpones.`
  4. `Parrillas` — `Parrillas y trabajos a medida.` / `Hechos en el taller.`

El panel del momento lleva número, título y dos líneas. No es un caption debajo de la foto. Sin ubicaciones, clientes ni fechas inventadas.

> **Mientras sean fotos de stock:** el copy asume fotos del taller. No quitar `noindex` ni publicar como trabajo real hasta reemplazarlas.

### Proceso

- **H2:** `Tres pasos`
- **01 Diseño** — `Definimos el proyecto con vos.`
- **02 Fabricación** — `La fabricamos en el taller.`
- **03 Montaje** — `La instalamos en tu obra.`

Sin fotos de proceso inventadas; es tipográfico. Sin tiempos ni plazos.

### El taller

- **H2:** `El taller`
- **Brand line (única):** `Hierro que se nota.`
- **Texto:** `Somos una herrería de obra y artística. Diseñamos, fabricamos y montamos estructuras metálicas con materiales de primera calidad, asesoramiento personalizado y cumplimiento de plazos.`

La foto del taller va en el split. No inventar nombres, años ni equipo.

### Opiniones

- **H2:** `Opiniones`
- **Cita principal:**
  > “Excelentes trabajos el que hace Julio. Persona responsable, me entregó en tiempo y forma. Gracias.”
  >
  > — **Valentin Nosiglia**, cliente en Google Maps · 5 estrellas
- **Stat:** `5.0` / `4 opiniones en Google Maps`
- **Link:** `Ver las 4 opiniones en Google Maps` → `https://maps.app.goo.gl/9cy97r3jextHqtVn6`
- **Avatar:** inicial “V” en un círculo, como el avatar de Google. Sin foto de terceros.
- **Otras citas reales (disponibles, no visibles en v1):**
  - Carolina Rolon — “Excelente Julio. Muy responsable y súper prolijo.”
  - Pablo — “Muy buena herrería en Escobar. La mejor de la zona.”
- La cuarta opinión no está en la captura; no inventarla. El link muestra las 4.

La sección usa la receta `quote-stat` (cita + número) y el momento `word-highlight`. La cita se enciende palabra por palabra al cruzar el centro de la pantalla; una palabra fuerte va al acento. Con `prefers-reduced-motion` queda entera.

### Preguntas

- **H2:** `Preguntas`
- **Línea:** `Si no encontrás la tuya, escribinos.`
- **Link:** `Pedir presupuesto` → `#contacto`
- **Preguntas y respuestas:**
  1. **¿Cómo pido un presupuesto?** — `Escribinos por WhatsApp con lo que necesitás. Si tenés medidas o fotos, mandalas; coordinamos una visita si hace falta.`
  2. **¿Qué trabajos hacen?** — `Portones y rejas, escaleras y barandas, cerramientos, techos y tinglados, entrepisos, parrillas y soldaduras. También trabajos a medida.`
  3. **¿Dónde están?** — `En Los Tilos 686, Escobar. Trabajamos en Zona Norte; escribinos para confirmar tu zona.`
  4. **¿Hacen trabajos a medida?** — `Sí. Diseñamos y fabricamos piezas a medida según lo que necesites.`
  5. **¿Trabajan en obras comerciales o industriales?** — `Sí. Hacemos trabajos para viviendas, comercios e industrias.`

Sin acordeón; todas las respuestas abiertas. Sin tiempos, garantías ni cobertura exacta.

### Cierre

- **H2:** `Contanos qué necesitás.`
- **Línea chica:** `Lunes a viernes de 7 a 19.`
- **Botón grande:** `Pedir presupuesto` → WhatsApp.
- Sin segundo botón; sin ground detrás; el botón es la imagen.

### Footer

- **Company block:** logo completo + `Herrería de obra y artística.`
- **Servicios:** Portones y rejas · Escaleras y barandas · Techos y tinglados · Trabajos a medida.
- **Trabajos:** Trabajos · Proceso · El taller · Preguntas.
- **Visitanos:** `Los Tilos 686, Escobar` · `Lunes a viernes de 7 a 19` · `Cómo llegar`.
- **Contacto:** WhatsApp · Teléfono · Instagram · Opiniones.
- **Legal:** `© 2026 Herrería Loma Verde.` + línea de créditos de fotos al final.
- Sin Privacy/Terms (no existen páginas). Sin newsletter. Sin iconos sociales dibujados; Instagram es un link de texto.

### Phone bar

- `Pedir presupuesto` fijo en mobile; visible en toda la página y se oculta en el footer.
- Usa el componente del kit; no agregar lógica propia.
- El contenido lleva `padding-bottom` para que la barra no lo tape.

---

## 7. Especificación por sección

### 7.1 Nav (`nav-mega`)

- Barra fija, logo/monograma + wordmark, 4 links, CTA ámbar.
- Mega menú full-width con 3 columnas de servicios y una card con foto real; la card termina en x=1360.
- Cada link del menú: nombre + una línea gris ≤30 caracteres. Sin iconos en las columnas. Sin chevrons en links sin menú.
- Desktop: el menú abre por hover/foco/click y se cierra con Escape; el botón declara `aria-expanded`.
- Mobile: sheet full-screen, filas de 56px, “Servicios” expande en el lugar; CTA full width al pie.
- El nav usa monograma recortado del PNG + texto “Herrería Loma Verde”; el logo completo va al footer.

### 7.2 Hero (`photo`)

- `section.hero` con `data-enter`; foto a sangre completa bajo el header fijo.
- Desktop 1440: foto 1440×900; caja de texto sólida `#0F1115` sobre el lado tranquilo de la foto; h1 80/81.6; lead 20/30; botones 44.
- Mobile 390: foto 42svh (≈354px) arriba; palabras debajo sobre el fondo; h1 44/44.9; botones apilados full width; los “facts” no se muestran bajo 1024.
- H1 máx. 32 caracteres; el copy tiene 30.
- Sin scrim, sin gradiente, sin caption. La caja es sólida.
- El CTA primario va dentro del hero; el secundario es un link.
- La foto debe tener una zona calma y oscura para la caja; si la stock no la tiene, se ajusta el `object-position` y el tamaño de la caja, nunca se pone un velo.

### 7.3 Servicios (`services-list`)

- `.grid` top-aligned; h2 + línea + `ul.rows` en span-5; foto en span-6 start-7 (4:5 o 4:3).
- 7 filas; cada fila con nombre + una línea; sin precio.
- Un `.link` debajo de la lista: “Consultar por WhatsApp”.
- Los `id` de las filas reciben el scroll del mega menú.
- Mobile: texto/lista primero; foto 48px debajo; sin caption.
- Una sola foto, distinta de la del hero y de los capítulos.

### 7.4 Trabajos (`photo-chapters`, momento 1)

- Sección de 3–4 pantallas; la excepción a una sección por pantalla.
- 4 capítulos; una foto full-width por vez; la siguiente se descubre desde el pie de la anterior.
- Panel en el ground de la página abajo a la izquierda con número, título y dos líneas; ~2/3 de pantalla de scroll por capítulo.
- h2 y lead arriba; el panel es parte del momento, no un caption.
- En mobile corre en vertical y los capítulos se apilan; con `prefers-reduced-motion` las fotos quedan con sus palabras y la sección es alta en reposo.
- No usar la foto del hero; no repetir fotos.
- El markup se copia de `assets/moments/_demo/in-page.html` (modelo place para photo-chapters) y se adapta al service; el `in-page-service.html` no es el modelo de este momento. El `demo.html` propio no es modelo de página.

### 7.5 Proceso (`steps`)

- 3 columnas `card.card--row.span-4` con número, título y una línea.
- La receta pide panel con foto; al no haber fotos reales del proceso, el panel se reemplaza por espacio/tipografía, sin imágenes de stock. Desviación documentada.
- A 1024–1279: dos cards y la tercera abajo; a 768/390: una columna.
- Sin flechas, líneas conectoras ni numerales gigantes.

### 7.6 El taller (split)

- Split de texto y foto; h2 “El taller” + brand line “Hierro que se nota.” + texto real.
- La foto es del taller (stock provisorio; luego original del cliente). Sin caption.
- Sin nombres ni años inventados.
- 1 pantalla.

### 7.7 Opiniones (`quote-stat` + `word-highlight`, momento 2)

- 1 pantalla; h2 “Opiniones”.
- `.grid`: `figure.quote.span-8` + `div.stat-aside.span-3.start-10` desde una misma línea superior.
- La cita principal (≤40 palabras) en grande; el momento `word-highlight` la enciende al scroll; una palabra fuerte va al acento.
- Persona: avatar de inicial “V” de 40px, nombre y “Cliente en Google Maps”; 5 estrellas.
- Stat: `5.0` en `t-stat` y línea `4 opiniones en Google Maps`.
- Link “Ver las 4 opiniones en Google Maps”.
- Mobile: cita, persona, hairline y stat; link después.
- reduced motion: la cita queda entera y quieta.
- Sin retratos de terceros; sin caras stock.

### 7.8 Preguntas (`faq`)

- Split: izquierda h2 “Preguntas”, línea y link; derecha `.faq` con 5 `.faq__item`.
- Pregunta en h3; respuesta debajo; regla 1px; sin acordeón; respuestas abiertas.
- Preguntas ≤60 caracteres; respuestas <50 palabras.
- Mobile: una columna.

### 7.9 Cierre + footer (`footer.closing`)

- Una sola sección `footer.closing`, 1–2 pantallas.
- Fila 1: `close-type` con h2 “Contanos qué necesitás.”, línea de horarios y botón `btn.btn--primary.btn--xl` de 640×72 (mobile full width 48px, label 18px). Sin segundo botón.
- Fila 2: `footer-columns` con company block en span-4 + cuatro `.footer__col.span-2`; legal row; créditos al final.
- El close no lleva ground; el botón es la imagen.
- El footer no lleva newsletter ni Privacy/Terms.
- Mobile: columnas two-up; legal stacked.

### 7.10 Phone bar

- Componente del kit; mobile only; CTA WhatsApp.
- Se oculta en el footer.
- 44px mínimo; safe-area; no tapa contenido.

---

## 8. Momentos

### 8.1 `photo-chapters` — Trabajos

- Dealt por `moments.mjs`; sección propia; 3–4 pantallas.
- 4 capítulos; fotos full-width; panel con número, título, dos líneas.
- Scroll natural, sin scroll-jacking; la siguiente foto se descubre desde el pie.
- reduced motion: capítulos apilados / foto sobre palabras; sección alta en reposo.
- No es un carrusel; no hay tabs ni autoplay.

### 8.2 `word-highlight` — Opiniones

- Dealt por `moments.mjs` con `--fits statement`; resultado: `word-highlight`.
- La cita arranca a media tinta (legible, ~4:1) y se enciende palabra por palabra al cruzar el centro de la pantalla; una palabra fuerte va al acento ámbar; vuelve al subir.
- Sección propia, 1 pantalla.
- reduced motion: cita entera, sin animación; nada queda oculto.
- Sin WebGL.

Ambos momentos están en secciones distintas. La página tiene 8 secciones principales, por lo que corresponden dos momentos.

---

## 9. Arquitectura técnica

### 9.1 Stack

- HTML5 semántico.
- CSS plano: kit de la skill + tokens + CSS de página.
- JavaScript plano: `system.js`, `motion.js` y los scripts de los dos momentos copiados del kit.
- Sin build, sin bundler, sin framework, sin dependencias de runtime.
- Una sola página `index.html`.

### 9.2 Estructura de archivos

```text
index.html
assets/
  css/
    brand.css          # :root del cliente
    site.css           # solo lo que las recetas permiten
  system.css
  ui/cards.css
  motion/motion.css
  layout/layout.css
  icons/icon.css
  backgrounds/backgrounds.css
  js/
    system.js
    motion.js
    moments.js
  moments/
    photo-chapters/
    word-highlight/
  img/
    logo-completo.png
    logo-monograma.png
    hero.jpg
    servicios.jpg
    nav-trabajos.jpg
    trabajo-portones.jpg
    trabajo-escaleras.jpg
    trabajo-techos.jpg
    trabajo-parrillas.jpg
    taller.jpg
  icons/                # salida de icons.mjs
  share.jpg
docs/
  superpowers/specs/2026-12-05-herreria-loma-verde-design.md
.gitignore
.nojekyll
README.md
```

- El kit se copia desde `.agents/skills/design-taste-frontend/assets/`; no se edita el kit.
- La página se arma desde `assets/starter.html`, copiando solo las secciones dealt y reemplazando todo el copy y las imágenes.
- El logo original de 4096 px no se publica; se usan versiones optimizadas.

### 9.3 GitHub Pages

- Publicación desde la raíz del repo (`main` / root), con `.nojekyll`.
- `.gitignore` excluye `.agents/`, `.taste-skill/`, `shots/`, `node_modules/` y los originales pesados del logo.
- Rutas relativas para que funcione en una subcarpeta de GitHub Pages.
- `noindex` mientras haya fotos de stock: `<meta name="robots" content="noindex">` y `robots.txt` con `Disallow: /`.
- Al reemplazar las fotos y definir dominio: quitar `noindex`/`robots.txt` restrictivo, agregar `canonical`, `og:url`, `og:image` absolutos y `CNAME` si corresponde.
- Sin `dist/` ni build. Los mismos archivos se pueden servir en nginx/OKE después.

### 9.4 WhatsApp

- Número confirmado: `03484-398634`.
- Formato internacional para mobile/WhatsApp: `+54 9 3484 398634`.
- Link: `https://wa.me/5493484398634?text=Hola%2C%20quiero%20pedir%20un%20presupuesto%20para%20un%20trabajo%20de%20herrer%C3%ADa.`
- `target="_blank"` + `rel="noopener"`.
- Fallback de teléfono: `tel:+543484398634`.
- El CTA aparece en: nav, hero, servicios, cierre, footer y phone bar.
- En desktop, nav + hero son las dos acciones de la primera pantalla; en mobile, el CTA del nav vive en el menú y quedan hero + phone bar.
- El botón dice “Pedir presupuesto” (verbo + objeto); no “Contacto” ni “Más información”.

### 9.5 SEO y metadatos

- **Title:** `Herrería Loma Verde | Herrería de obra en Zona Norte`
- **Description:** `Herrería de obra en Escobar: portones, rejas, escaleras, techos y estructuras metálicas a medida. Pedí presupuesto por WhatsApp.`
- `lang="es"`, `page-type=service`, `site-kind=other`.
- OG/Twitter: title, description, type website, locale `es_AR`, image `share.jpg` 1200×630, `summary_large_image`.
- `canonical` y `og:url` se agregan cuando exista la URL final; no inventar dominio.
- JSON-LD:
  - `LocalBusiness`/`HomeAndConstructionBusiness`: name, description, address `Los Tilos 686, B1628 Escobar, Buenos Aires, AR`, telephone `+54 3484 398634`, openingHoursSpecification (Mo–Fr 07:00–19:00), areaServed “Zona Norte, Buenos Aires”, sameAs Instagram/Maps, hasMap, image, url.
  - `FAQPage` con las 5 preguntas y respuestas visibles.
  - **Sin** `aggregateRating` ni `Review` en JSON-LD: el 5.0/4 se muestra en la página y se linkea a Google, para no arriesgar rich results ni reseñas autoservidas.
- **Mapas:** “Opiniones” y `sameAs` usan `https://maps.app.goo.gl/9cy97r3jextHqtVn6`; “Cómo llegar” usa `https://www.google.com/maps/dir/?api=1&destination=Los+Tilos+686,+B1628+Escobar,+Provincia+de+Buenos+Aires`; `hasMap` usa el link de la ficha. Si la ficha de Google todavía muestra la dirección anterior, actualizarla en Google Business Profile: la web usa Los Tilos 686, B1628 Escobar.
- Favicon: monograma recortado del PNG; `favicon-32.png`, `favicon-192.png`, `apple-touch-icon-180.png`, `favicon.ico`; `theme-color` `#0F1115`.
- `share.jpg`: tile 1200×630 generado con `shoot.mjs` desde el hero (stock hasta el reemplazo).
- Sin analytics, cookies ni scripts de terceros además de Google Fonts.
- Al publicar la muestra: `noindex` y `robots.txt` restrictivo; al lanzar: retirarlos.

### 9.6 Accesibilidad

- Skip link visible al tabular; landmarks `header`, `nav`, `main`, `footer`.
- Un solo h1; h2 por sección; h3 en preguntas; sin saltos.
- Alt descriptivo en todas las fotos y logo; iconos decorativos `aria-hidden`.
- Menú mobile con `aria-expanded` + `aria-controls`; Escape cierra; foco visible; sin trampa de foco rota.
- FAQ sin acordeón; todo el contenido visible.
- Targets ≥44px; foco visible; contraste AA; texto mínimo 16px.
- `prefers-reduced-motion`: hero sin entrada, momentos en reposo, nada oculto.
- Phone bar no tapa contenido (`padding-bottom` en mobile).
- Links externos con `rel="noopener"` y, si corresponde, aviso accesible de nueva pestaña.
- Sin formularios; no hay labels/errores de formulario.

### 9.7 Performance

- Fotos en WebP/AVIF con fallback JPG; `srcset` 1920/1280/640; `sizes` según layout.
- Hero: `loading="eager"`, `fetchpriority="high"`, `preload` del archivo elegido.
- Resto: `loading="lazy"`, `decoding="async"`; dimensiones o `aspect-ratio` para evitar CLS.
- Sin upscalear: el hero necesita ≥1920 px reales; los stand-ins de stock deben alcanzar; si no, elegir otro.
- Fuentes: preconnect + `display=swap`; no cargar pesos que no se usan.
- CSS/JS del kit; JS diferido; sin WebGL; sin librerías.
- `perf.mjs` sin filas FAIL.
- `share.jpg` fuera del crítico; no se carga en la página.

### 9.8 Logo y favicon (solo PNG)

- No hay SVG; no redibujar el logo.
- `logo-completo.png`: versión optimizada del PNG 512/1024 para el footer (200–260 px de ancho).
- `logo-monograma.png`: recorte del monograma HL (sin wordmark) para el nav y el favicon; fondo transparente.
- `favicon-32.png`, `favicon-192.png`, `apple-touch-icon-180.png`, `favicon.ico`: derivados del monograma; sin redibujar.
- El nav muestra el monograma + texto HTML “Herrería Loma Verde”; el footer el logo completo.
- `alt` del logo: “Herrería Loma Verde”.
- Si el cliente consigue SVG más adelante, se reemplaza sin cambiar el layout.

---

## 10. Fotografías

### 10.1 Estado actual

No hay fotos propias. Para la primera muestra se usan **stand-ins de stock licenciado** (búsqueda de la skill / Unsplash / Pexels), listados en el reporte y en el `README`. No se usan fotos de Google Maps de terceros ni imágenes de Instagram de otras cuentas.

### 10.2 Slots y reemplazo

| Slot | Archivo | Proporción | Stock provisorio | Reemplazo final |
|---|---|---|---|---|
| Hero | `hero.jpg` | 16:9 / 3:2, ≥1920 px | Trabajo de herrería con zona oscura calma | Obra real del cliente, horizontal, ≥1920 |
| Servicios | `servicios.jpg` | 4:5 o 4:3 | Detalle de portón/reja | Obra real distinta |
| Card del nav | `nav-trabajos.jpg` | 3:2 | Detalle de trabajo | Obra real distinta |
| Trabajo 1 | `trabajo-portones.jpg` | 16:9 | Portón de hierro | Obra real |
| Trabajo 2 | `trabajo-escaleras.jpg` | 16:9 | Escalera/baranda | Obra real |
| Trabajo 3 | `trabajo-techos.jpg` | 16:9 | Techo/tinglado | Obra real |
| Trabajo 4 | `trabajo-parrillas.jpg` | 16:9 | Parrilla | Obra real |
| Taller | `taller.jpg` | 4:3 | Taller/herramientas, sin caras identificables | Taller real |

- 8 fotos únicas; ninguna se repite.
- Sin captions debajo de las fotos; los créditos de licencia van en una línea del footer.
- Los alt describen la imagen, no afirman que la stock sea del cliente.
- El copy de “Trabajos recientes” asume fotos del taller: mantener `noindex` hasta el reemplazo.

### 10.3 Shot list para el cliente

1. Hero horizontal, ≥1920 px, trabajo terminado, con una zona tranquila/oscura para la caja de texto.
2. Servicios: vertical 4:5 o 4:3, un trabajo distinto.
3. Card del nav: horizontal 3:2, un trabajo distinto.
4. Cuatro fotos de obras: portón, escalera, techo, parrilla (16:9).
5. Taller: horizontal 4:3, sin caras identificables o con permiso.
6. Originales sin compresión de Instagram; si es posible, RAW/JPG de cámara.
7. Permiso del cliente para publicar cada foto.

### 10.4 Créditos

- Stock: una línea en el footer con fotógrafos/fuente, generada por `photos.mjs credits`.
- Fotos finales: `Fotografías: Herrería Loma Verde.`
- No usar la línea de créditos para tapar una foto que no es del cliente; el reporte lista cada stand-in.

---

## 11. Desviaciones y waivers previstos

| Check / regla | Situación | Decisión |
|---|---|---|
| Página oscura (tech only) | Identidad del cliente | Mantener; waiver con razón “paleta de marca aprobada” |
| `street-number` / `phone-number` | Dirección y teléfono reales | Mantener; waiver “datos reales del negocio, requeridos por el cliente” |
| Citas reales en `copy-lint` | “Excelentes”, “súper” | Waivear por cita textual de Google Maps; no reescribir el sentido |
| `quote-stat` sin retrato | Sin permiso para caras de reseñadores | Avatar con inicial “V”; waiver “privacidad de terceros” |
| `steps` sin panel fotográfico | No hay fotos de proceso | Tipográfico; waiver “sin fotos reales, no se usa stock para el proceso” |
| Fotos de stock | Cliente no tiene originales todavía | Stand-ins listados; `noindex`; reemplazo antes de publicar |
| Sin formulario | Objetivo WhatsApp, sin backend | CTA WhatsApp; waiver “requisito del cliente” |
| `close-type` h2 “Contanos qué necesitás” | Verbo, no sustantivo | Es el close dealt; si `copy-headings` falla, evaluar “Tu proyecto” sin cambiar el sentido |
| Logo PNG | No hay SVG | Usar PNG recortado; no redibujar; SVG si aparece después |
| Sin `aggregateRating` JSON-LD | Reseñas en Google, no en el sitio | Mostrar 5.0/4 en la página; link a Google; sin markup de rating |
| `noindex` en la muestra | Fotos de stock | Mantener hasta reemplazo y dominio |
| Fondo oscuro + `space` | Sin bandas | Un solo ground; superficies `#1A1D24` para paneles/fotos |
| Dos momentos | Página de 8 secciones | `photo-chapters` + `word-highlight`, en secciones distintas |

---

## 12. Testing y aceptación

### 12.1 Checks de la skill

Correr desde la raíz del proyecto, con Node 22+ y Chrome/Edge:

```bash
node .agents/skills/design-taste-frontend/scripts/copy-lint.mjs index.html --kind service
node .agents/skills/design-taste-frontend/scripts/consistency.mjs index.html --widths 1440,1024,820,768,390 --rhythm-widths 1440,820,768,390 --profile .taste-skill/chrome-check --page service --category "herrería de obra" --primary "Pedir presupuesto"
node .agents/skills/design-taste-frontend/assets/layout/check.mjs --url index.html --profile .taste-skill/chrome-check --sizes 1440x900,1024x768,820x1180,768x1024,390x844 --shots shots/layout
node .agents/skills/design-taste-frontend/scripts/shoot.mjs --url index.html --w 1440 --out shots/1440.png --profile .taste-skill/chrome-check
node .agents/skills/design-taste-frontend/scripts/perf.mjs index.html --profile .taste-skill/chrome-check
node .agents/skills/design-taste-frontend/scripts/gate.mjs index.html
```

- Corregir todos los FAIL; los falsos positivos van a `.taste-skill/waivers.json` con razón.
- No editar archivos del kit.
- Gate final: `GATE: PASS` o `GATE: OPEN` con el reporte.
- Capturas a 1440, 1024, 820, 768 y 390; revisar a ojo.

### 12.2 Aceptación funcional

- [ ] “Pedir presupuesto” abre `wa.me/5493484398634` con el texto precargado.
- [ ] El teléfono abre `tel:+543484398634`.
- [ ] “Ver trabajos”, “Ver opiniones”, “Cómo llegar” e Instagram abren el destino correcto.
- [ ] El menú mobile abre/cierra, expande Servicios y es navegable con teclado.
- [ ] El phone bar no tapa contenido ni el footer.
- [ ] La FAQ se lee abierta; no hay acordeón.
- [ ] Con `prefers-reduced-motion`, no hay animaciones y todo el contenido es visible.
- [ ] No hay overflow horizontal a 320, 390, 768, 820, 1024 ni 1440.
- [ ] Las fotos cargan con `srcset`; el hero no se upscalea.
- [ ] El label “Herrería Loma Verde” y el monograma se ven bien en el nav y el footer.

### 12.3 Aceptación de contenido

- [ ] La dirección y el teléfono son los reales.
- [ ] El 5.0 / 4 opiniones coincide con Google Maps.
- [ ] La cita principal es textual y atribuida.
- [ ] No hay email, precios, años, garantías, tiempos ni equipo inventados.
- [ ] No hay testimonios, clientes ni fotos presentadas como del cliente si son stock.
- [ ] Los créditos de fotos/licencias están en el footer o en el reporte.
- [ ] El `noindex` sigue puesto en la muestra.

### 12.4 Aceptación de despliegue

- [ ] `.agents/` y `.taste-skill/` no están en el repo público.
- [ ] `.nojekyll` presente.
- [ ] GitHub Pages sirve `index.html` desde la raíz.
- [ ] Las rutas funcionan en subcarpeta (`/repo/`).
- [ ] `noindex` y `robots.txt` restrictivo activos en la muestra.
- [ ] `share.jpg` y los metadatos OG cargan con URL absoluta cuando se defina el dominio/Pages.

---

## 13. Riesgos y datos pendientes

| Riesgo / pendiente | Impacto | Mitigación |
|---|---|---|
| Fotos de stock | La página no muestra trabajos reales | `noindex`; reporte de stand-ins; reemplazo antes de publicar; el copy de trabajos asume fotos propias |
| WhatsApp confirmado | Resuelto | Usar el número; mantener `tel:` como respaldo |
| Logo sin SVG | El monograma/favicon se recorta de PNG | Crop limpio; no redibujar; pedir SVG si aparece |
| Cuarta opinión no visible | No se puede citar la cuarta | Mostrar 5.0/4 y enlazar a Google Maps; no inventarla |
| Sin fotos de proceso | Proceso tipográfico | Desviación documentada; sumar fotos si el cliente las entrega |
| Sin precios/tiempos/garantías | No se pueden prometer | No inventar; el presupuesto se pide por WhatsApp |
| Cobertura exacta | “Zona Norte” es lo publicado | La FAQ dice “escribinos para confirmar tu zona” |
| Horarios de fin de semana | No dados | Mostrar solo lunes a viernes 7–19 |
| Nombre “Julio” | Aparece en reseñas, no confirmado como equipo | Dejar solo dentro de la cita; no crear sección de equipo |
| Dominio / repo | URLs absolutas y canonical pendientes | Completar al crear el repo/dominio; no inventar |
| `noindex` | La muestra no se indexa | Correcto hasta reemplazar stock; quitar al lanzar |
| Fotos de clientes de Google Maps | Sin permiso | No usarlas; solo stock licenciado y fotos propias |

### Datos que faltan para producción

- Fotos propias (8 slots).
- Confirmación de la cobertura exacta de la zona.
- Horarios de sábado/domingo, si existen.
- Dominio final y repo de GitHub.
- SVG del logo, si existe.
- Preferencia del cliente: una cita principal o las tres visibles.
- Si hay más servicios o variantes que no estén en la web anterior.

---

## 14. Plan de implementación (resumen)

El plan detallado se escribe después con `writing-plans`. Orden previsto:

1. Crear la estructura, copiar el kit y los assets; `git init`; `.gitignore`; `.nojekyll`.
2. Preparar logo PNG/monograma/favicon y `share.jpg` provisorio.
3. Buscar y registrar los 8 stand-ins de stock licenciados; generar WebP/AVIF y `srcset`.
4. Escribir el copy final en `index.html` y montar las secciones con las recetas.
5. Montar los dos momentos desde sus demos; conectar `system.js`/`motion.js`/`moments.js`.
6. Completar head/SEO/JSON-LD/favicon; `noindex`; `robots.txt`.
7. Pasar `copy-lint`, `consistency`, `check`, `shoot`, `perf` y `gate`; corregir/waivear.
8. Revisión visual del cliente a 1440/390; ajustes.
9. Publicar en GitHub Pages; verificar WhatsApp/links; primera muestra.
10. Reemplazar stock por fotos reales; quitar `noindex`; canonical/OG/dominio; lanzamiento.

---

## 15. Próximo paso

Revisar esta spec. Si está aprobada:

1. Se marca como aprobada.
2. Se invoca `writing-plans` para escribir el plan de implementación paso a paso.
3. Se implementa; no antes.
4. Se corre el gate y se reporta.

Si hay cambios de alcance, se editan acá primero.

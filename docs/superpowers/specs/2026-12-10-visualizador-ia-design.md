# Herrería Loma Verde — Spec "Visualizador IA" (sección nueva)

**Fecha:** 2026-12-10
**Rama:** este spec va en `main`; la implementación va en `feat/visualizador-ia` para no tocar lo publicado
**Estado:** Aprobado en brainstorming — pendiente de revisión del documento antes de pasar a `writing-plans`
**Stack:** HTML5 + CSS nativo + JavaScript ES Modules vanilla (cero build) + Cloudflare Worker (plan gratis) + Gemini API
**Despliegue:** sitio estático en GitHub Pages (sin cambios de hosting) + Worker en repo aparte

---

## 1. Resumen y objetivo

Sección nueva en la landing donde el visitante sube una foto de su casa, elige **producto**, **terminación** y (solo para pérgola) **cubierta**, y recibe una **imagen preliminar** generada por IA con esa herrería agregada en su foto. No es un render ni un presupuesto: es una herramienta para que el visitante se imagine el trabajo y se anime a escribir.

**Conversión:** la sección termina en un botón "Pedir presupuesto por esto" que abre WhatsApp con el producto y la terminación ya cargados (`buildWhatsAppUrl` de `finishes-quote.js`); la imagen la adjunta el visitante en el chat.

**Costo objetivo:** $0 para Julio. Se usan los créditos de Google AI Pro del titular de la cuenta (`estudiosxarg@gmail.com`, USD 40 acumulados + USD 10/mes).

**Criterio de freno:** si la prueba de 5 fotos reales (sección 12) no sale bien, no se escribe código de producto.

## 2. Alcance

### Entra en v1
- Producto: **Pérgola**, **Portón**, **Reja**.
- Terminación: las 4 del muestrario real, con los nombres exactos de `index.html`.
- Cubierta (solo pérgola): **Policarbonato**, **Chapa**, **Sin cubierta**.
- Marca de zona opcional: un rectángulo que el visitante dibuja si el resultado automático no le sirve.
- Logo del taller compuesto en la imagen resultante + descarga.
- Filtro previo de la foto + instrucciones de cómo debe ser la foto.

### No entra en v1
Texto libre, pincel, historial, cuentas de usuario, guardar imágenes en el servidor, variantes múltiples y quemar el texto "imagen preliminar" dentro de la foto.

## 3. Arquitectura

```
Navegador (index.html + assets/js/visualizer.js)
   │  POST multipart: foto 1024px, miniatura 512px, [foto marcada], producto, terminacion, cubierta
   ▼
Cloudflare Worker  POST /visualizar          (plan gratis, sin almacenamiento de imágenes)
   ├─ 1. origen, método, tamaño de cuerpo
   ├─ 2. validación de campos y listas cerradas
   ├─ 3. contadores KV (5 por IP/día, 50 globales/día)
   ├─ 4. filtro de foto  → OpenCode (modelo de decisiones)
   └─ 5. generación      → Gemini gemini-nano-banana-2.1
   ▼
Navegador: muestra el JPEG, compone el logo en canvas, ofrece descargar y WhatsApp
```

- **Sin almacenamiento:** el Worker no guarda fotos ni resultados; solo contadores en KV.
- **Claves:** `GEMINI_API_KEY`, `OPENCODE_API_KEY`, `IP_SALT` como secrets del Worker. Nunca en el frontend.
- **Repo del Worker:** aparte y privado (`herrerialomaverde-visualizador`). Va aparte para que GitHub Pages no publique `wrangler.toml` ni el código del Worker junto con el sitio.
- **URL del Worker:** subdominio `*.workers.dev` (el DNS del dominio no está en Cloudflare). La URL es una constante en `visualizer.js`.
- **Sin Astro:** el sitio sigue estático, sin build.

## 4. Contrato del Worker

### Request
`POST /visualizar`, `Content-Type: multipart/form-data`:

| Campo | Tipo | Regla |
|---|---|---|
| `foto` | Blob `image/jpeg` | lado mayor 1024 px, ≤ 400 KB |
| `miniatura` | Blob `image/jpeg` | lado mayor 512 px, ≤ 80 KB |
| `foto_marcada` | Blob `image/jpeg` | opcional, ≤ 400 KB, solo si hay rectángulo |
| `producto` | texto | `Pérgola` \| `Portón` \| `Reja` |
| `terminacion` | texto | uno de los 4 nombres exactos |
| `cubierta` | texto | `Policarbonato` \| `Chapa` \| `Sin cubierta` \| `` (vacío si no es pérgola) |
| `rect` | texto JSON | opcional, `{"x":0..1,"y":0..1,"w":0..1,"h":0..1}` |

Cuerpo total máximo: 1 MB. Sin texto libre en ningún campo.

### Response
- **200** — bytes del JPEG generado, `Content-Type: image/jpeg`, `Cache-Control: no-store`.
- **Error** — JSON `{"error":"<codigo>","mensaje":"<español>"}`. Los mensajes los define el Worker (una sola fuente de textos).

### Validación (en este orden, antes de gastar nada)
1. Método `POST` y `Origin` en la lista permitida (`ALLOWED_ORIGINS`: el dominio del sitio + `localhost` para desarrollo).
2. `Content-Length` ≤ 1 MB (se rechaza sin leer el cuerpo).
3. Campos presentes, tipos correctos, valores dentro de las listas cerradas, `rect` con forma válida y dentro de 0..1.
4. Contadores: se incrementan **antes** del filtro, así cada intento cuenta (haya o no pasado el filtro).

### Límites
- **5 intentos por IP por día** y **50 intentos globales por día**, en KV con TTL de 48 h. Claves: `ip:<sha256(salt+ip)[0:16]>:<YYYY-MM-DD>` y `global:<YYYY-MM-DD>` (la IP no se guarda en claro).
- **Tope de gasto mensual** en la página Spend de AI Studio, como red de seguridad.
- Un rechazo del filtro consume intento: el visitante tiene 5 por día, con lo cual le quedan margen para corregir la foto.

### Fuera del Worker
Reducir la foto, dibujar el rectángulo y componer el logo ocurren en el navegador. El Worker no decodifica imágenes.

## 5. Filtro previo de la foto

**Modelo:** `gemini-decision-1` (o `gpt-6-luna-decision`) vía `https://opencode.ai/inference/go/systemone/v1/systemone` con la key de Go. Elegido por ser el más barato por chequeo (~$0,06/mes en el peor caso de 1.500 chequeos, contra ~$0,22/mes de la alternativa con Gemini 3.5 Flash-Lite). Los dos son centavos: la diferencia real es que esta opción suma una segunda clave y un segundo proveedor en el camino de la foto. Si se prefiere una sola clave, se cambia el endpoint y el modelo, nada más.

**Entrada:** la miniatura de 512 px (no la foto entera) + la pregunta.

**Salida tipada (4 campos):**
- `es_exterior` (sí/no)
- `tiene_espacio` (sí/no)
- `hay_personas` (sí/no)
- `motivo_rechazo`: `ninguno` | `interior` | `persona` | `captura_o_documento` | `muy_oscura` | `sin_espacio`

**Reglas:** rechaza si `motivo_rechazo != ninguno` o `hay_personas`. El Worker traduce el motivo a un mensaje en español desde un diccionario fijo (el modelo no escribe texto libre). Si la llamada falla, tarda o devuelve algo inesperado: **fail-open**, se sigue a la generación. El filtro no ubica la zona; para eso está el rectángulo.

**Instrucciones al visitante** (texto fijo junto al botón de subir, hacen gratis la mitad del filtro): "Foto del exterior, de día, que se vea el lugar donde va la herrería (patio, entrada o frente). Sin personas. No uses capturas de pantalla ni planos."

## 6. Generación

- Modelo: `gemini-nano-banana-2.1` (edición de imagen, salida 1K, ~$0,034 por imagen).
- Entrada: la foto de 1024 px y, si hay rectángulo, la copia con el rectángulo rojo translúcido.
- El shape exacto del request (`responseModalities`, `imageConfig`) se confirma contra la documentación de Gemini al implementar.

### Prompt (en inglés, plantilla fija en el Worker)

Con rectángulo:
```
Edit the first photo. The second image is the same photo with a red translucent rectangle marking the target area. Replace that area with {producto}. Keep the house, walls, floor, plants, camera angle and lighting exactly as in the first photo. Photorealistic architectural photo, correct perspective, natural shadows on the ground. Do not draw the red rectangle.
```

Sin rectángulo:
```
Edit the photo. Add {producto} in {zona}. Keep the house, walls, floor, plants, camera angle and lighting exactly as in the photo. Photorealistic architectural photo, correct perspective, natural shadows on the ground.
```

Diccionario fijo de terminaciones (clave = nombre exacto del muestrario):
| Terminación | Texto en el prompt |
|---|---|
| Negro Mate (Antióxido + Sintético) | `matte black finish` |
| Poliuretano Satinado (Alta Resistencia) | `satin polyurethane finish, slight sheen` |
| Gris Grafito Forja (Antióxido + Sintético) | `graphite grey forge finish` |
| Sintético Semimate (Color a pedido) | `semi-matte black synthetic enamel finish` |

`{producto}`:
- Pérgola: `a pergola made of iron, {terminacion}, {cubierta}` con `cubierta` = `with a polycarbonate roof` / `with a corrugated metal sheet roof` / `with open beams and no roof`.
- Portón: `a driveway gate made of iron, {terminacion}`.
- Reja: `an iron fence, {terminacion}`.

`{zona}` (solo sin rectángulo): pérgola → `the open patio area`; portón → `the vehicle entrance of the property`; reja → `the front of the house or its windows`.

## 7. Interfaz

Sección `#visualizador` en `index.html`, **después del cierre de `#obras`**. Sigue el patrón existente: `section.section` + `.container` + `.section__head` con `eyebrow` (`03 // VISUALIZADOR`), `h2.t-h2` y `p.t-body`.

### Estados
1. **Sin foto:** instrucciones + botón "Subir foto" (`<input type="file" accept="image/*">`, etiqueta visible) + nota de privacidad.
2. **Con foto:** vista previa, opciones, botón "Generar imagen preliminar".
3. **Generando:** botón deshabilitado, estado en `aria-live="polite"`.
4. **Resultado:** original y resultado juntos (lado a lado en escritorio, apilados en celular), etiqueta "Imagen preliminar generada con IA. No es un render ni un presupuesto.", botones "Descargar imagen", "Marcar la zona y reintentar" y "Pedir presupuesto por esto".
5. **Error:** mensaje del Worker + botón para reintentar.

### Opciones
Botones tipo `chip` con `aria-pressed`, igual que `#quote-chips`. El grupo de cubierta solo aparece con Pérgola.

### Marca de zona
Un solo rectángulo dibujado con pointer events sobre un canvas del tamaño de la vista previa; borde y relleno naranja translúcido; redibujar lo reemplaza; se envía normalizado 0..1. `touch-action: none` **solo mientras se está marcando** (si no, rompe el scroll en celular). Es opcional y solo con puntero: el camino feliz no lo usa, así que no hace falta dibujarlo con teclado.

### Logo en la imagen
Se compone en el navegador con `assets/img/logo-monograma.png` sobre un canvas: esquina inferior derecha, 14 % del ancho, 3 % de margen, sombra oscura suave (`shadowBlur`) para que se lea sobre fondos claros. La descarga exporta la imagen ya con el logo. No es DRM.

### Accesibilidad y móvil
Etiquetas visibles en el input y en cada grupo, `aria-live` para estado y errores, `alt` descriptivo en el resultado, contraste AA con los tokens existentes, sin animación si `prefers-reduced-motion`. `<noscript>` con un link directo a WhatsApp.

### CSS
En `assets/css/sections.css`, con los tokens existentes. Respetar lo que ya verifican los tests: nada de `opacity: 0` en contenido fuera de `html.js-gsap`.

## 8. Privacidad

- La foto del visitante viaja al Worker de Cloudflare y de ahí a Google (Gemini) y a OpenCode (filtro). **El sitio no la guarda.**
- Se avisa antes de subir, en texto visible: "Tu foto se envía a Google (Gemini) para generar la imagen. El sitio no la guarda."
- Al re-encodear la foto en un canvas se pierde el EXIF, incluido el GPS de la foto.
- La IP no se guarda en claro: solo un hash con sal.
- Con clave paga, Google no usa los datos para entrenar; retiene los requests hasta 55 días para monitoreo de abuso.

## 9. Costos

| Concepto | Costo |
|---|---|
| Cloudflare Worker + KV (plan gratis) | $0 |
| Generación (Gemini, 1K) | ~$0,034 por imagen |
| Filtro (modelo de decisiones) | ~$0,00004 por chequeo (miniatura de 512 px) |
| **Julio** | **$0** |
| **Titular de la cuenta** | $0 mientras duren los créditos de AI Pro (USD 40 + USD 10/mes) ≈ 290 imágenes/mes |

Si los créditos se agotan, entra el prepago de USD 5 y después el servicio se corta (402). El tope global de 50/día y el tope de gasto mensual evitan que un abuso se coma los créditos.

## 10. Errores

| Código | Cuándo | Mensaje |
|---|---|---|
| 402 | Google sin créditos | "El visualizador está en pausa. Escribinos por WhatsApp y lo vemos con vos." |
| 429 (IP) | 5 intentos de la IP | "Ya usaste tus 5 intentos de hoy. Probá mañana o escribinos." |
| 429 (global) | 50 intentos del día | "El visualizador está muy usado hoy. Probá mañana o escribinos." |
| 422 | Foto rechazada por el filtro | El motivo del diccionario: interior → "Necesitamos una foto del exterior."; persona → "Sacá la foto sin personas."; captura_o_documento → "Usá una foto real, no una captura ni un plano."; muy_oscura → "La foto es muy oscura. Sacala de día."; sin_espacio → "No se ve lugar para la herrería. Probá desde más lejos." |
| 5xx / red | Falla de Gemini o del Worker | "No pudimos generar la imagen. Probá de nuevo." |

## 11. Pruebas

- `tests/page.test.mjs`: la lista de módulos pasa de 8 a 9 y el total sigue bajo 80 KB gz (hoy ~53 KB); test nuevo que verifica que las 4 terminaciones del visualizador son exactamente los `data-finish` de `#finish-swatches`.
- `tests/modules.test.mjs`: lógica pura sin navegador — normalización y validación del rectángulo.
- Worker: sin tests automáticos en v1. La lista de terminaciones está duplicada en el Worker; se verifica a mano en el smoke test de deploy que coincida con la del sitio.

## 12. Primer paso: prueba con 5 fotos reales (antes de escribir código)

Con 5 fotos reales de obras de Julio, un script descartable fuera del repo:

- **Con rectángulo:** la herrería aparece dentro del rectángulo y el rectángulo rojo no aparece en la salida, en al menos 4 de 5.
- **Sin rectángulo:** la herrería aparece en un lugar plausible, en al menos 4 de 5.
- **Perspectiva:** la estructura respeta el ángulo de la foto.

Si no sale: primero se ajusta el prompt; después se prueba Nano Banana 3; si tampoco, se frena y se le plantea a Julio la alternativa sin IA (superponer un PNG de catálogo sobre la foto, costo $0).

## 13. Archivos a tocar

**Sitio (este repo):**
- `index.html` — sección nueva después de `#obras`; renumerar los `eyebrow` `03`–`06` a `04`–`07` (proceso, respaldo, preguntas, presupuesto); en el drawer (`gate-drawer`) agregar el link "Visualizador" como `03` y renumerar los siguientes a `04`–`07`. La barra superior y el pie no cambian.
- `assets/css/sections.css` — estilos de la sección.
- `assets/js/visualizer.js` — módulo nuevo (opciones, canvas, rectángulo, llamada al Worker, logo, descarga, WhatsApp).
- `assets/js/main.js` — import + `initVisualizer(ctx)`.
- `tests/page.test.mjs` y `tests/modules.test.mjs` — los cambios de la sección 11.

**Worker (repo aparte, privado):** `src/index.js`, `wrangler.toml`, `README.md` corto con los secrets y el comando de deploy.

## 14. Riesgos

1. **Calidad de la generación** — el riesgo principal; se resuelve con la prueba de la sección 12 antes de escribir código.
2. **CPU del Worker gratis (10 ms por request)** — codificar ~500 KB en base64 y armar el JSON podría acercarse al límite. Se mide con `wrangler dev`; si no alcanza, se sube la foto a 768 px o se pasa a Workers Paid (USD 5/mes).
3. **Escrituras de KV del plan gratis** — con el tope global de 50 intentos/día estamos muy por debajo del límite; confirmar el número vigente al desplegar.
4. **Segunda clave y segundo proveedor (filtro)** — si la key de Go se cae, el filtro falla y se sigue igual (fail-open); si se queda sin allowance, el filtro pasa a precio de lista (centavos).

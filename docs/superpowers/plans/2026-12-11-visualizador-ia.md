# Herrería Loma Verde — "Visualizador IA" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Sumar a la landing una sección `#visualizador` donde el visitante deja nombre, email y teléfono, sube una foto de su casa, elige producto, terminación y cubierta, y recibe una imagen preliminar generada con Gemini con el logo del taller compuesto y un botón que abre WhatsApp; cada intento queda como fila en Google Sheets y la imagen generada en Google Drive, a costo $0 para Julio.

**Architecture:** El sitio sigue estático (HTML + CSS + ES modules, cero build) y solo agrega una sección y un módulo. Un Cloudflare Worker aparte (plan gratis, KV solo para contadores) valida el `multipart`, aplica límites por IP y globales, filtra la foto con `gemini-3.5-flash-lite`, genera con `gemini-nano-banana-2.1` y dispara un Apps Script que escribe la fila y guarda la imagen. El Worker no guarda fotos y la foto original del visitante no se guarda en ningún lado.

**Tech Stack:** HTML5, CSS nativo con los tokens existentes, JavaScript ES Modules vanilla, `node:test` (ya usado en el sitio), Cloudflare Workers + KV + `wrangler`, Gemini API (`generateContent`), Google Apps Script (Sheets + Drive).

**Spec:** [docs/superpowers/specs/2026-12-10-visualizador-ia-design.md](../specs/2026-12-10-visualizador-ia-design.md)

## Global Constraints

- **Cero build en el sitio:** sin `package.json`, sin bundler, sin Astro; rutas relativas compatibles con GitHub Pages.
- **Presupuesto JS:** vendor + los 9 módulos `< 80 KB` gzipped (hoy ~53 KB con 8 módulos).
- **`index.html` sin atributos `style="..."` inline** (lo prohíbe `tests/page.test.mjs`): el tamaño de los canvas se resuelve por CSS o desde JS.
- **Nada de `opacity: 0` en contenido fuera de `html.js-gsap`** (lo prohíbe el test de CSS): el bloque interactivo arranca con el atributo `hidden` y lo muestra el módulo.
- **Listas cerradas, idénticas en el sitio y en el Worker:** productos `Pérgola` | `Portón` | `Parrilla`; cubierta `Policarbonato` | `Chapa` | `Sin cubierta` (cadena vacía si no es pérgola); terminaciones = los 4 `data-finish` de `#finish-swatches`: `Negro Mate (Antióxido + Sintético)`, `Poliuretano Satinado (Alta Resistencia)`, `Gris Grafito Forja (Antióxido + Sintético)`, `Sintético Semimate (Color a pedido)`.
- **Sin texto libre** en ningún campo que viaje al Worker.
- **Una sola clave de proveedor:** `GEMINI_API_KEY` (filtro y generación). Nunca se commitean la key, el `IP_SALT` ni el secreto del Apps Script.
- **Límites:** `/visualizar` 5 por IP/día y 10 globales/día; `/lead` 5 por IP/día y 50 globales/día; el día se calcula en UTC-3; claves KV con TTL de 48 h; la IP se guarda como `sha256(salt+ip)[0:16]`.
- **Cuerpo máximo:** 1 MB total; `foto` ≤ 400 KB, `miniatura` ≤ 80 KB, `foto_marcada` ≤ 400 KB; los blobs se validan por magic bytes JPEG `FF D8 FF`, no por el MIME declarado.
- **Veracidad y prohibiciones de `PRODUCT.md`:** nada de `epoxi`, `viviendas modulares`, `+300 obras`, cuarta reseña, `aggregateRating`/`Review`, ni cifras inventadas.
- **WhatsApp:** siempre `https://wa.me/5493484368634?text=` vía `buildWhatsAppUrl` / `openWhatsAppUrl` de `assets/js/finishes-quote.js`; el mensaje nunca lleva email ni teléfono.
- **Accesibilidad:** WCAG AA con los tokens existentes, etiquetas visibles en cada campo, `aria-live="polite"` para estado y errores, `alt` descriptivo en el resultado, sin animación con `prefers-reduced-motion`.
- **Ramas y repos:** sitio en la rama `feat/visualizador-ia` de este repo; Worker en el repo privado aparte `herrerialomaverde-visualizador`. Un commit por tarea.
- **Idioma:** todo el copy visible y los mensajes de error en español rioplatense (`vos`), como el resto del sitio.

## Review Focus

1. **Foto que el navegador no puede decodificar (HEIC de iPhone/Android, archivo corrupto):** el visitante no puede ver nada y cree que el sitio está roto. *Esperado:* el mensaje "No pudimos abrir esta foto. Sacá una nueva o probá con otra imagen." y el selector de foto sigue disponible. (Pinned in Task 10 — verificación manual)
2. **Foto de 20 MB o con el lado mayor de 300 px:** se rechaza con mensaje claro, sin colgarse ni agrandar la foto. *Esperado:* rechazo antes de cualquier llamada al Worker. (Pinned in Task 10 — verificación manual)
3. **Doble toque en "Generar" desde el celular con la red lenta:** se mandan dos pedidos, se gastan dos intentos y quedan dos filas en la planilla. *Esperado:* una bandera `busy` que se activa de forma sincrónica al tocar el botón y un solo pedido. (Pinned in Task 10 — verificación manual)
4. **Worker caído, sin red, 402 sin créditos o 403 por origen no permitido:** la interfaz no puede quedar trabada en "generando" ni mostrar un error de red mudo. *Esperado:* el mensaje en español del Worker (o el genérico si no hubo respuesta) y un botón para reintentar. (Pinned in Task 10 — verificación manual)
5. **Filtro caído (timeout, JSON inválido, motivo desconocido):** un visitante con una foto válida no puede quedar sin imagen por un filtro caído. *Esperado:* fail-open: se sigue a la generación. (Pinned in Task 4 — test automático)

## Desvíos respecto del spec (decididos al planificar)

- **El Worker lleva tests puros de `node:test`** (validación, contadores, prompt, filtro y rutas). El spec §12 decía "sin tests automáticos en v1"; se interpretó como "sin tests contra la API real", y los puros no necesitan dependencias ni `npm install`.
- **El cliente manda `ancho` y `alto` de la foto reducida** (enteros, validados) para que el Worker pueda pedir la proporción de la foto original sin decodificar imágenes, como exige el spec §4.
- **Orígenes permitidos:** solo `https://herrerialomaverde.com.ar` y `http://localhost:8000`. El spec §3 lo dejaba abierto y `index.html` no puede mencionar `github.io` (lo prohíbe un test).
- **Copy nuevo definido acá:** los mensajes `origen`, `tamano` y `formato` del Worker, y los del cliente para foto grande, foto chica, rectángulo chico y estado "generando". El resto sale textual del spec.
- **`assets/js/scroll-ruler.js` se toca** (una línea): no estaba en la lista de archivos del spec §14, pero sin eso la regla lateral sigue diciendo "OBRAS" mientras se mira la sección nueva.
- **La fecha de la fila la pone el Apps Script** en hora de Argentina; el Worker no la manda.

---

### Task 1: Prueba de freno con 5 fotos reales (fuera del repo)

**Files:**
- Create (descartable, fuera del repo): `C:\Users\el_be\AppData\Local\Temp\opencode\hlv-gate\gate.mjs`, `...\hlv-gate\entrada\`, `...\hlv-gate\salida\`

**Interfaces:**
- Consumes: `GEMINI_API_KEY` en la variable de entorno del proceso (nunca en el repo ni dentro del script); 5 fotos de espacios **sin** herrería (patio, entrada vehicular, frente), al menos 2 verticales y 2 horizontales.
- Produces: 10 JPEG en `salida/` (5 con rectángulo, 5 sin rectángulo), `salida/veredicto.md` con los 3 criterios del spec §13, y la forma exacta del request a Gemini que funcionó (se porta en Task 4).

- [ ] **Step 1: Conseguir las 5 fotos de entrada**

Copiar a `entrada/` 5 fotos de espacios sin herrería (al menos 2 verticales y 2 horizontales). Si no hay fotos de espacios vacíos, usar las 9 de `assets/img/obras/*.webp` convertidas a JPEG y dejar anotado en el veredicto que la prueba es más débil (ya tienen herrería puesta).

- [ ] **Step 2: Escribir `gate.mjs`**

Por cada foto hace dos llamadas a `gemini-nano-banana-2.1:generateContent` con la key del entorno: una con la copia marcada + el prompt con rectángulo del spec §6, y otra sin rectángulo + el prompt sin rectángulo. Guarda el JPEG devuelto en `salida/`. Antes de escribirlo, confirmar el shape del request en la documentación oficial de Gemini (partes `inline_data`, `responseModalities`, `imageConfig.aspectRatio`).

Las entradas se preparan con `ffmpeg` (ya se usó en este proyecto): reducir a 1024 px de lado mayor y, para la copia marcada, `drawbox` con `color=red@0.35:t=fill` sobre el área elegida. Si `ffmpeg` no está en la máquina, el marcado se hace con `sharp` en un `npx` temporal; no hace falta instalar nada en el repo.

- [ ] **Step 3: Correr la prueba y revisar las 10 salidas a ojo**

Run: `node gate.mjs` (con `GEMINI_API_KEY` exportada). Expected: 10 archivos JPEG en `salida/` y ningún error de API.

- [ ] **Step 4: Escribir `salida/veredicto.md` con los 3 criterios**

Con rectángulo: la herrería aparece dentro del área y el rectángulo rojo **no** aparece en la salida, en al menos 4 de 5. Sin rectángulo: la herrería aparece en un lugar plausible, en al menos 4 de 5. Perspectiva y proporción: la estructura respeta el ángulo de la foto y la salida no recorta la escena.

- [ ] **Step 5: Checkpoint de freno (lo confirma el usuario)**

Si algún criterio falla: ajustar el prompt (hasta 2 rondas) y repetir; si sigue fallando, probar `gemini-nano-banana-3`; si tampoco, **frenar**: no se escribe código de producto y se le plantea a Julio la alternativa sin IA (superponer un PNG de catálogo sobre la foto). Sin commit: esta tarea no toca el repo.

---

### Task 2: Repo del Worker — scaffolding, constantes y validación pura

**Files:**
- Create (repo privado `herrerialomaverde-visualizador`): `package.json`, `.gitignore`, `wrangler.toml`, `src/validate.js`, `src/messages.js`, `test/validate.test.mjs`, `README.md`

**Interfaces:**
- Consumes: nada de tareas anteriores.
- Produces:
  - `src/validate.js`: `PRODUCTOS`, `TERMINACIONES`, `CUBIERTAS`, `MOTIVOS` (arrays de strings, valores exactos de Global Constraints); `validarContacto({nombre, email, telefono, consentimiento}) -> boolean`; `validarOpciones({producto, terminacion, cubierta}) -> boolean`; `validarRect(texto) -> {x,y,w,h} | null`; `esJpeg(bytes) -> boolean`; `diaArgentina(ahora = Date.now()) -> 'YYYY-MM-DD'`.
  - `src/messages.js`: `MENSAJES` (fuente única de textos en español) y `respuestaError(codigo, status, cors) -> Response` con cuerpo JSON `{"error":"<codigo>","mensaje":"<español>"}`.

- [ ] **Step 1: Crear el repo privado y el esqueleto**

`gh repo create herrerialomaverde-visualizador --private --clone` (si `gh` no está autenticado, lo crea el usuario a mano y se clona). `package.json` con `{"name":"hlv-visualizador","private":true,"type":"module","scripts":{"test":"node --test","dev":"npx wrangler dev","deploy":"npx wrangler deploy"}}` — sin dependencias, así que no hay `npm install`. `.gitignore` con `node_modules/`, `.wrangler/`, `.dev.vars`, `.env`.

- [ ] **Step 2: Escribir el test que falla en `test/validate.test.mjs`**

Casos: contacto válido con `consentimiento: 'si'` → `true`; nombre de 1 carácter, email sin `@`, email de 130 caracteres, teléfono con letras, teléfono de 5 dígitos, `consentimiento: 'no'` → `false`; `+54 9 3484 368634` → válido (13 dígitos). Opciones: `producto: 'Reja'` → `false`; `cubierta: ''` con `Portón` → `true`; `cubierta: 'Chapa'` con `Portón` → `false`; `cubierta: 'Chapa'` con `Pérgola` → `true`. `validarRect`: `'{"x":0.1,"y":0.1,"w":0.5,"h":0.5}'` → el objeto; `w` o `h` ≤ 0, `x+w > 1`, `y+h > 1`, valor no numérico, texto que no es JSON → `null`. `esJpeg`: `[0xFF,0xD8,0xFF,0xE0]` → `true`; magic bytes de PNG → `false`. `diaArgentina`: un instante que en UTC es `2026-12-12T01:30:00Z` → `'2026-12-11'`.

- [ ] **Step 3: Correr el test y verificar que falla**

Run: `node --test` (en la raíz del repo del Worker). Expected: FAIL por `Cannot find module '../src/validate.js'`.

- [ ] **Step 4: Implementar `src/validate.js` y `src/messages.js`**

Reglas de contacto: nombre recortado de 2 a 80 caracteres; email recortado, en minúsculas, formato de email, hasta 120 caracteres; teléfono con 7 a 15 dígitos después de quitar espacios, `+`, `-` y paréntesis; `consentimiento === 'si'`. `validarRect` exige `x`, `y`, `w`, `h` numéricos finitos, `0 ≤ x,y,w,h ≤ 1`, `x+w ≤ 1`, `y+h ≤ 1` y `w > 0`, `h > 0`. `diaArgentina` resta 3 horas al instante y toma `toISOString().slice(0,10)`.

Textos de `MENSAJES` (copia exacta; los marcados con ★ son nuevos, no están en el spec):

| Código | Status | Mensaje |
|---|---|---|
| `datos_invalidos` | 400 | "Revisá el nombre, el email y el teléfono." |
| `formato` ★ | 400 | "No pudimos leer la foto. Probá con otra imagen." |
| `origen` ★ | 403 | "El visualizador solo funciona en herrerialomaverde.com.ar." |
| `tamano` ★ | 413 | "La foto es muy grande. Probá con una foto más chica." |
| `sin_creditos` | 402 | "El visualizador está en pausa. Escribinos por WhatsApp y lo vemos con vos." |
| `limite_ip` | 429 | "Ya usaste tus 5 intentos de hoy. Probá mañana o escribinos." |
| `limite_global` | 429 | "El visualizador está muy usado hoy. Probá mañana o escribinos." |
| `interior` | 422 | "Necesitamos una foto del exterior." |
| `persona` | 422 | "Sacá la foto sin personas." |
| `captura_o_documento` | 422 | "Usá una foto real, no una captura ni un plano." |
| `muy_oscura` | 422 | "La foto es muy oscura. Sacala de día." |
| `sin_espacio` | 422 | "No se ve lugar para la herrería. Probá desde más lejos." |
| `no_se_pudo` | 422 | "No pudimos generar la imagen con esta foto. Probá con otra o marcá la zona." |
| `falla` | 502 | "No pudimos generar la imagen. Probá de nuevo." |

- [ ] **Step 5: Correr el test y verificar que pasa**

Run: `node --test`. Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add package.json .gitignore src/validate.js src/messages.js test/validate.test.mjs README.md
git commit -m "feat: validacion pura y mensajes del Worker"
```

---

### Task 3: Contadores KV y límites por IP / globales

**Files:**
- Create: `src/contadores.js`, `test/contadores.test.mjs`

**Interfaces:**
- Consumes: `diaArgentina` de `src/validate.js`.
- Produces: `hashIP(ip, salt) -> string` (16 caracteres hex) y `incrementar(kv, { prefijo, ip, salt, maxIp, maxGlobal, dia }) -> Promise<{ permitido: boolean, motivo: 'ip' | 'global' | null }>`; claves `ip:<hash>:<dia>` / `global:<dia>` (con `prefijo: 'lead_'` → `lead_ip:<hash>:<dia>` / `lead_global:<dia>`); `put` con `expirationTtl: 172800`.

- [ ] **Step 1: Escribir el test que falla en `test/contadores.test.mjs`**

Con un KV falso (`Map` detrás de `get`/`put`): con `maxIp: 5` las primeras 5 llamadas dan `permitido: true` y la 6.ª `{ permitido: false, motivo: 'ip' }`; con `maxIp: 99, maxGlobal: 2` la 3.ª da `motivo: 'global'`; una llamada bloqueada no incrementa ningún contador; las claves nunca contienen la IP en claro y sí el día de `diaArgentina`; todo `put` lleva `expirationTtl: 172800`; `prefijo: 'lead_'` produce claves `lead_ip:` / `lead_global:`.

- [ ] **Step 2: Correr el test y verificar que falla**

Run: `node --test test/contadores.test.mjs`. Expected: FAIL por módulo inexistente.

- [ ] **Step 3: Implementar `src/contadores.js`**

Orden: leer ambos contadores; si el de IP ya llegó al tope → `{ permitido: false, motivo: 'ip' }` sin escribir; si el global llegó al tope → `{ permitido: false, motivo: 'global' }` sin escribir; si no, incrementar ambos y devolver `{ permitido: true, motivo: null }`.

- [ ] **Step 4: Correr el test y verificar que pasa**

Run: `node --test test/contadores.test.mjs`. Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/contadores.js test/contadores.test.mjs
git commit -m "feat: contadores KV por IP y globales"
```

---

### Task 4: Prompt, filtro y generación en Gemini (con `fetch` inyectable)

**Files:**
- Create: `src/prompt.js`, `src/gemini.js`, `test/prompt.test.mjs`, `test/gemini.test.mjs`

**Interfaces:**
- Consumes: `MOTIVOS` de `src/validate.js`; la forma del request probada en Task 1.
- Produces:
  - `src/prompt.js`: `TEXTO_TERMINACIONES`, `TEXTO_CUBIERTAS`, `ZONAS` (diccionarios con los textos exactos del spec §6), `construirPrompt({ producto, terminacion, cubierta, conRect }) -> string`.
  - `src/gemini.js`: `MODELO_FILTRO = 'gemini-3.5-flash-lite'`, `MODELO_IMAGEN = 'gemini-nano-banana-2.1'`, `aspectoDeFoto(ancho, alto) -> string`, `filtrarFoto({ apiKey, miniatura, fetchImpl }) -> Promise<{ ok: true, datos } | { ok: false }>`, `decidirFiltro(datos) -> { rechazar: boolean, motivo: string | null }`, `generarImagen({ apiKey, foto, fotoMarcada, prompt, aspecto, fetchImpl }) -> Promise<{ ok: true, jpeg: Uint8Array } | { ok: false, tipo: 'sin_imagen' | 'sin_creditos' | 'falla' }>`.

- [ ] **Step 1: Escribir los tests que fallan**

`test/prompt.test.mjs`: `construirPrompt` con Pérgola + `Negro Mate (Antióxido + Sintético)` + `Policarbonato` y `conRect: true` devuelve exactamente el prompt con rectángulo del spec §6 con `a pergola made of iron, matte black finish, with a polycarbonate roof`; con `conRect: false` devuelve el prompt sin rectángulo con `the open patio area`; Portón usa `the vehicle entrance of the property`; Parrilla usa `the patio or gallery area` y `a built-in barbecue grill made of iron`.

`test/gemini.test.mjs`, con un `fetchImpl` falso que devuelve respuestas armadas:
- `aspectoDeFoto(1024, 768) === '4:3'`, `(768, 1024) === '3:4'`, `(1000, 1000) === '1:1'`, `(1024, 576) === '16:9'`.
- Filtro: respuesta JSON con `motivo_rechazo: 'persona'` → `decidirFiltro` da `{ rechazar: true, motivo: 'persona' }`; `motivo_rechazo: 'ninguno'` + `hay_personas: false` → `rechazar: false`; `motivo_rechazo: 'ninguno'` + `hay_personas: true` → `rechazar: true, motivo: 'persona'`.
- Fail-open: `fetchImpl` que tira excepción, respuesta con JSON inválido y respuesta con `motivo_rechazo: 'inventado'` → `filtrarFoto` devuelve `{ ok: false }`.
- Generación: respuesta con una parte de imagen → `{ ok: true, jpeg }` con los bytes decodificados; respuesta con solo texto → `tipo: 'sin_imagen'`; respuesta de error con `error.status: 'RESOURCE_EXHAUSTED'` → `tipo: 'sin_creditos'`; igual con `'PERMISSION_DENIED'`; respuesta 500 → `tipo: 'falla'`.
- Shape del request: la parte de la foto es `inline_data` con `mime_type: 'image/jpeg'`, y con `fotoMarcada` hay dos imágenes y el texto del prompt va último.

- [ ] **Step 2: Correr los tests y verificar que fallan**

Run: `node --test test/prompt.test.mjs test/gemini.test.mjs`. Expected: FAIL por módulos inexistentes.

- [ ] **Step 3: Implementar `src/prompt.js`**

Copiar los textos del spec §6 tal cual: diccionario de terminaciones, `{producto}` por producto (pérgola `a pergola made of iron, {terminacion}, {cubierta}`; portón `a driveway gate made of iron, {terminacion}`; parrilla `a built-in barbecue grill made of iron, {terminacion}`), `{zona}` por producto y las dos plantillas de prompt.

- [ ] **Step 4: Implementar `src/gemini.js`**

Endpoint `https://generativelanguage.googleapis.com/v1beta/models/<modelo>:generateContent` con el header `x-goog-api-key`. Filtro: miniatura como `inline_data` + la pregunta, `generationConfig` con salida JSON tipada de los 4 campos (`es_exterior`, `tiene_espacio`, `hay_personas`, `motivo_rechazo` con el enum de `MOTIVOS`); confirmar el nombre del campo de esquema en la documentación oficial antes de fijarlo. Cualquier excepción, JSON inválido, campo ausente o motivo desconocido → `{ ok: false }`. Generación: request con la foto (y la marcada si existe) + el prompt, `responseModalities` y `imageConfig.aspectRatio` como en Task 1; si la respuesta no trae parte de imagen → `sin_imagen`; si el cuerpo de error trae `error.status` en `RESOURCE_EXHAUSTED` o `PERMISSION_DENIED` → `sin_creditos`; cualquier otra falla → `falla`. `aspectoDeFoto` elige el ratio soportado más cercano a la proporción de la foto.

- [ ] **Step 5: Correr los tests y verificar que pasan**

Run: `node --test test/prompt.test.mjs test/gemini.test.mjs`. Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/prompt.js src/gemini.js test/prompt.test.mjs test/gemini.test.mjs
git commit -m "feat: prompt, filtro y generacion con Gemini"
```

---

### Task 5: Capa HTTP del Worker (`/visualizar` y `/lead`)

**Files:**
- Create: `src/index.js`, `src/sheets.js`, `test/index.test.mjs`
- Modify: `wrangler.toml`

**Interfaces:**
- Consumes: `validarContacto`, `validarOpciones`, `validarRect`, `esJpeg`, `diaArgentina` (Task 2); `incrementar` (Task 3); `construirPrompt`, `filtrarFoto`, `decidirFiltro`, `generarImagen`, `aspectoDeFoto` (Task 4).
- Produces: `export default { async fetch(request, env, ctx) }` con las rutas `POST /visualizar`, `POST /lead` y `OPTIONS`; `guardarLead(env, datos, fetchImpl)` en `src/sheets.js`; variables de `wrangler.toml`: binding KV `CONTADORES`, vars `ALLOWED_ORIGINS`, `MAX_IP_DIA`, `MAX_GLOBAL_DIA`, `MAX_LEAD_IP_DIA`, `MAX_LEAD_GLOBAL_DIA`; secrets `GEMINI_API_KEY`, `IP_SALT`, `SHEETS_URL`, `SHEETS_SECRET`.

- [ ] **Step 1: Escribir el test que falla en `test/index.test.mjs`**

Con `env` falso (KV falso, `GEMINI_API_KEY: 'x'`, `IP_SALT: 's'`, `ALLOWED_ORIGINS: 'https://herrerialomaverde.com.ar,http://localhost:8000'`, `SHEETS_URL`, `SHEETS_SECRET`, topes en string) y un `ctx` falso que junta lo que recibe en `waitUntil`:
- `OPTIONS` desde origen permitido → 204 con `Access-Control-Allow-Origin`; desde `https://example.com` → 403 `origen`.
- `POST /visualizar` con `Content-Length` de 2 MB → 413 `tamano` y ninguna llamada a Gemini.
- Falta `email` → 400 `datos_invalidos` con el mensaje exacto; `producto: 'Reja'` → 400; `ancho` ausente o no entero → 400.
- Un PNG con nombre `.jpg` → 400 `formato`.
- Con el contador de IP agotado → 429 `limite_ip` con el mensaje exacto.
- Camino feliz (filtro y generación con `fetch` falso): 200, `Content-Type: image/jpeg`, `Cache-Control: no-store`, cuerpo = los bytes del JPEG falso, y una llamada al Apps Script registrada en `waitUntil` con `resultado: 'generada'`.
- Filtro que rechaza por `persona` → 422 con "Sacá la foto sin personas." y ninguna llamada de generación.
- `POST /lead` válido → 204 y una llamada al Apps Script con `resultado: 'sin imagen'`.

- [ ] **Step 2: Correr el test y verificar que falla**

Run: `node --test test/index.test.mjs`. Expected: FAIL por módulo inexistente.

- [ ] **Step 3: Implementar `src/sheets.js`**

`guardarLead` hace `POST` a `env.SHEETS_URL` con JSON `{ secreto, nombre, email, telefono, producto, terminacion, cubierta, resultado, imagenBase64 }` (sin `imagenBase64` cuando no hay imagen). Atrapa cualquier error y lo registra con el código de error únicamente, nunca con datos personales.

- [ ] **Step 4: Implementar `src/index.js`**

Orden de validación de `/visualizar`, exactamente como el spec §4: método y `Origin` → `Content-Length ≤ 1 MB` (sin leer el cuerpo) → campos, listas cerradas, `rect` y `ancho`/`alto` (enteros entre 1 y 4096) → tamaños por parte y magic bytes → contadores (antes del filtro) → filtro → generación con `aspectoDeFoto(ancho, alto)` → `ctx.waitUntil(guardarLead(...))`. `/lead`: método y origen → tamaño → contacto → contadores `lead_` → 204 + `ctx.waitUntil`. Respuesta 200 = bytes JPEG con `Cache-Control: no-store`; errores = `respuestaError(codigo, status, cors)`; todo lo que no sea `/visualizar`, `/lead` u `OPTIONS` → 404 con `falla`. Los headers CORS se arman solo si el `Origin` está en `ALLOWED_ORIGINS`, con `Vary: Origin`. El `fetch` global se pasa como `fetchImpl` a las funciones de `gemini.js` y `sheets.js`.

- [ ] **Step 5: Escribir `wrangler.toml`**

`name = "herrerialomaverde-visualizador"`, `main = "src/index.js"`, `compatibility_date` actual, binding KV `CONTADORES` (el id se completa en Task 7) y las vars `ALLOWED_ORIGINS = "https://herrerialomaverde.com.ar,http://localhost:8000"`, `MAX_IP_DIA = "5"`, `MAX_GLOBAL_DIA = "10"`, `MAX_LEAD_IP_DIA = "5"`, `MAX_LEAD_GLOBAL_DIA = "50"`. Los secrets van con `wrangler secret put`, nunca en el archivo.

- [ ] **Step 6: Correr los tests y verificar que pasan**

Run: `node --test`. Expected: PASS en los 4 archivos de test.

- [ ] **Step 7: Commit**

```bash
git add src/index.js src/sheets.js test/index.test.mjs wrangler.toml
git commit -m "feat: rutas /visualizar y /lead con validacion y limites"
```

---

### Task 6: Apps Script de la planilla (fila + imagen en Drive)

**Files:**
- Create: `apps-script/Code.gs` (en el repo del Worker, como copia versionada)

**Interfaces:**
- Consumes: el JSON que manda `guardarLead` (Task 5).
- Produces: `doPost(e)` desplegado como aplicación web; la URL `/exec` es el secret `SHEETS_URL` del Worker.

- [ ] **Step 1: Crear la planilla y la carpeta de Drive (manual, usuario)**

Crear una planilla de Google Sheets y una carpeta de Drive en la cuenta de Google que se use. Si esa cuenta no es la de Julio, compartir ambas con él como editor. Anotar el ID de la planilla y el de la carpeta.

- [ ] **Step 2: Escribir `apps-script/Code.gs`**

`doPost(e)`: parsea `e.postData.contents`; compara `secreto` con la propiedad `SECRETO` de Script Properties y, si no coincide, devuelve `{ ok: false, error: 'no_autorizado' }`; si viene `imagenBase64`, guarda el archivo en la carpeta `FOLDER_ID` con nombre `hlv-<yyyyMMdd-HHmmss>-<hash8>.jpg` (fecha y hash, nunca el email); agrega una fila en la hoja con las columnas fecha (hora de Argentina), nombre, email, teléfono, producto, terminación, cubierta, resultado y link al archivo; devuelve `{ ok: true }`. Incluir `function probar()` que llama a `doPost` con un JSON de ejemplo, para probar desde el editor.

- [ ] **Step 3: Configurar Script Properties y probar desde el editor (manual, usuario)**

Cargar `SECRETO`, `SHEET_ID` y `FOLDER_ID` en Script Properties; ejecutar `probar()` desde el editor, autorizar y verificar que aparecen la fila y el archivo. Borrar la fila y el archivo de prueba.

- [ ] **Step 4: Desplegar como aplicación web (manual, usuario)**

Implementar como aplicación web con "Ejecutar como: yo" y acceso "Cualquiera". Copiar la URL `/exec`: es el valor del secret `SHEETS_URL` (Task 7). El mismo `SECRETO` va como secret `SHEETS_SECRET`.

- [ ] **Step 5: Commit**

```bash
git add apps-script/Code.gs
git commit -m "feat: Apps Script de planilla y Drive"
```

---

### Task 7: Deploy del Worker y smoke test

**Files:**
- Modify: `wrangler.toml` (id del KV), `README.md` (URL y comandos)

**Interfaces:**
- Consumes: todo el Worker de Tasks 2–5 y el Apps Script de Task 6.
- Produces: la URL pública `https://herrerialomaverde-visualizador.<subdominio>.workers.dev`, que Task 9 usa como constante `WORKER_URL` en el sitio.

- [ ] **Step 1: Crear el namespace KV y cargar los secrets**

`npx wrangler kv namespace create CONTADORES` y poner el id en `wrangler.toml`. Luego `npx wrangler secret put GEMINI_API_KEY`, `IP_SALT`, `SHEETS_URL` y `SHEETS_SECRET`.

- [ ] **Step 2: Desplegar y anotar la URL**

Run: `npx wrangler deploy`. Expected: URL `*.workers.dev` impresa y sin errores.

- [ ] **Step 3: Smoke test con curl contra el Worker desplegado**

Con `Origin: https://herrerialomaverde.com.ar`: (a) `POST /lead` con contacto válido → 204 y una fila nueva en la planilla; (b) `POST /visualizar` con una foto real de 1024 px → 200 `image/jpeg`, una fila con `resultado: generada` y un archivo en la carpeta de Drive; (c) una foto con personas → 422 con "Sacá la foto sin personas."; (d) `Origin: https://example.com` → 403.

- [ ] **Step 4: Medir CPU y duración real (riesgos 6, 7 y 8 del spec)**

Con `npx wrangler tail` abierto, repetir una generación y mirar el tiempo de CPU y la duración total. Si el plan gratis no alcanza (CPU o duración máxima), frenar y reportar: las salidas del spec son bajar la foto a 768 px o pasar a Workers Paid (USD 5/mes). En el mismo paso, confirmar el límite vigente de escrituras de KV del plan gratis y las cuotas diarias del Apps Script (riesgo 8 y riesgo 2): con 10 generaciones y 50 leads por día tienen que quedar muy por debajo.

- [ ] **Step 5: Commit**

```bash
git add wrangler.toml README.md
git commit -m "chore: namespace KV y documentacion de deploy"
```

---

### Task 8: Sección `#visualizador` en `index.html` + CSS + renumeración

**Files:**
- Modify: `index.html` (sección nueva después del cierre de `#obras`, línea 926; eyebrows; drawer), `assets/css/sections.css`
- Test: `tests/page.test.mjs`

**Interfaces:**
- Consumes: los textos del spec §5, §7 y §9.
- Produces (contrato DOM que consume Task 10): `section.section#visualizador` con `.container` + `.section__head` (eyebrow `03 // VISUALIZADOR`, `h2.t-h2#visualizador-title`, `p.t-body`); bloque interactivo `#viz-app` con el atributo `hidden`; ids `viz-form`, `viz-nombre`, `viz-email`, `viz-telefono`, `viz-consentimiento`, `viz-foto`, `viz-preview`, `viz-producto`, `viz-terminacion`, `viz-cubierta`, `viz-generar`, `viz-estado`, `viz-resultado`, `viz-original`, `viz-resultado-img`, `viz-descargar`, `viz-reintentar`, `viz-whatsapp`, `viz-error`; chips con `data-viz-producto`, `data-viz-terminacion`, `data-viz-cubierta` (nunca `data-type` ni `data-finish`: romperían los conteos de 4 chips y 4 swatches que ya verifica la suite).

- [ ] **Step 1: Crear la rama y escribir los tests que fallan en `tests/page.test.mjs`**

`git checkout -b feat/visualizador-ia` antes de tocar nada. Después, en `tests/page.test.mjs`:

- Existe `id="visualizador"` con `aria-labelledby="visualizador-title"` y el eyebrow `03 // VISUALIZADOR`.
- Los 4 valores de `data-viz-terminacion` son exactamente los 4 `data-finish` de `#finish-swatches`, en el mismo orden.
- Están los 3 campos de contacto con `autocomplete="name|email|tel"`, `inputmode="tel"` en el teléfono, y el checkbox `#viz-consentimiento`.
- El drawer tiene `Visualizador<span>03</span>` y `Cotizador rápido<span>07</span>`; los eyebrows de proceso, respaldo, preguntas y presupuesto son `04`, `05`, `06` y `07`.
- `#viz-app` arranca con `hidden` y hay un link directo a WhatsApp visible sin JS.

- [ ] **Step 2: Correr los tests y verificar que fallan**

Run: `node --test tests/page.test.mjs`. Expected: FAIL en los tests nuevos.

- [ ] **Step 3: Insertar la sección y renumerar**

Insertar la sección después del `</section>` de `#obras` (línea 926, antes del comentario de PROCESO). Copy fijo:

- Instrucciones de la foto: "Foto del exterior, de día, que se vea el lugar donde va la herrería (patio, entrada o frente). Sin personas. No uses capturas de pantalla ni planos."
- Aviso: "Tu foto original se envía a Google (Gemini) para generar la imagen y no se guarda. La imagen generada, tu nombre, tu email y tu teléfono se guardan en una planilla privada del taller para que Julio pueda presupuestar y contactarte."
- Checkbox: "Acepto que el taller guarde mis datos y la imagen generada para contactarme por el presupuesto."
- Etiqueta del resultado: "Imagen preliminar generada con IA. No es un render ni un presupuesto."
- Botones: "Subir foto", "Generar imagen preliminar", "Descargar imagen", "Marcar la zona y reintentar", "Pedir presupuesto por esto".

El selector de archivo es `<input type="file" id="viz-foto" accept="image/jpeg,image/png,image/webp">` con etiqueta visible. El estado y los errores van en un contenedor con `aria-live="polite"`. El grupo de cubierta arranca `hidden`. El link de WhatsApp sin JS es `href="https://wa.me/5493484368634?text=..."` con `target="_blank" rel="noopener"` (el test exige que todo link `wa.me` empiece así).

Renumerar los eyebrows `03`–`06` a `04`–`07` y, en el drawer, agregar el link "Visualizador" como `03` y pasar los siguientes a `04`–`07`. Actualizar en el mismo paso la aserción existente `Cotizador rápido<span>06</span>` → `Cotizador rápido<span>07</span>` (línea ~375 del test).

- [ ] **Step 4: Escribir el CSS de la sección en `assets/css/sections.css`**

Clases `.viz-*` con los tokens existentes (`.field`, `.field__label`, `.field__input`, `.chips`, `.chip`, `.btn`, `.t-spec`, `.eyebrow`): layout de dos columnas en escritorio y apilado en celular, canvas de vista previa con `max-width: 100%`, resultado con `object-fit: contain`, foco visible y objetivos táctiles de 44 px. Sin `opacity: 0` y sin selectores que el test de CSS marque como inseguros.

- [ ] **Step 5: Correr los tests y verificar que pasan**

Run: `node --test tests/page.test.mjs`. Expected: PASS, incluida la suite existente.

- [ ] **Step 6: Commit**

```bash
git add index.html assets/css/sections.css tests/page.test.mjs
git commit -m "feat: seccion visualizador con formulario, opciones y estilos"
```

---

### Task 9: `visualizer.js` — lógica pura y tests

**Files:**
- Create: `assets/js/visualizer.js` (solo exports puros en esta tarea)
- Test: `tests/modules.test.mjs`

**Interfaces:**
- Consumes: `buildWhatsAppUrl` de `assets/js/finishes-quote.js`; la URL del Worker de Task 7.
- Produces: `WORKER_URL` (constante con la URL de Task 7), `normalizeRect({x, y, w, h}) -> {x, y, w, h} | null`, `validateContact({nombre, email, telefono}) -> { ok: boolean, errores: {nombre?, email?, telefono?} }`, `buildVisualizerWhatsAppUrl({producto, terminacion, nombre}) -> string`. Task 10 agrega `initVisualizer(ctx)`.

- [ ] **Step 1: Escribir los tests que fallan en `tests/modules.test.mjs`**

- `normalizeRect({x:0.1,y:0.1,w:0.5,h:0.5})` devuelve el mismo objeto; `{x:0.8,y:0.5,w:0.5,h:0.2}` devuelve `w: 0.2` (recorte al borde de la imagen); `{x:0.1,y:0.1,w:0.04,h:0.5}` y `{x:0.1,y:0.1,w:0.5,h:0.04}` devuelven `null` (menos del 5 %); ancho o alto negativo → `null`.
- `validateContact`: `{nombre:'Ana Ruiz', email:'ana@example.com', telefono:'+54 9 3484 368634'}` → `ok: true` sin errores; nombre de 1 carácter → error en `nombre`; email sin `@` → error en `email`; teléfono con letras o de 5 dígitos → error en `telefono`.
- `buildVisualizerWhatsAppUrl`: empieza con `https://wa.me/5493484368634?text=`; el texto decodificado incluye producto, terminación y nombre; no incluye el email ni el teléfono aunque se los pase.

- [ ] **Step 2: Correr los tests y verificar que fallan**

Run: `node --test tests/modules.test.mjs`. Expected: FAIL por módulo inexistente.

- [ ] **Step 3: Implementar los exports puros**

`normalizeRect`: recorta `x+w` y `y+h` a 1, descarta si `w < 0.05` o `h < 0.05`. `validateContact`: mismas reglas que el Worker (nombre 2–80 recortado, email con formato y ≤120, teléfono de 7 a 15 dígitos tras quitar espacios, `+`, `-` y paréntesis). `buildVisualizerWhatsAppUrl`: `buildWhatsAppUrl({ type: producto, finish: terminacion, notes: \`Soy ${nombre}. Te adjunto la imagen preliminar.\` })`, dejando medidas y zona en sus valores por defecto.

- [ ] **Step 4: Correr los tests y verificar que pasan**

Run: `node --test tests/modules.test.mjs`. Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add assets/js/visualizer.js tests/modules.test.mjs
git commit -m "feat: logica pura del visualizador (rectangulo, contacto, WhatsApp)"
```

---

### Task 10: `visualizer.js` — wiring del DOM, `main.js` y verificación en navegador

**Files:**
- Modify: `assets/js/visualizer.js`, `assets/js/main.js`, `assets/js/scroll-ruler.js`, `tests/page.test.mjs`

**Interfaces:**
- Consumes: el contrato DOM de Task 8; los exports puros de Task 9; `openWhatsAppUrl` de `assets/js/finishes-quote.js`.
- Produces: `initVisualizer(ctx) -> cleanup()` registrado en `main.js`; la lista de módulos del test pasa de 8 a 9.

- [ ] **Step 1: Actualizar el test de módulos y verificar que falla**

En `tests/page.test.mjs`, agregar `'assets/js/visualizer.js'` a la lista del test de bundle y renombrar el título a "all 9 ES modules exist and total JS bundle stays under 80 KB gzipped". Run: `node --test tests/page.test.mjs`. Expected: FAIL porque `visualizer.js` no existe.

- [ ] **Step 2: Implementar `initVisualizer(ctx)` en `assets/js/visualizer.js`**

- Saca el `hidden` de `#viz-app` y devuelve una función de cleanup que quita los listeners.
- Formulario: valida con `validateContact` en cada `input`; el paso de la foto queda deshabilitado hasta que sea válido; al enviar, dispara `fetch(WORKER_URL + '/lead', { method: 'POST', body, keepalive: true })` sin esperar la respuesta.
- Foto: rechaza con mensaje si pesa más de 12 MB ("La foto pesa más de 12 MB. Elegí una más liviana.") o si el lado mayor es menor a 512 px ("La foto es muy pequeña. Necesitamos una de al menos 512 px de lado mayor."); si no se puede decodificar muestra "No pudimos abrir esta foto. Sacá una nueva o probá con otra imagen."; reduce a 1024 px de lado mayor manteniendo la proporción y re-encoda a JPEG (eso borra el EXIF); arma la miniatura de 512 px y, si hay rectángulo, la copia con el rectángulo rojo translúcido.
- Opciones: chips con `aria-pressed`; el grupo de cubierta solo se muestra con Pérgola.
- Rectángulo: pointer events sobre el canvas de vista previa, un solo puntero a la vez, `pointercancel` manejado, `touch-action: none` solo mientras se marca, redibujar lo reemplaza, normalizado con `normalizeRect`; con menos del 5 % no deja generar y muestra "Marcá un área más grande para la herrería.".
- Generar: bandera `busy` que se activa de forma sincrónica al tocar el botón; deshabilita botón y selector de foto; escribe en el estado "Generando tu imagen preliminar… puede tardar hasta 30 segundos."; arma el `FormData` con `nombre`, `email`, `telefono`, `consentimiento=si`, `foto`, `miniatura`, `ancho`, `alto` (de la foto reducida), `foto_marcada` (si hay rectángulo), `producto`, `terminacion`, `cubierta` y `rect` (JSON normalizado, si hay); `POST` a `WORKER_URL + '/visualizar'`.
- Resultado: 200 → blob → canvas con el logo `assets/img/logo-monograma.png` en la esquina inferior derecha (14 % del ancho, 3 % de margen, sombra oscura suave con `shadowBlur`) → muestra original y resultado, la etiqueta del spec y los botones "Descargar imagen" (exporta el canvas ya con el logo), "Marcar la zona y reintentar" y "Pedir presupuesto por esto" (`buildVisualizerWhatsAppUrl` + `openWhatsAppUrl`).
- Error: JSON del Worker → muestra `mensaje`; sin respuesta o sin JSON → "No pudimos generar la imagen. Probá de nuevo."; siempre libera `busy` y deja un botón para reintentar.

- [ ] **Step 3: Registrar el módulo en `main.js` y la sección en el ruler**

`import { initVisualizer } from './visualizer.js';` y `initVisualizer(ctx);` junto a los demás `init*`. En `assets/js/scroll-ruler.js`, agregar `['visualizador', 'VISUALIZADOR']` a `DOM_SECTIONS` (una línea, fuera de la lista de archivos del spec: sin esto la regla lateral sigue diciendo "OBRAS" mientras se mira la sección nueva).

- [ ] **Step 4: Correr todos los tests del sitio**

Run: `node --test tests/page.test.mjs tests/modules.test.mjs`. Expected: PASS, con el bundle total bajo 80 KB gz.

- [ ] **Step 5: Verificación manual en el navegador (servidor estático local)**

Con el sitio servido en `http://localhost:8000` y el Worker desplegado, comprobar y anotar el resultado de cada punto:
- Camino feliz: cargar una foto, elegir Pérgola + Negro Mate + Policarbonato, generar, ver original y resultado con el logo, descargar y abrir WhatsApp.
- Review Focus 1: un archivo que el navegador no puede decodificar (por ejemplo un `.heic` o un texto renombrado `.jpg`) → mensaje de foto no legible y el selector sigue disponible.
- Review Focus 2: una foto de más de 12 MB y una de 300 px de lado mayor → rechazo con mensaje, sin llamada al Worker.
- Review Focus 3: doble toque rápido en "Generar" → un solo pedido (verificar en `wrangler tail`).
- Review Focus 4: Worker apagado o sin red → mensaje en español y botón de reintentar; la interfaz no queda en "generando".
- Rectángulo: marcar un área chica → mensaje y no genera; marcar un área grande → genera con `foto_marcada`.
- `prefers-reduced-motion`: sin animaciones. Sin JS: se ve la intro y el link a WhatsApp.

- [ ] **Step 6: Commit**

```bash
git add assets/js/visualizer.js assets/js/main.js assets/js/scroll-ruler.js tests/page.test.mjs
git commit -m "feat: visualizador conectado al Worker con logo, descarga y WhatsApp"
```

---

### Task 11: Verificación final, smoke test end-to-end y publicación

**Files:**
- Modify: solo si algo cambia (no hay archivos previstos)

**Interfaces:**
- Consumes: todo lo anterior.
- Produces: el visualizador publicado en `main`, con la planilla y la carpeta de Drive receiving leads reales.

- [ ] **Step 1: Correr las dos suites de tests**

Run (sitio): `node --test tests/page.test.mjs tests/modules.test.mjs`. Run (Worker): `node --test`. Expected: PASS en ambas.

- [ ] **Step 2: Smoke test end-to-end desde el sitio real**

Con la rama publicada en una URL de prueba o el dominio real: completar el formulario con datos de prueba, generar una imagen, verificar la fila en la planilla, el archivo en Drive, la descarga con el logo y el mensaje de WhatsApp. Borrar la fila y el archivo de prueba.

- [ ] **Step 3: Configurar el tope de gasto mensual en AI Studio**

En la página Spend de AI Studio, dejar un tope mensual bajo como red de seguridad y anotar cómo interactúa con los créditos de AI Pro (riesgo 10 del spec). Si el tope cortara el uso de los créditos, avisar antes de publicar.

- [ ] **Step 4: Publicar (lo decide el usuario)**

Merge de `feat/visualizador-ia` a `main` y push. El sitio publica solo desde `main`; el Worker ya está desplegado desde Task 7.

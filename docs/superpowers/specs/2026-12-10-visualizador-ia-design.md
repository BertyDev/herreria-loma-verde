# Herrería Loma Verde — Spec "Visualizador IA" (sección nueva)

**Fecha:** 2026-12-10
**Rama:** este spec va en `main`; la implementación va en `feat/visualizador-ia` para no tocar lo publicado
**Estado:** Aprobado en brainstorming — pendiente de revisión del documento antes de pasar a `writing-plans`
**Stack:** HTML5 + CSS nativo + JavaScript ES Modules vanilla (cero build) + Cloudflare Worker (plan gratis) + Gemini API + Google Sheets/Drive vía Apps Script
**Despliegue:** sitio estático en GitHub Pages (sin cambios de hosting) + Worker en repo aparte + Apps Script en la cuenta de Google

---

## 1. Resumen y objetivo

Sección nueva en la landing donde el visitante deja **nombre, email y teléfono**, sube una foto de su casa, elige **producto**, **terminación** y (solo para pérgola) **cubierta**, y recibe una **imagen preliminar** generada por IA con esa herrería agregada en su foto. No es un render ni un presupuesto: es una herramienta para que el visitante se imagine el trabajo y se anime a escribir.

**Conversión:** la sección termina en un botón "Pedir presupuesto por esto" que abre WhatsApp con el producto, la terminación y el nombre ya cargados (`buildWhatsAppUrl` de `finishes-quote.js`); la imagen la adjunta el visitante en el chat. El mensaje no lleva email ni teléfono.

**Costo objetivo:** $0 para Julio. Se usan los créditos de Google AI Pro del titular de la cuenta (`estudiosxarg@gmail.com`, USD 40 acumulados + USD 10/mes), con un tope global diario que hace que el peor caso entre en el crédito mensual.

**Criterio de freno:** si la prueba de 5 fotos reales (sección 13) no sale bien, no se escribe código de producto.

## 2. Alcance

### Entra en v1
- Producto: **Pérgola**, **Portón**, **Parrilla**.
- Terminación: las 4 del muestrario real, con los nombres exactos de `index.html`.
- Cubierta (solo pérgola): **Policarbonato**, **Chapa**, **Sin cubierta**.
- Captura de nombre, email y teléfono **antes** de subir la foto, con aviso y aceptación.
- Marca de zona opcional: un rectángulo que el visitante dibuja si el resultado automático no le sirve.
- Logo del taller compuesto en la imagen resultante + descarga.
- Filtro previo de la foto + instrucciones de cómo debe ser la foto.
- Guardado de cada lead y de cada imagen generada en una planilla de Google Sheets, con la imagen en una carpeta de Drive, para que Julio pueda ver qué pidió y contactarlo.

### No entra en v1
Texto libre, pincel, historial, cuentas de usuario, variantes múltiples, quemar el texto "imagen preliminar" dentro de la foto, guardar la foto original del visitante, borrado automático de leads, recordatorio de los datos del formulario al recargar, y una página de política de privacidad completa.

## 3. Arquitectura

```
Navegador (index.html + assets/js/visualizer.js)
   │  POST /lead         (al enviar el formulario)
   │  POST /visualizar   (foto 1024px, miniatura 512px, [foto marcada], opciones, datos)
   ▼
Cloudflare Worker  (plan gratis; KV para contadores; no guarda fotos)
   ├─ validación de campos y listas cerradas
   ├─ contadores KV (5 por IP/día, 10 globales/día)
   ├─ filtro de foto   → Gemini gemini-3.5-flash-lite   (misma key)
   ├─ generación       → Gemini gemini-nano-banana-2.1   (misma key)
   └─ planilla         → Apps Script → Google Sheets (fila) + Drive (imagen)
   ▼
Navegador: muestra el JPEG, compone el logo en canvas, ofrece descargar y WhatsApp
```

- **Una sola clave de proveedor:** `GEMINI_API_KEY` (filtro y generación). La foto del visitante va solo a Google.
- **Sin almacenamiento de fotos en Cloudflare:** el Worker no guarda fotos ni resultados; solo contadores en KV. Lo que se guarda vive en Google (Sheets + Drive).
- **Repo del Worker:** aparte y privado (`herrerialomaverde-visualizador`). Va aparte para que GitHub Pages no publique `wrangler.toml` ni el código del Worker junto con el sitio. Adentro va también una copia del Apps Script (`apps-script/Code.gs`) para que quede versionado.
- **URL del Worker:** subdominio `*.workers.dev` (el DNS del dominio no está en Cloudflare). La URL es una constante en `visualizer.js`.
- **Orígenes permitidos:** el dominio del sitio. Si el sitio también se abre por `*.github.io`, hay que decidir si se agrega ese origen o el visualizador solo funciona en el dominio propio.
- **Sin Astro:** el sitio sigue estático, sin build.

## 4. Contrato del Worker

### `POST /lead`
Se llama al enviar el formulario, sin esperar respuesta para avanzar.

| Campo | Tipo | Regla |
|---|---|---|
| `nombre` | texto | 2 a 80 caracteres, recortado |
| `email` | texto | recortado y en minúsculas, formato de email, hasta 120 caracteres |
| `telefono` | texto | 7 a 15 dígitos; se aceptan espacios, `+`, `-` y paréntesis |
| `consentimiento` | texto | debe ser `si` |

Respuesta: `204` sin cuerpo, o JSON de error. Límite: 5 por IP por día y 50 globales por día (contadores propios). El tope global existe porque cada fila consume tiempo de ejecución del Apps Script.

### `POST /visualizar`
`Content-Type: multipart/form-data`:

| Campo | Tipo | Regla |
|---|---|---|
| `nombre`, `email`, `telefono`, `consentimiento` | texto | igual que en `/lead` |
| `foto` | Blob `image/jpeg` | lado mayor 1024 px (si la foto es más chica se envía como está; si el lado mayor es < 512 px se rechaza), ≤ 400 KB |
| `miniatura` | Blob `image/jpeg` | lado mayor 512 px, ≤ 80 KB |
| `foto_marcada` | Blob `image/jpeg` | opcional, ≤ 400 KB, solo si hay rectángulo |
| `producto` | texto | `Pérgola` \| `Portón` \| `Parrilla` |
| `terminacion` | texto | uno de los 4 nombres exactos |
| `cubierta` | texto | `Policarbonato` \| `Chapa` \| `Sin cubierta` \| `` (vacío si no es pérgola) |
| `rect` | texto JSON | opcional, `{"x":0..1,"y":0..1,"w":0..1,"h":0..1}` |

Cuerpo total máximo: 1 MB. Sin texto libre en ningún campo.

Respuesta:
- **200** — bytes del JPEG generado, `Content-Type: image/jpeg`, `Cache-Control: no-store`.
- **Error** — JSON `{"error":"<codigo>","mensaje":"<español>"}`. Los mensajes los define el Worker (una sola fuente de textos).

### Validación (en este orden, antes de gastar nada)
1. Método `POST` y `Origin` en la lista permitida (`ALLOWED_ORIGINS`).
2. `Content-Length` ≤ 1 MB (se rechaza sin leer el cuerpo); después se vuelve a chequear el tamaño real de cada parte.
3. Campos presentes, tipos correctos, valores dentro de las listas cerradas, `rect` con forma válida y dentro de 0..1.
4. Los blobs son JPEG de verdad: se chequean los magic bytes (`FF D8 FF`), no se confía en el MIME que declara el cliente.
5. Contadores: se incrementan **antes** del filtro, así cada intento cuenta (haya o no pasado el filtro).

### Límites
- **5 intentos por IP por día** y **10 intentos globales por día** en `/visualizar`; **5 por IP por día** y **50 globales por día** en `/lead`. Claves KV con TTL de 48 h: `ip:<sha256(salt+ip)[0:16]>:<YYYY-MM-DD>`, `global:<YYYY-MM-DD>`, `lead_ip:<hash>:<YYYY-MM-DD>` y `lead_global:<YYYY-MM-DD>` (la IP no se guarda en claro).
- El día se calcula en UTC-3, no en UTC: si no, el contador se reinicia a las 21:00 de Argentina.
- **Tope de gasto mensual** en la página Spend de AI Studio, como red de seguridad. Hay que verificar cómo interactúa con los créditos de AI Pro.
- Un rechazo del filtro consume intento: el visitante tiene 5 por día, con lo cual le queda margen para corregir la foto.

### Fuera del Worker
Reducir la foto, dibujar el rectángulo y componer el logo ocurren en el navegador. El Worker no decodifica imágenes.

## 5. Filtro previo de la foto

**Modelo:** `gemini-3.5-flash-lite`, con la **misma key de Google** que la generación. Acepta imágenes y devuelve JSON tipado (structured outputs), así que no hay que parsear texto suelto. Un solo proveedor y una sola clave: la foto no pasa por nadie más.

**Entrada:** la miniatura de 512 px (no la foto entera) + la pregunta.

**Salida tipada (4 campos):**
- `es_exterior` (sí/no)
- `tiene_espacio` (sí/no)
- `hay_personas` (sí/no)
- `motivo_rechazo`: `ninguno` | `interior` | `persona` | `captura_o_documento` | `muy_oscura` | `sin_espacio`

**Reglas:** rechaza si `motivo_rechazo != ninguno` o `hay_personas`. El Worker traduce el motivo a un mensaje en español desde un diccionario fijo (el modelo no escribe texto libre). Si la llamada falla, tarda, devuelve JSON inválido o un motivo desconocido: **fail-open**, se sigue a la generación. El filtro no ubica la zona; para eso está el rectángulo.

**Instrucciones al visitante** (texto fijo junto al botón de subir, hacen gratis la mitad del filtro): "Foto del exterior, de día, que se vea el lugar donde va la herrería (patio, entrada o frente). Sin personas. No uses capturas de pantalla ni planos."

## 6. Generación

- Modelo: `gemini-nano-banana-2.1` (edición de imagen, salida 1K, ~$0,034 por imagen).
- Entrada: la foto de 1024 px y, si hay rectángulo, la copia con el rectángulo rojo translúcido.
- Se pide la **proporción de la foto original** en la salida. Si el modelo no la respeta, la interfaz muestra original y resultado con `object-fit: contain` para que la diferencia quede a la vista y no parezca un recorte.
- El shape exacto del request (`responseModalities`, `imageConfig.aspectRatio`) se confirma contra la documentación de Gemini al implementar.
- Si el modelo responde con texto y sin imagen (por ejemplo, que no puede editar esa foto), el Worker devuelve 422 con el motivo `no_se_pudo`.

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
- Parrilla: `a built-in barbecue grill made of iron, {terminacion}`.

`{zona}` (solo sin rectángulo): pérgola → `the open patio area`; portón → `the vehicle entrance of the property`; parrilla → `the patio or gallery area`.

## 7. Interfaz

Sección `#visualizador` en `index.html`, **después del cierre de `#obras`**. Sigue el patrón existente: `section.section` + `.container` + `.section__head` con `eyebrow` (`03 // VISUALIZADOR`), `h2.t-h2` y `p.t-body`.

### Estados
1. **Tus datos:** nombre, email y teléfono con `autocomplete="name|email|tel"` e `inputmode="tel"`, aviso de privacidad y checkbox de aceptación. El paso de la foto queda deshabilitado hasta que el formulario sea válido. Al enviarlo se dispara `POST /lead` y se sigue sin esperar.
2. **Sin foto:** instrucciones + botón "Subir foto" (`<input type="file" accept="image/jpeg,image/png,image/webp">`, etiqueta visible) + nota de privacidad.
3. **Con foto:** vista previa, opciones, botón "Generar imagen preliminar".
4. **Generando:** botón y selector de foto deshabilitados, estado en `aria-live="polite"` con tiempo esperado ("puede tardar hasta 30 segundos").
5. **Resultado:** original y resultado juntos (lado a lado en escritorio, apilados en celular), etiqueta "Imagen preliminar generada con IA. No es un render ni un presupuesto.", botones "Descargar imagen", "Marcar la zona y reintentar" y "Pedir presupuesto por esto".
6. **Error:** mensaje del Worker + botón para reintentar.

### La foto de entrada
- Se acepta JPEG, PNG o WebP. Si el navegador no puede decodificar el archivo (típico con HEIC en Android o escritorio), se muestra "No pudimos abrir esta foto. Sacá una nueva o probá con otra imagen."
- Se rechaza con mensaje claro si el archivo pesa más de 12 MB o si el lado mayor es menor a 512 px. No se agranda una foto chica.
- Se reduce a 1024 px de lado mayor manteniendo la proporción y se re-encoda a JPEG: eso borra el EXIF, incluido el GPS.
- Una bandera `busy` se activa de forma sincrónica al tocar "Generar", para que un doble toque no mande dos pedidos.

### Opciones
Botones tipo `chip` con `aria-pressed`, igual que `#quote-chips`. El grupo de cubierta solo aparece con Pérgola.

### Marca de zona
Un solo rectángulo dibujado con pointer events sobre un canvas del tamaño de la vista previa; borde y relleno naranja translúcido; redibujar lo reemplaza; se guarda normalizado 0..1 y con los bordes recortados a la imagen. Se sigue un solo puntero a la vez y se maneja `pointercancel`. `touch-action: none` **solo mientras se está marcando** (si no, rompe el scroll en celular). No se deja generar con un rectángulo de menos del 5 % del ancho o del alto. Es opcional y solo con puntero: el camino feliz no lo usa, así que no hace falta dibujarlo con teclado.

### Logo en la imagen
Se compone en el navegador con `assets/img/logo-monograma.png` sobre un canvas: esquina inferior derecha, 14 % del ancho (alto según la proporción del logo), 3 % de margen, sombra oscura suave (`shadowBlur`) para que se lea sobre fondos claros. La descarga exporta la imagen ya con el logo. No es DRM. En iPhone, mantener apretada la imagen también la guarda.

### Accesibilidad, móvil y sin JS
Etiquetas visibles en cada campo, `aria-live` para estado y errores, `alt` descriptivo en el resultado, contraste AA con los tokens existentes, sin animación si `prefers-reduced-motion`. El bloque interactivo arranca oculto y lo muestra el módulo; con JS apagado se ve la intro y un link directo a WhatsApp.

### CSS
En `assets/css/sections.css`, con los tokens existentes. Respetar lo que ya verifican los tests: nada de `opacity: 0` en contenido fuera de `html.js-gsap`.

## 8. Datos del visitante, planilla y Drive

### Qué se guarda
Una fila por intento en una planilla de Google Sheets, con: fecha (hora de Argentina), nombre, email, teléfono, producto, terminación, cubierta, resultado (`generada` / `rechazada: <motivo>` / `error` / `sin imagen`) y link a la imagen. La imagen generada (la que devuelve el modelo, sin el logo) se guarda como archivo en una carpeta de Drive. La foto original del visitante no se guarda.

### Cómo
- La planilla y la carpeta de Drive se crean a mano una vez, en la cuenta de Google que se use. Si esa cuenta no es la de Julio, se comparte la carpeta y la planilla con él como editor.
- Un Apps Script vinculado a la planilla (`doPost`) recibe un JSON del Worker con un **secreto compartido**, guarda la imagen en la carpeta y agrega la fila. El nombre del archivo usa fecha y hash, no el email del visitante. Se despliega como aplicación web ("ejecutar como yo", acceso "cualquiera"): el secreto es lo que impide que terceros escriban en la planilla.
- El Worker llama al Apps Script con `ctx.waitUntil()`, así el visitante nunca espera por la planilla. Si la llamada falla, se registra el error y se sigue: la imagen se entrega igual y el lead se pierde. Hay que revisar `wrangler tail` y la planilla los primeros días.
- `/lead` agrega una fila con los datos de contacto y resultado `sin imagen` (la persona que llena el formulario y no llega a generar también es un lead).
- Una persona que genera tres veces deja cuatro filas: una del formulario y una por generación. Es historial, no un error.

### Validación de los datos
El navegador valida para dar feedback inmediato y el Worker vuelve a validar (no confía en el cliente). Los textos se guardan como texto plano; no hay ninguna vista web que los renderice, así que no hay superficie de XSS. No se registran datos personales en los logs: solo el código de error.

### Retención
No hay borrado automático en v1. Se borra a pedido con una fila y un archivo, o todo junto borrando la planilla y la carpeta.

## 9. Privacidad

- La foto original del visitante viaja al Worker de Cloudflare y de ahí a Google (Gemini). **No se guarda.**
- **Sí se guardan** la imagen generada, el nombre, el email y el teléfono, en una planilla y una carpeta de Drive privadas del taller, para que Julio pueda presupuestar y contactar.
- Aviso visible antes del formulario: "Tu foto original se envía a Google (Gemini) para generar la imagen y no se guarda. La imagen generada, tu nombre, tu email y tu teléfono se guardan en una planilla privada del taller para que Julio pueda presupuestar y contactarte."
- Checkbox obligatorio: "Acepto que el taller guarde mis datos y la imagen generada para contactarme por el presupuesto."
- Al re-encodear la foto en un canvas se pierde el EXIF, incluido el GPS de la foto.
- La IP no se guarda en claro: solo un hash con sal.
- Con clave paga, Google no usa los datos para entrenar; retiene los requests hasta 55 días para monitoreo de abuso.
- Pendiente fuera de este spec: una página de política de privacidad del sitio (Ley 25.326). El aviso de la sección cubre el mínimo; la página la define Julio con quien corresponda.

## 10. Costos

| Concepto | Costo |
|---|---|
| Cloudflare Worker + KV (plan gratis) | $0 |
| Google Sheets + Drive + Apps Script | $0 |
| Generación (Gemini, 1K) | ~$0,034 por imagen |
| Filtro (`gemini-3.5-flash-lite`, miniatura de 512 px) | ~$0,0003 por chequeo |
| **Julio** | **$0** |
| **Titular de la cuenta** | $0 mientras duren los créditos de AI Pro (USD 40 + USD 10/mes) |

Con el tope global de 10 intentos por día, el peor caso es ~USD 10/mes: el crédito mensual de AI Pro lo cubre casi exacto y, si se pasa por unos centavos, los absorbe el saldo acumulado de USD 40. El tope es una decisión de presupuesto, no un límite técnico: la imagen cuesta siempre ~$0,034, y 10/día es el número que hace que 30 días de uso completo entren en USD 10. Si el tope resulta bajo para el movimiento real, se sube (es una variable del Worker) y ahí sí hay que mirar el tope de gasto mensual.

## 11. Errores

| Código | Cuándo | Mensaje |
|---|---|---|
| 400 | Datos del formulario inválidos | "Revisá el nombre, el email y el teléfono." |
| 402 | Google sin créditos o sin saldo | "El visualizador está en pausa. Escribinos por WhatsApp y lo vemos con vos." |
| 429 (IP) | 5 intentos de la IP | "Ya usaste tus 5 intentos de hoy. Probá mañana o escribinos." |
| 429 (global) | 10 intentos del día | "El visualizador está muy usado hoy. Probá mañana o escribinos." |
| 422 | Foto rechazada por el filtro | El motivo del diccionario: interior → "Necesitamos una foto del exterior."; persona → "Sacá la foto sin personas."; captura_o_documento → "Usá una foto real, no una captura ni un plano."; muy_oscura → "La foto es muy oscura. Sacala de día."; sin_espacio → "No se ve lugar para la herrería. Probá desde más lejos."; no_se_pudo → "No pudimos generar la imagen con esta foto. Probá con otra o marcá la zona." |
| 5xx / red | Falla de Gemini o del Worker | "No pudimos generar la imagen. Probá de nuevo." |

El Worker no se fía del código HTTP de Google para el 402: mapea el `status` del error de la respuesta (`RESOURCE_EXHAUSTED` por facturación o por cuota, `PERMISSION_DENIED`) al mensaje correcto.

## 12. Pruebas

- `tests/page.test.mjs`: la lista de módulos pasa de 8 a 9 y el total sigue bajo 80 KB gz (hoy ~53 KB); test de que las 4 terminaciones del visualizador son exactamente los `data-finish` de `#finish-swatches`; test de que la sección tiene los 3 campos de contacto y el checkbox de aceptación.
- `tests/modules.test.mjs`: lógica pura sin navegador — normalización, recorte y tamaño mínimo del rectángulo; validación de nombre/email/teléfono.
- Worker: sin tests automáticos en v1. La lista de terminaciones está duplicada en el Worker; se verifica a mano en el smoke test de deploy que coincida con la del sitio.
- Apps Script: prueba manual desde el editor (ejecutar `doPost` con un JSON de ejemplo) antes de publicar.
- Smoke test de deploy: un lead real, una generación real, y verificar que la fila y el archivo aparecen en la planilla y en Drive.

## 13. Primer paso: prueba con 5 fotos reales (antes de escribir código)

Con 5 fotos reales de obras de Julio, un script descartable fuera del repo. Tiene que haber fotos verticales y horizontales:

- **Con rectángulo:** la herrería aparece dentro del rectángulo y el rectángulo rojo no aparece en la salida, en al menos 4 de 5.
- **Sin rectángulo:** la herrería aparece en un lugar plausible, en al menos 4 de 5.
- **Perspectiva y proporción:** la estructura respeta el ángulo de la foto y la salida no recorta la escena.

Si no sale: primero se ajusta el prompt; después se prueba Nano Banana 3; si tampoco, se frena y se le plantea a Julio la alternativa sin IA (superponer un PNG de catálogo sobre la foto, costo $0).

## 14. Archivos a tocar

**Sitio (este repo):**
- `index.html` — sección nueva después de `#obras`; renumerar los `eyebrow` `03`–`06` a `04`–`07` (proceso, respaldo, preguntas, presupuesto); en el drawer (`gate-drawer`) agregar el link "Visualizador" como `03` y renumerar los siguientes a `04`–`07`. La barra superior y el pie no cambian.
- `assets/css/sections.css` — estilos de la sección.
- `assets/js/visualizer.js` — módulo nuevo (formulario, opciones, canvas, rectángulo, llamada al Worker, logo, descarga, WhatsApp).
- `assets/js/main.js` — import + `initVisualizer(ctx)`.
- `tests/page.test.mjs` y `tests/modules.test.mjs` — los cambios de la sección 12.

**Worker (repo aparte, privado):** `src/index.js`, `wrangler.toml`, `apps-script/Code.gs` (copia versionada del script de la planilla) y un `README.md` corto con secrets, IDs de planilla/carpeta y comandos de deploy.

**Google (una vez, a mano):** planilla, carpeta de Drive, Apps Script desplegado.

## 15. Riesgos

1. **Calidad de la generación** — el riesgo principal; se resuelve con la prueba de la sección 13 antes de escribir código.
2. **Pérdida silenciosa de leads** — si el Apps Script falla o su cuota diaria se agota, la fila no se escribe y el visitante igual ve su imagen. Mitigación: revisar `wrangler tail` y la planilla los primeros días; el tope global de 10/día mantiene el uso lejos de las cuotas de Apps Script y Drive.
3. **Consistencia eventual de KV** — dos pedidos simultáneos pueden leer el mismo contador y pasar un intento de más. Se acepta: el impacto es de centavos y el tope de gasto mensual es la red final.
4. **IP compartida (CGNAT)** — varias personas con la misma IP móvil comparten los 5 intentos. Si aparece en las pruebas, se sube el tope por IP o se suma un identificador de cliente (el tope global, que es el que protege el dinero, no cambia).
5. **Foto con texto que parece una instrucción** — puede desviar la generación. El filtro rechaza capturas y documentos; el residuo es una imagen rara en la carpeta de Julio.
6. **CPU del Worker gratis (10 ms por request)** — codificar ~500 KB en base64 y armar el JSON podría acercarse al límite. Se mide con `wrangler dev`; si no alcanza, se sube la foto a 768 px o se pasa a Workers Paid (USD 5/mes).
7. **Duración máxima de un request en el Worker gratis** — hay que verificarlo con una generación lenta real; si corta antes de los 30-60 s, el cliente necesita un timeout propio con mensaje claro.
8. **Escrituras de KV del plan gratis** — con los topes diarios estamos muy por debajo del límite; confirmar el número vigente al desplegar.
9. **Datos personales** — nombre, email, teléfono e imágenes de casas en una planilla de Google. El aviso y el checkbox cubren el mínimo; falta la página de política de privacidad (fuera de este spec).
10. **A verificar al implementar** — el shape del request de Gemini, las cuotas de Apps Script, la interacción entre el tope de gasto de AI Studio y los créditos de AI Pro, y si el redirect del Apps Script se sigue bien desde el Worker.

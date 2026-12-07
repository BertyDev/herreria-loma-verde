# Herrería Loma Verde

Sitio estático de **Herrería Loma Verde** (Escobar, Zona Norte) con diseño **Precisión Industrial**: HTML5, CSS nativo modular, JavaScript ES Modules y GSAP/ScrollTrigger locales, sin paso de build ni backend.

## Arquitectura y rendimiento
- **CSS modular (`assets/css/`):** `tokens.css`, `base.css`, `layout.css`, `sections.css`, `effects.css`.
- **JS modular (`assets/js/` + `assets/vendor/`):** GSAP 3.12.7 + ScrollTrigger locales + 8 módulos ES nativos (`~53 KB` JS gzipped total, debajo del presupuesto de `80 KB`).
- **Despliegue:** archivos estáticos con rutas relativas listos para GitHub Pages y futuro hosting Oracle Cloud / OKE / nginx.
- **Índice:** bloqueado con `<meta name="robots" content="noindex">` y `robots.txt` (`Disallow: /`) hasta definir dominio final y confirmar publicación pública con Julio.

## Tests
```powershell
node --test tests/page.test.mjs tests/modules.test.mjs
```

La suite valida:
- Ausencia total del kit anterior, fotos de Wikimedia y términos prohibidos (`epoxi`, cifras de obras inventadas, viviendas modulares).
- Presencia de todos los datos verificados de Julio (`15 años`, `20 km` sin cargo, `24 hs`, garantía de fabricación y colocación, MIG/electrodo, reseñas textuales de Google).
- Integridad y dimensiones de las 9 fotografías reales WebP (`full` + `480w`), recorte de privacidad del portón (`<= 840 px`) y `assets/share.jpg` (`1200×630`).
- Presupuesto JS gzipped (`< 80 KB`), contratos CSS/WCAG AA/reduced-motion, JSON-LD (`HomeAndConstructionBusiness` + `FAQPage`) y lógica pura del comparador, filtros, regla milimetrada y cotizador WhatsApp.

## Fotografías reales incluidas (`assets/img/obras/`)
Las 9 obras fueron curadas desde el archivo real enviado por Julio y su perfil oficial `@herrerialomaverde`, priorizando pérgolas, cercos de pileta, parrillas, portones y cerramientos de obra:

| Archivo | Obra | Categoría | Resolución WebP |
|---|---|---|---|
| `obra-01-pergola-galeria-loma-verde.webp` | Pérgola de Galería con Policarbonato *(Destacada — Comparador)* | Pérgolas y Techos | `1024×1024` + `480w` |
| `obra-09-pergola-cochera-country.webp` | Pérgola Cochera de Gran Escala | Pérgolas y Techos | `1024×1024` + `480w` |
| `obra-07-cerco-pileta-escobar.webp` | Cerco Perimetral de Pileta | Cerramientos y Cercos | `1024×1024` + `480w` |
| `obra-08-parrilla-quincho-hierro.webp` | Frente de Parrilla y Bajoparrilla | Diseño y Parrillas | `1024×1024` + `480w` |
| `obra-02-porton-metal-desplegado.webp` | Portón Vehicular y Peatonal *(recortado sin `1328`)* | Portones | `1024×1024` + `480w` |
| `obra-05-galeria-obra-loma-verde.webp` | Cerramiento de Galería Exterior | Cerramientos y Cercos | `1024×1024` + `480w` |
| `obra-06-ventanal-hierro-repartido.webp` | Ventanal de Hierro Repartido | Cerramientos y Cercos | `1024×1024` + `480w` |
| `obra-03-mesa-base-geometrica.webp` | Base Estructural para Mesa | Diseño y Parrillas | `1024×1024` + `480w` |
| `obra-04-biblioteca-hierro-madera.webp` | Biblioteca a Medida Hierro y Madera | Diseño y Parrillas | `1024×1024` + `480w` |

## Checklist antes de publicar e indexar
1. Confirmar con Julio el visto bueno final del diseño y las 9 fotos tomadas de `@herrerialomaverde`.
2. Definir dominio definitivo y, solo entonces, quitar `<meta name="robots" content="noindex">` de `index.html`, borrar `robots.txt` y agregar `canonical`, `og:url` y `og:image` absolutos.
3. Correr `node --test tests/page.test.mjs tests/modules.test.mjs` antes de mergear a `main`.

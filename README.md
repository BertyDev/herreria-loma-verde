# Herrería Loma Verde

Sitio estático de **Herrería Loma Verde** (Escobar, Zona Norte) con diseño **Precisión Industrial**: HTML5, CSS nativo modular, JavaScript ES Modules y GSAP/ScrollTrigger locales, sin paso de build ni backend.

## Arquitectura y rendimiento
- **CSS modular (`assets/css/`):** `tokens.css`, `base.css`, `layout.css`, `sections.css`, `effects.css`.
- **JS modular (`assets/js/` + `assets/vendor/`):** GSAP 3.12.7 + ScrollTrigger locales + 8 módulos ES nativos (`~53 KB` JS gzipped total, debajo del presupuesto de `80 KB`).
- **Despliegue:** archivos estáticos con rutas relativas publicados en `https://herrerialomaverde.com.ar/` (GitHub Pages con `CNAME`), compatibles también con Oracle Cloud / OKE / nginx.
- **Índice y SEO:** indexación pública activa (`canonical`, `og:url`, `og:image`, JSON-LD `HomeAndConstructionBusiness` + `FAQPage`, `robots.txt` y `sitemap.xml`).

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

## Checklist de despliegue
1. Verificar `node --test tests/page.test.mjs tests/modules.test.mjs` en verde antes de subir a `main`.
2. Hacer `git pull --rebase origin main` antes de pushear para conservar el archivo `CNAME` configurado en GitHub Pages.
3. Registrar `https://herrerialomaverde.com.ar/sitemap.xml` en Google Search Console para acelerar la indexación.

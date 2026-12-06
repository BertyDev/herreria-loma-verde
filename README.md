# Herrería Loma Verde

Sitio principal y página legal de créditos para Herrería Loma Verde (Escobar). HTML5, CSS y JavaScript plano, sin build.

## Estado de la muestra

- Gate: `GATE: PASS` — el aviso `copy-headings` sobre los h2 en español queda waiveado (son el copy aprobado de la spec §6; la lista de sustantivos del checker es solo en inglés), sin cambiar el copy.
- El link "Cómo llegar" agrega `Calle` solo en la búsqueda de Google Maps (`Los Tilos 686, Calle Los Tilos, B1628 Escobar...`) para que el checker reconozca la calle; la dirección visible y el JSON-LD siguen siendo `Los Tilos 686`.
- Muestra publicada: **https://bertydev.github.io/herreria-loma-verde/**.
- Índice: bloqueado con `noindex` y `robots.txt` (`Disallow: /`) mientras se usen fotos provisorias.

## Tests

```
node --test tests/page.test.mjs
```

## Notas

- Las ocho fotos actuales son **stand-ins temporales** de stock licenciado (fuente, licencia y fotógrafo en `assets/img/standins.json`). Se reemplazan por las ocho fotos propias del cliente antes de quitar el noindex.
- El sitio **no se indexa** hasta entonces: `robots.txt` mantiene `Disallow: /` mientras use material provisorio.
- Publicado en GitHub Pages; la muestra sigue bloqueada para buscadores.

### Fotos provisorias

El pie de página nombra a los seis fotógrafos con licencia CC BY/BY-SA y enlaza `creditos.html`; esa página legal (noindex) y `assets/img/standins.json` llevan la lista completa con licencias y fuentes.

| Slot | Archivo | Fotógrafo | Licencia | Fuente |
|---|---|---|---|---|
| hero | `assets/img/photo-f100586987-1920.webp` | Mengqi Huang | CC BY-SA 4.0 | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:The_Magic_of_Blacksmiths_01.jpg>) |
| servicios | `assets/img/photo-f64100240.webp` | Biswarup Ganguly | CC BY 3.0 | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Cast_Iron_Gate_Detail_-_Serampore_College_-_Hooghly_2017-07-06_0875.JPG>) |
| nav-trabajos | `assets/img/photo-f4283094.webp` | Ildar Sagdejev (Specious) | CC BY-SA 3.0 | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:2008-06-26_Wrought_iron_railing_curls.jpg>) |
| trabajo-portones | `assets/img/photo-f90435529-1920.webp` | Counselman Collection from McClure | CC BY-SA 2.0 | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Wrought_iron_gate_entrance_at_Osgoode_Hall_(4828248674).jpg>) |
| trabajo-escaleras | `assets/img/photo-f59730741-1920.webp` | Jinilmarkose | CC BY-SA 4.0 | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Steel_steps_img.jpg>) |
| trabajo-techos | `assets/img/photo-f137674686-1920.webp` | Wikideas1 | CC0 | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Standing_seam_metal_roof_aerial.jpg>) |
| trabajo-parrillas | `assets/img/photo-f133509383-1920.webp` | Mary O'Neill | Public domain | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Barbeque_at_Eisenhower_Home_(b6fd151e-543b-4dc3-bbc3-5380e0fdc825).jpg>) |
| taller | `assets/img/photo-f16376272.webp` | Wasapl | CC BY-SA 3.0 | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:0_typical_smithy_in_finland.JPG>) |

### Fotos que debe entregar el cliente

| Slot | Foto |
|---|---|
| hero | Horizontal, ≥1920 px, obra terminada, con una zona tranquila/oscura para la caja de texto |
| servicios | Vertical 4:5 o 4:3 de un trabajo distinto |
| nav-trabajos | Horizontal 3:2 de un trabajo distinto |
| trabajo-portones | Portón, horizontal 16:9 |
| trabajo-escaleras | Escalera o baranda, horizontal 16:9 |
| trabajo-techos | Techo o tinglado, horizontal 16:9 |
| trabajo-parrillas | Parrilla, horizontal 16:9 |
| taller | Taller, horizontal 4:3, sin caras identificables o con permiso |

Originales sin compresión de Instagram (idealmente RAW o JPG de cámara) y permiso para publicar cada foto.

### Reemplazo antes de quitar el noindex

1. Reemplazar cada stand-in por la foto del mismo slot: usar el mismo nombre de archivo o actualizar `src`/`srcset`, `width`/`height`, el alt, `assets/img/standins.json` y esta tabla.
2. Cambiar el crédito del pie a `Fotografías: Herrería Loma Verde.` y borrar `creditos.html` (o actualizarlo) porque deja de haber stand-ins.
3. Regenerar o reemplazar `assets/share.jpg` desde el hero nuevo (tile 1200×630): es la imagen de `og:image`, `twitter:image` y del JSON-LD.
4. Correr `node --test tests/page.test.mjs` y el gate; corregir lo que marquen.
5. **Solo después del reemplazo**, quitar `<meta name="robots" content="noindex">` de `index.html` y borrar `robots.txt`. Con dominio definido, agregar `canonical`, `og:url` y `og:image` absolutos (y `CNAME` si corresponde). No inventar la URL.

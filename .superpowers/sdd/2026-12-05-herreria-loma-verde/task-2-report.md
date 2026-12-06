# Task 2 report — Logo PNG, favicons y ocho stand-ins de stock

Status: DONE
Commit: `50c030b chore: add logo derivatives and temporary stock photographs`
Branch: `feat/herreria-loma-verde`

## What was implemented

### Logo derivatives (cropped, not redrawn)
- `assets/img/logo-monograma.png` — 512×512 RGBA. Cropped from `logo-metalico-original-transparente-4096.png` (source crop 2300×2300 at 850,330, then Lanczos to 512). Contains only the circular HL + anvil + sparks badge, no wordmark. Alpha is transparent outside the circular badge; the black field is the original badge artwork (no colour-keying or redraw). File: 177,661 B.
- `assets/img/logo-completo.png` — 512×512 RGBA from the 1024 source (2× for a 220–260 px footer width). File: 139,501 B.
- `assets/img/favicon-32.png` — 32×32 RGBA.
- `assets/img/favicon-192.png` — 192×192 RGBA.
- `assets/img/apple-touch-icon-180.png` — 180×180, flattened on black (no alpha) as Apple expects.
- `assets/img/favicon.ico` — valid ICO, one 32×32 PNG payload, 32 bpp, 2,535 B.

All four PNG dimensions and the ICO container were verified with `ffprobe` / byte inspection.

### Eight stock stand-ins
Fetched with `node .agents/skills/design-taste-frontend/scripts/photos.mjs fetch f100586987,f64100240,f4283094,f90435529,f59730741,f137674686,f133509383,f16376272 --hero f100586987 --out .`, then reviewed at 1400 px. All eight are Wikimedia Commons files under CC0, CC BY, CC BY-SA or public domain, with no visible third-party name/logo and no identifiable face.

| slot | file | px | photographer | licence | source page |
|---|---|---|---|---|---|
| hero | `assets/img/photo-f100586987-1920.webp` | 1920×1280 | Mengqi Huang | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:The_Magic_of_Blacksmiths_01.jpg |
| servicios | `assets/img/photo-f64100240.webp` | 1280×851 | Biswarup Ganguly | CC BY 3.0 | https://commons.wikimedia.org/wiki/File:Cast_Iron_Gate_Detail_-_Serampore_College_-_Hooghly_2017-07-06_0875.JPG |
| nav-trabajos | `assets/img/photo-f4283094.webp` | 1280×853 | Ildar Sagdejev (Specious) | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:2008-06-26_Wrought_iron_railing_curls.jpg |
| trabajo-portones | `assets/img/photo-f90435529-960.webp` | 960×720 | Counselman Collection from McClure | CC BY-SA 2.0 | https://commons.wikimedia.org/wiki/File:Wrought_iron_gate_entrance_at_Osgoode_Hall_(4828248674).jpg |
| trabajo-escaleras | `assets/img/photo-f59730741-1280.webp` | 1280×854 | Jinilmarkose | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Steel_steps_img.jpg |
| trabajo-techos | `assets/img/photo-f137674686-960.webp` | 960×720 | Wikideas1 | CC0 | https://commons.wikimedia.org/wiki/File:Standing_seam_metal_roof_aerial.jpg |
| trabajo-parrillas | `assets/img/photo-f133509383-960.webp` | 960×640 | Mary O'Neill | Public domain | https://commons.wikimedia.org/wiki/File:Barbeque_at_Eisenhower_Home_(b6fd151e-543b-4dc3-bbc3-5380e0fdc825).jpg |
| taller | `assets/img/photo-f16376272.webp` | 1280×960 | Wasapl | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:0_typical_smithy_in_finland.JPG |

`assets/img/standins.json` records exactly these eight objects with `{ slot, file, source, licence, url, photographer }`. The eight file paths are distinct.

### Extra encodes required by the controller constraints
- `photos.mjs fetch` refused the 1920 hero (488 KB > 400 KB cap) and printed a 1280 hero. To satisfy the mandatory ≥1920 real-pixel hero without upscaling, I encoded `photo-f100586987-1920.webp` from the 3543×2362 original at WebP q75: **319,690 B**, under the 400 KB hero cap.
- `photos.mjs fetch` kept only a 500 px file for `trabajo-escaleras` (the 960 version exceeded the 250 KB cap). I encoded `photo-f59730741-1280.webp` from the 1920×1280 original at q55: **244,634 B**, under the 250 KB cap.
- `assets/img/credits.json` was updated so both extra files are listed against their photo.

**Handoff:** in Tasks 3–7, use the fetch-printed markup but add `assets/img/photo-f100586987-1920.webp 1920w` to the hero `srcset` (and make it the fallback `src` if the 1920 should be the default). Use `photo-f59730741-1280.webp` for the escaleras slot. The fetch-printed `<picture>` still points at the 1280 hero.

### README
Added the required note: the eight photos are temporary licensed stock, will be replaced by the client's eight own photos, and the site stays non-indexed (`Disallow: /`) until then. Also points to `assets/img/standins.json`.

## TDD evidence

### RED — before implementation
Command: `node --test tests/page.test.mjs`

Result: exit 1, existing 4 tests passed, the two new tests failed:
- `the logo keeps its approved sizes` → `ENOENT ... assets\img\logo-monograma.png`
- `eight stand-ins are recorded with a source and licence` → `ENOENT ... assets\img\standins.json`

### GREEN — after implementation
Command: `node --test tests/page.test.mjs`

Result:
```
ℹ tests 6
ℹ pass 6
ℹ fail 0
```

Re-run after the commit: same 6/6, exit 0.

## Files changed (commit 50c030b)
- `tests/page.test.mjs` — the two brief tests, verbatim.
- `README.md` — stock/non-indexing note.
- `assets/img/logo-monograma.png`, `logo-completo.png`, `favicon-32.png`, `favicon-192.png`, `apple-touch-icon-180.png`, `favicon.ico`
- `assets/img/photo-f100586987-{500,960,1280,1920}.webp`, `photo-f100586987-780x975.webp`
- `assets/img/photo-f64100240-{500,960}.webp`, `photo-f64100240.webp`
- `assets/img/photo-f4283094-{500,960}.webp`, `photo-f4283094.webp`
- `assets/img/photo-f90435529-{500,960}.webp`
- `assets/img/photo-f59730741-{500,1280}.webp`
- `assets/img/photo-f137674686-{500,960}.webp`
- `assets/img/photo-f133509383-{500,960}.webp`
- `assets/img/photo-f16376272-{500,960}.webp`, `photo-f16376272.webp`
- `assets/img/standins.json`, `assets/img/credits.json`

Not committed: the original root PNGs (git-ignored inputs), `docs/`, `skills-lock.json`, `.agents/`, `.taste-skill/`, this report.

## Concerns / decisions to know
1. **Hero subject.** The brief suggested a wrought-iron gate. The gate candidates that met ≥1920 horizontal either had no calm/dark area (Osgoode Hall, bright and busy), a landmark, or a distracting white plastic bag tied to the gate (Beddington). The chosen hero is a real molten-metal pour: 3543×2362 source, 1920 output, no faces, no brands, and a large black calm area across the top for the copy box. It is a stand-in and should be replaced with the client's own forging/gate photo.
2. **Hero source file.** Do not use the printed 1280 hero `src` as the final one; the 1920 file is deliberate and required (see handoff above). Both are under their caps.
3. **Monogram interpretation.** Transparency is outside the circular black badge; the black field inside is part of the original silver-on-black artwork. Removing it would be a colour-key/redraw, which the brief forbids. The 32 px favicon reads as a black disc with silver HL/anvil; the thin outer ring is faint at that size, but the mark is legible.
4. **Stock is foreign/historic in places** (Finnish smithy, Canadian heritage gates, US brick BBQ). That is acceptable for temporary licensed stand-ins and is recorded; all eight must be replaced by the client's photos before indexing.
5. **Apple touch icon** is intentionally opaque black (flattened), unlike the two transparent PNG favicons.

## Self-review
- [x] Exactly the two tests from the brief were added; no other test changes.
- [x] Test file ends at 6/6.
- [x] Monogram is 512×512; favicons are 32/192/180; ICO is 32×32; logo-completo exists.
- [x] Eight stand-in files are distinct, exist, and each has source/licence/URL/photographer.
- [x] Hero output is 1920×1280, not upscaled; no upscaling anywhere.
- [x] All candidates were viewed at 1400 px; faces/brands/landmarks/trash were rejected (e.g. the blacksmith with a visible face, the "Digital Elite"/"ROBRAZE" branded shots, the gate with a plastic bag).
- [x] README states temporary stock, eight client photos, and non-indexing.
- [x] Commit contains only `assets/img`, `tests/page.test.mjs`, and `README.md`; originals and working files remain untracked/ignored.

---

# Fix round 1

Fix commit: a new commit on top of `50c030b` (this report is part of it; do not amend `50c030b`).
Status: DONE.

## Reviewer finding 1 — proportions (critical) — fixed

Re-cropped/re-encoded the five affected stand-ins from their largest Wikimedia Commons originals. Every output is a downscale; no image was upscaled. The 500/960/1280 family for each photo now carries the same ratio, so the later `srcset` cannot reintroduce a wrong shape.

| slot | source | crop | final files | result |
|---|---|---|---|---|
| servicios | 6016×4000 | 5333×4000 at (341,0) | `photo-f64100240.webp` 1280×960; `-960` 960×720; `-500` 500×375 | 4:3 |
| trabajo-portones | 3296×2472 | 3296×1854 at (0,0) | `photo-f90435529-1280.webp` 1280×720; `-960` 960×540; `-500` 500×281 | 16:9, top kept for the gate crest |
| trabajo-escaleras | 1920×1280 | 1920×1080 at (0,100) | `photo-f59730741-1280.webp` 1280×720; `-960` 960×540; `-500` 500×281 | 16:9 |
| trabajo-techos | 4000×3000 | 4000×2250 at (0,375) | `photo-f137674686-1280.webp` 1280×720; `-960` 960×540; `-500` 500×281 | 16:9 |
| trabajo-parrillas | 5086×3391 | 5086×2860 at (0,265) | `photo-f133509383-1280.webp` 1280×720; `-960` 960×540; `-500` 500×281 | 16:9 |

Final 1280 files: portones 203,228 B (q70), escaleras 241,724 B (q65), techos 184,506 B (q80), parrillas 161,412 B (q80), servicios 127,120 B (q80). All are under the 250 KiB non-hero cap. 960 and 500 variants are 30–193 KiB.

Updated:
- `assets/img/standins.json` — the three new 1280 paths (`trabajo-portones`, `trabajo-techos`, `trabajo-parrillas`); servicios and escaleras keep their existing paths (same names, now correct ratio).
- `assets/img/credits.json` — added the new `-1280` files and the `-960` stairs file, and pointed `file` at the 1280 for portones/techos/parrillas/escaleras. All listed files exist.
- `tests/page.test.mjs` — added `webpSize` (parses VP8, VP8L and VP8X headers) and, **inside the existing stand-ins test** (no new test), asserts: hero width 1920; each of the four works is 16:9 within 0.01 and at least 1280 wide; servicios is 4:5 or 4:3.
- Suite remains exactly 6 tests.

### Fix TDD evidence
- RED after adding the assertion, before re-encoding:
  ```
  ✖ eight stand-ins are recorded with a source and licence
    AssertionError: trabajo-portones is 16:9 (960x720)
  ```
  Exit 1.
- GREEN after the re-encodes and JSON update:
  ```
  ℹ tests 6
  ℹ pass 6
  ℹ fail 0
  ```
  Exit 0.
- Hero re-verified: `assets/img/photo-f100586987-1920.webp` is 1920×1280 (3:2), unchanged.

## Reviewer finding 2 — README list (important) — fixed

Added the eight-row table under `### Fotos provisorias` in `README.md`: slot, file, photographer, licence, Commons source link. The existing temporary-stock note and the noindex sentence are unchanged, and no other README claim was changed.

## Deferred minor findings
- Hero remains the molten-metal pour; reviewer accepted it, unchanged.
- Heritage/foreign settings and mixed light remain temporary stock; unchanged except where the ratio fix required a crop.
- Test gap closed by the ratio assertion above.

## Fix self-review
- [x] No new test; suite stays 6.
- [x] No upscaling: all five files are downscales from larger source crops.
- [x] Four works are 1280×720 (16:9); servicios is 1280×960 (4:3); hero remains 1920 wide.
- [x] `index.html`, page copy, `.agents/`, `.taste-skill/`, address, WhatsApp number, noindex/stocks status and the eight unique slots untouched.
- [x] All eight `standins.json` files exist and are distinct; credits metadata matches existing files.
- [x] Full test command: `node --test tests/page.test.mjs` → 6/6 pass, 0 fail.

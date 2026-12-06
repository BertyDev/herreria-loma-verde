---
name: Herrería Loma Verde
description: Near-black steel, warm amber and slab-serif headlines for a metalwork workshop in Escobar.
colors:
  bg: "#0f1115"
  surface: "#1a1d24"
  ink: "#f3f4f6"
  muted: "#9ca3af"
  accent: "#f59e0b"
  action: "#f59e0b"
  action-ink: "#0f1115"
typography:
  display:
    fontFamily: "Zilla Slab, Georgia, serif"
    fontSize: "calc(1.02 * clamp(44px, 3.429vw + 30.63px, 80px))"
    fontWeight: 400
    lineHeight: 1.02
    letterSpacing: "-0.024em"
  headline:
    fontFamily: "Zilla Slab, Georgia, serif"
    fontSize: "clamp(30px, 1.72vw + 23.3px, 48px)"
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: "-0.018em"
  title:
    fontFamily: "Rethink Sans, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Rethink Sans, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Rethink Sans, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.01em"
rounded:
  sm: "8px"
  md: "12px"
  lg: "20px"
  button: "2px"
spacing:
  s-1: "4px"
  s-2: "8px"
  s-3: "12px"
  s-4: "16px"
  s-5: "24px"
  s-6: "32px"
  s-7: "48px"
  s-8: "64px"
  s-9: "96px"
  s-10: "128px"
components:
  button-primary:
    backgroundColor: "{colors.action}"
    textColor: "{colors.action-ink}"
    typography:
      fontFamily: "Rethink Sans, system-ui, sans-serif"
      fontSize: "16px"
      fontWeight: 500
      lineHeight: 1
    rounded: "{rounded.button}"
    padding: "0 24px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "color-mix(in oklab, {colors.action} 86%, {colors.ink})"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography:
      fontFamily: "Rethink Sans, system-ui, sans-serif"
      fontSize: "16px"
      fontWeight: 500
      lineHeight: 1.4
    rounded: "{rounded.button}"
    padding: "0 8px"
    height: "48px"
  button-wide:
    backgroundColor: "{colors.action}"
    textColor: "{colors.action-ink}"
    typography:
      fontFamily: "Zilla Slab, Georgia, serif"
      fontSize: "clamp(22px, 0.95vw + 18px, 32px)"
      fontWeight: 400
      lineHeight: 1
      letterSpacing: "-0.018em"
    rounded: "{rounded.button}"
    padding: "0 48px"
    height: "clamp(64px, 3vw + 40px, 88px)"
    width: "100%"
  nav-link:
    textColor: "{colors.ink}"
    typography:
      fontFamily: "Rethink Sans, system-ui, sans-serif"
      fontSize: "15px"
      fontWeight: 500
      lineHeight: 1
    padding: "0 12px"
    height: "36px"
  service-row:
    textColor: "{colors.ink}"
    typography:
      fontFamily: "Rethink Sans, system-ui, sans-serif"
      fontSize: "16px"
      fontWeight: 500
      lineHeight: 1.55
    padding: "8px 0"
  step-card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
    padding: "32px"
  photo-frame:
    rounded: "{rounded.lg}"
    width: "100%"
  faq-item:
    padding: "20px 0"
  action-bar:
    backgroundColor: "{colors.bg}"
    height: "64px"
---

# Design System: Herrería Loma Verde

## Overview

**Creative North Star: "La fragua nocturna"**

The system is the workshop at night: a near-black room, steel plates catching a thin edge of light, and a small amount of amber heat where the work happens. It should feel matérica, directa y confiable — the visual equivalent of a workshop owner saying "esto se hace así" and showing you the piece. The page is dark not to be moody, but because dark steel makes the photographs, the amber and the white-hot sparks read as evidence of the trade.

Density is generous and deliberate. Each section gets a full screen, a left-aligned statement and then room to breathe; the photography and the few amber marks carry the emotion, while the body copy stays plain and practical. Type is split cleanly: a slab serif for statements, a humanist sans for instructions and interface. Nothing floats for decoration; plates sit on the ground with a hairline and a shallow lift, close enough that you could put a hand on them.

The confirmed anti-references are equally important. This is not a generic construction template, not an agency landing with gradient glass and animated counters, not a noisy hardware store with warning stripes and stencil type, and not a cold editorial gallery that trades the workshop for taste. Craft is shown through the work, not through decoration about the work.

**Key Characteristics:**
- A near-black steel ground with one step of tonal surface for plates and cards.
- Amber used as functional heat, never as paint.
- Zilla Slab for statements and Rethink Sans for instructions.
- One-pixel hairlines and shallow, ambient lift instead of heavy shadows.
- Photography either framed and full, or full-bleed and unscrimmed.
- Square tools (2px) against soft containers (20px).
- One section per screen, with generous top air and a mobile-first finish.
- A WhatsApp action always within reach.

## Colors

A two-temperature palette: cold near-black steel holds everything, and a single warm amber marks where to act. The palette is intentionally small; its discipline is what makes the workshop feel confident.

### Primary
- **Ámbar de fragua** (`colors.accent` / `colors.action`): the heat. Used on primary buttons, step numbers, review stars, the reviewer avatar, the brand line "Hierro que se nota.", the one emphasised word in the Google review, and the focus ring. On hover the amber lightens toward the ink; it never darkens into brown.

### Secondary
- **Acero en sombra** (`colors.surface`): the working surface. Cards, photo frames and inset panels sit one tone above the page ground. It is a plate, not a highlight.

### Neutral
- **Noche de fragua** (`colors.bg`): the page ground, the fixed navigation, the closing CTA's ground and the text color on amber. It is near-black with a slight blue-steel cast, never pure black.
- **Chispa blanca** (`colors.ink`): all headings, body copy, navigation and borders' source color. It is warm-white, not sterile white.
- **Ceniza** (`colors.muted`): supporting metadata, menu column labels, review counts, legal text and small print.
- **Hairlines**: every border and divider is the ink at 11% opacity; interactive or hover edges rise to 20%. The rule is built into the color system: boundaries are thin steel, not gray boxes.

### Named Rules
**The Scarce Heat Rule.** Amber is functional heat, not a brand wash. It appears on actions and small marks; it never fills a section, a heading or a paragraph. If a screen feels warm all over, the amber is being used as paint instead of heat.

**The No-Scrim Rule.** Photographs are never darkened with gradients or scrims. Text either sits on a solid ground plate, outside the photograph, or not at all.

**The Hairline Rule.** Separation comes from 1px hairlines and a single tonal step, not from a second border color or a heavy shadow. The page should read as assembled steel, not as stacked cards.

## Typography

**Display Font:** Zilla Slab (with Georgia, serif)
**Body Font:** Rethink Sans (with system-ui, sans-serif)
**Label Font:** Rethink Sans at label size

**Character:** The pairing is workshop-editorial: Zilla Slab's slab serifs give statements the weight of a painted workshop sign, while Rethink Sans keeps instructions, navigation and body copy plain and current. There are no third and fourth voices. Contrast comes from scale, case and color, not from adding fonts or weights.

### Hierarchy
- **Display** (400, clamp 44–80px scaled 1.02, line-height 1.02, tracking -0.024em): the hero statement only. Maximum 14 characters per line in the photo hero.
- **Headline** (400, clamp 30–48px, line-height 1.1, tracking -0.018em): section headings and the pull quote. The quote uses line-height 1.16 and a maximum width of 960px.
- **Title** (500, 18–20px, line-height 1.4): card titles, FAQ questions, photo-chapter captions and service names. Card headings step up to 560 weight where the card is the main container.
- **Body** (400, 16px, line-height 1.55): all reading copy. Leads are 18–20px; small print is 14px. Measure stays at 62ch for leads and 56–64ch for lists and FAQ answers.
- **Label** (500, 13px, line-height 1.4, tracking 0.01em): menu column labels, review metadata and supporting labels. Muted color, never used for long copy.

### Named Rules
**The One Voice Rule.** One slab, one sans. Zilla Slab is never bolded, never all-caps and never used for interface labels; emphasis comes from size, amber or spacing. Rethink Sans never pretends to be a display face.

**The Statement/Instruction Split.** If it is a statement or a quotation, set it in Zilla Slab. If it is an instruction, a control, a label or a paragraph, set it in Rethink Sans. Mixing the two roles within one line is a bug, not a flourish.

## Layout

The page is a twelve-column grid inside a 1280px container. Side gutters are 80px on desktop, 48px on tablet and 24px on the phone; column gaps are 24px, dropping to 12px on the phone. The container and the grid are the only layout system; there is no second grid, no arbitrary wrapper widths and no floating placement.

Sections default to one screen: `100svh` with 120px top padding and 72px bottom padding on desktop, 96px and 48px on the phone. The fixed navigation is 72px tall (56px on the phone), and the hero is exactly the first screen. List-heavy sections — services and FAQ — and the closing footer may take two screens on the phone, but never on desktop. Headings are left-aligned and separated from their content by the single 48px head gap (32px on the phone). Section headings cap at 760px; leads cap at 60ch.

The recurring split is 5 columns of words and 6 columns of photograph, with the photo starting at column 7. The services list uses the same split with a 7-row list on the left and a tall photo on the right. On the phone, splits become a single column and the photograph moves below the words. The photo hero follows the same logic: on desktop the words sit in a solid ground plate over the full-bleed photo; at 1023px and below the photo becomes a top layer (about 46svh, 56vw and 42svh on the phone) with the words on the ground below it.

The spacing scale is a 4/8 rhythm: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128px. It is used for the 120px section air, the 28–32px card padding, the 16–24px card gaps and the 48px headline gap. Nothing uses a one-off spacing value when a scale step fits.

**The One Section, One Screen Rule.** Desktop sections fit one screen. Only list-heavy sections and the phone closing may take two. If a section needs a third screen on desktop, the content is being over-explained.

**The 390 Test.** The page ships finished at 390px wide. Every section, sticky moment and action bar must remain readable and tappable there before it is considered done.

## Elevation & Depth

This is a floating system on a dark ground, but the float is shallow. Solid plates — cards, frames, the photo hero's text box — sit slightly above the near-black ground. Their separation comes mostly from the one-step surface tone and a 1px hairline; shadow is ambient and almost invisible at rest. Interaction adds the visible lift: a 2px rise, a slightly stronger border and a deeper shadow. There is no glass, no blur, no glow and no neon.

### Shadow Vocabulary
- **Plate at rest** (`box-shadow: inset 0 1px 0 var(--c-hi), 0 1px 2px var(--c-sh)`): cards and framed surfaces. The two custom properties are derived from the card color, so the highlight stays a thin top edge and the shadow stays below the plate.
- **Plate on hover** (`box-shadow: inset 0 1px 0 var(--c-hi), 0 1px 2px rgb(0 0 0 / .06), 0 14px 32px -18px oklch(from var(--card) 0 0 0 / calc(0.75 - l * 0.55))`): only on hoverable cards, paired with `translateY(-2px)` and a border at 16% ink.
- **Navigation and action bar**: no shadow. An opaque ground and a single 1px top or bottom hairline do the work.

### Named Rules
**The Dark Room Rule.** No glow, glass, backdrop blur or neon. Depth is tonal and directional: light comes from above as a 1px edge, not from a halo around the component.

**The Shallow Lift Rule.** Rest is 0–1px of shadow; hover is a 2px rise. Anything that floats higher than 2px is either a photograph or a mistake.

## Shapes

The form language is "square tools, soft containers". Actions are 2px rounded rectangles: primary buttons, the wide closing CTA, navigation focus rings and the phone action bar's button. Containers are 20px rounded plates: cards, photo frames, the hero's text box and the review panel. Internal UI may use the 8px and 12px steps, but the two public silhouettes stay distinct.

Borders are always 1px. Photographs inside frames have no border and no padding; the frame itself is the border. Circles appear only where they mean something: 32px step numbers and the 40px reviewer avatar. There are no pills, no capsule CTAs, no thick outlines and no mixed radii on the same element.

**The Two Radii Rule.** Tools are 2px, containers are 20px. Do not split the difference with an arbitrary 12px button, and do not round a card to a pill.

**The Full-Bleed Exception.** A photograph is either framed as a plate or full-bleed as a layer. It is never both: no framed photo bleeding out of its frame, and no full-bleed photo with an internal hairline.

## Components

### Buttons
- **Shape:** 2px corners, 48px height, 16px Rethink Sans at 500, 24px inline padding. One primary style and one text-link secondary; no third button color.
- **Primary:** Ámbar de fragua ground with Noche de fragua text. On hover the amber mixes 14% toward the ink and the button rises 1px; on press it drops 1px and scales to .985. The arrow is a drawn 12px SVG: only the head moves 3px on hover and focus; the stem is hidden at rest.
- **Secondary:** transparent, ink text, underline, 8px inline padding, no box. Used beside a primary action or as a quiet inline route.
- **Wide CTA:** full-width amber bar, 64–88px tall, Zilla Slab at 22–32px, text left and arrow right. Used once, in the closing section.
- **Focus:** 2px amber outline at 2px offset; the ring appears in full on the first frame, without a transition.

### Navigation
- **Desktop:** fixed, opaque, 72px tall, a single 1px bottom hairline, no blur and no shadow. Monogram 32px, wordmark 22px Zilla Slab at 500 with -0.02em tracking. Links are 15px Rethink Sans at 500 and 36px tall; hover and current states draw a 2px ink underline from the left, with no pill and no fill. The mega menu spans the full width, opens below the bar, uses a 12-column grid, 48px top and 64px bottom padding, 13px muted column labels and 14px muted descriptions.
- **Mobile (≤1023px):** the menu becomes a full-screen sheet under the 56px bar. Links are 20px with 56px rows; the photo panel is hidden; actions sit fixed at the bottom with full-width controls.
- **Logo:** use the supplied PNG monogram and wordmark as-is. Never redraw, recolor or substitute a generic anvil icon.

### Section Headings and Service Rows
- **Section head:** one h2 in Zilla Slab at 400, a 760px maximum, an optional lead in Rethink Sans at 18–20px and 60ch, then the one 48px head gap. No eyebrow, no kicker, no centered heading.
- **Service rows:** seven rows on a single hairline stack. Each row has a 500-weight name and a 16px description capped at 56ch; 8px block padding on the page, 4px in the 640–1023px range. Each row closes with a 1px hairline. The tall photo to the right is a framed plate, not a background.

### Photography and Photo Chapters
- **Frames:** 20px radius, 1px hairline, no internal padding, `object-fit: cover`, and a 1.03 photo zoom on hover (600ms in, 400ms out). A framed photo fills its column height when it sits beside a list.
- **Photo-chapters:** at rest, four chapters sit side by side with 4:5 photos on desktop (16:10 on the phone), 20px text-face captions and hairline separators. In motion, the section holds for two screens while the photos stack; the active caption sits in a solid ground panel at the lower left, with a 14px muted counter and a 28px Zilla Slab title. Photos crossfade in 420ms. Without motion or script, the four chapters remain readable in place.
- **Rule:** never put type directly over a busy photo; use the solid ground plate or the photo's own empty area.

### Cards and Process
- **Card:** Acero en sombra ground, 20px radius, 1px border at 8% ink, 28px padding (32px at 1024px, 20px on the phone), and the plate shadow above. Hover lifts 2px and strengthens the border to 16%.
- **Process cards:** three equal cards with a 32px circular step number outlined in 1px, set in amber, then a 560-weight title and one plain line. On desktop they are 440–500px tall with centered content; on the 1024–1279px range they compress to about 210px and the third card spans six centered columns.

### Quote and Proof
- **Quote:** the actual Google review set in Zilla Slab at 400, 30–48px, line-height 1.16, maximum 960px. At rest each word is the ink at 50%; as the scroll reaches it, the word turns to full ink, and one `<strong>` word turns amber. With reduced motion the full quote is visible at once.
- **Reviewer:** 40px amber circle with a dark initial, 14px name and role, amber stars at 0.14em tracking. The 5.0 statistic is 28–38px Zilla Slab, followed by 14px muted count and a text link. On the phone, a 48px hairline separates the quote from the statistic.

### FAQ
- **Style:** five open items, no accordion, no plus/minus icons. Each item has 20px block padding (16px on the phone), a 1px bottom hairline, a 20px 500-weight question and an answer capped at 64ch.
- **Rule:** answers stay visible. Hiding the workshop's most practical information behind a tap works against the phone-first promise.

### Closing CTA and Footer
- **Closing CTA:** one screen. The heading "Contanos qué necesitás." in Zilla Slab, capped at 20ch, a small muted hours line, then the full-width amber bar at 64–88px with a 22–32px display label and the arrow at the far right. On the phone the CTA is one screen and the link columns take the next.
- **Footer links:** the full PNG logo at 220px, a short display-face lede, four columns (Servicios, Trabajos, Visitanos, Contacto) with 14px muted labels and 14px links, then a 13px muted legal line. Link targets are at least 44px tall on the phone.

### Phone Action Bar
- **Style:** fixed at the bottom under 640px, 64px plus safe-area inset, opaque page ground, 1px top hairline, one 48px amber button. Content pads for it, so it never covers the page.
- **Behavior:** it appears after the hero's CTA scrolls off, and hides (inert, not just invisible) whenever the hero CTA or the same action is already on screen. Without script it stays at the foot and covers nothing.
- **Motion:** color and position only; 240ms slide, no bounce. Reduced motion removes the slide.

### Motion
- State motion is short and mechanical: 150ms in, 120ms out, 90ms press, 200ms menu settle, 240ms action-bar slide, 600ms photo zoom. The hero entrance masks the words and scales the photo from 1.05 over about 1.1s, only when motion is allowed.
- Reduced motion removes transforms and entrance animations; colors still change, moments hold still and all content remains visible. No scroll-jacking, no autoplay carousels and no content that only appears through motion.

## Do's and Don'ts

### Do:
- **Do** use Noche de fragua as the ground and Acero en sombra as the plate; keep the gap between them to one tonal step.
- **Do** keep amber functional and scarce: primary actions, step numbers, stars, the reviewer avatar, the brand line and one quoted word.
- **Do** set statements and quotations in Zilla Slab at 400; set instructions, labels, navigation and body copy in Rethink Sans.
- **Do** keep action controls at 2px and containers at 20px; keep every border at 1px.
- **Do** let photographs be photographs: framed plates or full-bleed layers, never both, and never covered by a scrim.
- **Do** preserve the supplied PNG logo exactly; the monogram, wordmark and sparks are the brand mark, not an icon to reinterpret.
- **Do** write in Spanish rioplatense with tuteo, direct and concrete. Keep "Hierro que se nota." exact.
- **Do** test every section at 390px, with keyboard focus, at 200% zoom and with `prefers-reduced-motion` enabled.
- **Do** keep real business data and real Google review text; if a fact is missing, leave it out instead of inventing it.

### Don't:
- **Don't** turn the page into a generic construction template (blue-gray palette, hard-hat stock photos, badge rows, generic trust logos).
- **Don't** use agency-landing decoration: gradient meshes, glass cards, floating orbs, animated counters, oversized pill buttons.
- **Don't** use hardware-store noise: yellow-black warning stripes, stencil type, industrial clip-art or sale badges.
- **Don't** drift into cold editorial minimalism: no luxury-gallery emptiness that hides the workshop, the people or the work.
- **Don't** fill a section or a headline with amber, and don't let two equally loud primary actions compete in one composition.
- **Don't** bold Zilla Slab, all-cap it, or add a third display face.
- **Don't** use gradients, scrims, glass, blur or glow behind type.
- **Don't** use pill-shaped CTAs, capsule chips or mixed radii on one element.
- **Don't** add a contact form, prices, deadlines, guarantees, years of experience, a team section or invented reviews; the conversion is WhatsApp and `tel:`.
- **Don't** index the site or present stock photography as the workshop's own work while the eight stand-ins are still in place.

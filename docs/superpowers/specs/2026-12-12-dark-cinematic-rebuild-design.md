# Dark cinematic rebuild

## Intent
The client pointed at the Insta360 X6 product page and an Awwwards-listed 3D
agency site and asked for that level of polish. Both share one recipe: a
near-black canvas, one large headline per screen, a product scene that fills
the viewport, a sticky chapter navigator and choreographed scroll. Elixir's
site moves to that recipe site-wide, keeping its own voice (Archivo with the
width axis, amber beacon as the single accent, plain copy about doors,
attendance and gates).

## Goals
- Home page is a product theatre: hero, sticky chapter nav, the existing
  pinned 3D site tour, four pinned feature chapters (attendance, access,
  entrances, cameras) with stat callouts, solutions grid, featured models,
  process, closing call to action.
- One motion system everywhere: smooth scroll, headline and block reveals,
  counters, page transitions, hover choreography. Reduced motion respected.
- Every page reads as the same dark site: header, footer, cards, tables,
  forms, product gallery, 3D viewers.

## Non-goals
- No video assets (none exist); full-screen visuals come from the 3D scenes.
- No custom cursor, no horizontal-scroll sections, no gradient decoration.
- No backend; static export to GitHub Pages stays the deployment.

## Approaches considered
1. Dark cinematic rebuild site-wide (chosen): closest to the references.
2. Keep the light look and add only the motion layer: faster, never feels
   like the references because the canvas stays grey and card-based.
3. Dark home page only: light inner pages would feel like a second site.

## Design tokens
- Canvas `ink` #07090d, raised `ink-2` #0e1218, card `ink-3` #151a22.
- Text `mist` #eef1f5, secondary `mist-2` #9aa5b4, hairline white 9%.
- Accent `beacon` #f5a623 (buttons, active states, links on hover).
  `granted` green only for status LEDs. Photo panel `photo` #f4f5f7
  because the supplier cutouts have white backgrounds.
- Type: Archivo, width 112 for display, sizes from clamp(44px, 7.5vw, 112px)
  on the hero down to 15px body. Left-aligned hero; centred chapter titles.

## Structure (home)
Hero (100svh, 3D entrance scene behind headline) → chapter nav (sticky under
header, numbered) → site tour (pinned 3D, existing) → feature chapters, each
min-height 100vh with the product viewer pinned and two copy beats → "Built
for your kind of site" tiles → "The models we install most" cards →
"Supplied, installed, supported" → four-step process → closing CTA.

## Left to the builder
Exact spacing, chapter copy, stat selection (taken from the official spec
sheets already in `src/data/product-media.json`), viewer camera framing.

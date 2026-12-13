# Elixir Electronics website

Marketing and catalogue site for Elixir Electronics, Coimbatore: authorised
partner for ZKTeco and eSSL biometric attendance, access control, entrance
control, CCTV, smart locks and security inspection systems.

Built with Next.js 16, React Three Fiber, GSAP and Lenis. The home page is a
light landing page (no WebGL): who we are, the ranges we install, site types,
featured models and how we work, with a way into `/experience`, a
scroll-driven product exhibition (`src/components/exhibit`). Four products
take the stage in turn on a studio turntable: the ZKTeco 4 MP dome camera,
the eSSL X990 fingerprint terminal, the eSSL KR500E RFID reader and an
unbranded, labelled-as-illustrative photoelectric smoke detector. Each one
is revealed, turned, opened up with leader-line labels, shown doing its
job (zoom and infrared, how an optical sensor images a fingerprint, how a
card is powered and read, how smoke scatters light onto a sensor) and
closed with benefits, uses and the data-sheet specifications
(`src/components/exhibit/data.ts`, sourced from zkteco.in and
esslsecurity.com; nothing is estimated). Scroll moves one progress value
and every pose and animation is a pure function of it, so scrolling back
replays the same frames in reverse. Visitors can drag to turn a product,
click it or use the buttons to run a demo. Sound (Howler) is off until the
visitor turns it on. Models are built in code from official photos and
dimensions (no manufacturer CAD); the poster image is a render of the first
frame.
Category pages use the manufacturers' product cut-outs on a lit stage; product
pages keep an optional 3D view.
Every page leads to a WhatsApp enquiry or the quote list. Design tokens and the motion system (smooth scroll, reveals,
counters, page entrance) live in `src/app/globals.css` and
`src/components/motion`; the design brief is in `docs/superpowers/specs`.

## Look and theme

- Type: Sora (self-hosted through `@fontsource-variable/sora`, no font request at runtime).
- Headlines (`h1`/`h2` with `.display`) carry a bronze, amber and teal gradient; body text stays plain. Split headlines give each word its own slice of one gradient, so the sweep stays continuous while words animate.
- Light and dark modes: the switch in the header starts from the visitor's system setting and remembers their choice in `localStorage` (`elixir-theme`). A small script in `<head>` sets `data-theme` before first paint. Light colours are token overrides in `globals.css` under `:root[data-theme="light"]`; `text-white` there means "strongest foreground" and flips with the theme.

## Run locally

Needs Node 20+ and pnpm.

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000.

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm dev` | Development server |
| `pnpm build` | Production build (server mode, for Vercel and similar) |
| `pnpm export` | Static HTML export to `out/` |
| `scripts/host-safe-export.sh` | Turns `out/` into `preview/` for static hosts that reserve underscore paths |
| `pnpm typecheck` | TypeScript check |
| `pnpm lint` | ESLint |

## Deploy

The site has no backend. Any Next.js host works; Vercel needs no settings
beyond the repository. Static hosts take the `pnpm export` output.

## Before launch

Placeholders live in `src/lib/site.ts`: WhatsApp number, phone, email and
domain. Product pages show the manufacturer's own photos and specifications
from `src/data/product-media.json` (collected from zkteco.in and
esslsecurity.com, images in `public/products`). Where a catalogue model has
been superseded, the page names the current model supplied; the eSSL 16-channel
NVR has no supplier photo yet. Fallback specifications in `src/data/catalog.ts`
are indicative. The 3D models are stylised illustrations, not manufacturer CAD.
Confirm photo usage rights with the suppliers before launch.

## Where things are

- `src/app` pages and routes
- `src/components/exhibit` the product exhibition (data, timeline, products, stage, sound)
- `src/components/three` product-page 3D viewer and device models
- `src/components/site` header, footer, cards, chapters, enquiry list
- `src/components/motion` smooth scroll, reveals, counters
- `src/data/catalog.ts` categories, products and solutions
- `src/data/product-media.json` official photos, specs and source links per product
- `src/data/stage.json` trimmed transparent cut-outs used on the product stages
- `docs/research.md` the research brief this build follows

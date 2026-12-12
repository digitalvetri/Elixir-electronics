# Elixir Electronics website

Marketing and catalogue site for Elixir Electronics, Coimbatore: authorised
partner for ZKTeco and eSSL biometric attendance, access control, entrance
control, CCTV, smart locks and security inspection systems.

Built with Next.js 16, React Three Fiber, GSAP and Lenis. The site is a dark
product theatre: the home page opens on a 3D entrance, runs through a
scroll-driven tour of a secured site and four pinned feature chapters with the
manufacturers' headline figures, and every page leads to a WhatsApp enquiry or
the quote list. Design tokens and the motion system (smooth scroll, reveals,
counters, page entrance) live in `src/app/globals.css` and
`src/components/motion`; the design brief is in `docs/superpowers/specs`.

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
- `src/components/three` 3D scenes and device models
- `src/components/site` header, footer, cards, chapters, enquiry list
- `src/components/motion` smooth scroll, reveals, counters, chapter navigator
- `src/data/catalog.ts` categories, products and solutions
- `src/data/product-media.json` official photos, specs and source links per product
- `docs/research.md` the research brief this build follows

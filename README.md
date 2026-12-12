# Elixir Electronics website

Marketing and catalogue site for Elixir Electronics, Coimbatore: authorised
partner for ZKTeco and eSSL biometric attendance, access control, entrance
control, CCTV, smart locks and security inspection systems.

Built with Next.js 16, React Three Fiber and GSAP. Every product line has a
procedural 3D model, the home page has a scroll-driven 3D tour of a secured
site, and every page leads to a WhatsApp enquiry or the quote list.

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
domain. Product specifications in `src/data/catalog.ts` are indicative and
must be confirmed against the current ZKTeco and eSSL catalogues. The 3D
models are stylised illustrations, not manufacturer CAD.

## Where things are

- `src/app` pages and routes
- `src/components/three` 3D scenes and device models
- `src/components/site` header, footer, cards, enquiry list
- `src/data/catalog.ts` categories, products and solutions
- `docs/research.md` the research brief this build follows

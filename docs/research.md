# Elixir Electronics — 3D Website Research

**Prepared by:** DigitalVetri · **Date:** 11 Dec 2026 · **Status:** Research / pre-design

Reference suppliers: [ZKTeco India](https://zkteco.in/product_center) · [eSSL Security](https://esslsecurity.com/)

> **Note on sources.** The two supplier sites could not be opened directly from this research environment (its network allowlist blocks `zkteco.in` and `esslsecurity.com`). Everything below about them comes from search-engine indexes of those sites, their product PDFs, and dealer catalogues. Before design starts, a human should walk both sites once and confirm the category tree in section 3.

---

## 1. Executive summary

Elixir Electronics (Coimbatore, est. 2005) is a supplier, retailer and installer of security systems, selling the ZKTeco and eSSL ranges: biometric attendance, access control, CCTV, entrance control (turnstiles, boom barriers), smart locks, security inspection and the attendance/payroll software that goes with them. Today its online presence is essentially IndiaMART listings.

The goal is a "wonderful 3D website". The research conclusion is:

1. **Build it as a 3D-led marketing site on top of a conventional, fast, indexable product catalogue.** The 3D is the experience layer; the catalogue, enquiry flow and WhatsApp automation are what actually produce leads. If the catalogue is weak, the 3D will impress and not convert.
2. **Recommended stack: Next.js + React Three Fiber (Three.js) + GSAP ScrollTrigger, models in glTF/GLB, deployed on Vercel.** Three realistic approaches are compared in section 5; this one gives the best balance of wow-factor, control, performance and cost, and it matches the stack DigitalVetri already uses in SalesOS.
3. **The signature idea: a "Secure Building" walkthrough.** One continuous 3D scene of an office or factory, scrolled or clicked through zone by zone: gate → boom barrier and LPR camera; lobby → turnstile and face terminal; office door → access controller; server room → smart lock; everywhere → CCTV. Each hotspot opens the real product with its specs and an enquiry button. This maps the whole supplier catalogue to places a buyer already understands.
4. **3D assets are the biggest schedule risk, not code.** Plan the asset pipeline (section 6) first: ask both suppliers for CAD/3D files, fall back to AI image-to-3D plus Blender clean-up, compress everything with Draco and KTX2.
5. **Performance discipline is non-negotiable in India's mobile market.** Lazy-load every canvas, cap pixel ratio on phones, ship a static fallback, and keep the hero's text and call-to-action in HTML so Core Web Vitals stay green (section 7).

A realistic delivery is 10 to 14 weeks in four phases (section 10).

---

## 2. About the client

| Item | Finding | Source |
|---|---|---|
| Company | Elixir Electronics, No. 89-A, Nava India Road, Avarampalyam, Coimbatore 641006 | IndiaMART profile |
| Founded | 2005 (IndiaMART); a Kompass entry shows a 1995 company registration, so confirm with the client | IndiaMART, Kompass |
| Business type | Supplier, exporter, retailer, trader and installer of security systems (not a manufacturer) | IndiaMART |
| Current catalogue online | CCTV packages (factory, office, police station, bus terminal, forest), HD and wireless cameras, fingerprint and face attendance systems, biometric access control, CCTV accessories and installation | IndiaMART listings |
| Buyers | Factories, offices, colleges, government bodies, builders, SMEs in Tamil Nadu and wider South India | Inferred from listings |

**What this means for the site:** the audience is B2B and local-first. A buyer typically wants (a) to see that the brands are genuine, (b) to find a device for their use case fast, (c) to get a price or site visit via WhatsApp or phone. The 3D must shorten that path, never lengthen it.

---

## 3. Reference site analysis

### 3.1 ZKTeco India (zkteco.in)

Catalogue structure as indexed (the site's own groupings vary slightly between page versions):

- **Time Attendance** — Visible Light (face) series, Fingerprint attendance, Face attendance, Hybrid biometric, Palm
- **Access Control** — Standalone devices, Readers, Control panels (biometric and RFID), Multi-door controllers (InBio family), Elevator control (global site only)
- **Entrance Control** — Pedestrian: tripod turnstiles, swing barriers, flap barriers (e.g. FBL5000), full-height turnstiles. Vehicle: boom barriers (e.g. BG300), parking management, LPR cameras
- **Security Inspection** — X-ray baggage scanners, walk-through metal detectors, hand-held metal detectors
- **Smart Door Locks** — Bluetooth, hybrid biometric, face, hotel, cabinet locks, padlocks
- **Video Surveillance** — IP and analog HD cameras, NVRs
- **Software** — ZKTime.Net 3.0, Easy TimePro, ZKBio Security, cloud attendance
- **Tools** — a product comparison page (`/comparison`), a visible-light series landing page

Strengths: broad, clearly grouped catalogue; comparison tool; per-model spec pages. Weaknesses as a buyer site: corporate and dense, little guidance by use case, no obvious enquiry or chat path, images are flat cut-outs.

### 3.2 eSSL Security (esslsecurity.com)

eSSL is a Bengaluru-based brand (operating since 2002) whose hardware largely overlaps ZKTeco's, plus its own software.

- **Fingerprint attendance / access** — X990, iClock 990, SF100, K90 Pro, K21 Pro, P160 (palm + fingerprint)
- **Face attendance / access** — AiFace series (Uranus, Neptune, Orcus), SFace900, uFace301, EyeFace-99 (face + iris)
- **Access control** — InBio controllers, RFID readers, door controllers
- **Entrance control** — flap barriers, boom barriers, TK-series turnstiles, LPR 100 plate reader
- **Smart locks and safes** — TL400B, hotel locks, SAFE-101/201/301
- **CCTV** — cameras, DVRs, video door phones
- **Software** — eTimeTrackLite (desktop and web; attendance, shifts, payroll), eTime Track

Strengths: product pages carry hard specs (user capacity, transaction storage, interfaces) and downloadable PDFs under `media.esslsecurity.com`. Weaknesses: the site is a spec library, not a sales journey; no solution framing.

### 3.3 Takeaways for Elixir

- Both suppliers organise by **technology**. Elixir should organise by **buyer problem first, technology second**: "Attendance for a 200-person factory", "Secure a college campus", "Gated parking for an apartment". The 3D walkthrough is the natural vehicle for this.
- Reuse the suppliers' **spec fields** so product pages feel authoritative (capacities, interfaces, verification modes, software compatibility).
- Add what both lack: **WhatsApp and call CTAs on every product**, a **quote cart**, **"authorised partner" trust signals**, installation and AMC services, and case studies.
- Steal the good parts: ZKTeco's **comparison tool**, eSSL's **datasheet downloads**.

---

## 4. Proposed product taxonomy for Elixir

One unified tree covering both brands, with a brand filter rather than brand-first navigation.

1. **Time & Attendance** — Face · Fingerprint · Palm · Hybrid · Cloud/mobile attendance
2. **Access Control** — Standalone terminals · Readers · Door controllers (single, 2-door, 4-door) · Elevator control · Exit buttons, locks and accessories
3. **Entrance Control** — Tripod turnstiles · Flap barriers · Swing barriers · Full-height turnstiles · Boom barriers · Parking and LPR
4. **Video Surveillance** — IP cameras · Analog HD · NVR/DVR · Video door phones · Packages by site type
5. **Smart Locks** — Residential · Hotel · Cabinet and safe
6. **Security Inspection** — Walk-through metal detectors · Hand-held detectors · X-ray baggage scanners
7. **Software** — eTimeTrackLite · ZKTime.Net · ZKBio · Payroll and HR integrations
8. **Services** — Site survey · Installation · AMC · Integration with HRMS and payroll

Each product record: brand, model, category, verification modes, capacities, interfaces, IP rating, software compatibility, datasheet PDF, gallery, 3D model (optional), related products, use-case tags.

---

## 5. What "3D website" can mean, and how to build it

### 5.1 Three levels of ambition

| Level | What the visitor sees | Effort | Risk |
|---|---|---|---|
| **L1 — 3D accents** | A 3D hero object, product spin viewers on key devices, subtle depth and parallax | Low | Low |
| **L2 — Scroll-driven 3D story** | Apple-style: the device assembles or rotates as you scroll; sections pin and animate; one 3D scene per product line | Medium | Medium |
| **L3 — Immersive showroom** | A continuous 3D building you move through, with hotspots that open products | High | High on mobile and SEO |

Recommendation: **L2 as the baseline, with the L3 "Secure Building" as the homepage centrepiece only**, built as a guided scroll (not free-roam) so it stays controllable on phones.

### 5.2 Approaches compared

**Approach A — Custom code: Next.js + React Three Fiber + drei + GSAP ScrollTrigger (recommended)**

- Three.js rendered through React components; drei supplies loaders, camera controls, environment lighting and scroll helpers; GSAP drives scroll-pinned timelines.
- Pros: total control over look and performance; no vendor lock-in or watermarks; same React/Next/Tailwind stack as SalesOS, so one team can maintain both; proven pattern in award-winning sites (Oryzo, Cartier Watches & Wonders, Shopify Editions, the open-source Adidas and iPhone 15 recreations).
- Cons: needs a developer comfortable with Three.js and a 3D artist for assets; more upfront engineering than Spline.
- Cost profile: higher build, low running cost (open source).

**Approach B — Designer-led: Spline scenes embedded in Next.js**

- Scenes are authored visually in Spline and exported as a React component or web component.
- Pros: fastest path to a good-looking hero; designers iterate without code; interactions (hover, click, scroll) are built-in.
- Cons: paid seats (roughly US$12 to 25 per seat per month in 2026; free tier watermarks exports); heavier runtime than a tuned Three.js scene; limited control over loading, compression and fallbacks; iOS Safari height gotchas; harder to bind scene state to real product data.
- Best when the budget is small or the deadline is under six weeks.

**Approach C — Low-risk: Google `<model-viewer>` + 2D motion (Framer Motion/GSAP)**

- Each product gets an interactive GLB viewer with AR on mobile; the rest of the site is a polished 2D motion site.
- Pros: tiny engineering risk, excellent SEO and performance, AR "see it on your wall" is genuinely useful for cameras and terminals.
- Cons: not a "wonderful 3D website"; no connected scene or storytelling.
- Good as the fallback layer inside Approach A, and the right choice if the client later wants to cut scope.

**Also considered and dropped:** Needle Engine (Unity/Blender-to-web; excellent but overkill and another licence), Unity/Unreal WebGL exports (too heavy for a marketing site), WebGPU-only renderers (browser support still uneven in late 2026; keep as an optional upgrade path inside Three.js).

### 5.3 Recommended architecture

```
Next.js (App Router, TypeScript, Tailwind)
├── Marketing pages (SSR/SSG, SEO-indexable HTML)
│   ├── Home: "Secure Building" guided 3D scroll (R3F, lazy-loaded)
│   ├── Solutions by use case (factory, office, campus, apartment, retail, hospital)
│   ├── Products: category → listing → detail (spec table, PDF, 3D viewer, enquire)
│   ├── Compare, Services, Case studies, About, Contact / dealer map
├── 3D layer
│   ├── @react-three/fiber + @react-three/drei + three
│   ├── GSAP ScrollTrigger timelines, Lenis smooth scroll
│   ├── GLB assets (Draco mesh + KTX2 textures), served from CDN
│   └── <model-viewer> fallback for product pages and AR
├── Content: headless CMS (Sanity or Payload) or MDX in repo for v1
├── Lead capture: enquiry forms, quote cart → webhook → SalesOS/CRM, WhatsApp Business API
└── Hosting: Vercel (edge CDN), images via next/image, analytics via GA4 + Meta pixel
```

---

## 6. 3D asset pipeline (the real critical path)

Where the models come from, in order of preference:

1. **Ask the suppliers.** ZKTeco and eSSL will have CAD or marketing renders for flagship devices; authorised partners can usually obtain STEP files or 3D renders. Even two or three hero devices (a face terminal, a flap barrier, a boom barrier, a dome camera) are enough for the walkthrough.
2. **AI image-to-3D for the long tail.** Tools such as Tripo, Meshy and Rodin turn one or a few product photos into a textured GLB in minutes. Quality is "plausible", not exact: fine for a spinning viewer on a listing page, not for a 10-second hero close-up. Rodin is often cited for product shots; Tripo and Meshy export GLB/USDZ directly.
3. **Blender modelling from photos and datasheet dimensions.** 4 to 8 hours per device for a clean, accurate hero asset. Best for the 4 to 6 devices that appear in the signature scene.
4. **Photogrammetry.** Accurate but slow (30 to 200 photos, hours of processing, dense meshes that need retopology). Only worth it for a device with complex organic shape, which these products are not.

Optimisation rules for every asset:

- Export glTF/GLB; run through `gltf-transform` to apply **Draco** (mesh) and **KTX2/Basis** (texture) compression, dedupe, prune, and resize textures to 1024 px (2048 px only for the hero).
- Budgets: hero scene under 100k triangles and under 3 MB total on mobile; each product viewer under 1.5 MB; lazy-load everything below the fold.
- Bake lighting where possible; use one HDRI environment for consistent brand look.

---

## 7. Performance, SEO and accessibility

Three.js sites fail Lighthouse for predictable reasons and all of them are avoidable:

- **Keep the hero text and CTA in HTML, not in the canvas**, so the Largest Contentful Paint element is text, not a 600 KB-plus 3D bundle. Defer the 3D bundle with dynamic import after first paint.
- **Create the renderer only when a canvas scrolls into view** and pause the render loop off-screen. Lazy-loading 3D assets has taken real sites from Lighthouse 30 to 90.
- **Cap devicePixelRatio to 1 on phones**, reduce shadow maps, disable post-processing on low-end GPUs (detect with drei's `PerformanceMonitor`).
- **Static fallback**: a poster image or video for `prefers-reduced-motion`, no WebGL, or save-data connections. India's mobile mix makes this mandatory, not optional.
- **SEO**: every product and solution page is server-rendered HTML with structured data (Product, Organization, LocalBusiness, FAQ). The 3D never carries content that Google needs to read.
- **Accessibility**: keyboard-reachable hotspots, ARIA labels on 3D controls, text alternatives for every scene.
- **Measure**: Core Web Vitals at p75 on mobile, tested on a mid-range Android, before launch.

---

## 8. Lead generation and automation (the DigitalVetri layer)

This is where the site pays for itself:

- **WhatsApp-first CTAs** on every product and solution page, pre-filled with the model name; WhatsApp Business API flow that qualifies the lead (site type, headcount, number of doors) and books a site visit.
- **Quote cart**: add devices and services, request a quotation; the request lands in SalesOS/CRM as an order enquiry with the product list attached.
- **AI agent** on the site that answers "which device suits a 150-person office with two entrances" from the product database and hands off to a human.
- **Dealer/area coverage map** for Coimbatore and Tamil Nadu districts; click-to-call.
- **Automations**: new lead → WhatsApp acknowledgement → assigned sales rep → follow-up sequence; datasheet download → nurture email.
- **Trust layer**: authorised-partner badges, GST details, installation photos, Google reviews feed, case studies by industry.

---

## 9. Signature 3D concepts

1. **"Secure Building" guided walkthrough (homepage).** Isometric or cinematic camera glides from the gate to the server room as the user scrolls; each stop lights up the relevant device, with a card: product name, one-line benefit, "View" and "Enquire on WhatsApp". Mobile gets the same path in fewer stops.
2. **Face-recognition hero.** A stylised face terminal; a light sweep "recognises" a mesh face and the door unlocks. Sets the tone in three seconds.
3. **Exploded view on product pages.** Flagship devices split into sensor, screen, board and housing with annotations (fingerprint sensor type, camera, relay).
4. **Turnstile and boom barrier that work.** Click to open; show lane throughput figures.
5. **CCTV coverage planner (phase 2).** Drag cameras onto a simple floor plan and see field-of-view cones; results feed into the enquiry.
6. **AR view** via `<model-viewer>`: place a camera or terminal on a real wall from a phone.

---

## 10. Phased plan

| Phase | Weeks | Deliverables |
|---|---|---|
| **0. Discovery & content** | 1–2 | Confirm taxonomy with client; collect product list, prices, PDFs; request 3D/CAD from suppliers; brand kit; sitemap; wireframes |
| **1. Catalogue & lead engine** | 3–5 | Next.js site, CMS, product pages with spec tables and `<model-viewer>`, WhatsApp and quote flows, SalesOS/CRM webhook, SEO baseline. Launchable on its own |
| **2. 3D asset production** | 3–7 (parallel) | 4–6 hero devices modelled or cleaned in Blender; long-tail devices via AI image-to-3D; compression pipeline |
| **3. Signature 3D experiences** | 6–10 | Secure Building scroll scene, face-recognition hero, exploded views, performance tuning, fallbacks |
| **4. Polish, QA, launch** | 11–12 | Device testing (mid-range Android first), Core Web Vitals, accessibility, analytics, content load, launch and training |

Buffer two weeks for supplier asset delays. Team: one full-stack Next.js developer with Three.js experience, one 3D artist (part-time), one designer, one content/SEO writer, DigitalVetri automation setup.

---

## 11. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Supplier 3D files unavailable | Blender hero set plus AI-generated long tail; budget the artist time up front |
| 3D kills mobile performance and SEO | Phase 1 launches without it; 3D is additive and lazy-loaded; static fallbacks |
| Catalogue too large to keep current | Start with 40 to 60 best-selling SKUs; CMS with brand/category filters; monthly review |
| Brand or trademark use | Use supplier logos and images only within authorised-partner terms; get written permission |
| Scope creep into a configurator or full e-commerce | Keep v1 to enquiry and quote; online payment is a later phase |
| Pricing display | B2B pricing varies; show "request quote" by default with optional MRP toggle |

---

## 12. Open questions for the client

1. What should a visitor do first: enquire on WhatsApp, request a site visit, or browse and self-qualify?
2. Which 8 to 10 products make most of the revenue today? These become the 3D hero set.
3. Is Elixir an authorised partner of both brands, and can it use their logos and imagery?
4. Are there other brands in the mix (Hikvision, CP Plus, Dahua) that the taxonomy must accommodate?
5. Which cities and districts does Elixir serve for installation and AMC?
6. Is there existing branding (logo, colours) or does the site set the brand?
7. Should prices appear at all?
8. Preferred languages: English only, or English plus Tamil?

---

## 13. Sources

Supplier sites (indexed): [zkteco.in](https://www.zkteco.in/), [ZKTeco product categories](https://www.zkteco.in/product_category), [ZKTeco comparison tool](https://www.zkteco.in/comparison), [eSSL X990](https://esslsecurity.com/fingerprint/x990), [eSSL iClock 990](https://esslsecurity.com/fingerprint/iclock990), [eSSL AiFace Neptune](https://esslsecurity.com/face/aiface-neptune), [eSSL P160](https://esslsecurity.com/fingerprint/p160), [ZKTeco India partner listing](https://telescoped.com/company/zkteco-india), [eSSL Bengaluru dealer](https://www.esslbengaluru.in/)

Client: [Elixir Electronics on IndiaMART](https://m.indiamart.com/elixir-electronics/profile.html), [Kompass entry](https://in.kompass.com/c/elixir-electronics/in805455/)

3D web references: [8 best Three.js websites of 2026](https://www.utsubo.com/blog/best-threejs-websites-2026), [Awwwards product category](https://www.awwwards.com/inspiration_search/winner_category_product/), [React Three Fiber vs Three.js (2026)](https://appscale.blog/en/blog/react-three-fiber-vs-threejs-declarative-vs-imperative-3d-2026), [Needle vs R3F vs Spline](https://cloud.needle.tools/compare/needle-vs-r3f-vs-spline), [Spline pricing](https://www.spline.design/pricing), [Adidas 3D landing page (Next.js + R3F + GSAP)](https://raw.githubusercontent.com/Ali-Sanati/awwwards-adidas/main/README.md), [iPhone 15 Pro recreation (Three.js + GSAP)](https://github.com/adrianhajdin/iphone), [Scroll animations with R3F and GSAP](https://dev.to/wawasensei/scroll-animations-with-react-three-fiber-and-gsap-273j), [3D configurator with R3F](https://dev.to/wawasensei/creating-a-3d-table-configurator-with-react-three-fiber-1dl2), [Google: interactive 3D on the web](https://web.dev/case-studies/3d-on-the-web)

Assets: [Photogrammetry vs AI 3D (2026)](https://hyper3d.ai/blog/photogrammetry-vs-ai-3d), [Best AI 3D model generators 2026](https://all3dp.com/2/ai-generated-3d-model-best-tools/), [Tripo on accuracy vs photogrammetry](https://www.tripo3d.ai/blog/explore/ai-3d-generator-accuracy-versus-photogrammetry)

Performance and SEO: [WebGL and Three.js SEO guide (2026)](https://www.utsubo.com/blog/webgl-three-js-site-seo-rankable-guide), [Core Web Vitals for animation-heavy sites](https://www.hontran.dev/blog/core-web-vitals-for-animation-heavy-sites), [Lazy-loading Spline assets: Lighthouse 30 to 90](https://dev.to/tolumen/optimizing-web-performance-how-lazy-loading-spline-assets-took-our-build-from-30-to-90-in-4ne2), [Core Web Vitals checklist 2026](https://www.corewebvitals.io/core-web-vitals/ultimate-checklist), [Lazy-loading textures in 3D configurators](https://www.tripo3d.ai/e-commerce/lazy-loading-heavy-textures-3d-configurator)

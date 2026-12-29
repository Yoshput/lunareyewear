# Lunar Eyewear â€” Unified Web Application & Design Lab

Lunar Eyewear Tegal (`Optik Aesthtetic & Termurah di Tegal`) unified web application combining the selected Quiet Atelier bilingual landing page (`/`), interactive Design Lab (`/design-lab`), and the migrated Next.js platform (`/try-on`, `/photobooth`, `/katalog`, `/softlens`, `/marketplace`, `/cabang`, `/blog`, `/admin`).

Final palette per owner: electric blue `#1769FF`, cool gray/silver `#AAB2BF`, restrained orange `#FF873D`, cloud white `#F7F9FC`, and deep navy `#0B1B35`.

## Quick Start (Unified Single Command)

Install dependencies (root + platform):

```sh
npm install
npm --prefix platform install
```

Run the unified development server (starts both the Lunar landing and the full Next.js platform behind one origin on port `5174`):

```sh
npm run dev
```

Open:
- Landing: `http://localhost:5174/`
- Virtual AR Try-On: `http://localhost:5174/try-on`
- Lunar Photobooth: `http://localhost:5174/photobooth`
- Admin CMS: `http://localhost:5174/admin`
- Design Lab (all 5 concepts): `http://localhost:5174/design-lab`

Production build & run (single unified server on port `5174`):

```sh
npm run build
npm start
```

## Isolated Local Data & Admin CMS

- All local platform data (`ISY_DATA_DIR`) and uploaded media (`LUNAR_MEDIA_DIR`) live under `.lunar-data/` (gitignored) and are strictly blocked from static file access in both Vite (`vite.config.ts`) and Express (`server/start.mjs`).
- Admin credentials for local bootstrap are configured via `platform/.env.local` (`INITIAL_ADMIN_EMAIL` and `INITIAL_ADMIN_PASSWORD`). Never commit `.env*` or `.lunar-data/`.
- Uploaded admin media and local photobooth photos are stored in `.lunar-data/platform-media` and served safely through `/api/media/*` and `/api/photo` with path-traversal protection and extension allowlists.
- `platform/eslint.config.mjs` registers `@next/eslint-plugin-next` and keeps correctness rules (`@next/next/*`, `react-hooks/rules-of-hooks`, `no-useless-escape`, non-catch `no-empty`) enforced as errors while scoping the imported legacy backlog (`no-unused-vars`, `no-explicit-any`) to warnings so `npm run build` and `npm run lint` remain auditable without deleting routes.

## Verification Commands

```sh
npm run lint
npm run typecheck
npm run build
npm test
```

Browser tests require installed Google Chrome and the development server at 127.0.0.1:5173. The test suite checks 360, 390, 768 and 1440 px, plus switching/history, mobile preview, navigation, filters, saved products, dialogs, booking and missing images. Deployment needs SPA fallback to index.html for `/design-lab`; `vercel.json` includes it.

## Concept comparison

| Concept | Composition | Best fit |
| --- | --- | --- |
| 01 Quiet Atelier | Wide editorial headline, floating product, generous neutral space, balanced collection pairs | Recommended: timeless premium optical boutique |
| 02 Sculptural Gallery | Vertical type, offset display plinth, staggered products, story before collection | An art-led, architectural identity |
| 03 Electric Signature | Split hero, blue orbital graphic, signature strip, products first | Stronger brand recognition and modern energy |
| 04 Editorial Boutique | Magazine masthead, original campaign portrait, inset product, staggered editorial collection | Fashion-led seasonal campaigns |
| 05 Lunar Horizon | Centered panoramic hero, atmospheric blue/silver, arched collection images, progressive motion | A softer, immersive brand experience |

Recommendation: **Quiet Atelier** balances quiet luxury, legibility and practical retail navigation. It gives the product room to lead without requiring constant campaign production. Electric Signature is the strongest alternative if blue brand recognition is the priority.

## Included

- Five independently composed concept components and separate scoped concept styles.
- Shared navigation, collections, product filtering, save state, detail previews, story, eye-care journey, booking CTA, location, contact and footer.
- URL-addressable concepts: `/design-lab?concept=editorial-boutique`, browser back/forward.
- Focus view, real 390px iframe viewport preview, mobile menus and gallery return.
- Native modal dialogs with keyboard trapping, Escape, backdrop closing, focus restoration and scroll lock.
- Front-end booking validation, local-date minimum, clearly labeled sample times and confirmation.
- Map search, official supplied Instagram URL, WhatsApp message preparation with clipboard feedback.
- Reduced-motion support, skip link, labeled controls, responsive CSS and local WebP images.

## Deliberate demo boundaries

There is no booking backend, commerce checkout, actual appointment, or transmission of form data. No real prices, availability, reviews or business hours have been invented. Address, coordinates, logo and WhatsApp were subsequently supplied by the owner and are now implemented. The location section uses a live Google Maps iframe with native attribution, directions and exact-place links. WhatsApp opens the supplied CS number with a prepared message. Product names, shape descriptions and brand copy are proposals.

**No I See You assets are used.** The four demo product/campaign raster visuals were newly generated with the built-in image generation tool, without reference images. They are AI-generated concept imagery, not photographs of real Lunar inventory, staff or customers. Generated originals are in `assets-source`; optimized alpha-preserving WebP assets are in `public/images`. Prompts and provenance are in `docs/ASSETS.md`. The owner-provided Lunar logo and four original store photographs now appear throughout the five concepts. HEIC originals are preserved under public/Foto Lokasi, with browser-compatible WebP versions under public/images/store. Google Fonts provides Inter and Plus Jakarta Sans with system fallbacks; editorial accents use system Georgia.

## Reference findings

The owner-provided local repository `D:/PROJECT WEB/isy-photobooth` was inspected read-only. It includes the main website as well as Photobooth, AR Try-On, catalog, branches, blog, home service, marketplace and admin/CMS. Its stack is Next.js 15, React 18, TypeScript, Tailwind 3, MediaPipe and Three.js. The current Lunar directory was empty, so this independent lab uses React 19, TypeScript and Vite with plain scoped CSS. No source, assets or configuration in I See You were changed. See `docs/REFERENCE_ANALYSIS.md`.

## File inventory

- `src/App.tsx`: lab controls, URL state, preview and dialog orchestration.
- `src/main.tsx`, `src/styles.css`: app entry and shared styles.
- `src/data.ts`: concept and demo product definitions.
- `src/components/Sections.tsx`: reusable complete-page sections and interactions.
- `src/components/Dialogs.tsx`: product, booking and contact dialogs.
- `src/concepts/{QuietAtelier,SculpturalGallery,ElectricSignature,EditorialBoutique,LunarHorizon}.tsx`: five compositions.
- `src/concepts/{quiet,sculptural,electric,editorial,horizon}.css`: concept-specific styling.
- `public/images/{orbit,studio,sol,campaign}.webp`: optimized original demo imagery.
- `assets-source/*.png`, `docs/ASSETS.md`: generated source files and prompts.
- `tests/design-lab.spec.ts`, `playwright.config.ts`: browser regression coverage.
- `screenshots/*.png`, `capture.mjs`: visual review artifacts and capture script.
- `index.html`, `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `eslint.config.js`, `vercel.json`, `.gitignore`: app configuration.
- `IMPLEMENTATION_PLAN.md`, `docs/REFERENCE_ANALYSIS.md`, `README.md`: decisions and handoff.

## Before official launch

Replace illustrative copy and products with approved Lunar content; verify business contacts, location and services; connect a real booking flow if needed; obtain owner approval of the final direction. Responsive checks use desktop Chrome emulation, not physical devices. No real camera/AR module is included in this landing-page exploration.

## Verification result

Final palette/layout pass: ESLint, TypeScript and Vite production build passed. Playwright: **23/23 passed** in installed desktop Chrome, with 20 concept/viewport combinations (five concepts Ã- 360/390/768/1440) plus three interaction suites. All four final local images loaded successfully. Screenshots for all five desktop concepts and the full Quiet Atelier mobile page are in `screenshots/`.

Initial browser attempts could not reach the sandbox server; tests passed after starting the preview outside the network sandbox at 127.0.0.1:5173. No external production service was deployed.

## Bilingual mode

The top bar now includes **Indonesia / English**. Indonesian is the default for first visits; the selection is saved in localStorage (`lunar-language`). An explicit `?lang=id` or `?lang=en` takes priority and can be shared. Concept switching preserves the language; the embedded mobile preview receives the same language. Both modes include landing-page text, navigation, collection filters, product details, booking forms/confirmation dates, contact messages, accessibility labels and lab notes. Concept names, product names and the Lunar brand remain unchanged as proper names.

Implementation: `src/i18n/messages.ts` stores the bilingual copy, `context.ts` exposes the translation hook and `LanguageProvider.tsx` manages preference, URL state and document language. All five concept components and shared sections/dialogs consume that context. Switching language does not remount the concept or clear its product/filter state.

Validation after localization: **34 browser tests passed**, including both languages across all five concepts at 360px, localized booking confirmations, language switching, refresh persistence, and iframe language synchronization. ESLint, TypeScript and production build passed. Desktop and mobile screenshots were refreshed in Indonesian.

## Real store identity and motion update

Owner-provided content is now used in all five concepts:

- Logo: `public/brand/lunar-logo.png`, copied directly from the supplied second image; displayed at restrained sizes because the source is 150px.
- Four original HEIC photos: preserved in `public/Foto Lokasi`; converted with `scripts/convert-store.mjs` to optimized `public/images/store/*.webp`. No AI recreation of the store.
- Address: Jl. Werkudoro Ruko Langon Square No.2, Slerok, Kec. Tegal Tim., Kota Tegal, Jawa Tengah 52125.
- Exact coordinates: -6.8861174, 109.1449208. Plus code: 447V+HX Slerok, Kota Tegal, Jawa Tengah.
- CS WhatsApp: +62 852-5868-7315. Links use wa.me/6285258687315 with language-aware message text; no message is sent automatically.
- Google Maps: live iframe, visible native Google branding/attribution, coordinates pin, direct exact-place link and directions. It was visually checked against the live network in `screenshots/store-desktop.png`; Google content needs an internet connection. Automated regression tests stub the external map response for reliability and separately verify the actual embed URL and coordinates.

Photo treatments vary: balanced Quiet Atelier gallery; offset/taller Sculptural Gallery; blue-led Electric Signature; magazine-scale Editorial Boutique; arched Lunar Horizon. All support thumbnail selection, enlarged photo dialogs, previous/next controls and bilingual captions. The brand story section also uses a real interior photo.

Motion is dependency-light CSS + Web Animations API: concept-specific float amplitudes/durations, independent pointer parallax, cast shadows, gentle reveal transitions and photo zoom. A pause/resume control is available in the lab and passes through to the mobile iframe. Reduced-motion preferences disable float/reveal/parallax. Eyewear remains 2D cutout artwork with depth effects, not a rotatable 3D model.

New source: `src/business.ts`, `src/components/StoreLocation.tsx`, `BrandIcons.tsx`, `useConceptMotion.ts`; modified shared header/footer, story, contact dialog, translations, lab controls and CSS. No I See You assets are included. Business hours remain unspecified; the site asks visitors to confirm them with CS. Booking remains a front-end demonstration.

Validation for the store/motion update: all 40 browser cases passed across the completed runs (22 existing responsive/interaction checks, 12 bilingual/contact checks, 5 store integration checks and 1 reduced-motion check). Motion pause was exercised via keyboard after gallery closure; gallery selection and enlargement were exercised by pointer. Lint, typecheck and production build passed. Live Google Maps was separately visually verified with its real content, not the automated fixture. Review images: screenshots/store-desktop.png and screenshots/store-mobile.png.

## Animated eyewear and Tegal footer

The five concepts use the original transparent eyewear artwork with automatic CSS perspective, floating motion and a synchronized ground shadow. No dragging or WebGL is required. Each concept has its own motion timing and amplitude. The lab pause control and reduced-motion preference also apply.

The artwork is a flat image animated in perspective, so it does not provide a full 360-degree view of the frame. The procedural Three.js scene and its dependencies have been removed.
The footer follows the first/fifth reference layouts with a separate editorial illustration of Taman Poci Kota Tegal and Tugu Poci Slawi, plus an eyewear accent. The illustration was generated using official photographic references and is an artistic reconstruction. The two locations are labeled separately. No other landmarks are depicted. Source links are available in the footer.

Reference photos are preserved in `assets-source/references`, and the illustration in `assets-source/tegal-footer.png` with its optimized WebP in `public/images/tegal-footer.webp`.

- Taman Poci: https://visitjawatengah.jatengprov.go.id/id/destinasi-wisata/taman-poci
- Tugu Poci Slawi: https://keposate.tegalkab.go.id/id/tempat-wisata/detail/1f04773b-480c-64c2-b304-bc2411f3d3c4

The Playwright configuration starts its own local server on port 5190 when needed.




## Selected Lunar website

The root route now shows Quiet Atelier as the selected landing. The five original concepts remain accessible at /design-lab. The hero uses the existing frame artwork with continuous perspective motion and a synchronized shadow. Background phrases change every four seconds and honor reduced motion and the lab pause control.

The exact supplied Indonesian CTA and slogan are stored in the content configuration. English remains available.

### Experiences

/try-on supports live camera, photo upload, face anchored frame placement, frame selection, scale, vertical position, rotation, filters, PNG capture, and the Lunar WhatsApp link.

/photobooth supports the same camera and upload pipeline, original I See You photo layouts, countdown, individual shot retakes, three Lunar border colors, and branded PNG photostrips, GIF exports, native sharing, and browser printing. Camera permission is requested only after pressing the camera button. Camera tracks stop on exit. Photos remain in browser memory.

The shared MediaPipe loader, face anchor calculations, photo layouts, color filter definitions, real frame cutouts, WASM files, and face model were adapted from D:/PROJECT WEB/isy-photobooth with the owner's authorization. The Next.js pages and the original cloud database are not connected. No credentials or customer records were imported.

### Local content management

/admin manages headline, slogan, rotating phrases, feature visibility, frame names, and enabled frames. It requires the generated password in .lunar-data/admin-password.txt. LUNAR_ADMIN_PASSWORD can override that password.

Published content is persisted in .lunar-data/content.json through an authenticated API. Sessions expire after eight hours and on a server restart. The .lunar-data directory is excluded from Git and blocked from Vite static serving.

Run npm run dev for development. For the built website, run npm run build followed by npm start. The Node server supplies both the site and CMS API. A static-only deployment does not supply the CMS API.

This is a Lunar adaptation of the core experiences, not a complete migration of the I See You platform. QR cloud delivery, direct printer integration, marketplace orders, multi-user administration, and analytics from that platform are not included.

### Verification

The implementation passed lint and production build. Browser checks covered the selected landing, changing hero text, 390px layout, real face detection on an uploaded campaign image, try-on capture, 600x1800 photostrip output, authenticated CMS saving, and rejection of unauthenticated writes. A simulated camera verified countdown capture and track shutdown. Physical phone camera accuracy has not been measured.

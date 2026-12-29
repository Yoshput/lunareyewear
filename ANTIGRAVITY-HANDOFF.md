# Lunar Eyewear - handoff for Antigravity

## Goal

Continue the Lunar Eyewear website in this workspace. The Vite app in the repository root is the current landing/design lab. Keep the first selected Lunar landing concept, electric blue / gray palette with restrained orange, Indonesian + English, floating animated eyewear, and Tegal-only contact/location details. The user explicitly authorized migrating all try-on, photobooth, and admin CMS assets/functionality from `D:\PROJECT WEB\isy-photobooth`, while retaining Lunar branding and isolating Lunar data.

## Current local setup

- Workspace: `D:\PROJECT WEB\lunareyewear`
- Root Vite landing: `http://localhost:5174/` (the local server was started in the previous session; restart with `npm run dev -- --port 5174` if needed).
- Migrated Next application: `platform/`, configured for port `5180`; it is a partial port and is not yet the connected production app.
- Main Vite routes include `/try-on`, `/photobooth`, and `/admin`.
- Root local admin data is isolated under `.lunar-data/` and excluded from Git. Never copy secrets or data from the other project.
- `platform` TypeScript check currently passes with `npm run typecheck`.
- `npm run build` in `platform` compiles Next successfully but exits during lint due to the imported source's existing ESLint backlog (unused imports, explicit `any`, etc.) and a missing Next ESLint rule plugin. Fix the migration/source lint issues or add a documented scoped lint strategy; do not misreport this as a successful production build.

## Completed in this workspace

- Main landing concept and selected footer are implemented in the Vite app, with the Lunar logo, Tegal store photos/location, bilingual UI, rotating background copy, and animated glasses treatment.
- Try-on and photobooth entry flows are available in the Vite app; CMS route has a local auth/data flow.
- A separate Next port has been started for the fuller I See You functionality migration. Lunar branch/contact values are in `platform/lib/branches.ts`. Common Google Maps URL helpers were restored and the Next project typechecks.
- The imported platform root currently redirects to the Vite landing (`platform/app/page.tsx`). This is development glue only; make a deliberate unified route/deployment before shipping.

## Next work

1. Run `npm run build` in `platform` and fix migration errors without deleting existing routes just to silence errors.
2. Review imported app routes, API endpoints, local storage and server requirements. Connect the full try-on, photobooth and CMS experiences to the Lunar app, with Lunar logo, typography, color, contact and Tegal location. Do not leave I See You names, branches, links, logos, or seeded content in user-facing pages.
3. Keep admin data and credentials isolated in this workspace. Verify login, media upload, CRUD, and route protection; do not expose local admin files through static routes.
4. Ensure `/`, `/try-on`, `/photobooth`, and `/admin` have a coherent local run command and responsive behavior. Update README with one clear launch command after integration.
5. Respect reduced-motion preferences and keep 3D/animation effects lightweight on mobile.

## Brand/content details

- Brand: Lunar Eyewear, Tegal
- Slogan: `Optik Aesthtetic & Termurah di Tegal` (keep this exact wording unless the owner corrects it)
- CTA: `Upgrade Mata Upgrade gaya`
- Store: Jl. Werkudoro Ruko Langon Square No.2, Slerok, Kec. Tegal Tim., Kota Tegal, Jawa Tengah 52125
- Coordinates: `-6.8861174, 109.1449208`
- Customer service / WhatsApp: `+62 852-5868-7315`
- Instagram: `@lunareyewear.co`
- Keep footer landmark illustrations limited to the approved Tegal / Slawi landmarks already specified in the conversation. Remove the Tegal map chip/navigation from the footer; the footer should blend with the page and be consistent across pages.


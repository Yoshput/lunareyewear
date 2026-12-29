# Local reference analysis

Read-only inspection: D:/PROJECT WEB/isy-photobooth.

The repository name and older README are misleading about current scope: README calls it an AR Photobooth scaffold, but current source includes a full public optical website and operational modules.

## Evidence

- `app/page.tsx`: main marketing website, imports Navbar, FloatingGlasses, eye-exam facilities, booking, branch carousel, catalog feed, reviews, blog, promotions and footer.
- `app/photobooth/page.tsx`: event/studio photobooth; source includes retakes, filters, QR sharing, GIF, printing and camera controls.
- `app/try-on/page.tsx`: dedicated AR try-on route using `TryOnExperience`, distinct from photobooth.
- Other public routes: start, katalog, softlens, cabang, blog, home-service, promo, quiz, sponsor, marketplace and customer order tracking.
- `app/admin`: CMS, catalog management, media, promotions, queue, analytics, marketplace management and settings.
- `package.json`: Next.js ^15.1.7, React ^18.3.1, Tailwind ^3.4.1, TypeScript ^5, MediaPipe tasks-vision, Three.js, GSAP, Supabase, S3, QR, printing/PDF and GIF dependencies.
- `components/ui/FloatingGlasses.tsx`: transparent WebP product photography with lightweight CSS/lerped pointer motion; not a true 3D hero viewer.
- `components/ar/Glasses3DRenderer.tsx`: GLTFLoader integration. The glasses manifest references external GLB assets on R2, but no verified reuse license was established by this inspection.

## Implications for Lunar

The existing code demonstrates that a high-quality optical hero can use transparent photos without adding a 3D runtime. AR and photobooth are separate, heavier camera experiences and do not belong in the initial design lab bundle. Do not assume Lunar offers I See You's branch services, promotions or pricing. No copying of visual style or business claims.

The user explicitly prohibited I See You assets. Any briefly staged reference images were removed before delivery. All final raster assets are original AI-generated illustrations/product mockups. No I See You source was modified, and no secret/environment files were read.

Lunar's workspace was empty: there was no framework, application or dependency convention to preserve. The lab is therefore a standalone React/TypeScript Vite SPA; shared concepts can later be adapted to Next.js without importing I See You's backend or camera dependencies.

Initial GitHub connector lookup returned 404; the local source supplied by the owner supersedes that limitation. Instagram content could not be retrieved, so brand facts beyond the brief remain unverified. The source was inspected, not a functional audit of I See You's live services.

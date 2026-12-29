import { redirect } from "next/navigation";

/**
 * In unified mode (`npm run dev` / `npm start` from repository root),
 * `/` is served directly by the selected Lunar Eyewear landing page
 * while `/try-on`, `/photobooth`, `/admin`, and other platform routes
 * are routed to this Next.js server. Opening the internal platform port
 * directly redirects to the configured unified site root.
 */
export default function Home() {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://lunareyewear.com").replace(/\/+$/, "");
  redirect(`${siteUrl}/`);
}

import fs from "node:fs";
import path from "node:path";
import { frameLabel, inspectWebAR, type LibraryFrame, maxFrameBytes } from "@/lib/webArContract";

/**
 * app/try-on/page.tsx · Lunar Eyewear
 * Dedicated route for Real-time AR Eyewear Virtual Try-On (2D AR Mode).
 * Product-first UX inspired by Heykama with shared camera & FaceTracker engine.
 */

import { Suspense } from "react";
import TryOnExperience from "@/components/try-on/TryOnExperience";

// Public frames are opt-in at build time. A browser import never writes here.
function catalog() {
  const url = "/glasses/webar/collection";
  const directory = path.join(process.cwd(), "public", url);
  const items: LibraryFrame[] = [];
  if (!fs.existsSync(directory)) return items;
  const files = fs.readdirSync(directory, { withFileTypes: true });
  for (const file of files) {
    if (!file.isFile() || !/\.glb$/i.test(file.name)) continue;
    const src = path.join(directory, file.name);
    try {
      if (fs.statSync(src).size >= maxFrameBytes) throw Error("GLB melebihi batas 1 MB");
      const info = inspectWebAR(fs.readFileSync(src));
      const base = file.name.replace(/(?:\.ar)?\.glb$/i, "");
      const photo = files.find(f => f.isFile() && [".webp", ".png", ".jpg"].some(ext => f.name === base + ext));
      items.push({ ...info, name: frameLabel(file.name), id: "catalog-" + file.name,
        url: url + "/" + encodeURIComponent(file.name),
        thumbnail: photo ? url + "/" + encodeURIComponent(photo.name) : undefined,
      });
    } catch (err) {
      console.warn("GLB WebAR dilewati", file.name, err);
    }
  }
  return items;
}

export default function TryOnPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f7f9fc] flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 rounded-full border-2 border-isy-green-bright border-t-transparent animate-spin" />
            <p className="text-xs font-bold text-isy-ink/70">Menyiapkan Virtual Try-On...</p>
          </div>
        </div>
      }
    >
      <TryOnExperience catalog={catalog()} />
    </Suspense>
  );
}

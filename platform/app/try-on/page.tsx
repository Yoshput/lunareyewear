import fs from "node:fs";
import path from "node:path";
import { Suspense } from "react";
import { frameLabel, inspectWebAR, type LibraryFrame, maxFrameBytes } from "@/lib/webArContract";
import { getTryOn3DModels, toLibraryFrame } from "@/lib/db/tryOnModelsRepository";
import TryOnExperience from "@/components/try-on/TryOnExperience";

export const dynamic = "force-dynamic";

/**
 * app/try-on/page.tsx · Lunar Eyewear
 * Dedicated route for Real-time AR Eyewear Virtual Try-On.
 * Loads static Forge3D V10 frames, optional build-time webar/collection GLBs,
 * and published CMS 3D models managed via /admin/tryon-3d.
 */
async function catalog(): Promise<LibraryFrame[]> {
  const url = "/glasses/webar/collection";
  const directory = path.join(process.cwd(), "public", url);
  const items: LibraryFrame[] = [];

  // 1. Published CMS models (uploaded & QA-approved via /admin/tryon-3d)
  try {
    const cmsModels = await getTryOn3DModels(true);
    for (const model of cmsModels) {
      items.push(toLibraryFrame(model));
    }
  } catch (err) {
    console.warn("Gagal memuat model 3D dari CMS:", err);
  }

  // 2. Optional static build-time GLB collection
  if (fs.existsSync(directory)) {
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
  }
  return items;
}

export default async function TryOnPage() {
  const items = await catalog();
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f7f9fc] flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 rounded-full border-2 border-[#1769ff] border-t-transparent animate-spin" />
            <p className="text-xs font-bold text-[#0b1b35]/70">Menyiapkan Virtual Try-On...</p>
          </div>
        </div>
      }
    >
      <TryOnExperience catalog={items} />
    </Suspense>
  );
}

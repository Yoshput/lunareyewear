/** Shared by the local importer and the public catalogue at build time. */
export const maxFrameBytes = 1_000_000;
export type LibraryFrame = {
  id: string;
  name: string;
  url: string;
  thumbnail?: string;
  version: number;
  ratio: number;
  shape?: "Aviator" | "Cat-Eye" | "Round" | "Square" | "Rectangle" | "Geometric" | "WebAR";
  series?: string;
  offsetY?: number;
  offsetZ?: number;
  rotationDeg?: number;
  isTinted?: boolean;
  slug?: string;
};

export function inspectWebAR(bytes: Uint8Array) {
  if (bytes.length < 28 || bytes.length >= maxFrameBytes) {
    throw Error("Gunakan GLB WebAR di bawah 1 MB.");
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const u32 = (i: number) => view.getUint32(i, true);
  const end = 20 + u32(12);
  if (u32(0) !== 0x46546c67 || u32(4) !== 2 || u32(8) !== bytes.length ||
      u32(16) !== 0x4e4f534a || end + 8 > bytes.length || u32(end + 4) !== 0x004e4942 ||
      end + 8 + u32(end) !== bytes.length) throw Error("Berkas GLB tidak utuh.");
  const fail = () => { throw Error("Pilih Ekspor → GLB WebAR dari Forge3D V10 atau lebih baru."); };
  try {
    const doc = JSON.parse(new TextDecoder().decode(bytes.subarray(20, end)), (key, value) => {
      if (key === "uri" || key === "__proto__") fail();
      return value;
    });
    const info = doc.scenes[doc.scene ?? 0].extras;
    const nodes = new Set(doc.nodes.map((n: {name: string}) => n.name));
    const required = ["Frame", "Edge", "Temple_left", "Temple_right"];
    if (doc.asset.version !== "2.0" || !Number.isInteger(info.forge_version) || info.forge_version < 10 ||
        !doc.extensionsRequired.includes("EXT_meshopt_compression") ||
        !doc.extensionsUsed.every((ext: string) => ["EXT_meshopt_compression", "KHR_mesh_quantization", "KHR_materials_specular"].includes(ext)) ||
        !required.every(n => nodes.has(n)) || info.anchor_bridge_z !== 0 ||
        !(info.frame_width_m >= .140 && info.frame_width_m <= .145) ||
        !(info.lens_height_m > 0 && info.lens_height_m < .10) ||
        typeof info.is_sunglasses !== "boolean" || typeof info.has_metal_pads !== "boolean" ||
        doc.nodes.length > 256 || doc.images?.length > 24 ||
        doc.buffers.some((b: {byteLength: number}) => b.byteLength > 24 * 1024 * 1024)) fail();
    let expanded = 0;
    for (const b of doc.bufferViews) {
      const compressed = b.extensions?.EXT_meshopt_compression;
      expanded += compressed ? compressed.count * compressed.byteStride : b.byteLength;
    }
    if (!(expanded > 0 && expanded <= 24 * 1024 * 1024)) fail();
    return {
      version: Number(info.forge_version),
      ratio: 1.53 * info.frame_width_m / .142,
    };
  } catch {
    throw Error("Pilih Ekspor → GLB WebAR dari Forge3D V10 atau lebih baru.");
  }
}

export function frameLabel(filename: string) {
  return filename.replace(/(?:\.ar)?\.glb$/i, "").replace(/[-_]+/g, " ").trim().slice(0, 64) || "Frame lokal";
}

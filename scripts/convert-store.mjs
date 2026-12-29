import { Buffer } from "node:buffer";
import fs from "node:fs/promises";
import convert from "heic-convert";
import sharp from "sharp";
for (const name of await fs.readdir("public/Foto Lokasi")) {
  if (!name.toLowerCase().endsWith(".heic")) continue;
  const input = await fs.readFile(`public/Foto Lokasi/${name}`);
  const decoded = await convert({ buffer: input, format: "JPEG", quality: 1 });
  await sharp(Buffer.from(decoded))
    .rotate()
    .resize({ width: 1600, withoutEnlargement: true })
    .webp({ quality: 84 })
    .toFile(`public/images/store/${name.replace(".HEIC", ".webp")}`);
}

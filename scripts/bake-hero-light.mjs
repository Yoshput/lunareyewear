// Rebuild after a lighting change with: node scripts/bake-hero-light.mjs
// Three r188 produces six roughness levels for this neutral studio.
// Store intensity only, at half resolution, as a lossless WebP lookup table.
import { build } from "esbuild";
import { chromium } from "playwright";
import sharp from "sharp";

const { outputFiles } = await build({
  stdin: {
    contents: `import * as THREE from "three";
      import {RoomEnvironment} from "three/examples/jsm/environments/RoomEnvironment.js";
      Object.assign(globalThis, { THREE, RoomEnvironment });`,
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
});
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  await page.addScriptTag({ content: outputFiles[0].text });
  const { width, height, values } = await page.evaluate(() => {
    const { THREE, RoomEnvironment } = globalThis;
    const renderer = new THREE.WebGLRenderer();
    const gl = renderer.getContext();
    const env = new THREE.PMREMGenerator(renderer).fromScene(
      new RoomEnvironment(),
    );
    const width = 6 * 128;
    const height = 128 + 64 + 32 + 16 + 8 + 4;
    const atlas = new Uint8Array(width * height);
    let row = 0;
    env.texture.mipmaps.forEach(({ width: size }, level) => {
      const pixels = new Float32Array(size * size * 4);
      for (let face = 0; face < 6; face++) {
        renderer.setRenderTarget(env, face, level);
        gl.readPixels(0, 0, size, size, gl.RGBA, gl.FLOAT, pixels);
        if (gl.getError() !== gl.NO_ERROR)
          throw new Error("Studio readback failed");
        for (let y = 0; y < size; y += 2) {
          for (let x = 0; x < size; x += 2) {
            const p = 4 * (y * size + x);
            const q = p + size * 4;
            const energy =
              (pixels[p] + pixels[p + 4] + pixels[q] + pixels[q + 4]) / 4;
            atlas[(row + y / 2) * width + (face * size) / 2 + x / 2] = Math.min(
              255,
              Math.round(Math.log1p(energy) * 55),
            );
          }
        }
      }
      row += size / 2;
    });
    if (!atlas.some((v) => v > 200) || row !== height)
      throw new Error("Unexpected studio map");
    return { width, height, values: Array.from(atlas) };
  });
  await sharp(Buffer.from(values), { raw: { width, height, channels: 1 } })
    .webp({ lossless: true })
    .toFile("public/images/hero-studio.webp");
} finally {
  await browser.close();
}

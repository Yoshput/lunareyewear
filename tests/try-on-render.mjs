// Run with node tests/try-on-render.mjs. Exercise the actual React renderer in
// an isolated WebGL context with reproducible input and no camera permission.
import { chromium } from "@playwright/test";
import { build } from "esbuild";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import path from "node:path";
import assert from "node:assert/strict";

const isy = !!process.env.ISY_ROOT;
const root = path.resolve(process.env.ISY_ROOT || "platform");
const out = path.resolve(isy ? "test-results/try-on-isy" : "test-results/try-on");
await mkdir(out, { recursive: true });
const names = ["aviator-silver", "cateye-pastel", "sunglasses-real", "aviator-frame", "sunglasses-square-metal"];
const ratios = [1.55, 1.52, 1.56, 1.53, 1.55];
const errors = [];
const bundle = await build({
  stdin: {
    contents: `
      import React from "react";
      import {createRoot} from "react-dom/client";
      import * as THREE from "three";
      import Renderer from "./components/ar/${isy ? 'TryOnRenderer' : 'Glasses3DRenderer'}";
      import {PREMIUM_FRAMES} from "./lib/premiumCollection";
      window.premium = PREMIUM_FRAMES.filter(f=>f.tryOnId).map(f=>["valutton:"+f.tryOnId,1.5*f.dimensions.frameWidth/140]);
      const host = createRoot(document.querySelector("main"));
      const handle = React.createRef();
      THREE.Scene.prototype.onBeforeRender = function (renderer, scene, camera) {
        if (camera.isOrthographicCamera && scene.getObjectByName("Frame")) {
          window.draw = () => renderer.render(scene, camera);
          window.scene = scene;
        }
      };
      window.loadFrame = (url, ratio) => new Promise((resolve, reject) => {
        const status = s => s === "error" ? reject(Error(url)) : s === "ready" && resolve();
        host.render(<Renderer ref={handle} model3DSrc={url} width={640} height={320}
          videoWidth={640} videoHeight={320} fitWidthRatio={ratio} maxFaces={1} onModelStatus={status} />);
      });
      window.update = (landmarks, reset = true) => {
        if (reset) handle.current.updateFromResult({faceLandmarks: []});
        handle.current.updateFromResult({faceLandmarks: landmarks ? [landmarks] : []}, 33);
        return handle.current.canvas;
      };
      window.THREE = THREE;
    `,
    resolveDir: root, loader: "tsx",
  },
  tsconfig: path.join(root, "tsconfig.json"), bundle: true, write: false, jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
});
const browser = await chromium.launch({ channel: "chrome", args: ["--enable-unsafe-swiftshader"] });
try {
  const page = await browser.newPage({ viewport: { width: 1000, height: 680 } });
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  await page.route("**/*", async route => {
    const { pathname } = new URL(route.request().url());
    if (pathname === "/") return route.fulfill({ contentType: "text/html", body: "<main></main>" });
    if (pathname.startsWith("/Frame%20Valutton/catalog/")) {
      return route.fulfill({path:path.join(root,"public",decodeURIComponent(pathname))});
    }
    const key = names.find(name => pathname === "/" + name + "-v10.glb");
    if (!key) return route.abort();
    const body = await readFile(path.join(root, "public/glasses/webar", key + "-v10.glb"));
    assert.ok(body.length < 1000000);
    return route.fulfill({ contentType: "model/gltf-binary", body });
  });
  await page.goto("http://127.0.0.1/");
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  const assets = isy ? [] : names.map((name,i)=>["/"+name+"-v10.glb",ratios[i]]);
  assets.push(...await page.evaluate(()=>window.premium));
  assert.equal(assets.length,isy?10:15);
  assert.ok(!assets.some(([id])=>id==="valutton:1517"));
  for (const [url, ratio] of assets) {
    const name = url.replace("valutton:", "valutton-").replace("/","").replace("-v10.glb","");
    await page.evaluate(([url, ratio]) => window.loadFrame(url, ratio), [url, ratio]);
    const rows = await page.evaluate((name) => {
      const W = 640, H = 320, span = 350;
      const canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      const sheet = document.createElement("canvas");
      sheet.width = W * 2;
      sheet.height = H * 3;
      const view = sheet.getContext("2d");
      view.fillStyle = "#dadfe7";
      view.fillRect(0, 0, sheet.width, sheet.height);
      view.fillStyle = "#213049";
      view.font = "bold 26px Arial";
      view.fillText(name + "  /  AR", W + 42, 90);
      view.font = "16px Arial";
      view.fillText("yaw • 0°   /   ±20°   /   ±35°", W + 42, 126);
      const rows = [0,-20,20,-35,35].map((yaw, index) => {
        const rad = yaw * Math.PI / 180;
        const lm = Array.from({ length: 478 }, () => ({ x: 0.5, y: 0.4, z: 0 }));
        const point = (i,x,y,z) => {
          const v = new window.THREE.Vector3(x,y,z).applyAxisAngle(new window.THREE.Vector3(0,1,0), rad);
          lm[i] = {x: (W/2 + span*v.x)/W, y: (120 - span*v.y)/H, z: -v.z*span/W};
        };
        point(168,0,0,0);
        point(33,-0.326,-0.05,-0.13); point(263,0.326,-0.05,-0.13);
        point(234,-0.5,-0.145,-0.39); point(454,0.5,-0.145,-0.39);
        point(127,-0.49,-0.07,-0.52); point(356,0.50,-0.08,-0.54);
        point(162,-0.48,0.03,-0.45); point(389,0.49,0.03,-0.47);
        point(10,0,0.42,-0.06); point(152,0,-0.72,-0.06);
        const gl = window.update(lm);
        const x = index ? (index-1)%2*W : 0, y = Math.ceil(index/2)*H;
        view.drawImage(gl, x, y);
        view.fillText(yaw+"°", x+22, y+32);
        const meshes = [];
        window.scene.traverse(obj => { if (obj.isMesh) meshes.push(obj); });
        if (Math.abs(yaw) === 35) {
          const contact = window.scene.getObjectByName("Contact_temple_" + (yaw > 0 ? -1 : 1));
          if (!contact?.visible || contact.position.z > -.4) throw Error(name + " missing near ear contact at " + yaw);
        }
        if (meshes.some(m => [m.material].flat().some(mat=>!mat.colorWrite))) throw Error("Face-wide depth writer");
        const arm = /^(Temple|Core|Sleeve)_/;
        ctx.clearRect(0,0,W,H);
        ctx.drawImage(gl,0,0);
        const combined = ctx.getImageData(0,0,W,H).data;
        const visible = meshes.map(m => m.visible);
        const only = (pattern, bridge = false) => {
          meshes.forEach((m,i) => { m.visible = visible[i] && pattern.test(m.name); });
          window.draw();
          ctx.clearRect(0,0,W,H);
          ctx.drawImage(gl,0,0);
          const data = ctx.getImageData(bridge ? 314 : 0,0,bridge ? 12 : W,H).data;
          let count = 0;
          for (let i = 3; i < data.length; i += 4) if (data[i] > 4) count++;
          return count;
        };
        // No pixel of the front assembly may disappear when enabling arms.
        only(/^(?!(Temple|Core|Sleeve)_)/);
        const front = ctx.getImageData(0,0,W,H).data;
        let missing = 0;
        for (let i = 3; i < front.length; i += 4) {
          if (front[i] > 4 && combined[i] === 0) missing++;
        }
        const bridge = only(/^(Frame|Edge)$/,true);
        const rim = only(/^(Frame|Edge)$/);
        const lenses = [/^Lens_left/, /^Lens_right/].map(pattern => {
          const pixels = only(pattern);
          if (name === "cateye-pastel" && yaw === 0) {
            const lens = ctx.getImageData(0,0,W,H).data;
            let clear = 0, glints = 0, opaque = 0;
            for (let i = 3; i < lens.length; i += 4) {
              if (lens[i] > 6 && lens[i] < 38) clear++;
              if (lens[i] >= 55) glints++;
              if (lens[i] > 160) opaque++;
            }
            if (clear < pixels * .62 || glints > pixels * .08 || opaque > pixels * .01)
              throw Error("Expected visible lens material with a soft edge " +
                JSON.stringify({pattern: String(pattern),clear,glints,opaque,pixels}));
          }
          return pixels;
        });
        const hinges = [only(/^Hinge_left/), only(/^Hinge_right/)];
        const pads = only(/^Pad_/);
        const clipped = [only(/^(Temple|Core|Sleeve)_left/), only(/^(Temple|Core|Sleeve)_right/)];
        const originals = meshes.map(m => m.material);
        meshes.forEach(m => { if (arm.test(m.name)) m.material = m.material.clone(); });
        const full = [only(/^(Temple|Core|Sleeve)_left/), only(/^(Temple|Core|Sleeve)_right/)];
        meshes.forEach((m,i) => {
          if (arm.test(m.name)) m.material.dispose();
          m.material = originals[i];
          m.visible = visible[i];
        });
        return {yaw, bridge, rim, lenses, hinges, pads, clipped, full, missing};
      });
      // Continuous head rotation, translation, a dropout, then a new anchor.
      let maxLag = 0, maxWidthChange = 0, initial = 0;
      for (let step = 0; step <= 48; step++) {
        const phase = step * Math.PI / 24;
        const x = W/2 + 46 * Math.sin(phase);
        const y = 120 + 18 * Math.cos(phase);
        const rotation = new window.THREE.Euler(.15 * Math.sin(phase), .62 * Math.sin(phase), .18 * Math.cos(phase));
        const face = Array.from({length:478}, () => ({x:0,y:0,z:0}));
        for (const [i, u, v, w] of [[168,0,0,0],[33,-.326,-.05,-.13],[263,.326,-.05,-.13],
             [10,0,.42,-.06],[152,0,-.72,-.06],[234,-.5,-.145,-.39],[454,.5,-.145,-.39],
             [127,-.49,-.07,-.52],[356,.5,-.08,-.54],[162,-.48,.03,-.45],[389,.49,.03,-.47]]) {
          const p = new window.THREE.Vector3(u,v,w).applyEuler(rotation).multiplyScalar(span);
          face[i] = { x:(x+p.x)/W, y:(y-p.y)/H, z:-p.z/W };
        }
        if (step === 33) window.update(null);
        window.update(face, step === 0);
        const holder = window.scene.children.find(c => c.isGroup && c.getObjectByName("Frame"));
        if (!holder?.visible) throw Error("Tracking lost during motion");
        const lag = Math.hypot(holder.position.x - x + W/2, holder.position.y + y - H/2);
        if (step === 33 && lag > .001) throw Error("Stale anchor");
        maxLag = Math.max(maxLag,lag);
        if (!step) initial = holder.scale.x;
        maxWidthChange = Math.max(maxWidthChange, Math.abs(holder.scale.x - initial));
      }
      return {rows, sheet: sheet.toDataURL(), maxLag, maxWidthChange};
    }, name);
    await writeFile(path.join(out, name + ".png"), Buffer.from(rows.sheet.split(",")[1], "base64"));
    await writeFile(path.join(out, name + ".json"), JSON.stringify(rows.rows, null, 2));
    console.log(name, JSON.stringify(rows.rows.map(r => [r.yaw,r.bridge,...r.clipped,...r.full])));
    assert.deepEqual(errors, []);
    console.log("max lag (px)", rows.maxLag.toFixed(3), "width change (px)", rows.maxWidthChange.toFixed(3));
    assert.ok(rows.maxLag < 1.38 && rows.maxWidthChange < .01);
    for (const row of rows.rows) {
      assert.equal(row.missing, 0, name + " " + row.yaw + "° front pixels lost");
      assert.ok(row.bridge > 5 && row.rim > rows.rows[0].rim * 0.64, JSON.stringify(row));
      assert.ok(Math.min(...row.lenses) > 4000 && Math.min(...row.hinges) > 4, JSON.stringify(row));
      if (name.startsWith("aviator")) assert.ok(row.pads > 10);
      else assert.equal(row.pads, 0);
      if (Math.abs(row.yaw) >= 20) {
        const far = Number(row.yaw > 0);
        assert.ok(row.clipped[far] < row.full[far]*0.48 && row.clipped[far] > 0);
        assert.ok(row.clipped[1-far] > row.clipped[far]*1.4);
      }
    }
  }
} finally {
  await browser.close();
}

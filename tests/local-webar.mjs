// Local, camera-independent integration test for persistent WebAR import.
import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
const root = path.resolve("platform");
const source = await readFile(path.join(root, "public/glasses/webar/sunglasses-real-v10.glb"));
const origin = process.env.LUNAR_TEST_BASE || "http://localhost:3000";
const browser = await chromium.launch({channel:"chrome",args:["--enable-unsafe-swiftshader"]});
const context = await browser.newContext({viewport:{width:1280,height:850},permissions:[]});
try {
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  await page.goto(origin+"/try-on?frame=forge-aviator-silver",{waitUntil:"domcontentloaded"});
  await page.getByRole("button",{name:"Model 3D"}).click();
  await page.getByRole("button",{name:"Impor GLB"}).waitFor();
  await page.getByLabel("Berkas GLB WebAR").setInputFiles({
    name:"test-only-local-frame.glb",mimeType:"model/gltf-binary",buffer:source,
  });
  await page.getByRole("status").getByText(/Tersimpan di browser ini/).waitFor({timeout:12000});
  assert.equal(await page.getByRole("button",{name:/WebAR.*test only local frame/}).count(),1);
  await page.waitForFunction(() => [...document.querySelectorAll("canvas")].some(canvas => canvas.width > 0));
  assert.deepEqual(errors, []);
  const id = "local-" + createHash("sha256").update(source).digest("hex");
  await page.goto(origin+"/try-on?frame="+id,{waitUntil:"domcontentloaded"});
  await page.getByRole("button",{name:/WebAR.*test only local frame/}).waitFor({timeout:5000});
  console.log("Local import rendered and persisted",source.length);
} finally { await context.close(); await browser.close(); }

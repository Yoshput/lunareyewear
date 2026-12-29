// Local end-to-end check. Pass a local fixture path and optional crop x,y,w,h.
// Feed only synthetic canvas tracks, never grant webcam permission or save a photo.
import { chromium } from "@playwright/test";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
const origin = new URL(process.env.AR_TEST_BASE || "http://127.0.0.1:3000");
assert.ok(["127.0.0.1","localhost"].includes(origin.hostname));
const [file,...crop] = process.argv.slice(2);
const src = (await readFile(file)).toString("base64");
const browser = await chromium.launch({channel:"chrome",args:["--enable-unsafe-swiftshader"]});
try {
  const ctx = await browser.newContext({permissions:[],serviceWorkers:"block",viewport:{width:1360,height:880}});
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", e=>errors.push(e.message));
  page.on("console", e=>{if (/THREE.WebGLProgram|GL_INVALID|WebGL init failed/.test(e.text())) errors.push(e.text().slice(0,180))});
  await page.route("**/*", route=>{
    const req = route.request();
    if (/valutton-1517(-tex)?\.webp/i.test(req.url())) errors.push("Retired asset requested");
    return new URL(req.url()).origin === origin.origin && req.method()==="GET" ? route.continue() : route.abort();
  });
  await page.addInitScript(({src,crop})=>{
    window.samples = [];
    window.addEventListener("lunar:fit",e=>window.samples.push(e.detail));
    navigator.mediaDevices.getUserMedia = async () => {
      window.cameraRequested = true;
      const img = new Image();
      img.src = "data:image/png;base64,"+src;
      await img.decode();
      const [x,y,w,h] = crop.length ? crop.map(Number) : [0,0,img.width,img.height];
      const board = document.createElement("canvas");
      board.width=640;board.height=480;
      const paint = board.getContext("2d");
      const video = board.captureStream(25);
      window.fakeTrack = video.getVideoTracks()[0];
      const tick = setInterval(()=>{
        if (video.getVideoTracks()[0].readyState==="ended") return clearInterval(tick);
        paint.fillStyle="#888";
        paint.fillRect(0,0,640,480);
        if (!window.hideTarget) paint.drawImage(img,x,y,w,h,0,0,640,480);
      },40);
      return video;
    };
  },{src,crop});
  for (const query of ["frame=1517","frame=1050-ebc-flexi","frame=valutton-1517","model=1517"]) {
    await page.goto(origin.origin+"/try-on?"+query,{waitUntil:"domcontentloaded",timeout:60000});
    await page.getByText("Try-On belum tersedia untuk frame ini.").waitFor({timeout:10000});
    assert.equal(await page.evaluate(()=>Boolean(window.cameraRequested)),false);
    assert.equal(await page.locator("video,canvas").count(),0);
  }
  await page.goto(origin.origin+"/try-on?fitDebug=1",{waitUntil:"domcontentloaded",timeout:60000});
  const count = () => page.evaluate(()=>window.samples.length);
  const waitMore = (last,n=4) => page.waitForFunction(([start,n])=>window.samples.length>=start+n,[last,n],{timeout:45000});
  await waitMore(0,10);
  assert.equal(await page.locator("aside").getByText(/1050 EBC FLEXI|Valutton 1517/i).count(),0);
  await page.getByText(/Uji AR V12/).waitFor({timeout:10000});
  const check = async () => page.evaluate(()=>{
    const overlay = document.querySelector('canvas[data-ar-version="12"]');
    const canvas=document.createElement("canvas");
    canvas.width=overlay.width; canvas.height=overlay.height;
    const c=canvas.getContext("2d");
    c.drawImage(overlay,0,0);
    const pixels=c.getImageData(0,0,canvas.width,canvas.height).data;
    let drawn=0;
    for(let i=3;i<pixels.length;i+=4) if(pixels[i]>8) drawn++;
    return drawn;
  });
  const drawn = await check();
  assert.ok(drawn>150);
  await page.evaluate(()=>window.hideTarget=true);
  await page.getByText("Posisikan wajah di tengah",{exact:true}).waitFor({timeout:15000});
  assert.equal(await check(),0);
  const previous=await count();
  await page.evaluate(()=>window.hideTarget=false);
  await waitMore(previous);
  assert.ok(await check()>150);
  const product=page.locator("aside button[aria-pressed]").nth(1);
  await product.click();
  await waitMore(await count());
  assert.ok(await check()>150);
  await page.setViewportSize({width:390,height:844});
  await waitMore(await count(),8);
  const mobile=await check();
  assert.ok(mobile>150);
  await page.getByRole("button",{name:"Model 3D",exact:true}).click();
  await page.waitForFunction(()=>window.fakeTrack.readyState==="ended");
  const metrics=await page.evaluate(()=>({
    count:window.samples.length, peakLag:Math.max(...window.samples.map(s=>s.errorPx)),
  }));
  console.log({drawn,mobile,...metrics,stopped:true,errors});
  assert.equal(errors.length,0);
  assert.ok(Number.isFinite(metrics.peakLag) && metrics.peakLag<2);
} finally {await browser.close()}

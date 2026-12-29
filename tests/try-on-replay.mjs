// Replay supplied local fixtures through the real MediaPipe model. No webcam or network.
// node tests/try-on-replay.mjs image.png[,x,y,w,h] ...
import { chromium } from "@playwright/test";
import { build } from "esbuild";
import { readFile } from "node:fs/promises";
import path from "node:path";
import assert from "node:assert/strict";
const root = path.resolve(process.env.AR_ROOT || "platform");
const fixtures = process.argv.slice(2);
if (!fixtures.length) throw Error("Supply one or more local face fixtures");
const bundle = await build({
  stdin: {resolveDir:root, contents:`
    import {getImageFaceLandmarker} from "./lib/mediapipe";
    import {valuttonPose,createFitProfile} from "./lib/valuttonPose";
    import {cameraLight,studioLight} from "./lib/tryOnLight";
    import * as THREE from "three";
    Object.assign(window,{getImageFaceLandmarker,valuttonPose,createFitProfile,THREE,cameraLight,studioLight});
  `}, bundle:true,write:false,tsconfig:path.join(root,"tsconfig.json"),
});
const browser = await chromium.launch({channel:"chrome",args:["--enable-unsafe-swiftshader"]});
try {
  const page = await browser.newPage();
  await page.route("**/*", async route => {
    const {pathname} = new URL(route.request().url());
    if (pathname === "/") return route.fulfill({contentType:"text/html",body:"<main></main>"});
    if (!/^\/(wasm|models)\/[\w.]+$/.test(pathname)) return route.abort();
    return route.fulfill({path:path.join(root,"public",pathname)});
  });
  await page.goto("http://127.0.0.1/");
  await page.addScriptTag({content:bundle.outputFiles[0].text});
  // Controlled exposure change, with no use of a real media device.
  const light = await page.evaluate(() => {
    const panel = document.createElement("canvas");
    panel.width = panel.height = 128;
    Object.assign(panel,{readyState:4,videoWidth:128,videoHeight:128});
    const ctx = panel.getContext("2d");
    const meter = window.studioLight();
    const adapt = window.cameraLight(new window.THREE.Scene(),meter);
    const fill = (a,b) => {
      ctx.fillStyle=a; ctx.fillRect(0,0,64,128);
      ctx.fillStyle=b; ctx.fillRect(64,0,64,128);
      for (let i=0;i<60;i++) adapt(panel,33,64,64,100);
      return meter.toArray();
    };
    return [fill("#888","#111"),fill("#aaa","#fff")];
  });
  assert.ok(light[0][0]<light[1][0] && light[0][1]<0 && light[1][1]>0);
  for (const spec of fixtures) {
    const [file,...crop] = spec.split(",");
    const src = (await readFile(file)).toString("base64");
    const report = await page.evaluate(async ({src,crop})=>{
      const api = await window.getImageFaceLandmarker();
      const img = new Image();
      img.src = "data:image/png;base64," + src;
      await img.decode();
      const canvas = document.createElement("canvas");
      const [x,y,w,h] = crop.length ? crop.map(Number) : [0,0,img.width,img.height];
      canvas.width=w; canvas.height=h;
      canvas.getContext("2d").drawImage(img,x,y,w,h,0,0,w,h);
      const result = api.detect(canvas);
      const face = result.faceLandmarks[0];
      if (!face) throw Error("No face");
      const pose = window.valuttonPose(face,w,h);
      const {Vector3,MathUtils} = window.THREE;
      const fwd = new Vector3(0,0,1).applyQuaternion(pose.rotation);
      const yaw = Math.atan2(fwd.x,fwd.z);
      const inv = pose.rotation.clone().invert();
      const local = i => new Vector3(face[i].x*w-pose.x,pose.y-face[i].y*h,-face[i].z*w-pose.z)
        .applyQuaternion(inv).divideScalar(pose.width);
      const profile = window.createFitProfile();
      const cloud = face.map((_,i) => local(i));
      let maxDrift=0, maxYawError=0, scaleDelta=0, corruptedDelta=0;
      const angles = [...Array(12).fill(0),-20,-35,-20,0,20,35,20,0];
      for (const [index,angle] of angles.entries()) {
        const turn = new window.THREE.Quaternion().setFromAxisAngle(new Vector3(0,1,0),MathUtils.degToRad(angle));
        const projected = cloud.map(pt => {
          const p = pt.clone().applyQuaternion(turn).multiplyScalar(pose.width);
          return {x:.5+p.x/w,y:.45-p.y/h,z:-p.z/w};
        });
        const fitted = window.valuttonPose(projected,w,h);
        profile(fitted,33,index===0);
        maxDrift=Math.max(maxDrift,Math.hypot(fitted.x-w*.5,fitted.y-h*.45));
        maxYawError=Math.max(maxYawError,Math.abs(MathUtils.radToDeg(fitted.yaw)-angle));
        scaleDelta=Math.max(scaleDelta,Math.abs(fitted.width/pose.width-1));
        if (Math.abs(angle)===35) {
          const far = angle>0?454:234;
          projected[far].x += (angle>0?-1:1) * pose.width*.09/w;
          const occluded = window.valuttonPose(projected,w,h);
          profile(occluded,33,false);
          corruptedDelta=Math.max(corruptedDelta,Math.abs(occluded.width/pose.width-1));
        }
      }
      return {sourceYaw:Math.round(MathUtils.radToDeg(yaw)), simulated:angles.length,
        maxDrift,maxYawError,scaleDelta,corruptedDelta};
    },{src,crop});
    console.log(JSON.stringify(report));
    assert.ok(report.maxDrift<1 && report.maxYawError<.2 && report.scaleDelta<.005 && report.corruptedDelta<.02);
  }
} finally {await browser.close()}

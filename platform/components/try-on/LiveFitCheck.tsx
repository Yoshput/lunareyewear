"use client";

import {useEffect, useState} from "react";

type Reading = {yaw:number; pitch:number; errorPx:number; dt:number};

// Local diagnostics only. A single extreme yaw or looking down must not
// complete the test. Count a continuous run of samples in each target band.
export default function LiveFitCheck({detected}: {detected:boolean}) {
  const [report, setReport] = useState("");
  useEffect(() => {
    if (!["localhost","127.0.0.1"].includes(location.hostname) ||
        new URLSearchParams(location.search).get("fitDebug") !== "1") return;
    if (!detected) {
      setReport("");
      return;
    }
    let last = -Infinity, peak = 0;
    const bands = [0, -35, 35].map(angle => ({angle, duration:0, count:0, done:false}));
    const sample = (event: Event) => {
      const {yaw,pitch,errorPx,dt} = (event as CustomEvent<Reading>).detail;
      const level = Math.abs(pitch) <= 15;
      peak = Math.max(peak, errorPx);
      for (const band of bands) {
        if (!level || Math.abs(yaw-band.angle) > (band.angle ? 3 : 6) || dt > 160) {
          band.count = band.duration = 0;
        } else {
          band.count++;
          band.duration += Math.min(80,dt);
          if (band.count >= 5 && band.duration >= 320) band.done = true;
        }
      }
      const now = performance.now();
      if (now - last < 150) return;
      last = now;
      const marks = bands.map(b => (b.done ? "✓ " : "○ ") + b.angle + "°").join("   ");
      const tip = !level ? "Tegakkan kepala" : bands.every(b => b.done) ? "Tiga sudut tercapai" : "Tahan tiap sudut sebentar";
      setReport(`${tip} · ${Math.round(yaw)}° sekarang · ${marks} · Selisih filter maks. ${peak.toFixed(2)} px`);
    };
    window.addEventListener("lunar:fit", sample);
    return () => window.removeEventListener("lunar:fit", sample);
  }, [detected]);
  return report ? <p className="border-t px-4 py-2 text-xs text-slate-700 tabular-nums">Uji AR V12 · {report}</p> : null;
}

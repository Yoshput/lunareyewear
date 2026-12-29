"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { createValuttonModel, disposeValuttonModel } from "@/lib/valuttonGeometry";
import type { ValuttonFrame } from "@/lib/valutton";
import { findPremiumFrame } from "@/lib/premiumCollection";

export interface ValuttonViewHandle { reset: () => void; zoom: (factor: number) => void; rotate: () => void; }
const ValuttonModelView = forwardRef<ValuttonViewHandle, { frame: ValuttonFrame }>(function ValuttonModelView({ frame }, ref) {
  const host = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const [status, setStatus] = useState("Memuat detail frame…");
  useImperativeHandle(ref, () => ({
    reset: () => controlsRef.current?.reset(),
    rotate: () => {
      const camera = cameraRef.current, controls = controlsRef.current;
      if (!camera || !controls) return;
      const offset = camera.position.clone().sub(controls.target);
      offset.applyAxisAngle(new THREE.Vector3(0,1,0), Math.PI / 8);
      camera.position.copy(controls.target).add(offset); controls.update();
    },
    zoom: (factor) => {
      const camera = cameraRef.current, controls = controlsRef.current;
      if (!camera || !controls) return;
      const offset = camera.position.clone().sub(controls.target);
      offset.setLength(THREE.MathUtils.clamp(offset.length() * factor, 0.8, 3.5));
      camera.position.copy(controls.target).add(offset); controls.update();
    },
  }), []);
  useEffect(() => {
    const node = host.current;
    if (!node) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); }
    catch { setStatus("Perangkat ini belum mendukung tampilan 3D. Foto produk tetap dapat dilihat di koleksi."); return; }
    let disposed = false, animation = 0;
    let model: THREE.Group | undefined;
    setStatus("Memuat detail frame…");
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    const displayName = findPremiumFrame(frame.id)?.name ?? frame.name;
    renderer.domElement.setAttribute("aria-label", `Model 3D ${displayName}. Gunakan tombol zoom dan reset untuk mengatur tampilan.`);
    node.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.01, 20);
    camera.position.set(.16,.11,1.55);
    cameraRef.current = camera;
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0,0,-0.12);
    controls.enableDamping = true; controls.enablePan = false;
    controls.minDistance = 0.8; controls.maxDistance = 3.5;
    controls.update(); controls.saveState(); controlsRef.current = controls;
    scene.add(new THREE.HemisphereLight(0xffffff,0x777777,2));
    const light = new THREE.DirectionalLight(0xffffff,2); light.position.set(2,3,4); scene.add(light);
    createValuttonModel(frame).then(result => {
      if (disposed) { disposeValuttonModel(result); return; }
      model = result; scene.add(result); setStatus("");
    }).catch(() => { if (!disposed) setStatus("Foto frame gagal dimuat. Tutup dan buka kembali untuk mencoba lagi."); });
    const resize = () => {
      const { width, height } = node.getBoundingClientRect();
      camera.aspect = width / Math.max(height,1); camera.fov = THREE.MathUtils.radToDeg(2*Math.atan(.42/Math.max(.25,Math.min(1,camera.aspect)))); camera.updateProjectionMatrix(); renderer.setSize(width,height);
    };
    const observer = new ResizeObserver(resize); observer.observe(node); resize();
    const render = () => { controls.update(); renderer.render(scene,camera); animation = requestAnimationFrame(render); }; render();
    return () => {
      disposed = true; cancelAnimationFrame(animation); observer.disconnect(); controls.dispose();
      if (model) disposeValuttonModel(model);
      renderer.dispose(); renderer.domElement.remove(); controlsRef.current = null; cameraRef.current = null;
    };
  }, [frame]);
  return <div className="absolute inset-0">
    <div className="absolute inset-0" ref={host} />
    {status && <p role="status" className="absolute inset-0 z-10 flex items-center justify-center px-8 text-center text-sm text-neutral-500">{status}</p>}
  </div>;
});
export default ValuttonModelView;

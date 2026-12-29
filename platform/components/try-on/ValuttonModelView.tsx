"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { createValuttonModel, disposeValuttonModel } from "@/lib/valuttonGeometry";
import type { ValuttonFrame } from "@/lib/valutton";
import { findPremiumFrame } from "@/lib/premiumCollection";

export interface ValuttonViewHandle {
  reset: () => void;
  zoom: (factor: number) => void;
  rotate: () => void;
}

const ValuttonModelView = forwardRef<
  ValuttonViewHandle,
  { frame?: ValuttonFrame; glbSrc?: string; title?: string }
>(function ValuttonModelView({ frame, glbSrc, title }, ref) {
  const host = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const [status, setStatus] = useState("Memuat detail frame 3D…");

  useImperativeHandle(
    ref,
    () => ({
      reset: () => controlsRef.current?.reset(),
      rotate: () => {
        const camera = cameraRef.current;
        const controls = controlsRef.current;
        if (!camera || !controls) return;
        const offset = camera.position.clone().sub(controls.target);
        offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 8);
        camera.position.copy(controls.target).add(offset);
        controls.update();
      },
      zoom: (factor) => {
        const camera = cameraRef.current;
        const controls = controlsRef.current;
        if (!camera || !controls) return;
        const offset = camera.position.clone().sub(controls.target);
        offset.setLength(THREE.MathUtils.clamp(offset.length() * factor, 0.75, 3.6));
        camera.position.copy(controls.target).add(offset);
        controls.update();
      },
    }),
    [],
  );

  useEffect(() => {
    const node = host.current;
    if (!node) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setStatus("Perangkat ini belum mendukung tampilan 3D.");
      return;
    }

    let disposed = false;
    let animation = 0;
    let valuttonModel: THREE.Group | undefined;
    let envTex: THREE.Texture | undefined;
    let pmrem: THREE.PMREMGenerator | undefined;
    let roomEnv: RoomEnvironment | undefined;

    setStatus("Memuat model 3D…");
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = glbSrc ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping;
    if (glbSrc) renderer.toneMappingExposure = 1.08;

    const displayName =
      title ?? (frame ? (findPremiumFrame(frame.id)?.name ?? frame.name) : "Frame Lunar");
    renderer.domElement.setAttribute(
      "aria-label",
      `Model 3D ${displayName}. Geser untuk memutar dan cubit untuk zoom.`,
    );
    node.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const initRect = node.getBoundingClientRect();
    const isPortrait = initRect.height > initRect.width;
    const camera = new THREE.PerspectiveCamera(34, 1, 0.01, 20);
    camera.position.set(0.32, 0.16, isPortrait ? 2.55 : 2.15);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    // Offset target down slightly so the 3D frame sits centered above the bottom glass dock
    controls.target.set(0, -0.15, -0.04);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.minDistance = 1.05;
    controls.maxDistance = 4.2;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.1;
    controls.update();
    controls.saveState();
    controlsRef.current = controls;

    scene.add(new THREE.HemisphereLight(0xffffff, 0x334155, 1.5));
    const key = new THREE.DirectionalLight(0xffffff, 2.1);
    key.position.set(2.4, 3.2, 4.2);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x93c5fd, 1.1);
    rim.position.set(-2.5, 1.8, -2.2);
    scene.add(rim);

    if (glbSrc) {
      pmrem = new THREE.PMREMGenerator(renderer);
      roomEnv = new RoomEnvironment();
      envTex = pmrem.fromScene(roomEnv, 0.03).texture;
      scene.environment = envTex;

      const loader = new GLTFLoader();
      loader.setMeshoptDecoder(MeshoptDecoder);
      const isCatEye = glbSrc.includes("cateye-pastel-v2");
      const isAviator = glbSrc.includes("aviator-silver-v8");

      loader.load(
        glbSrc,
        (gltf) => {
          if (disposed) return;
          gltf.scene.traverse((obj) => {
            if (!(obj as THREE.Mesh).isMesh) return;
            const mesh = obj as THREE.Mesh;
            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            mats.forEach((m) => {
              const phys = m as THREE.MeshPhysicalMaterial;
              const name = (phys.name || "").toLowerCase();
              const isLens = name.includes("lens") || name.includes("glass");
              if ("transmission" in phys) phys.transmission = 0;
              if (isLens) {
                phys.transparent = true;
                phys.opacity = isAviator ? 0.36 : 0.16;
                if (isCatEye) phys.color.set("#e6f0ff");
                phys.roughness = 0.03;
                phys.metalness = isAviator ? 0.18 : 0.12;
                phys.clearcoat = 1.0;
                phys.clearcoatRoughness = 0.02;
                phys.envMapIntensity = 1.85;
                phys.depthWrite = false;
              } else if (name.includes("pad") || name.includes("sleeve")) {
                phys.transparent = true;
                phys.opacity = name.includes("pad") ? 0.56 : 0.68;
                phys.roughness = 0.16;
                phys.clearcoat = 0.75;
                phys.envMapIntensity = 1.25;
              } else if (isAviator) {
                phys.metalness = 0.92;
                phys.roughness = 0.14;
                phys.clearcoat = 0.6;
                phys.envMapIntensity = 1.7;
              } else {
                phys.transparent = true;
                phys.opacity = 0.9;
                phys.roughness = 0.08;
                phys.clearcoat = 1.0;
                phys.envMapIntensity = 1.5;
              }
              phys.needsUpdate = true;
            });
          });

          const box = new THREE.Box3().setFromObject(gltf.scene);
          const size = new THREE.Vector3();
          const center = new THREE.Vector3();
          box.getSize(size);
          box.getCenter(center);
          gltf.scene.position.sub(center);
          const s = 1.02 / Math.max(size.x, size.y, size.z, 0.001);
          const holder = new THREE.Group();
          holder.add(gltf.scene);
          holder.scale.setScalar(s);
          scene.add(holder);
          setStatus("");
        },
        undefined,
        () => {
          if (!disposed) setStatus("Model 3D gagal dimuat. Coba frame lain.");
        },
      );
    } else if (frame) {
      createValuttonModel(frame)
        .then((result) => {
          if (disposed) {
            disposeValuttonModel(result);
            return;
          }
          valuttonModel = result;
          scene.add(result);
          setStatus("");
        })
        .catch(() => {
          if (!disposed) setStatus("Foto frame gagal dimuat. Coba ulangi.");
        });
    }

    const resize = () => {
      const { width, height } = node.getBoundingClientRect();
      camera.aspect = width / Math.max(height, 1);
      const baseTan = camera.aspect < 0.75 ? 0.52 : 0.44;
      camera.fov = THREE.MathUtils.radToDeg(
        2 * Math.atan(baseTan / Math.max(0.32, Math.min(1, camera.aspect))),
      );
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(node);
    resize();

    const render = () => {
      controls.update();
      renderer.render(scene, camera);
      animation = requestAnimationFrame(render);
    };
    render();

    return () => {
      disposed = true;
      cancelAnimationFrame(animation);
      observer.disconnect();
      controls.dispose();
      if (valuttonModel) disposeValuttonModel(valuttonModel);
      envTex?.dispose();
      pmrem?.dispose();
      roomEnv?.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      controlsRef.current = null;
      cameraRef.current = null;
    };
  }, [frame, glbSrc, title]);

  return (
    <div className="absolute inset-0">
      <div className="absolute inset-0" ref={host} />
      {status && (
        <p
          role="status"
          className="absolute inset-0 z-10 flex items-center justify-center px-8 text-center text-sm text-white/80"
        >
          {status}
        </p>
      )}
    </div>
  );
});

export default ValuttonModelView;

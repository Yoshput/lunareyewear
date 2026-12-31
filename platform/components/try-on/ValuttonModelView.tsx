"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { createValuttonModel, disposeValuttonModel } from "@/lib/valuttonGeometry";
import { lensFinish } from "@/lib/tryOnMaterials";
import { studioLight } from "@/lib/tryOnLight";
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
    camera.position.set(0.28, 0.14, isPortrait ? 2.15 : 1.82);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0, 0);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.minDistance = 0.9;
    controls.maxDistance = 3.8;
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
      loader.load(
        glbSrc,
        (gltf) => {
          if (disposed) {
            disposeValuttonModel(gltf.scene);
            return;
          }
          valuttonModel = gltf.scene;
          // A GLB can share one material across both lenses. Each reflection
          // needs the bounds of its own mesh, even when the texture is shared.
          const light = studioLight();
          gltf.scene.traverse((obj) => {
            if (!(obj instanceof THREE.Mesh) || !/^Lens_/i.test(obj.name)) return;
            const finish = (source: THREE.Material) => {
              const material = source.clone();
              if (material instanceof THREE.MeshStandardMaterial && /^(Optical glass|Sun lens)$/.test(material.name)) {
                lensFinish(material, obj, gltf.scene.userData, light, material.name === "Sun lens");
              }
              material.depthWrite = false;
              material.side = THREE.FrontSide;
              return material;
            };
            obj.material = Array.isArray(obj.material) ? obj.material.map(finish) : finish(obj.material);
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
          const reflectionLight = studioLight();
          result.traverse(mesh => {
            if (mesh instanceof THREE.Mesh && /^Lens_(left|right)$/.test(mesh.name)
                && mesh.material instanceof THREE.MeshStandardMaterial) {
              // Valutton builds a separate material for each lens. Keep the rear visible on rotation.
              lensFinish(mesh.material, mesh, result.userData, reflectionLight);
              mesh.material.side = THREE.DoubleSide;
              mesh.material.forceSinglePass = true;
            }
          });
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

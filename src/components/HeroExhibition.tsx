import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { ArrowUpRight } from "lucide-react";
import { useLanguage } from "../i18n/context";

interface GlbFrameItem {
  id: string;
  name: string;
  shapeId: string;
  shapeEn: string;
  material: string;
  url: string;
  href: string;
  /** Show in lightweight 4-model mobile carousel */
  mobile?: boolean;
  /** Optional extra yaw in radians if model exported sideways/backwards */
  baseYaw?: number;
}

const GLB_FRAMES: GlbFrameItem[] = [
  {
    id: "sunglasses-real-3d",
    name: "Lunar Noir Sun",
    shapeId: "Sunglasses",
    shapeEn: "Sunglasses",
    material: "3D Model · Glossy acetate",
    url: "/glasses/forge3dassets/sunglasses-real.glb",
    href: "/katalog",
    mobile: true,
  },
  {
    id: "caramel-frame-3d",
    name: "Lunar Caramel",
    shapeId: "Caramel Panto",
    shapeEn: "Caramel Panto",
    material: "3D Model · Translucent acetate",
    url: "/glasses/forge3dassets/caramel-frame.glb",
    href: "/katalog",
    mobile: true,
  },
  {
    id: "cat-eye-3d",
    name: "Lunar Cat-Eye",
    shapeId: "Cat-Eye",
    shapeEn: "Cat-Eye",
    material: "3D Model · Pastel acetate",
    url: "/glasses/forge3dassets/cateye-pastel-v2.glb",
    href: "/katalog",
    mobile: true,
  },
  {
    id: "aviator-frame-3d",
    name: "Lunar Aviator",
    shapeId: "Aviator",
    shapeEn: "Aviator",
    material: "3D Model · Gunmetal titanium",
    url: "/glasses/forge3dassets/aviator-frame.glb",
    href: "/katalog",
    mobile: true,
  },
  {
    id: "oval-kecil-3d",
    name: "Lunar Oval",
    shapeId: "Oval",
    shapeEn: "Oval",
    material: "3D Model · Glossy slate acetate",
    url: "/glasses/forge3dassets/oval-kecil-real.glb",
    href: "/katalog",
    mobile: true,
  },
  {
    id: "sculpt-studio",
    name: "Lunar Classic II",
    shapeId: "Optical 3D",
    shapeEn: "Optical 3D",
    material: "3D Model · Acetate & hinge",
    url: "/glasses/glb/glasses_2.glb",
    href: "/katalog",
  },
  {
    id: "heritage-new",
    name: "Lunar Heritage",
    shapeId: "Sculpted 3D",
    shapeEn: "Sculpted 3D",
    material: "3D Model · Textured frame",
    url: "/glasses/glb/glassesnew.glb",
    href: "/katalog",
  },
  {
    id: "sport-shield",
    name: "Lunar Sport",
    shapeId: "Statement Sun",
    shapeEn: "Statement Sun",
    material: "3D Model · Wrap shield",
    url: "/glasses/glb/oaffkley_pervert_glasses.glb",
    href: "/katalog",
  },
];

const TAU = Math.PI * 2;
const PAUSE_MS = 1200; // calm 1.2s pause at center
const TURN_MS = 1450; // ultra-smooth 3D orbit turn

function normalizeAngle(rad: number) {
  let a = rad % TAU;
  if (a > Math.PI) a -= TAU;
  if (a < -Math.PI) a += TAU;
  return a;
}

function easeInOutQuart(t: number) {
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
}

function createSoftShadowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const grad = ctx.createRadialGradient(128, 64, 8, 128, 64, 118);
  grad.addColorStop(0, "rgba(11, 27, 53, 0.34)");
  grad.addColorStop(0.45, "rgba(23, 105, 255, 0.14)");
  grad.addColorStop(1, "rgba(23, 105, 255, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function normalizeModel(root: THREE.Object3D, targetWidth = 2.55, baseYaw = 0) {
  const container = new THREE.Group();
  const pivot = new THREE.Group();
  pivot.rotation.y = baseYaw;
  pivot.add(root);

  // Measure bounds after applying baseYaw
  container.add(pivot);
  container.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(pivot);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  // Center at origin
  pivot.position.sub(center);

  // Auto-orient: glasses are wider (X) than deep (Z). If exported sideways, rotate 90 deg.
  if (size.z > size.x * 1.15) {
    pivot.rotation.y += Math.PI / 2;
    container.updateMatrixWorld(true);
    box.setFromObject(pivot);
    box.getSize(size);
    box.getCenter(center);
    pivot.position.sub(center);
  }

  const maxSpan = Math.max(size.x, size.y, size.z, 0.001);
  const scale = targetWidth / maxSpan;
  container.scale.setScalar(scale);

  return container;
}

export default function HeroExhibition() {
  const { language } = useLanguage();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loadedCount, setLoadedCount] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [activeFrames] = useState<GlbFrameItem[]>(() =>
    typeof window !== "undefined" && window.innerWidth < 768
      ? GLB_FRAMES.filter((f) => f.mobile)
      : GLB_FRAMES,
  );

  const dragRef = useRef({
    active: false,
    hovered: false,
    startX: 0,
    lastX: 0,
    vel: 0,
    moved: false,
  });

  const apiRef = useRef<{ spinTo: (i: number) => void } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 1200;
    const height = container.clientHeight || 420;

    const isMobileInit = width < 768;
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: isMobileInit ? "default" : "high-performance",
    });
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, isMobileInit ? 1.5 : 2),
    );
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Gallery studio environment reflections (glass & brushed titanium shine)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 60);
    camera.position.set(0, 0.38, 7.25);
    camera.lookAt(0, -0.02, 0);

    // 3-point luxury optical studio lighting
    const hemi = new THREE.HemisphereLight(0xffffff, 0x334155, 0.78);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfffdf8, 1.85);
    key.position.set(4.5, 6.5, 7);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0x60a5fa, 1.15);
    rim.position.set(-5.5, 3.5, -4);
    scene.add(rim);

    const fill = new THREE.DirectionalLight(0xe2ecff, 0.52);
    fill.position.set(-4, -0.5, 5.5);
    scene.add(fill);

    const shadowTex = createSoftShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(3.1, 1.35);

    const total = activeFrames.length;
    const step = TAU / total;

    const slots: Array<{
      group: THREE.Group;
      modelHolder: THREE.Group;
      shadow: THREE.Mesh;
      loaded: boolean;
      loadAlpha: number;
    }> = activeFrames.map(() => {
      const group = new THREE.Group();
      const modelHolder = new THREE.Group();
      group.add(modelHolder);

      const shadowMat = new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0,
      });
      const shadow = new THREE.Mesh(shadowGeo, shadowMat);
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = -0.95;
      group.add(shadow);

      scene.add(group);
      return { group, modelHolder, shadow, loaded: false, loadAlpha: 0 };
    });

    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    let disposed = false;
    let loaded = 0;

    // Load lightest GLBs first so the 3D scene appears fast, then heavy PBR models
    const startLoad = (idx: number) => {
      const item = activeFrames[idx];
      loader.load(
        item.url,
        (gltf) => {
          if (disposed) return;
          gltf.scene.traverse((obj) => {
            if ((obj as THREE.Mesh).isMesh) {
              const mesh = obj as THREE.Mesh;
              const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
              mats.forEach((m) => {
                if (!m || !("color" in m)) return;
                const std = m as THREE.MeshStandardMaterial;

                // Keep all authentic PBR maps & fine surface details intact
                if ("envMapIntensity" in std) std.envMapIntensity = 1.0;

                // Only adjust optical lens materials so glass looks crystal-clear (no frosted milkiness)
                const isLens =
                  std.name === "Glasses_glass" ||
                  std.name === "Material.004" ||
                  std.name === "Lenses" ||
                  std.name === "Optical glass" ||
                  /fingerprint/i.test(std.name) ||
                  /\blens\b/i.test(std.name);

                // Mobile-smooth PBR reflections for Forge3D Cat-Eye: replace expensive
                // KHR_materials_transmission full-screen pass with crisp clearcoat + alpha.
                if (item.id === "cat-eye-3d" || item.id === "caramel-frame-3d") {
                  const phys = m as THREE.MeshPhysicalMaterial;
                  if ("transmission" in phys) phys.transmission = 0;
                  if (isLens) {
                    phys.transparent = true;
                    phys.opacity = 0.16;
                    phys.color.set("#e6f0ff");
                    phys.roughness = 0.03;
                    phys.metalness = 0.12;
                    phys.clearcoat = 1.0;
                    phys.clearcoatRoughness = 0.02;
                    phys.envMapIntensity = 1.75;
                    phys.depthWrite = false;
                  } else if (std.name === "Nose pad") {
                    phys.transparent = true;
                    phys.opacity = 0.65;
                    phys.roughness = 0.12;
                    phys.clearcoat = 0.85;
                    phys.envMapIntensity = 1.25;
                  } else if (/hinge|screw|core|recess/i.test(std.name)) {
                    phys.envMapIntensity = 1.7;
                  } else {
                    // Glossy translucent acetate revealing internal golden hinge & core wire
                    phys.transparent = true;
                    phys.opacity = item.id === "caramel-frame-3d" ? 0.86 : 0.9;
                    phys.roughness = 0.08;
                    phys.clearcoat = 1.0;
                    phys.clearcoatRoughness = 0.05;
                    phys.envMapIntensity = 1.5;
                  }
                  phys.needsUpdate = true;
                } else if (item.id === "aviator-frame-3d") {
                  const phys = m as THREE.MeshPhysicalMaterial;
                  if ("transmission" in phys) phys.transmission = 0;
                  if (isLens) {
                    phys.transparent = true;
                    phys.opacity = 0.18;
                    phys.color.set("#e6f0ff");
                    phys.roughness = 0.03;
                    phys.metalness = 0.14;
                    phys.clearcoat = 1.0;
                    phys.clearcoatRoughness = 0.02;
                    phys.envMapIntensity = 1.8;
                    phys.depthWrite = false;
                  } else if (/nose pad|silicone|ear sleeve/i.test(std.name)) {
                    phys.transparent = true;
                    phys.opacity = std.name === "Ear sleeve" ? 0.65 : 0.45;
                    phys.roughness = 0.18;
                    phys.clearcoat = 0.7;
                    phys.envMapIntensity = 1.25;
                  } else if (/hinge|screw|core|pad mount|pad pin|recess|pad slot/i.test(std.name)) {
                    phys.envMapIntensity = 1.75;
                  } else {
                    // Gunmetal titanium frame, edge, and temples
                    phys.roughness = 0.14;
                    phys.metalness = 0.92;
                    phys.clearcoat = 0.65;
                    phys.clearcoatRoughness = 0.08;
                    phys.envMapIntensity = 1.7;
                  }
                  phys.needsUpdate = true;
                } else if (item.id === "oval-kecil-3d") {
                  const phys = m as THREE.MeshPhysicalMaterial;
                  if ("transmission" in phys) phys.transmission = 0;
                  if (isLens) {
                    phys.transparent = true;
                    phys.opacity = 0.16;
                    phys.color.set("#e6f0ff");
                    phys.roughness = 0.03;
                    phys.metalness = 0.12;
                    phys.clearcoat = 1.0;
                    phys.clearcoatRoughness = 0.02;
                    phys.envMapIntensity = 1.75;
                    phys.depthWrite = false;
                  } else if (/hinge|screw|recess/i.test(std.name)) {
                    phys.envMapIntensity = 1.65;
                  } else {
                    // Glossy deep slate acetate frame, edge, nosepads, and temples
                    phys.roughness = 0.16;
                    phys.clearcoat = 1.0;
                    phys.clearcoatRoughness = 0.06;
                    phys.envMapIntensity = 1.35;
                  }
                  phys.needsUpdate = true;
                } else if (item.id === "sunglasses-real-3d") {
                  const phys = m as THREE.MeshPhysicalMaterial;
                  if ("transmission" in phys) phys.transmission = 0;
                  if (isLens) {
                    // Preserve native dark smoke tint while eliminating costly transmission pass
                    phys.transparent = true;
                    phys.opacity = 0.72;
                    phys.roughness = 0.04;
                    phys.metalness = 0.14;
                    phys.clearcoat = 1.0;
                    phys.clearcoatRoughness = 0.02;
                    phys.envMapIntensity = 1.75;
                    phys.depthWrite = false;
                  } else if (/hinge|screw|recess/i.test(std.name)) {
                    phys.envMapIntensity = 1.65;
                  } else {
                    // Glossy black acetate frame, edge, nosepads, and temples
                    phys.roughness = 0.14;
                    phys.clearcoat = 1.0;
                    phys.clearcoatRoughness = 0.06;
                    phys.envMapIntensity = 1.35;
                  }
                  phys.needsUpdate = true;
                } else if (isLens) {
                  std.map = null;
                  std.transparent = true;
                  std.opacity = item.id === "atelier-pbr" ? 0.48 : 0.14;
                  std.color.set(item.id === "atelier-pbr" ? "#1e293b" : "#e8f1ff");
                  std.depthWrite = false;
                  std.roughness = 0.04;
                  std.metalness = 0.18;
                  if ("envMapIntensity" in std) std.envMapIntensity = 1.45;
                  std.needsUpdate = true;
                } else {
                  if ("envMapIntensity" in std) std.envMapIntensity = 1.05;
                  if (item.id === "minimal-frame" && std.name === "Glasses_frame") {
                    std.color.set("#4a3222");
                    std.roughness = 0.24;
                    std.metalness = 0.12;
                  } else if (item.id === "minimal-frame" && std.name === "Glasses_metal") {
                    std.color.set("#b59254");
                    std.roughness = 0.24;
                    std.metalness = 0.82;
                  }
                }
              });
            }
          });
          const normalized = normalizeModel(gltf.scene, 3.08, item.baseYaw || 0);
          slots[idx].modelHolder.add(normalized);
          slots[idx].loaded = true;
          loaded += 1;
          setLoadedCount(loaded);
        },
        undefined,
        (err) => {
          console.warn(`[Hero3D] Failed to load ${item.url}`, err);
        },
      );
    };

    // Load flagship lightweight Forge3D models first, then remaining models sequentially
    activeFrames.forEach((_, idx) => {
      window.setTimeout(() => {
        if (!disposed) startLoad(idx);
      }, idx === 0 ? 0 : idx * 240);
    });

    // Animation state
    let orbitAngle = 0;
    let turnState: { start: number; from: number; to: number } | null = null;
    let holdUntil = performance.now() + PAUSE_MS;
    let activeIdx = 0;
    let lastTime = performance.now();
    let raf = 0;

    apiRef.current = {
      spinTo: (idx: number) => {
        const desired = -idx * step;
        turnState = {
          start: performance.now(),
          from: orbitAngle,
          to: orbitAngle + normalizeAngle(desired - orbitAngle),
        };
      },
    };

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 1200;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    let inView = true;
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((e) => e.isIntersecting);
      },
      { threshold: 0.01 },
    );
    io.observe(container);

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (document.hidden || !inView) {
        lastTime = now;
        return;
      }

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (turnState) {
        const t = Math.min(1, (now - turnState.start) / TURN_MS);
        orbitAngle = turnState.from + (turnState.to - turnState.from) * easeInOutQuart(t);
        if (t >= 1) {
          orbitAngle = turnState.to;
          turnState = null;
          holdUntil = now + PAUSE_MS;
        }
      } else if (!dragRef.current.active) {
        if (Math.abs(dragRef.current.vel) > 0.008) {
          orbitAngle += dragRef.current.vel * dt;
          dragRef.current.vel *= Math.pow(0.06, dt);
          holdUntil = now + PAUSE_MS;
        } else if (!dragRef.current.hovered && now >= holdUntil && loaded > 0) {
          const nextSlot = Math.round(orbitAngle / step) - 1;
          turnState = {
            start: now,
            from: orbitAngle,
            to: nextSlot * step,
          };
        }
      }

      const isMobile = (container.clientWidth || 1200) < 768;
      // Pull camera back for refined gallery proportions
      const targetCamZ = isMobile ? 8.15 : 7.25;
      if (Math.abs(camera.position.z - targetCamZ) > 0.01) {
        camera.position.z += (targetCamZ - camera.position.z) * Math.min(1, dt * 6);
      }

      // Generous spacing on both desktop & mobile so frames never collide
      const radiusX = isMobile ? 4.45 : 5.35;
      const radiusZ = isMobile ? 3.6 : 3.9;

      let bestIdx = activeIdx;
      let bestCos = -Infinity;

      for (let i = 0; i < total; i++) {
        const s = slots[i];
        if (s.loaded && s.loadAlpha < 1) {
          s.loadAlpha = Math.min(1, s.loadAlpha + dt * 2.6);
        }

        const theta = normalizeAngle(i * step + orbitAngle);
        const sinT = Math.sin(theta);
        const cosT = Math.cos(theta);
        const depth = (cosT + 1) / 2;

        if (cosT > bestCos) {
          bestCos = cosT;
          bestIdx = i;
        }

        const x = sinT * radiusX;
        const z = (cosT - 1) * radiusZ;
        const floatY = Math.sin(now * 0.00145 + i * 1.3) * (0.045 + depth * 0.075);

        s.group.position.set(x, floatY + (1 - depth) * 0.14, z);
        const popScale = 0.85 + s.loadAlpha * 0.15;
        const sc = (0.38 + depth * 0.66) * popScale;
        s.group.scale.setScalar(sc);

        // Smoothly tilt center frame so 3D hinges & temples catch the spotlight
        const centerTurn = depth > 0.88 ? Math.sin(now * 0.001) * 0.32 : 0;
        s.modelHolder.rotation.y = -sinT * 0.62 + centerTurn;
        s.modelHolder.rotation.x = 0.05 + (1 - depth) * 0.08;

        // Ground shadow reacts smoothly to float height, depth & fade-in
        const shMat = s.shadow.material as THREE.MeshBasicMaterial;
        shMat.opacity = (0.14 + depth * 0.7) * s.loadAlpha;
        const shScale = 0.72 + depth * 0.32 - floatY * 0.55;
        s.shadow.scale.set(shScale, shScale, 1);

        // Clean horizon cull so only the front trio shows and no rear model peeks through clear lenses
        const minCos = isMobile ? 0.15 : 0.25;
        s.group.visible = cosT > minCos && s.loaded && s.loadAlpha > 0.02;
      }

      if (bestIdx !== activeIdx) {
        activeIdx = bestIdx;
        setActiveIndex(bestIdx);
      }

      renderer.render(scene, camera);
    };

    raf = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", handleResize);
      envTex.dispose();
      pmrem.dispose();
      shadowTex?.dispose();
      shadowGeo.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      apiRef.current = null;
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest(".exhibition-caption")) return;
    dragRef.current.active = true;
    dragRef.current.moved = false;
    dragRef.current.startX = e.clientX;
    dragRef.current.lastX = e.clientX;
    dragRef.current.vel = 0;
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.lastX;
    if (Math.abs(e.clientX - dragRef.current.startX) > 6) {
      dragRef.current.moved = true;
    }
    dragRef.current.lastX = e.clientX;
    dragRef.current.vel = dx * 0.22;
  };

  const handlePointerEnd = () => {
    dragRef.current.active = false;
    setIsDragging(false);
  };

  const active = activeFrames[activeIndex] || activeFrames[0];

  return (
    <div
      className={"hero-exhibition hero-3d-stage" + (isDragging ? " is-dragging" : "")}
      onMouseEnter={() => {
        dragRef.current.hovered = true;
      }}
      onMouseLeave={() => {
        dragRef.current.hovered = false;
        handlePointerEnd();
      }}
      role="region"
      aria-roledescription="carousel"
      aria-label={
        language === "id"
          ? "Etalase 3D Asli Koleksi Frame Lunar Eyewear"
          : "Real 3D Exhibition of Lunar Eyewear Frames"
      }
    >
      <div className="exhibition-spotlight" aria-hidden="true" />

      <div
        ref={mountRef}
        className="hero-3d-canvas"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
      />

      {loadedCount === 0 && (
        <div className="hero-3d-loading" aria-live="polite">
          Memuat model 3D...
        </div>
      )}

      <div className="hero-product-label exhibition-caption">
        <span className="small-dot" />
        <div>
          <strong>{active.name}</strong>
          <p>
            {language === "id" ? active.shapeId : active.shapeEn} ·{" "}
            {active.material}
          </p>
        </div>
        <a
          href={active.href}
          className="icon-button"
          aria-label={`Lihat ${active.name}`}
        >
          <ArrowUpRight size={18} />
        </a>
      </div>
    </div>
  );
}

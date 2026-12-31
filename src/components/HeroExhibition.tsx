import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useLanguage } from "../i18n/context";
import type { StageEvent, StageMessage } from "./hero.worker";

interface GlbFrameItem {
  id: string;
  name: string;
  shapeId: string;
  shapeEn: string;
  material: string;
  url: string;
  href: string;
  /** Include in the lightweight mobile carousel */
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
    id: "classic-black-3d",
    name: "Lunar Classic II",
    shapeId: "Bingkai hitam",
    shapeEn: "Black frame",
    material: "3D",
    url: "/glasses/forge3dassets/Frame-Hitam-4K.glb",
    href: "/katalog",
    mobile: true,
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
const MOBILE_FRAMES = GLB_FRAMES.filter((frame) => frame.mobile);

type Props = { onFirstFrame: () => void; onUnavailable: () => void };

export default function HeroExhibition({ onFirstFrame, onUnavailable }: Props) {
  const { language } = useLanguage();
  const mountRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMobile] = useState(() => window.innerWidth < 1024);
  const activeFrames = isMobile ? MOBILE_FRAMES : GLB_FRAMES;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const canvas = document.createElement("canvas");
    if (!canvas.transferControlToOffscreen || typeof Worker === "undefined") {
      onUnavailable();
      return;
    }
    let worker: Worker | undefined;
    const measure = () => ({
      width: container.clientWidth,
      height: container.clientHeight,
      dpr: Math.min(
        window.devicePixelRatio || 1,
        window.innerWidth < 1024 ? 1.25 : 1.5,
      ),
    });
    try {
      const offscreen = canvas.transferControlToOffscreen();
      worker = new Worker(new URL("./hero.worker.ts", import.meta.url), {
        type: "module",
      });
      worker.onmessage = ({ data }: MessageEvent<StageEvent>) => {
        if (data.type === "active") setActiveIndex(data.index);
        else if (data.type === "ready") onFirstFrame();
        else onUnavailable();
      };
      worker.onerror = onUnavailable;
      container.appendChild(canvas);
      const init: StageMessage = {
        type: "init",
        isMobile,
        gentle: matchMedia("(prefers-reduced-motion: reduce)").matches,
        ...measure(),
        frames: activeFrames,
        canvas: offscreen,
      };
      worker.postMessage(init, [offscreen]);
    } catch {
      worker?.terminate();
      canvas.remove();
      onUnavailable();
      return;
    }
    const send = (message: StageMessage) => worker?.postMessage(message);
    let visible = true;
    const sync = () =>
      send({ type: "visible", value: visible && !document.hidden });
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    view.observe(container);
    document.addEventListener("visibilitychange", sync);
    const resize = new ResizeObserver(() => {
      const size = measure();
      if (size.width && size.height) send({ type: "resize", ...size });
    });
    resize.observe(container);

    let dragX: number | null = null;
    function drag(distance = 0) {
      send({ type: "drag", active: dragX !== null, distance });
    }
    canvas.onpointerdown = (e) => {
      if (!e.isPrimary) return;
      canvas.setPointerCapture(e.pointerId);
      dragX = e.clientX;
      drag();
    };
    canvas.onpointermove = (e) => {
      if (dragX === null || !e.isPrimary) return;
      drag(e.clientX - dragX);
      dragX = e.clientX;
    };
    canvas.onlostpointercapture = () => {
      dragX = null;
      drag();
    };
    return () => {
      view.disconnect();
      resize.disconnect();
      document.removeEventListener("visibilitychange", sync);
      worker?.terminate();
      canvas.remove();
    };
  }, [activeFrames, isMobile, onFirstFrame, onUnavailable]);

  const active = activeFrames[activeIndex];
  return (
    <div
      className="hero-exhibition hero-3d-stage"
      role="region"
      aria-label={
        language === "id"
          ? "Koleksi kacamata 3D Lunar"
          : "Lunar 3D eyewear collection"
      }
    >
      <div ref={mountRef} className="hero-3d-canvas" />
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
          aria-label={`${language === "id" ? "Lihat" : "View"} ${active.name}`}
        >
          <ArrowUpRight size={18} />
        </a>
      </div>
    </div>
  );
}

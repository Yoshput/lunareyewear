"use client";

/** Orthographic camera overlay. One scene unit equals one CSS pixel. */
import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { FaceLandmarkerResult } from "@mediapipe/tasks-vision";
import type { GlassesRendererHandle } from "./GlassesRenderer";
import { emaAlpha } from "@/lib/landmarks";
import { computeCoverTransform, videoPxToContainerPx } from "@/lib/videoCover";
import { mountFrame, tryOnFacePose } from "@/lib/tryOnPose";
import { prepareTryOnModel } from "@/lib/tryOnMaterials";
import { bindTemples } from "@/lib/tryOnTemples";
import { createFitProfile } from "@/lib/valuttonPose";
import { bindShadows, cameraLight, studioLight } from "@/lib/tryOnLight";
import { VALUTTON_FRAMES } from "@/lib/valutton";
import { createValuttonModel, disposeValuttonModel } from "@/lib/valuttonGeometry";

interface Props {
  cameraVideo?: React.RefObject<HTMLVideoElement>;
  width: number;
  height: number;
  videoWidth: number;
  videoHeight: number;
  model3DSrc?: string;
  frameWidthMm?: number;
  bridgeMm?: number;
  templeMm?: number;
  frameColor?: string;
  metalColor?: string;
  isTinted?: boolean;
  style?: string;
  fitWidthRatio?: number;
  ipdScaleRef?: number;
  yOffsetRatio?: number;
  maxFaces?: number;
  pivotOffset?: { x: number; y: number; z: number };
  rotationOffsetDeg?: { x: number; y: number; z: number };
  templeFadeStart?: number;
  manualOffsetX?: number;
  manualOffsetY?: number;
  manualScale?: number;
  manualRotation?: number;
  onModelStatus?: (status: "loading" | "ready" | "error") => void;
}

const Glasses3DRenderer = forwardRef<GlassesRendererHandle, Props>(
  function Glasses3DRenderer(
    {
      width, height, videoWidth, videoHeight, cameraVideo,
      model3DSrc,
      isTinted = false,
      fitWidthRatio = 1.45, ipdScaleRef = 1.0, yOffsetRatio = 0,
      maxFaces = 4,
      pivotOffset, rotationOffsetDeg,
      manualOffsetX = 0, manualOffsetY = 0, manualScale = 1.0, manualRotation = 0,
      onModelStatus,
    },
    ref
  ) {
    const canvasRef   = useRef<HTMLCanvasElement>(null);
    const sceneRef    = useRef<THREE.Scene | null>(null);
    const cameraRef   = useRef<THREE.OrthographicCamera | null>(null);
    const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
    const modelsRef   = useRef<THREE.Group[]>([]);
    const temples = useRef<ReturnType<typeof bindTemples>[]>([]);
    const shadows = useRef<ReturnType<typeof bindShadows>[]>([]);
    const profiles = useRef<ReturnType<typeof createFitProfile>[]>([]);
    const meter = useRef<ReturnType<typeof cameraLight> | null>(null);
    const diagnostics = useRef(false);
    const pivotX = pivotOffset?.x ?? 0, pivotY = pivotOffset?.y ?? 0, pivotZ = pivotOffset?.z ?? 0;
    const rotX = rotationOffsetDeg?.x ?? 0, rotY = rotationOffsetDeg?.y ?? 0, rotZ = rotationOffsetDeg?.z ?? 0;

    useEffect(() => {
      if (!canvasRef.current || width === 0 || height === 0) return;
      const canvas = canvasRef.current;
      diagnostics.current = ["localhost", "127.0.0.1"].includes(location.hostname) &&
        new URLSearchParams(location.search).get("fitDebug") === "1";
      const scene  = new THREE.Scene();
      sceneRef.current = scene;

      // OrthographicCamera: 1 unit = 1 CSS pixel (pixel-perfect mapping)
      const camera = new THREE.OrthographicCamera(
        -width / 2, width / 2, height / 2, -height / 2, -2000, 2000
      );
      camera.position.set(0, 0, 500);
      cameraRef.current = camera;

      const isMobile =
        typeof window !== "undefined" &&
        (window.innerWidth < 768 || window.matchMedia("(pointer: coarse)").matches);
      // On mobile devices, cap DPR to 1.25 to prevent melting mobile Adreno/Mali GPUs
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 2);
      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: !isMobile, // Disable expensive MSAA on mobile for 2x framerate boost
          powerPreference: "high-performance",
          preserveDrawingBuffer: true,
        });
      } catch (err) {
        console.warn("Glasses3DRenderer WebGL init failed:", err);
        onModelStatus?.("error");
        return;
      }
      renderer.setSize(width, height, false);
      renderer.setPixelRatio(dpr);
      renderer.setClearColor(0x000000, 0);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.02;
      renderer.localClippingEnabled = false;
      rendererRef.current = renderer;

      const isValutton = model3DSrc?.startsWith("valutton:");
      const pmremGenerator = isValutton ? null : new THREE.PMREMGenerator(renderer);
      pmremGenerator?.compileEquirectangularShader();
      const roomEnv = new RoomEnvironment();
      const environment = pmremGenerator?.fromScene(roomEnv, 0.04);
      scene.environment = environment?.texture ?? null;

      const light = studioLight();
      meter.current = cameraLight(scene, light);

      let disposed = false;
      let source: THREE.Group | undefined;
      modelsRef.current = [];
      const install = (model: THREE.Group) => {
        if (disposed) {
          disposeValuttonModel(model);
          return;
        }
        source = model;
        modelsRef.current = Array.from({ length: maxFaces }, () => {
          const clone = model.clone(true);
          temples.current.push(bindTemples(clone));
          shadows.current.push(bindShadows(clone, light));
          profiles.current.push(createFitProfile());
          clone.visible = false;
          scene.add(clone);
          return clone;
        });
        onModelStatus?.("ready");
      };
      const failed = (error: unknown) => {
        if (disposed) return;
        console.warn("Frame 3D gagal dimuat", error);
        onModelStatus?.("error");
      };

      onModelStatus?.("loading");
      if (isValutton) {
        const frame = VALUTTON_FRAMES.find(item => model3DSrc === `valutton:${item.id}`);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.NoToneMapping;
        if (frame) createValuttonModel(frame, true).then(model => {
          prepareTryOnModel(model, isTinted, light);
          install(model);
        }).catch(failed);
        else onModelStatus?.("error");
      } else if (model3DSrc) {
        const loader = new GLTFLoader();
        loader.setMeshoptDecoder(MeshoptDecoder);
        loader.loadAsync(model3DSrc).then(({ scene: raw }) => {
          prepareTryOnModel(raw, isTinted, light);
          install(mountFrame(raw,
            { x: pivotX, y: pivotY, z: pivotZ },
            { x: rotX, y: rotY, z: rotZ },
          ));
        }).catch(failed);
      }

      renderer.render(scene, camera);

      return () => {
        disposed = true;
        temples.current.forEach(fit => fit.dispose());
        temples.current = [];
        shadows.current.forEach(shadow => shadow.dispose());
        shadows.current = [];
        profiles.current = [];
        meter.current = null;
        if (source) disposeValuttonModel(source);
        modelsRef.current = [];
        rendererRef.current = null;
        sceneRef.current = null;
        cameraRef.current = null;
        roomEnv.dispose();
        environment?.dispose();
        pmremGenerator?.dispose();
        renderer.dispose();
      };
    }, [width, height, maxFaces, model3DSrc, isTinted, onModelStatus,
        pivotX, pivotY, pivotZ, rotX, rotY, rotZ]);

    useImperativeHandle(ref, () => ({
      get canvas() { return canvasRef.current; },

      updateFromResult(result: FaceLandmarkerResult, deltaTime = 16.67) {
        const scene    = sceneRef.current;
        const camera   = cameraRef.current;
        const renderer = rendererRef.current;
        const models   = modelsRef.current;
        if (!scene || !camera || !renderer || !videoWidth || !videoHeight) return;

        const transform = computeCoverTransform(videoWidth, videoHeight, width, height);
        const faces     = result.faceLandmarks ?? [];

        models.forEach((model, i) => {
          const face = faces[i];
          const pose = face && tryOnFacePose(face, videoWidth, videoHeight, fitWidthRatio);
          if (!pose) {
            model.visible = false;
            return;
          }
          const center = videoPxToContainerPx(pose, transform);
          const rawWidth = pose.width * transform.scale;
          const jump = Math.hypot(model.position.x - (center.x - width/2),
            model.position.y - (height/2 - center.y)) > rawWidth * .45;
          profiles.current[i]?.(pose, deltaTime, !model.visible || jump || deltaTime > 160);
          if (!i) meter.current?.(cameraVideo?.current ?? null, deltaTime, pose.x, pose.y, pose.width);
          // The frame ratio is already in pose.width. The separate IPD
          // multiplier is only used by the older photobooth calibration.
          const size = pose.width * transform.scale * (ipdScaleRef || 1);
          const target = new THREE.Vector3(center.x - width / 2, height / 2 - center.y, pose.z * transform.scale);
          if (manualRotation) {
            pose.rotation.multiply(new THREE.Quaternion().setFromAxisAngle(
              new THREE.Vector3(0, 0, 1), THREE.MathUtils.degToRad(manualRotation),
            ));
          }
          // The user adjustment belongs to the head, not to the screen.
          const adjust = new THREE.Vector3(manualOffsetX, yOffsetRatio * size + manualOffsetY, 0);
          target.add(adjust.clone().applyQuaternion(pose.rotation));
          // A fit slider adjusts the front only. Keep ear contacts fixed to
          // the wearer, even when the user chooses an oversized preview.
          for (const support of pose.supports) {
            support.multiplyScalar(pose.width * transform.scale).sub(adjust).divideScalar(size);
          }
          const travel = Math.hypot(model.position.x - target.x, model.position.y - target.y) / size;
          const angle = model.quaternion.angleTo(pose.rotation);
          const fresh = !model.visible || travel > 0.38 || angle > 0.7 || deltaTime > 160;
          const {smoothstep, lerp} = THREE.MathUtils;
          const movement = smoothstep(travel, .002, .023);
          const turn = smoothstep(angle, .008, .08);
          const resizing = smoothstep(Math.abs(model.scale.x / (size * manualScale) - 1), .018, .10);
          // Dampen subpixel jitter, but bound lag to 0.35% of the rim width
          // when moving. Rotation and size must not drag the nose anchor.
          const follow = Math.max(emaAlpha(deltaTime, lerp(68, 6, movement)), 1 - .0035 / Math.max(travel, 1e-6));
          const scaleBlend = fresh ? 1 : emaAlpha(deltaTime, lerp(100, 18, resizing));
          model.position.lerp(target, fresh ? 1 : follow);
          model.quaternion.slerp(pose.rotation, fresh ? 1 : Math.max(
            emaAlpha(deltaTime, lerp(72, 7, turn)), 1 - .008 / Math.max(angle, 1e-6)));
          model.scale.setScalar(THREE.MathUtils.lerp(model.scale.x, size * manualScale, scaleBlend));
          const contactScale = model.scale.x / size;
          temples.current[i]?.update(pose.supports, fresh ? 1 : emaAlpha(deltaTime, lerp(100, 34, turn)), contactScale);
          shadows.current[i]?.update(temples.current[i].contacts);
          model.visible = true;
          if (diagnostics.current && !i) {
            const front = new THREE.Vector3(0, 0, 1).applyQuaternion(model.quaternion);
            window.dispatchEvent(new CustomEvent("lunar:fit", { detail: {
              yaw: Math.atan2(front.x, front.z) * 180 / Math.PI,
              pitch: THREE.MathUtils.radToDeg(pose.pitch),
              errorPx: Math.hypot(model.position.x - target.x, model.position.y - target.y),
              dt: deltaTime,
            }}));
          }
        });

        renderer.render(scene, camera);
      },
    }), [cameraVideo, fitWidthRatio, height, ipdScaleRef, videoHeight, videoWidth, width, yOffsetRatio, manualScale, manualOffsetX, manualOffsetY, manualRotation]);

    return (
      <canvas ref={canvasRef} data-ar-version="12" width={width} height={height}
        className="pointer-events-none absolute inset-0 h-full w-full" />
    );
  }
);

export default Glasses3DRenderer;

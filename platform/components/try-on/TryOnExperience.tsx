"use client";

import { useSearchParams } from "next/navigation";
import ValuttonCollection from "./ValuttonCollection";

/**
 * TryOnExperience.tsx · Lunar Eyewear
 * Unified entry point for /try-on hosting the full-screen 100dvh frosted-glass
 * studio (Forge3D GLB + Premium 3D + Koleksi Lainnya real-photo frames).
 */
export default function TryOnExperience() {
  const searchParams = useSearchParams();
  const requestedFrameParam = searchParams?.get("frame");
  return <ValuttonCollection initialFrameId={requestedFrameParam} />;
}

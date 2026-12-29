"use client";

import { useEffect, useState } from "react";

/**
 * Resolves a public customer route when inside an admin subdomain.
 */
export function resolvePublicUrl(path: string): string {
  if (typeof window !== "undefined") {
    const h = window.location.hostname.toLowerCase();
    if (h === "admin.localhost") {
      return `http://localhost:${window.location.port || "5174"}${path}`;
    }
  }
  return path;
}

export function usePublicUrl(path: string): string {
  const [href, setHref] = useState(path);
  useEffect(() => {
    setHref(resolvePublicUrl(path));
  }, [path]);
  return href;
}

import { useEffect, useRef, useState } from "react";
import { forgetFrame, importFrame, savedFrames } from "@/lib/localFrames";
import type { LibraryFrame } from "@/lib/webArContract";

export function useLocalFrames() {
  const [items, setItems] = useState<LibraryFrame[]>([]);
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const leases = useRef(new Set<string>());
  const mounted = useRef(false);
  useEffect(() => {
    if (!["localhost", "127.0.0.1"].includes(location.hostname)) return;
    mounted.current = true;
    let cancelled = false;
    const urls = leases.current;
    savedFrames().then(frames => {
      if (cancelled) return frames.forEach(f => URL.revokeObjectURL(f.url));
      frames.forEach(f => urls.add(f.url));
      setItems(frames);
      setEnabled(true);
    }).catch(() => {
      if (!cancelled) setNote("Penyimpanan lokal browser tidak tersedia.");
    });
    return () => {
      cancelled = true;
      mounted.current = false;
      urls.forEach(url => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  async function add(file: File) {
    setBusy(true);
    setNote("");
    try {
      const entry = await importFrame(file);
      if (!mounted.current) return URL.revokeObjectURL(entry.url);
      const existing = items.find(m => m.id === entry.id);
      if (existing) {
        URL.revokeObjectURL(entry.url);
        setNote("Model ini sudah ada di browser.");
        return existing;
      }
      leases.current.add(entry.url);
      setItems(list => [entry, ...list]);
      setNote("Tersimpan di browser ini. Model tidak diunggah.");
      return entry;
    } catch (error) {
      setNote(error instanceof Error && !(error instanceof DOMException)
        ? error.message : "Periksa ruang penyimpanan browser.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    const entry = items.find(m => m.id === id);
    if (!entry || !window.confirm("Hapus salinan model ini dari browser? Berkas asli tetap ada.")) return false;
    try {
      await forgetFrame(id);
      setItems(list => list.filter(item => item.id !== id));
      leases.current.delete(entry.url);
      URL.revokeObjectURL(entry.url);
      setNote("");
      return true;
    } catch {
      setNote("Salinan lokal gagal dihapus.");
      return false;
    }
  }
  return { enabled, busy, items, add, remove, note };
}

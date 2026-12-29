import { useEffect, useRef, useState } from "react";
import type {
  FaceLandmarker,
  NormalizedLandmark,
} from "@mediapipe/tasks-vision";
import { getFaceLandmarker, getImageFaceLandmarker } from "./mediapipe";
import { computeGlassesAnchor } from "./landmarks";
import { FRAME_LAYOUTS } from "./frameLayouts";
import { COLOR_FILTERS } from "./colorFilters";
import { useContent } from "./content";
import { useLanguage } from "../i18n/context";
import { whatsappUrl } from "../business";

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(Error("Gambar tidak dapat dibuka."));
    img.src = src;
  });
}
function download(src: string, name: string) {
  const a = document.createElement("a");
  a.href = src;
  a.download = name;
  a.click();
}
export default function Experience({ booth = false }: { booth?: boolean }) {
  const content = useContent();
  const { language, setLanguage } = useLanguage();
  const t = (id: string, en: string) => (language === "id" ? id : en);
  const frames = content.frames.filter((f) => f.enabled);
  const [frameId, setFrameId] = useState(
    booth ? "none" : content.frames.find((f) => f.file)?.id || "none",
  );
  const frame = frames.find((f) => f.id === frameId) || frames[0];
  const [active, setActive] = useState(false),
    [photo, setPhoto] = useState("");
  const [status, setStatus] = useState(""),
    [ready, setReady] = useState(false),
    [face, setFace] = useState(false);
  const [scale, setScale] = useState(1),
    [offset, setOffset] = useState(0),
    [rotation, setRotation] = useState(0);
  const [filter, setFilter] = useState("normal"),
    [layoutId, setLayoutId] = useState("trio_vert"),
    [theme, setTheme] = useState("#f7f9fc");
  const [shots, setShots] = useState<string[]>([]),
    [count, setCount] = useState(0),
    [result, setResult] = useState("");
  const [exporting, setExporting] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null),
    video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null),
    model = useRef<FaceLandmarker | null>(null);
  const [artVersion, setArtVersion] = useState(0);
  const artwork = useRef<HTMLImageElement | null>(null),
    source = useRef<HTMLImageElement | null>(null);
  const settings = useRef({ frame, scale, offset, rotation, filter });
  const cancelled = useRef(false),
    busy = useRef(false),
    hasFace = useRef(false);
  const layout = FRAME_LAYOUTS.find((l) => l.id === layoutId)!;
  useEffect(() => {
    settings.current = { frame, scale, offset, rotation, filter };
  }, [frame, scale, offset, rotation, filter]);
  useEffect(() => {
    let gone = false;
    artwork.current = null;
    if (frame?.file)
      loadImage("/glasses/" + frame.file)
        .then((img) => {
          if (!gone) {
            artwork.current = img;
            setArtVersion((v) => v + 1);
          }
        })
        .catch(() =>
          setStatus(
            language === "id" ? "Frame gagal dimuat." : "Frame failed to load.",
          ),
        );
    return () => {
      gone = true;
    };
  }, [frame?.file, language]);
  useEffect(
    () => () => {
      cancelled.current = true;
      stream.current?.getTracks().forEach((track) => track.stop());
    },
    [],
  );
  function paint(
    input: CanvasImageSource,
    w: number,
    h: number,
    landmarks?: NormalizedLandmark[],
    mirror = false,
  ) {
    const c = canvas.current;
    if (!c) return;
    const width = Math.min(1280, w),
      height = Math.round((h * width) / w);
    if (c.width !== width || c.height !== height) {
      c.width = width;
      c.height = height;
    }
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const opts = settings.current;
    ctx.save();
    if (mirror) {
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
    }
    ctx.filter =
      COLOR_FILTERS.find((f) => f.id === opts.filter)?.cssFilter || "none";
    ctx.drawImage(input, 0, 0, width, height);
    ctx.filter = "none";
    if (landmarks && artwork.current && opts.frame?.file) {
      const a = computeGlassesAnchor(landmarks, width, height);
      const fw =
        a.templeWidthNorm *
        width *
        1.035 *
        (opts.frame.fitWidthRatio / 1.72) *
        opts.scale;
      const fh = (fw * artwork.current.height) / artwork.current.width;
      ctx.translate(
        a.centerNormalized.x * width,
        a.centerNormalized.y * height + (opts.offset * height) / 600,
      );
      ctx.rotate(a.roll + (opts.rotation * Math.PI) / 180);
      ctx.scale(Math.cos(a.yaw * 0.75), 1);
      ctx.drawImage(artwork.current, -fw / 2, -fh / 2, fw, fh);
    }
    ctx.restore();
  }
  useEffect(() => {
    if (!active) return;
    let gone = false,
      raf = 0,
      last = -1,
      lastRun = 0;
    cancelled.current = false;
    setReady(false);
    setStatus(
      t(
        "Mengaktifkan kamera dan pelacakan wajah…",
        "Starting camera and face tracking…",
      ),
    );
    (async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia)
          throw Error(
            t(
              "Kamera memerlukan localhost atau HTTPS.",
              "Camera requires localhost or HTTPS.",
            ),
          );
        const media = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "user",
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
        if (gone) {
          media.getTracks().forEach((track) => track.stop());
          return;
        }
        stream.current = media;
        const v = video.current;
        if (!v) return;
        v.srcObject = media;
        await v.play();
        const detector = await getFaceLandmarker();
        if (gone) return;
        model.current = detector;
        setReady(true);
        setStatus("");
        const loop = (now: number) => {
          if (gone) return;
          if (
            v.readyState >= 2 &&
            v.currentTime !== last &&
            now - lastRun > 45 &&
            !document.hidden
          ) {
            last = v.currentTime;
            lastRun = now;
            try {
              const faces = detector.detectForVideo(v, now).faceLandmarks;
              hasFace.current = faces.length > 0;
              setFace(hasFace.current);
              paint(v, v.videoWidth, v.videoHeight, faces[0], true);
            } catch {
              setStatus(
                t(
                  "Pelacakan terhenti. Muat ulang kamera.",
                  "Tracking stopped. Restart the camera.",
                ),
              );
            }
          }
          raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
      } catch (e) {
        if (!gone) {
          stream.current?.getTracks().forEach((track) => track.stop());
          setStatus(e instanceof Error ? e.message : String(e));
          setActive(false);
        }
      }
    })();
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      stream.current?.getTracks().forEach((track) => track.stop());
      stream.current = null;
      setReady(false);
    };
    // Camera session stays stable while controls update via settings.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, language]);
  useEffect(() => {
    if (!photo) return;
    let gone = false;
    setReady(false);
    setStatus(t("Membaca wajah…", "Reading face…"));
    (async () => {
      try {
        const [img, detector] = await Promise.all([
          loadImage(photo),
          getImageFaceLandmarker(),
        ]);
        if (gone) return;
        source.current = img;
        const landmarks = detector.detect(img).faceLandmarks[0];
        hasFace.current = !!landmarks;
        setFace(!!landmarks);
        paint(img, img.width, img.height, landmarks);
        setReady(true);
        setStatus(
          landmarks
            ? ""
            : t(
                "Wajah belum terdeteksi. Pilih foto wajah dari depan.",
                "No face detected. Choose a front-facing portrait.",
              ),
        );
      } catch (e) {
        if (!gone) setStatus(String(e));
      }
    })();
    return () => {
      gone = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [photo, frameId, scale, offset, rotation, filter, language, artVersion]);
  async function upload(file?: File) {
    if (!file) return;
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 15 * 1024 * 1024
    ) {
      setStatus(
        t(
          "Pilih JPG, PNG, atau WebP maksimal 15 MB.",
          "Choose JPG, PNG, or WebP up to 15 MB.",
        ),
      );
      return;
    }
    setActive(false);
    setResult("");
    const reader = new FileReader();
    reader.onload = () => setPhoto(String(reader.result));
    reader.readAsDataURL(file);
  }
  async function shoot(index?: number) {
    if (busy.current || !ready || (!booth && frame?.file && !hasFace.current))
      return;
    busy.current = true;
    try {
      if (active)
        for (let i = 3; i > 0; i--) {
          setCount(i);
          await new Promise((r) => setTimeout(r, 1000));
          if (cancelled.current) return;
        }
      setCount(0);
      if (!canvas.current) return;
      const shot = canvas.current.toDataURL("image/png");
      if (!booth) {
        setResult(shot);
        return;
      }
      setResult("");
      setShots((prev) => {
        const next = [...prev];
        next[index ?? next.length] = shot;
        return next.slice(0, layout.numPhotos);
      });
    } finally {
      setCount(0);
      busy.current = false;
    }
  }
  async function compose() {
    try {
      setStatus("");
      const c = document.createElement("canvas");
      c.width = layout.canvasWidth;
      c.height = layout.canvasHeight;
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = theme;
      ctx.fillRect(0, 0, c.width, c.height);
      const logo = await loadImage("/brand/lunar-logo.png");
      const lw = c.width * 0.22,
        lh = (lw * logo.height) / logo.width;
      ctx.drawImage(logo, (c.width - lw) / 2, 25, lw, lh);
      for (let i = 0; i < layout.slots.length; i++) {
        const img = await loadImage(shots[i]);
        const slot = layout.slots[i],
          ratio = Math.max(slot.w / img.width, slot.h / img.height);
        const sw = slot.w / ratio,
          sh = slot.h / ratio;
        ctx.drawImage(
          img,
          (img.width - sw) / 2,
          (img.height - sh) / 2,
          sw,
          sh,
          slot.x,
          slot.y,
          slot.w,
          slot.h,
        );
      }
      ctx.textAlign = "center";
      ctx.fillStyle = "#1769ff";
      ctx.font = `600 ${Math.round(c.width * 0.035)}px Arial`;
      ctx.fillText("Lihat lebih jernih, tampil lebih berkarakter.", c.width / 2, c.height - 95);
      ctx.font = `${Math.round(c.width * 0.024)}px Arial`;
      ctx.fillText("LUNAR EYEWEAR · INDONESIA & WORLDWIDE", c.width / 2, c.height - 50);
      setResult(c.toDataURL("image/png"));
    } catch {
      setStatus(
        t(
          "Foto belum berhasil disusun. Coba kembali.",
          "Could not compose photos. Try again.",
        ),
      );
    }
  }
  async function gif() {
    setExporting(true);
    try {
      const { exportGif } = await import("./exportGif");
      const url = URL.createObjectURL(await exportGif(shots, theme));
      download(url, "lunar-photobooth.gif");
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch {
      setStatus(
        t("GIF gagal dibuat. Coba lagi.", "GIF export failed. Try again."),
      );
    } finally {
      setExporting(false);
    }
  }
  async function share() {
    try {
      const blob = await (await fetch(result)).blob();
      const file = new File([blob], "lunar-photo.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: "Lunar Eyewear" });
      } else download(result, "lunar-photo.png");
    } catch (error) {
      if (!(error instanceof Error && error.name === "AbortError"))
        setStatus(
          t("Foto belum dapat dibagikan.", "Could not share the photo."),
        );
    }
  }
  if (!(booth ? content.photobooth : content.tryOn))
    return (
      <div className="experience">
        <a href="/">← Lunar Eyewear</a>
        <h1>{t("Segera kembali", "Back soon")}</h1>
      </div>
    );
  return (
    <div className="experience">
      <header className="experience-nav">
        <a href="/">
          <img src="/brand/lunar-logo.png" alt="Lunar Eyewear" />
        </a>
        <nav>
          <a href="/try-on">Try-on</a>
          <a href="/photobooth">Photobooth</a>
          <button onClick={() => setLanguage(language === "id" ? "en" : "id")}>
            {language === "id" ? "English" : "Indonesia"}
          </button>
        </nav>
      </header>
      <div className="experience-title">
        <h1>
          {booth
            ? t("Satu momen. Banyak gaya.", "One moment. Many styles.")
            : t("Temukan frame versimu.", "Find your frame.")}
        </h1>
        <p>
          {t(
            "Foto dan kamera diproses di perangkatmu.",
            "Photos and camera are processed on your device.",
          )}
        </p>
      </div>
      <div className="studio-grid">
        <section>
          <div className="camera-stage">
            <video ref={video} muted playsInline className="source-video" />
            <canvas
              ref={canvas}
              aria-label={t("Pratinjau kamera", "Camera preview")}
            />
            {!ready && (
              <div className="camera-empty">
                <strong>
                  {t("Siap melihat gaya barumu?", "Ready for your new look?")}
                </strong>
                <p>
                  {t(
                    "Aktifkan kamera atau unggah foto.",
                    "Start your camera or upload a photo.",
                  )}
                </p>
              </div>
            )}
            {count > 0 && (
              <div className="countdown" aria-live="assertive">
                {count}
              </div>
            )}
          </div>
          <p role="status">
            {status ||
              (ready
                ? t(
                    face ? "Wajah terdeteksi" : "Arahkan wajah ke kamera",
                    face ? "Face detected" : "Face the camera",
                  )
                : "")}
          </p>
          <div className="studio-actions">
            <button
              className="button dark"
              disabled={count > 0}
              onClick={() => {
                setPhoto("");
                setActive(!active);
              }}
            >
              {active
                ? t("Matikan kamera", "Stop camera")
                : t("Aktifkan kamera", "Start camera")}
            </button>
            <label className="button light">
              {t("Unggah foto", "Upload photo")}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => void upload(e.target.files?.[0])}
              />
            </label>
            <button
              className="button dark"
              disabled={
                !ready ||
                count > 0 ||
                (booth && shots.length >= layout.numPhotos) ||
                (!booth && !!frame?.file && !face)
              }
              onClick={() => void shoot()}
            >
              {booth
                ? t("Ambil foto", "Take photo")
                : t("Simpan tampilan", "Capture look")}
            </button>
          </div>
          {booth && (
            <div className="shot-list">
              {Array.from({ length: layout.numPhotos }, (_, i) => (
                <button
                  key={i}
                  disabled={!ready || count > 0 || !shots[i]}
                  onClick={() => void shoot(i)}
                  aria-label={t("Ulangi foto", "Retake photo") + " " + (i + 1)}
                >
                  {shots[i] ? (
                    <img
                      src={shots[i]}
                      alt={t("Foto", "Photo") + " " + (i + 1)}
                    />
                  ) : (
                    <span>{i + 1}</span>
                  )}
                  {shots[i] && <small>{t("Ambil ulang", "Retake")}</small>}
                </button>
              ))}
            </div>
          )}
        </section>
        <aside className="studio-controls">
          <h2>{t("Pilihan frame", "Frame selection")}</h2>
          <div className="frame-grid">
            {frames.map((f) => (
              <button
                key={f.id}
                aria-pressed={f.id === frame?.id}
                onClick={() => {
                  setFrameId(f.id);
                  setScale(1);
                  setOffset(0);
                  setRotation(0);
                }}
              >
                {f.file && (
                  <img src={"/glasses/" + f.file} alt="" loading="lazy" />
                )}
                <span>
                  {f.file ? f.name : t("Tanpa kacamata", "No glasses")}
                </span>
              </button>
            ))}
          </div>
          <label>
            {t("Ukuran", "Size")}
            <input
              type="range"
              min=".7"
              max="1.4"
              step=".01"
              value={scale}
              onChange={(e) => setScale(+e.target.value)}
            />
          </label>
          <label>
            {t("Posisi vertikal", "Vertical position")}
            <input
              type="range"
              min="-40"
              max="40"
              value={offset}
              onChange={(e) => setOffset(+e.target.value)}
            />
          </label>
          <label>
            {t("Kemiringan", "Rotation")}
            <input
              type="range"
              min="-20"
              max="20"
              value={rotation}
              onChange={(e) => setRotation(+e.target.value)}
            />
          </label>
          <label>
            {t("Filter foto", "Photo filter")}
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              {COLOR_FILTERS.filter((f) => f.id !== "emerald-monochrome").map(
                (f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ),
              )}
            </select>
          </label>
          {booth && (
            <>
              <label>
                {t("Susunan foto", "Photo layout")}
                <select
                  disabled={count > 0}
                  value={layoutId}
                  onChange={(e) => {
                    setLayoutId(e.target.value);
                    setShots([]);
                    setResult("");
                  }}
                >
                  {FRAME_LAYOUTS.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.sublabel}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {t("Warna bingkai", "Border color")}
                <select
                  value={theme}
                  onChange={(e) => setTheme(e.target.value)}
                >
                  <option value="#f7f9fc">
                    {t("Abu lembut", "Soft grey")}
                  </option>
                  <option value="#dce9ff">
                    {t("Biru Lunar", "Lunar blue")}
                  </option>
                  <option value="#ffecdf">
                    {t("Oranye lembut", "Soft orange")}
                  </option>
                </select>
              </label>
              <button
                className="button dark"
                disabled={shots.length !== layout.numPhotos || count > 0}
                onClick={() => void compose()}
              >
                {t("Buat photostrip", "Create photostrip")}
              </button>
            </>
          )}
          {!booth && (
            <a
              className="button light"
              href={whatsappUrl(
                "Halo Lunar, saya tertarik dengan frame " + frame?.name,
              )}
              target="_blank"
              rel="noreferrer"
            >
              {t("Tanya frame ke CS", "Ask about this frame")}
            </a>
          )}
        </aside>
      </div>
      {result && (
        <section className="studio-result">
          <h2>{t("Gaya barumu.", "Your new look.")}</h2>
          <img src={result} alt={t("Hasil foto Lunar", "Lunar photo result")} />
          <button
            className="button dark"
            onClick={() =>
              download(
                result,
                booth ? "lunar-photostrip.png" : "lunar-try-on.png",
              )
            }
          >
            {t("Unduh PNG", "Download PNG")}
          </button>
          <button className="button light" onClick={() => void share()}>
            {t("Bagikan", "Share")}
          </button>
          <button className="button light" onClick={() => window.print()}>
            {t("Cetak", "Print")}
          </button>
          {booth && (
            <button
              className="button dark"
              disabled={exporting}
              onClick={() => void gif()}
            >
              {exporting
                ? t("Menyiapkan GIF…", "Preparing GIF…")
                : t("Unduh GIF", "Download GIF")}
            </button>
          )}
        </section>
      )}
    </div>
  );
}

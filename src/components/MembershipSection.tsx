import { useEffect, useRef, useState } from "react";
import {
  Droplets,
  ShieldCheck,
  Wrench,
  Percent,
  ArrowUpRight,
  RotateCw,
  Pause,
  Play,
} from "lucide-react";
import { useLanguage } from "../i18n/context";
import { whatsappUrl } from "../business";

const BENEFITS = [
  {
    icon: Droplets,
    title: "Cuci Kacamata Gratis & Free Refill Cleaner",
    desc: "Bersihkan kacamata dengan standar optik dan isi ulang cairan pembersih lensa secara gratis.",
  },
  {
    icon: ShieldCheck,
    title: "Gratis Ganti Nosepad",
    desc: "Nosepad menguning atau longgar? Ganti baru gratis agar kacamata tetap nyaman dipakai seharian.",
  },
  {
    icon: Wrench,
    title: "Free Penyetelan Frame",
    desc: "Penyesuaian gagang, engsel, dan keseimbangan frame oleh tim optik tanpa biaya tambahan.",
  },
  {
    icon: Percent,
    title: "Diskon Eksklusif up to 10%",
    desc: "Potongan harga hingga 10% untuk pembelian frame, lensa, maupun softlens berikutnya.",
  },
] as const;

const AUTO_FLIP_MS = 3200;
const FIRST_FLIP_MS = 2200;

export default function MembershipSection() {
  const { language } = useLanguage();
  const sectionRef = useRef<HTMLElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 6, ry: -12, gx: 34, gy: 26, active: false });
  const [flipped, setFlipped] = useState(false);
  const [autoPlay, setAutoPlay] = useState(true);
  const [flipping, setFlipping] = useState(false);
  const [inView, setInView] = useState(false);
  const [cycleCount, setCycleCount] = useState(0);
  const flipTimerRef = useRef<number | null>(null);

  const triggerFlip = (next?: boolean) => {
    setFlipping(true);
    setFlipped((v) => (typeof next === "boolean" ? next : !v));
    setCycleCount((n) => n + 1);
    if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current);
    flipTimerRef.current = window.setTimeout(() => setFlipping(false), 980);
  };

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        setInView(entries.some((e) => e.isIntersecting));
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!autoPlay || tilt.active || !inView) return;
    const delay = cycleCount === 0 ? FIRST_FLIP_MS : AUTO_FLIP_MS;
    const id = window.setTimeout(() => {
      triggerFlip();
    }, delay);
    return () => window.clearTimeout(id);
  }, [autoPlay, tilt.active, inView, flipped, cycleCount]);

  useEffect(() => {
    return () => {
      if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current);
    };
  }, []);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    setTilt({
      rx: (0.5 - py) * 26,
      ry: (px - 0.5) * 32,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
      active: true,
    });
  };

  const handleLeave = () => {
    setTilt({ rx: 6, ry: -12, gx: 34, gy: 26, active: false });
  };

  const baseRotY = flipped ? 180 : 0;
  const liftZ = flipping ? 44 : tilt.active ? 18 : 0;
  const scale = flipping ? 1.045 : tilt.active ? 1.02 : 1;
  const transformStyle = tilt.active
    ? `translateZ(${liftZ}px) scale(${scale}) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${(baseRotY + tilt.ry).toFixed(2)}deg)`
    : `translateZ(${liftZ}px) scale(${scale}) rotateX(${flipped ? 4 : 6}deg) rotateY(${baseRotY + (flipped ? -10 : -12)}deg)`;

  return (
    <section ref={sectionRef} id="membership" className="membership section">
      <div className="membership-aura" aria-hidden="true" />
      <div className="membership-inner">
        {/* Left: Luxury Multi-Layer 3D Official Lunar Member Card */}
        <div className="membership-card-stage">
          <div className="member-orbit-ring" aria-hidden="true" />
          <div className="member-orbit-ring is-inner" aria-hidden="true" />

          <div
            ref={cardRef}
            className={`member-card-3d-wrap${tilt.active ? " is-interacting" : ""}${flipping ? " is-flipping" : ""}`}
            onPointerMove={handleMove}
            onPointerLeave={handleLeave}
            onClick={() => triggerFlip()}
            role="button"
            tabIndex={0}
            aria-label={
              flipped
                ? "Kartu Membership Lunar Eyewear sisi belakang (nama & QR) - ketuk untuk melihat sisi depan"
                : "Kartu Membership Lunar Eyewear sisi depan - ketuk untuk membalik kartu"
            }
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                triggerFlip();
              }
            }}
          >
            <div className="member-card-3d" style={{ transform: transformStyle }}>
              {/* Physical brushed metallic card core layers for true 3D thickness while flipping */}
              <div className="member-card-slab slab-1" aria-hidden="true" />
              <div className="member-card-slab slab-2" aria-hidden="true" />
              <div className="member-card-slab slab-3" aria-hidden="true" />

              {/* Front Face: Official Lunar Astronaut Artwork */}
              <div className="member-face member-front-art">
                <img
                  src="/images/membership/card-front.webp"
                  alt="Kartu Member Lunar Eyewear sisi depan"
                  width="1063"
                  height="650"
                  draggable={false}
                  loading="lazy"
                  decoding="async"
                />
                <div className="member-foil-sweep" aria-hidden="true" />
                <div
                  className="member-sheen"
                  aria-hidden="true"
                  style={{
                    background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.4) 0%, rgba(125,211,252,0.22) 24%, rgba(23,105,255,0.08) 44%, transparent 66%)`,
                  }}
                />
              </div>

              {/* Back Face: Official Member Name & QR Artwork */}
              <div className="member-face member-back-art">
                <img
                  src="/images/membership/card-back.webp"
                  alt="Kartu Member Lunar Eyewear sisi belakang dengan kolom nama dan QR info"
                  width="1063"
                  height="650"
                  draggable={false}
                  loading="lazy"
                  decoding="async"
                />
                <div className="member-foil-sweep is-delayed" aria-hidden="true" />
                <div
                  className="member-sheen"
                  aria-hidden="true"
                  style={{
                    background: `radial-gradient(circle at ${100 - tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.34) 0%, rgba(147,197,253,0.18) 26%, transparent 62%)`,
                  }}
                />
              </div>
            </div>
            <div
              className={`member-card-shadow${flipping ? " is-lifted" : ""}`}
              aria-hidden="true"
            />
          </div>

          <div className="member-controls">
            <button
              type="button"
              className="member-flip-btn"
              onClick={() => triggerFlip()}
            >
              <RotateCw size={14} className={flipping ? "is-spinning" : ""} aria-hidden="true" />
              <span>
                {flipped
                  ? language === "id"
                    ? "Lihat sisi depan"
                    : "Show front"
                  : language === "id"
                    ? "Balik ke Nama & QR"
                    : "Flip to Name & QR"}
              </span>
            </button>

            <button
              type="button"
              className={`member-auto-btn${autoPlay ? " active" : ""}`}
              onClick={() => setAutoPlay((v) => !v)}
              aria-label={
                autoPlay
                  ? "Auto - jeda putar otomatis kartu"
                  : "Paused - aktifkan putar otomatis kartu"
              }
              title={autoPlay ? "Jeda auto-flip" : "Putar otomatis"}
            >
              {autoPlay ? <Pause size={13} /> : <Play size={13} />}
              <span>{autoPlay ? "Auto" : "Paused"}</span>
              {autoPlay && !tilt.active && inView && (
                <span
                  key={`${cycleCount}-${flipped ? "back" : "front"}`}
                  className="member-auto-bar"
                  style={{
                    animationDuration: `${cycleCount === 0 ? FIRST_FLIP_MS : AUTO_FLIP_MS}ms`,
                  }}
                  aria-hidden="true"
                />
              )}
            </button>
          </div>
        </div>

        {/* Right: Exclusive Benefits List */}
        <div className="membership-copy">
          <h2>
            {language === "id"
              ? "Manfaat Membership Lunar."
              : "Lunar Membership Privileges."}
          </h2>
          <p className="membership-lead">
            {language === "id"
              ? "Perawatan kacamata jangka panjang dan keuntungan eksklusif untuk setiap pemilik kacamata Lunar."
              : "Ongoing optical care and exclusive privileges designed for every Lunar frame owner."}
          </p>

          <div className="membership-benefits">
            {BENEFITS.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="membership-benefit-card">
                <span className="benefit-icon">
                  <Icon size={18} />
                </span>
                <div>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="membership-actions">
            <a
              href={whatsappUrl(
                "Halo Lunar Eyewear, saya ingin mendaftar / menanyakan syarat Membership Lunar.",
              )}
              target="_blank"
              rel="noreferrer"
              className="button hero-book-cta"
            >
              <span>Daftar Membership</span>
              <ArrowUpRight size={17} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

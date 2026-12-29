import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useLanguage } from "../i18n/context";
import { whatsappUrl } from "../business";

function CleanerIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="url(#lunar-ring-1)" strokeWidth="1.25" strokeOpacity="0.45" />
      <path
        d="M12 5.4c2.3 3.1 4.4 5.6 4.4 8a4.4 4.4 0 1 1-8.8 0c0-2.4 2.1-4.9 4.4-8Z"
        fill="url(#lunar-fill-1)"
        stroke="#e2e8f0"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M10.4 13.7a1.9 1.9 0 0 0 1.9 1.9"
        stroke="#7dd3fc"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M17.8 5.2v2.4M16.6 6.4H19"
        stroke="#fde68a"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <defs>
        <linearGradient id="lunar-fill-1" x1="12" y1="5.4" x2="12" y2="18" gradientUnits="userSpaceOnUse">
          <stop stopColor="#93c5fd" stopOpacity="0.42" />
          <stop offset="1" stopColor="#1769ff" stopOpacity="0.16" />
        </linearGradient>
        <linearGradient id="lunar-ring-1" x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ffffff" />
          <stop offset="1" stopColor="#38bdf8" stopOpacity="0.2" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function NosepadIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3.5 9.5h2.6a4 4 0 0 1 3.7 2.5h4.4a4 4 0 0 1 3.7-2.5h2.6"
        stroke="#e2e8f0"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.6 12.6c-1.5 0-2.5 1.8-2.2 3.7.2 1.3 1.1 2.2 2.1 2.1 1-.1 1.6-1.1 1.6-2.8 0-1.9-.6-3-1.5-3Z"
        fill="url(#lunar-pad-grad)"
        stroke="#93c5fd"
        strokeWidth="1.35"
      />
      <path
        d="M15.4 12.6c1.5 0 2.5 1.8 2.2 3.7-.2 1.3-1.1 2.2-2.1 2.1-1-.1-1.6-1.1-1.6-2.8 0-1.9.6-3 1.5-3Z"
        fill="url(#lunar-pad-grad)"
        stroke="#93c5fd"
        strokeWidth="1.35"
      />
      <path
        d="M10.4 6.6 12 8.2l3.1-3.1"
        stroke="#fde68a"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <defs>
        <linearGradient id="lunar-pad-grad" x1="12" y1="12.5" x2="12" y2="18.6" gradientUnits="userSpaceOnUse">
          <stop stopColor="#bae6fd" stopOpacity="0.45" />
          <stop offset="1" stopColor="#1769ff" stopOpacity="0.14" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function TuningIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="8.8" stroke="#60a5fa" strokeWidth="1.2" strokeOpacity="0.4" strokeDasharray="2.5 2.5" />
      <path
        d="M7 8.8h10M7 15.2h10"
        stroke="#cbd5e1"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
      <circle cx="9.6" cy="8.8" r="2.1" fill="#0f254a" stroke="#e2e8f0" strokeWidth="1.4" />
      <circle cx="14.4" cy="15.2" r="2.1" fill="#0f254a" stroke="#7dd3fc" strokeWidth="1.4" />
      <circle cx="9.6" cy="8.8" r="0.65" fill="#fde68a" />
      <circle cx="14.4" cy="15.2" r="0.65" fill="#fde68a" />
      <path d="M12 4.6v1.8M12 17.6v1.8" stroke="#93c5fd" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

function PrivilegeIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="m12 3.3 2.5 1.5 2.9-.1 1.4 2.5 2.5 1.4-.1 2.9L22.7 14l-1.5 2.5.1 2.9-2.5 1.4-1.4 2.5-2.9-.1L12 20.7l-2.5-1.5-2.9.1-1.4-2.5-2.5-1.4.1-2.9L1.3 10l1.5-2.5-.1-2.9 2.5-1.4 1.4-2.5 2.9.1L12 3.3Z"
        transform="translate(0 1) scale(0.92) translate(1.05 0)"
        fill="url(#lunar-badge-grad)"
        stroke="#e2e8f0"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <path
        d="M9.4 14.6 14.6 9.4"
        stroke="#fde68a"
        strokeWidth="1.55"
        strokeLinecap="round"
      />
      <circle cx="9.4" cy="9.6" r="1.25" fill="#bae6fd" stroke="#e2e8f0" strokeWidth="0.9" />
      <circle cx="14.6" cy="14.4" r="1.25" fill="#bae6fd" stroke="#e2e8f0" strokeWidth="0.9" />
      <defs>
        <linearGradient id="lunar-badge-grad" x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
          <stop stopColor="#3b82f6" stopOpacity="0.4" />
          <stop offset="1" stopColor="#0f254a" stopOpacity="0.55" />
        </linearGradient>
      </defs>
    </svg>
  );
}

const BENEFITS = [
  {
    icon: CleanerIcon,
    title: "Cuci Kacamata Gratis & Free Refill Cleaner",
    desc: "Bersihkan kacamata dengan standar optik dan isi ulang cairan pembersih lensa secara gratis.",
  },
  {
    icon: NosepadIcon,
    title: "Gratis Ganti Nosepad",
    desc: "Nosepad menguning atau longgar? Ganti baru gratis agar kacamata tetap nyaman dipakai seharian.",
  },
  {
    icon: TuningIcon,
    title: "Free Penyetelan Frame",
    desc: "Penyesuaian gagang, engsel, dan keseimbangan frame oleh tim optik tanpa biaya tambahan.",
  },
  {
    icon: PrivilegeIcon,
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
    if (tilt.active || !inView) return;
    const delay = cycleCount === 0 ? FIRST_FLIP_MS : AUTO_FLIP_MS;
    const id = window.setTimeout(() => {
      triggerFlip();
    }, delay);
    return () => window.clearTimeout(id);
  }, [tilt.active, inView, flipped, cycleCount]);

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
                  <Icon />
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

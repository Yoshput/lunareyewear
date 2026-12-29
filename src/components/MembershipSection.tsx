import { useRef, useState } from "react";
import {
  Droplets,
  ShieldCheck,
  Wrench,
  Percent,
  ArrowUpRight,
  RotateCw,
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

export default function MembershipSection() {
  const { language } = useLanguage();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 5, ry: -10, gx: 36, gy: 28, active: false });
  const [flipped, setFlipped] = useState(false);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    setTilt({
      rx: (0.5 - py) * 24,
      ry: (px - 0.5) * 28,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
      active: true,
    });
  };

  const handleLeave = () => {
    setTilt({ rx: 5, ry: -10, gx: 36, gy: 28, active: false });
  };

  const transformStyle = tilt.active
    ? `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${((flipped ? 180 : 0) + tilt.ry).toFixed(2)}deg) translateZ(12px)`
    : `rotateX(5deg) rotateY(${flipped ? 170 : -10}deg)`;

  return (
    <section id="membership" className="membership section">
      <div className="membership-inner">
        {/* Left: Interactive 3D Official Lunar Member Card */}
        <div className="membership-card-stage">
          <div
            ref={cardRef}
            className={`member-card-3d-wrap${tilt.active ? " is-interacting" : ""}`}
            onPointerMove={handleMove}
            onPointerLeave={handleLeave}
            onClick={() => setFlipped((v) => !v)}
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
                setFlipped((v) => !v);
              }
            }}
          >
            <div
              className={"member-card-3d" + (flipped ? " is-flipped" : "")}
              style={{ transform: transformStyle }}
            >
              {/* Front Face: Official Lunar Astronaut Artwork */}
              <div className="member-face member-front-art">
                <img
                  src="/images/membership/card-front.webp"
                  alt="Kartu Member Lunar Eyewear sisi depan"
                  draggable={false}
                  loading="lazy"
                  decoding="async"
                />
                <div
                  className="member-sheen"
                  aria-hidden="true"
                  style={{
                    background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.34) 0%, rgba(147,197,253,0.16) 28%, transparent 62%)`,
                  }}
                />
              </div>

              {/* Back Face: Official Member Name & QR Artwork */}
              <div className="member-face member-back-art">
                <img
                  src="/images/membership/card-back.webp"
                  alt="Kartu Member Lunar Eyewear sisi belakang dengan kolom nama dan QR info"
                  draggable={false}
                  loading="lazy"
                  decoding="async"
                />
                <div
                  className="member-sheen"
                  aria-hidden="true"
                  style={{
                    background: `radial-gradient(circle at ${100 - tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.3) 0%, rgba(147,197,253,0.14) 26%, transparent 60%)`,
                  }}
                />
              </div>
            </div>
            <div className="member-card-shadow" aria-hidden="true" />
          </div>

          <button
            type="button"
            className="member-flip-btn"
            onClick={() => setFlipped((v) => !v)}
          >
            <RotateCw size={14} aria-hidden="true" />
            <span>
              {flipped
                ? language === "id"
                  ? "Lihat sisi depan kartu"
                  : "Show front side"
                : language === "id"
                  ? "Balik kartu (Nama & QR)"
                  : "Flip card (Name & QR)"}
            </span>
          </button>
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

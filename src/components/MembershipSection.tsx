import { useRef, useState } from "react";
import { Droplets, ShieldCheck, Wrench, Percent, ArrowUpRight } from "lucide-react";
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
  const [tilt, setTilt] = useState({ rx: 6, ry: -10, gx: 35, gy: 30 });
  const [flipped, setFlipped] = useState(false);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 20,
      ry: (px - 0.5) * 24,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
    });
  };

  const handleLeave = () => {
    setTilt({ rx: 6, ry: -10, gx: 35, gy: 30 });
  };

  return (
    <section id="membership" className="membership section">
      <div className="membership-inner">
        {/* Left: Interactive 3D Luxury Privilege Card */}
        <div className="membership-card-stage">
          <div
            ref={cardRef}
            className="member-card-3d-wrap"
            onPointerMove={handleMove}
            onPointerLeave={handleLeave}
            onClick={() => setFlipped((v) => !v)}
            role="button"
            tabIndex={0}
            aria-label="Kartu Membership Lunar Eyewear 3D - klik untuk membalik kartu"
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setFlipped((v) => !v);
              }
            }}
          >
            <div
              className={"member-card-3d" + (flipped ? " is-flipped" : "")}
              style={{
                transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${(flipped ? 180 : 0) + tilt.ry}deg)`,
              }}
            >
              {/* Front Face */}
              <div className="member-face member-front">
                <div
                  className="member-sheen"
                  style={{
                    background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.28) 0%, rgba(147,197,253,0.14) 24%, transparent 62%)`,
                  }}
                />
                <div className="member-top">
                  <div className="member-brand">
                    <img src="/brand/favicon-box.png" alt="Lunar" />
                    <div>
                      <strong>LUNAR</strong>
                      <span>PRIVILEGE</span>
                    </div>
                  </div>
                  <span className="member-tier">BLACK · 2026</span>
                </div>

                <div className="member-chip-row">
                  <span className="member-chip" aria-hidden="true" />
                  <span className="member-nfc">LIFETIME CARE</span>
                </div>

                <div className="member-bottom">
                  <div>
                    <small>EXCLUSIVE MEMBER</small>
                    <strong>LUNAR EYEWEAR</strong>
                  </div>
                  <span>UP TO 10% OFF</span>
                </div>
              </div>

              {/* Back Face */}
              <div className="member-face member-back">
                <div className="member-stripe" />
                <div className="member-back-content">
                  <small>HAK ISTIMEWA ANGGOTA</small>
                  <ul>
                    <li>Cuci kacamata gratis &amp; refill cleaner</li>
                    <li>Gratis ganti nosepad</li>
                    <li>Free penyetelan frame</li>
                    <li>Diskon khusus hingga 10%</li>
                  </ul>
                  <p>Berlaku di seluruh layanan Lunar Eyewear · Indonesia</p>
                </div>
              </div>
            </div>
          </div>

          <p className="member-hint">
            {language === "id"
              ? "Gerakkan kursor atau ketuk kartu untuk melihat sisi belakang."
              : "Move cursor or tap card to flip."}
          </p>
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

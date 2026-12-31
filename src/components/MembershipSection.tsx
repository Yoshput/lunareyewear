import { useEffect, useRef } from "react";
import {
  ArrowUpRight,
  Droplets,
  Glasses,
  SlidersHorizontal,
  Percent,
} from "lucide-react";
import { useLanguage } from "../i18n/context";
import { whatsappUrl } from "../business";

const benefits = [
  {
    Icon: Droplets,
    id: [
      "Cuci & isi ulang",
      "Cuci kacamata dan isi ulang cairan pembersih lensa gratis.",
    ],
    en: ["Cleaning & refills", "Free frame cleaning and lens cleaner refills."],
  },
  {
    Icon: Glasses,
    id: [
      "Ganti bantalan",
      "Bantalan hidung longgar atau menguning? Kami ganti gratis.",
    ],
    en: [
      "New nose pads",
      "We replace loose or discoloured nose pads free of charge.",
    ],
  },
  {
    Icon: SlidersHorizontal,
    id: ["Setel bingkai", "Setel gagang dan engsel gratis agar tetap nyaman."],
    en: [
      "Frame adjustments",
      "Complimentary temple and hinge adjustments for a comfortable fit.",
    ],
  },
  {
    Icon: Percent,
    id: [
      "Diskon hingga 10%",
      "Untuk pembelian bingkai, lensa, atau lensa kontak berikutnya.",
    ],
    en: [
      "Up to 10% off",
      "Save on your next pair of frames, lenses or contact lenses.",
    ],
  },
];

export default function MembershipSection() {
  const { language } = useLanguage();
  const en = language === "en";
  const card = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = card.current;
    if (!el) return;
    let visible = false;
    const sync = () => {
      el.dataset.playing = String(visible && !document.hidden);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <section
      id="membership"
      className="membership section"
      aria-labelledby="membership-title"
    >
      <div className="membership-inner">
        <div className="membership-intro">
          <h2 id="membership-title">
            {en ? "Lunar membership." : "Manfaat member Lunar."}
          </h2>
          <p>
            {en
              ? "Care for your glasses, from your first fitting to your next pair."
              : "Perawatan kacamata sejak pertama dipakai hingga saatnya memilih yang baru."}
          </p>
        </div>
        <div
          ref={card}
          className="member-display"
          role="img"
          aria-label={
            en
              ? "Lunar membership card, front and back"
              : "Kartu member Lunar, sisi depan dan belakang"
          }
        >
          <span className="member-float">
            <span className="member-card-3d">
              {["front", "back"].map((side) => (
                <img
                  className={`member-face member-${side}`}
                  key={side}
                  src={`/images/membership/card-${side}.webp`}
                  alt=""
                  width="1063"
                  height="650"
                  draggable={false}
                  loading="lazy"
                  decoding="async"
                />
              ))}
            </span>
          </span>
        </div>
        <div className="membership-benefits">
          {benefits.map(({ Icon, ...copy }) => (
            <div key={copy.id[0]} className="membership-benefit-card">
              <Icon
                className="benefit-icon"
                size={26}
                strokeWidth={1.65}
                aria-hidden="true"
              />
              <h3>{copy[language][0]}</h3>
              <p>{copy[language][1]}</p>
            </div>
          ))}
        </div>
        <a
          href={whatsappUrl(
            en
              ? "Hi Lunar Eyewear, how do I become a member?"
              : "Halo Lunar Eyewear, saya ingin bertanya cara menjadi member Lunar.",
          )}
          target="_blank"
          rel="noreferrer"
          className="membership-join"
        >
          {en ? "Join Lunar" : "Daftar jadi member"}{" "}
          <ArrowUpRight size={18} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

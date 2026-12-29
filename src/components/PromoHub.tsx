import { useEffect, useState } from "react";
import { ArrowUpRight, Instagram } from "lucide-react";
import { useLanguage } from "../i18n/context";
import { whatsappUrl } from "../business";

type PromoCategory = "spesial" | "bulanan" | "harian" | "mingguan";

interface PromoItem {
  id: string;
  slug: string;
  title: string;
  category?: string;
  bannerImage?: string;
  video?: boolean;
}

const TABS: Array<{ id: PromoCategory; label: string }> = [
  { id: "spesial", label: "Spesial" },
  { id: "bulanan", label: "Bulanan" },
  { id: "harian", label: "Harian" },
  { id: "mingguan", label: "Mingguan" },
];

const OFFICIAL_PROMOS: PromoItem[] = [
  {
    id: "lunar-undian-akhir-tahun-2026",
    slug: "undian-akhir-tahun",
    title: "Undian Akhir Tahun Lunar",
    category: "spesial",
    bannerImage: "/images/promos/undian-akhir-tahun-card.webp",
  },
  {
    id: "lunar-mahasiswa-30-2026",
    slug: "promo-mahasiswa-pelajar-30",
    title: "Promo Spesial Mahasiswa & Pelajar",
    category: "spesial mingguan",
    bannerImage: "/images/promos/promo-mahasiswa-30-card.webp",
  },
  {
    id: "lunar-clearance-50-2026",
    slug: "clearance-sale-50",
    title: "Clearance Sale - Diskon 50% Frame",
    category: "harian spesial",
    bannerImage: "/images/promos/clearance-sale-50-card.webp",
  },
  {
    id: "lunar-essential-visculo-2026",
    slug: "promo-essential-visculo-desember",
    title: "Potongan Harga Lensa Hingga Rp 800.000",
    category: "bulanan",
    bannerImage: "/images/promos/promo-essential-visculo-card.webp",
  },
  {
    id: "lunar-hoya-visupro-rx3-2026",
    slug: "promo-hoya-visupro-rx3",
    title: "Promo Hoya VisuPro RX3",
    category: "bulanan",
    bannerImage: "/images/promos/promo-hoya-visupro-rx3-card.webp",
  },
  {
    id: "lunar-antifog-desember-2026",
    slug: "promo-antifog-desember",
    title: "Promo Antifog Desember",
    category: "bulanan",
    bannerImage: "/images/promos/promo-antifog-desember.mp4",
    video: true,
  },
];

export default function PromoHub() {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState<PromoCategory>("spesial");
  const [cmsPromos, setCmsPromos] = useState<PromoItem[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/promos", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json && Array.isArray(json.data)) {
          setCmsPromos(json.data);
        } else if (Array.isArray(json)) {
          setCmsPromos(json);
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const combined = [...cmsPromos, ...OFFICIAL_PROMOS];
  const filtered = combined.filter((p) =>
    (p.category || "").toLowerCase().includes(activeTab),
  );

  return (
    <section id="promo" className="promo-hub section">
      <div className="promo-hub-head">
        <h2>
          {language === "id"
            ? "Promo & Penawaran Lunar"
            : "Lunar Promos & Offers"}
        </h2>

        <div className="promo-tabs" role="tablist" aria-label="Kategori promo">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={activeTab === t.id}
              className={"promo-tab" + (activeTab === t.id ? " active" : "")}
              onClick={() => setActiveTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="promo-grid">
          {filtered.map((item) => {
            const isVideo =
              item.video || item.bannerImage?.toLowerCase().endsWith(".mp4");
            return (
              <a
                key={item.id}
                href={`/promo/${item.slug}`}
                target="_blank"
                rel="noreferrer"
                className="promo-card is-clean"
              >
                <div className="promo-card-media promo-card-media-poster">
                  {isVideo && item.bannerImage ? (
                    <video
                      src={item.bannerImage}
                      muted
                      loop
                      autoPlay
                      playsInline
                      preload="metadata"
                    />
                  ) : item.bannerImage ? (
                    <img
                      src={item.bannerImage}
                      alt={item.title}
                      width="720"
                      height="960"
                      loading="lazy"
                      decoding="async"
                    />
                  ) : null}
                </div>
                <div className="promo-card-title-row">
                  <h3>{item.title}</h3>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </div>
              </a>
            );
          })}
        </div>
      ) : (
        <div className="promo-empty-shell">
          <div className="promo-empty-copy">
            <h3>
              {language === "id"
                ? `Belum ada promo ${activeTab} aktif saat ini.`
                : `No active ${activeTab} promos right now.`}
            </h3>
            <div className="promo-empty-actions">
              <a
                href="https://www.instagram.com/lunareyewear.co/"
                target="_blank"
                rel="noreferrer"
                className="button dark"
              >
                <Instagram size={16} />
                <span>@lunareyewear.co</span>
              </a>
              <a
                href={whatsappUrl(
                  `Halo Lunar Eyewear, saya ingin menanyakan promo ${activeTab} yang aktif.`,
                )}
                target="_blank"
                rel="noreferrer"
                className="button stroke-cta"
              >
                <span>Tanya Promo via WA</span>
                <ArrowUpRight size={16} />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

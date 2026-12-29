import { useEffect, useState } from "react";
import { ArrowUpRight, Instagram } from "lucide-react";
import { useLanguage } from "../i18n/context";
import { whatsappUrl } from "../business";

type PromoCategory = "harian" | "mingguan" | "bulanan" | "spesial";

interface PromoItem {
  id: string;
  slug: string;
  title: string;
  category?: string;
  summary?: string;
  bannerImage?: string;
  badgeText?: string;
  href?: string;
  external?: boolean;
}

const TABS: Array<{ id: PromoCategory; label: string; desc: string }> = [
  {
    id: "spesial",
    label: "Spesial",
    desc: "Penawaran spesial aktif Lunar Eyewear dari Instagram @lunareyewear.co.",
  },
  {
    id: "bulanan",
    label: "Bulanan",
    desc: "Promo bulan Desember dan clearance sale akhir tahun.",
  },
  {
    id: "mingguan",
    label: "Mingguan",
    desc: "Penawaran tematik mingguan untuk frame dan lensa pilihan.",
  },
  {
    id: "harian",
    label: "Harian",
    desc: "Update promo harian terbaru langsung di Instagram resmi kami.",
  },
];

const CURATED_IG_PROMOS: PromoItem[] = [
  {
    id: "ig-clearance-50",
    slug: "clearance-sale-desember",
    title: "Clearance Sale - Diskon 50% Frame + Diskon Lensa",
    category: "bulanan spesial",
    summary: "Berlaku 28 - 31 Desember 2026. Syarat dan ketentuan berlaku.",
    bannerImage: "/images/promos/clearance-sale-50.webp",
    href: "https://www.instagram.com/p/Dg_m_12uwME/",
    external: true,
  },
  {
    id: "ig-mahasiswa-30",
    slug: "promo-mahasiswa-pelajar-30",
    title: "Promo Spesial Mahasiswa & Pelajar - Diskon 30%",
    category: "spesial mingguan",
    summary: "Potongan hingga 30% untuk label harga tertentu selama poster masih ada.",
    bannerImage: "/images/promos/promo-mahasiswa-30.webp",
    href: "https://www.instagram.com/p/DggkJXlTBGz/",
    external: true,
  },
  {
    id: "ig-promo-post-2",
    slug: "promo-lunar-instagram-terbaru",
    title: "Info Promo Terbaru Lunar Eyewear",
    category: "spesial harian",
    summary: "Lihat detail lengkap dan syarat promo langsung di postingan resmi Instagram.",
    href: "https://www.instagram.com/p/DhdNMBQSJCQ/",
    external: true,
  },
  {
    id: "ig-desember-2",
    slug: "promo-spesial-desember",
    title: "Koleksi & Promo Bulan Desember",
    category: "bulanan",
    summary: "Buka carousel lengkap promo Desember langsung di Instagram @lunareyewear.co.",
    href: "https://www.instagram.com/p/DgiCravkk2Y/?img_index=1",
    external: true,
  },
];

export default function PromoHub() {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState<PromoCategory>("spesial");
  const [promos, setPromos] = useState<PromoItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/promos", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json && Array.isArray(json.data)) {
          setPromos(json.data);
        } else if (Array.isArray(json)) {
          setPromos(json);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  const currentTab = TABS.find((t) => t.id === activeTab)!;

  const combined = [...promos, ...CURATED_IG_PROMOS];
  const filtered = combined.filter((p) => {
    const cat = (p.category || "").toLowerCase();
    return cat.includes(activeTab);
  });

  return (
    <section id="promo" className="promo-hub section">
      <div className="promo-hub-head">
        <div>
          <h2>
            {language === "id"
              ? "Promo & Penawaran Lunar"
              : "Lunar Promos & Offers"}
          </h2>
          <p>{currentTab.desc}</p>
        </div>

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

      {loading ? (
        <div className="promo-grid">
          {[0, 1].map((i) => (
            <div key={i} className="promo-card is-skeleton" aria-hidden="true" />
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="promo-grid">
          {filtered.map((item) => {
            const href = item.href || `/promo/${item.slug}`;
            return (
              <a
                key={item.id}
                href={href}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noreferrer" : undefined}
                className="promo-card"
              >
                {item.bannerImage ? (
                  <div className="promo-card-media promo-card-media-poster">
                    <img
                      src={item.bannerImage}
                      alt={item.title}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                ) : (
                  <div className="promo-card-empty">
                    <Instagram size={22} />
                    <span>@lunareyewear.co</span>
                  </div>
                )}
                <div className="promo-card-body">
                  <h3>{item.title}</h3>
                  {item.summary && <p>{item.summary}</p>}
                  <span className="promo-card-link">
                    {item.external ? "Lihat di Instagram" : "Lihat detail"}{" "}
                    <ArrowUpRight size={15} />
                  </span>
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
                ? `Belum ada promo ${currentTab.label.toLowerCase()} aktif saat ini.`
                : `No active ${currentTab.label.toLowerCase()} promos right now.`}
            </h3>
            <p>
              {language === "id"
                ? "Cek penawaran aktif terbaru langsung lewat Instagram resmi atau WhatsApp CS."
                : "Check live offers via our official Instagram or WhatsApp CS."}
            </p>
            <div className="promo-empty-actions">
              <a
                href="https://www.instagram.com/lunareyewear.co/"
                target="_blank"
                rel="noreferrer"
                className="button dark"
              >
                <Instagram size={16} />
                <span>Buka @lunareyewear.co</span>
              </a>
              <a
                href={whatsappUrl(
                  `Halo Lunar Eyewear, saya ingin menanyakan promo ${currentTab.label.toLowerCase()} yang sedang aktif.`,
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

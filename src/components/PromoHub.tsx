import { useEffect, useState } from "react";
import { ArrowUpRight, Instagram } from "lucide-react";
import { useLanguage } from "../i18n/context";
import { whatsappUrl } from "../business";

type PromoTab = "harian" | "mingguan" | "bulanan" | "spesial";

interface ApiPromo {
  id: string;
  slug: string;
  title: string;
  summary?: string;
  category?: string;
  bannerImage?: string;
  endDate?: string;
}

const TABS: Array<{ id: PromoTab; label: string; desc: string }> = [
  {
    id: "harian",
    label: "Harian",
    desc: "Penawaran cepat yang diperbarui setiap hari langsung di Instagram @lunareyewear.co.",
  },
  {
    id: "mingguan",
    label: "Mingguan",
    desc: "Paket bundling frame & lensa pilihan yang berganti setiap pekan.",
  },
  {
    id: "bulanan",
    label: "Bulanan",
    desc: "Program hemat bulanan untuk pembelian online seluruh Indonesia maupun langsung di toko.",
  },
  {
    id: "spesial",
    label: "Spesial",
    desc: "Momen terbatas, kolaborasi khusus, dan keuntungan eksklusif member Lunar.",
  },
];

export default function PromoHub() {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState<PromoTab>("harian");
  const [promos, setPromos] = useState<ApiPromo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/promos")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (active && json?.success && Array.isArray(json.data)) {
          setPromos(json.data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const currentTab = TABS.find((t) => t.id === activeTab)!;

  const filtered = promos.filter((p) => {
    const cat = (p.category || "").toLowerCase();
    if (activeTab === "spesial") {
      return !["harian", "mingguan", "bulanan"].includes(cat) || cat.includes("spesial");
    }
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
          {[0, 1, 2].map((i) => (
            <div key={i} className="promo-card is-skeleton" aria-hidden="true" />
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="promo-grid">
          {filtered.map((item) => (
            <a key={item.id} href={`/promo/${item.slug}`} className="promo-card">
              {item.bannerImage ? (
                <div className="promo-card-media">
                  <img src={item.bannerImage} alt={item.title} loading="lazy" />
                </div>
              ) : (
                <div className="promo-card-empty">
                  <span>{currentTab.label}</span>
                </div>
              )}
              <div className="promo-card-body">
                <h3>{item.title}</h3>
                {item.summary && <p>{item.summary}</p>}
                <span className="promo-card-link">
                  Lihat detail <ArrowUpRight size={15} />
                </span>
              </div>
            </a>
          ))}
        </div>
      ) : (
        <div className="promo-empty-shell">
          <div className="promo-empty-copy">
            <span className="promo-empty-label">
              Promo {currentTab.label} · @lunareyewear.co
            </span>
            <h3>
              {language === "id"
                ? `Materi promo ${currentTab.label.toLowerCase()} siap diperbarui dari Admin CMS & Instagram.`
                : `${currentTab.label} promo slots are ready to sync from Admin CMS & Instagram.`}
            </h3>
            <p>
              {language === "id"
                ? "Untuk sementara aset banner dikosongkan agar tidak menampilkan promo palsu. Cek penawaran aktif terbaru langsung lewat Instagram resmi atau WhatsApp CS."
                : "Promo artwork is intentionally kept blank until published. Check live offers via our official Instagram or WhatsApp CS."}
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
              <a href="/promo" className="text-button">
                Semua promo <ArrowUpRight size={15} />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

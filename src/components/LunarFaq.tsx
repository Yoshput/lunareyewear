import { useEffect, useRef, useState } from "react";
import { ChevronDown, ArrowUpRight } from "lucide-react";
import { useLanguage } from "../i18n/context";
import { business, whatsappUrl } from "../business";

interface FaqItem {
  categoryId: string;
  categoryEn: string;
  qId: string;
  qEn: string;
  aId: string;
  aEn: string;
  action?: {
    labelId: string;
    labelEn: string;
    href: string;
    external?: boolean;
  };
}

const FAQ_LIST: FaqItem[] = [
  {
    categoryId: "LOKASI & TOKO",
    categoryEn: "STORE & LOCATION",
    qId: "Di mana lokasi toko resmi Lunar Eyewear Tegal?",
    qEn: "Where is Lunar Eyewear Tegal located?",
    aId: "Lunar Eyewear berlokasi di Jl. Werkudoro Ruko Langon Square No.2, Slerok, Kec. Tegal Tim., Kota Tegal, Jawa Tengah 52125. Ruangan bersih, terang, ber-AC, nyaman untuk memilih frame, dan tersedia parkir gratis.",
    aEn: "Lunar Eyewear is at Jl. Werkudoro Ruko Langon Square No.2, Slerok, East Tegal, Tegal City 52125. Air-conditioned, bright boutique space with free parking.",
    action: {
      labelId: "Buka Google Maps Lunar Tegal",
      labelEn: "Open Google Maps",
      href: business.directions,
      external: true,
    },
  },
  {
    categoryId: "PERIKSA MATA",
    categoryEn: "EYE CHECK",
    qId: "Apakah cek minus dan silinder di Lunar Eyewear Tegal gratis?",
    qEn: "Is eye refraction testing free at Lunar Eyewear Tegal?",
    aId: "Ya, tersedia ruangan pemeriksaan khusus untuk cek minus dan silinder secara gratis saat berkunjung ke toko. Kamu juga bisa daftar Antri Cek Mata langsung dari website ini agar otomatis tercatat di sistem antrian toko.",
    aEn: "Yes, a dedicated examination room is available for free nearsightedness and astigmatism checks. You can also register your eye-check queue directly on this website.",
  },
  {
    categoryId: "PENGERJAAN & PENGIRIMAN",
    categoryEn: "CRAFTING & DELIVERY",
    qId: "Apakah kacamata bisa langsung jadi atau dikirim lewat ekspedisi?",
    qEn: "Can glasses be made on the spot or shipped via courier?",
    aId: "Bisa! Untuk lensa standar yang tersedia di toko, kacamata dapat diproses cepat hingga langsung jadi. Bila rumah jauh atau datang sore hari, kami juga melayani pengiriman melalui ekspedisi dengan packing rapi dan aman.",
    aEn: "Yes! Standard stocked lenses can be processed quickly while you wait, and safe courier shipping is available if you live far away or visit late in the day.",
  },
  {
    categoryId: "KOLEKSI & LAYANAN",
    categoryEn: "COLLECTION & SERVICES",
    qId: "Produk apa saja yang tersedia di Lunar Eyewear?",
    qEn: "What products are available at Lunar Eyewear?",
    aId: "Kami menyediakan beragam pilihan frame optik kekinian, kacamata anti-radiasi/blueray, photochromic, sunglasses, hingga softlens dan cairan multipurpose water dengan harga bersahabat.",
    aEn: "We offer modern optical frames, anti-radiation/blue-light lenses, photochromic lenses, sunglasses, plus contact lenses and multipurpose care solution at friendly prices.",
    action: {
      labelId: "Lihat Katalog Frame",
      labelEn: "Browse Frame Catalog",
      href: "/katalog",
    },
  },
  {
    categoryId: "PEMBAYARAN & JAM BUKA",
    categoryEn: "PAYMENT & HOURS",
    qId: "Metode pembayaran apa saja yang diterima dan bagaimana cek jam buka?",
    qEn: "What payment methods are accepted and how do I check store hours?",
    aId: "Pembayaran di toko mendukung Tunai, Transfer, dan QRIS. Untuk konfirmasi jam operasional terbaru atau stok frame tertentu sebelum berkunjung, silakan chat langsung ke CS WhatsApp kami.",
    aEn: "We accept Cash, Bank Transfer, and QRIS in store. To confirm latest opening hours or specific frame stock before visiting, reach out to our WhatsApp Customer Care.",
    action: {
      labelId: "Chat CS WhatsApp",
      labelEn: "Chat WhatsApp CS",
      href: whatsappUrl("Halo Lunar Eyewear Tegal, boleh konfirmasi jam buka dan stok frame hari ini?"),
      external: true,
    },
  },
  {
    categoryId: "FITUR INTERAKTIF",
    categoryEn: "INTERACTIVE STUDIO",
    qId: "Bagaimana cara mencoba frame secara online sebelum datang ke toko?",
    qEn: "How can I try frames online before visiting the store?",
    aId: "Buka halaman Virtual Try-On atau Lunar Photobooth langsung dari browser HP maupun laptop tanpa perlu instal aplikasi. Kamu bisa melihat proporsi frame langsung di wajah dan menyimpan fotonya.",
    aEn: "Open Virtual Try-On or Lunar Photobooth directly in your phone or laptop browser with no app install needed to preview frame fit on your face.",
    action: {
      labelId: "Coba Virtual Try-On",
      labelEn: "Launch Virtual Try-On",
      href: "/try-on",
    },
  },
];

export default function LunarFaq() {
  const { language } = useLanguage();
  const [openIndex, setOpenIndex] = useState<number>(0);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const hoveringListRef = useRef(false);
  const manualPauseUntilRef = useRef(0);

  useEffect(() => {
    let rafId = 0;
    const syncActiveOnScroll = () => {
      rafId = 0;
      if (hoveringListRef.current || Date.now() < manualPauseUntilRef.current) {
        return;
      }
      const vh = window.innerHeight || 800;
      const focusY = vh * 0.44;
      let bestIdx = -1;
      let bestDist = Infinity;

      itemRefs.current.forEach((el, idx) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (rect.bottom < 90 || rect.top > vh - 90) return;
        const center = rect.top + rect.height * 0.5;
        const dist = Math.abs(center - focusY);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });

      if (bestIdx !== -1) {
        setOpenIndex((prev) => (prev === bestIdx ? prev : bestIdx));
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(syncActiveOnScroll);
    };

    const faq = document.getElementById("faq");
    if (!faq) return;
    // Reading all item rects would force layout of this content-visibility
    // section on every hero/gallery scroll, even far outside the viewport.
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        window.addEventListener("scroll", onScroll, { passive: true });
        onScroll();
      } else {
        window.removeEventListener("scroll", onScroll);
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    });
    observer.observe(faq);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section id="faq" className="lunar-faq section">
      <div className="lunar-faq-head">
        <h2>
          {language === "id"
            ? "Pertanyaan Umum Seputar Lunar Eyewear"
            : "Frequently Asked Questions"}
        </h2>
        <p>
          {language === "id"
            ? "Informasi singkat seputar layanan, cek mata gratis, koleksi frame, pembayaran QRIS, dan fitur Virtual Try-On."
            : "Quick answers about our services, free eye checks, frame collection, QRIS payment, and Virtual Try-On."}
        </p>
      </div>

      <div
        className="faq-list"
        onMouseEnter={() => {
          hoveringListRef.current = true;
        }}
        onMouseLeave={() => {
          hoveringListRef.current = false;
        }}
      >
        {FAQ_LIST.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={item.qId}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              className={"faq-item" + (isOpen ? " open" : "")}
              onMouseEnter={() => {
                hoveringListRef.current = true;
                setOpenIndex(idx);
              }}
            >
              <button
                type="button"
                className="faq-trigger"
                aria-expanded={isOpen}
                onFocus={() => setOpenIndex(idx)}
                onClick={() => {
                  manualPauseUntilRef.current = Date.now() + 1200;
                  setOpenIndex(isOpen ? -1 : idx);
                }}
              >
                <div>
                  <h3>{language === "id" ? item.qId : item.qEn}</h3>
                </div>
                <span className="faq-chevron" aria-hidden="true">
                  <ChevronDown size={18} />
                </span>
              </button>

              <div className="faq-collapse" aria-hidden={!isOpen}>
                <div className="faq-collapse-inner">
                  <div className="faq-body">
                    <p>{language === "id" ? item.aId : item.aEn}</p>
                    {item.action && (
                      <a
                        className="faq-link"
                        href={item.action.href}
                        tabIndex={isOpen ? 0 : -1}
                        target={item.action.external ? "_blank" : undefined}
                        rel={item.action.external ? "noreferrer" : undefined}
                      >
                        {language === "id"
                          ? item.action.labelId
                          : item.action.labelEn}
                        <ArrowUpRight size={15} />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

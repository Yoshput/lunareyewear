import { useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import { useLanguage } from "../i18n/context";
import { Modal } from "./Dialogs";

type AtelierTab = "space" | "exam" | "lab" | "lookbook";

interface AtelierPhoto {
  id: string;
  src: string;
  w: number;
  h: number;
  titleId: string;
  titleEn: string;
  subId: string;
  subEn: string;
  altId: string;
  altEn: string;
}

const TABS: Array<{ id: AtelierTab; labelId: string; labelEn: string }> = [
  { id: "space", labelId: "Ruang Toko", labelEn: "Store Space" },
  { id: "exam", labelId: "Ruang Cek Mata", labelEn: "Eye Exam Room" },
  { id: "lab", labelId: "Lab Faset Lensa", labelEn: "Lens Edging Lab" },
  {
    id: "lookbook",
    labelId: "Display & Lookbook",
    labelEn: "Display & Lookbook",
  },
];

const PHOTOS_BY_TAB: Record<AtelierTab, AtelierPhoto[]> = {
  space: [
    {
      id: "store-wide",
      src: "/images/atelier/store-wide.webp",
      w: 1200,
      h: 900,
      titleId: "Galeri Utama",
      titleEn: "Main Gallery",
      subId: "Suasana terang dengan meja island & langit-langit reflektor",
      subEn: "Bright interior with island table and reflector ceiling",
      altId: "Interior utama Lunar Eyewear dengan meja island dan neon biru",
      altEn:
        "Lunar Eyewear main gallery interior with island table and blue neon sign",
    },
    {
      id: "store-island",
      src: "/images/atelier/store-island.webp",
      w: 1080,
      h: 810,
      titleId: "Cermin Signature",
      titleEn: "Signature Mirror",
      subId: "Area fitting dengan cermin setengah bulan",
      subEn: "Fitting corner with half-moon mirror",
      altId: "Cermin setengah bulan dan meja display frame Lunar Eyewear",
      altEn: "Half-moon mirror and frame display island at Lunar Eyewear",
    },
    {
      id: "store-neon",
      src: "/images/atelier/store-neon.webp",
      w: 1080,
      h: 810,
      titleId: "Signature Neon",
      titleEn: "Signature Neon",
      subId: "Dinding neon biru langit khas galeri",
      subEn: "Signature sky-blue neon concrete wall",
      altId: "Logo neon Lunar Eyewear pada dinding beton biru",
      altEn: "Lunar Eyewear neon sign on textured blue wall",
    },
    {
      id: "store-service",
      src: "/images/atelier/store-service.webp",
      w: 1080,
      h: 810,
      titleId: "Layanan & Kasir",
      titleEn: "Customer Services",
      subId: "Konsultasi ramah & pengambilan pesanan",
      subEn: "Friendly consultation and order pickup",
      altId: "Meja customer services dan kasir Lunar Eyewear",
      altEn: "Lunar Eyewear customer service and cashier desk",
    },
    {
      id: "store-lounge",
      src: "/images/atelier/store-lounge.webp",
      w: 1080,
      h: 810,
      titleId: "Ruang Tunggu",
      titleEn: "Waiting Lounge",
      subId: "Bangku santai ber-AC selama pemeriksaan & faset",
      subEn: "Air-conditioned lounge during eye check and edging",
      altId: "Area ruang tunggu pelanggan ber-AC di Lunar Eyewear",
      altEn: "Air-conditioned waiting lounge at Lunar Eyewear",
    },
  ],
  exam: [
    {
      id: "exam-autorefractor",
      src: "/images/atelier/exam-autorefractor-studio.webp",
      w: 614,
      h: 768,
      titleId: "Autorefraktor FA-6000A",
      titleEn: "FA-6000A Autorefractor",
      subId: "Pengukuran refraksi komputerisasi cepat & akurat",
      subEn: "Fast and accurate computerized refraction check",
      altId:
        "Alat autorefraktor komputerisasi FA-6000A di ruang cek mata Lunar Eyewear",
      altEn: "FA-6000A computerized autorefractor in Lunar Eyewear exam room",
    },
    {
      id: "exam-snellen",
      src: "/images/atelier/exam-snellen-studio.webp",
      w: 1024,
      h: 768,
      titleId: "Chart Digital Lunar",
      titleEn: "Lunar Digital Chart",
      subId: "Layar pemeriksaan tajam untuk uji jarak baca & jauh",
      subEn: "Crisp digital acuity chart for distance testing",
      altId: "Layar Snellen chart digital berlogo Lunar Eyewear",
      altEn: "Digital Snellen eye chart featuring the Lunar Eyewear logo",
    },
    {
      id: "exam-triallens",
      src: "/images/atelier/exam-triallens-studio.webp",
      w: 1024,
      h: 768,
      titleId: "Trial Lens Kit Lengkap",
      titleEn: "Full Trial Lens Kit",
      subId: "Verifikasi ukuran minus, plus & silinder langsung di mata",
      subEn: "Real-world verification for sphere and astigmatism",
      altId: "Koper set trial lens lengkap dengan trial frame optik",
      altEn: "Complete optical trial lens case with trial frames",
    },
    {
      id: "exam-room-wide",
      src: "/images/atelier/exam-room-wide.webp",
      w: 1200,
      h: 675,
      titleId: "Ruang Pemeriksaan Privat",
      titleEn: "Private Exam Room",
      subId: "Ruang khusus tenang & bebas biaya cek mata",
      subEn: "Dedicated quiet room with complimentary eye checks",
      altId: "Tampilan lebar ruangan pemeriksaan mata Lunar Eyewear",
      altEn: "Wide view of the private eye examination room at Lunar Eyewear",
    },
  ],
  lab: [
    {
      id: "lab-auto-edger",
      src: "/images/atelier/lab-auto-edger-studio.webp",
      w: 1024,
      h: 768,
      titleId: "Lensmeter Digital & Faset Otomatis",
      titleEn: "Digital Lensmeter & Auto Edger",
      subId: "Kalibrasi titik fokus & pemotongan lensa presisi di tempat",
      subEn: "Optical center calibration and precision in-house lens cutting",
      altId:
        "Lensmeter digital layar biru JD-2600D bersama mesin faset otomatis di laboratorium Lunar Eyewear",
      altEn:
        "JD-2600D digital lensmeter alongside automatic lens edger at Lunar Eyewear lab",
    },
    {
      id: "lab-sxj100",
      src: "/images/atelier/lab-sxj100-studio.webp",
      w: 1024,
      h: 768,
      titleId: "Mesin Faset Otomatis SXJ-100",
      titleEn: "SXJ-100 Auto Lens Edger",
      subId: "Finishing tepi lensa halus dan presisi tinggi",
      subEn: "Smooth bevel finishing with tight frame tolerances",
      altId:
        "Mesin faset lensa otomatis SXJ-100 di ruang laboratorium Lunar Eyewear",
      altEn: "SXJ-100 automatic lens edging machine inside Lunar Eyewear lab",
    },
    {
      id: "lab-semi-auto",
      src: "/images/atelier/lab-semi-auto-studio.webp",
      w: 1024,
      h: 768,
      titleId: "Tracer & Faset Semi Otomatis",
      titleEn: "Tracer & Semi-Auto Edger",
      subId: "Penyesuaian detail untuk frame khusus & rimless",
      subEn: "Fine adjustments for specialty and rimless frames",
      altId: "Mesin tracer Wenbang dan unit faset semi otomatis Meinuo MDG-4",
      altEn: "Wenbang pattern tracer and Meinuo MDG-4 semi-auto edger",
    },
  ],
  lookbook: [
    {
      id: "look-amanda-1",
      src: "/images/lookbook/amanda-01.webp",
      w: 720,
      h: 900,
      titleId: "Look 01 · Amanda",
      titleEn: "Look 01 · Amanda",
      subId: "Siluet ringan untuk aktivitas harian",
      subEn: "Lightweight silhouette for daily wear",
      altId: "Amanda mengenakan kacamata koleksi optik Lunar Eyewear",
      altEn: "Amanda wearing an optical frame from Lunar Eyewear",
    },
    {
      id: "look-amanda-2",
      src: "/images/lookbook/amanda-02.webp",
      w: 720,
      h: 900,
      titleId: "Look 02 · Amanda",
      titleEn: "Look 02 · Amanda",
      subId: "Frame gelap modern berkarakter",
      subEn: "Modern dark frame with clean definition",
      altId: "Amanda berpose mengenakan frame gelap Lunar Eyewear",
      altEn: "Amanda posing in a dark optical frame from Lunar Eyewear",
    },
    {
      id: "look-amanda-3",
      src: "/images/lookbook/amanda-04.webp",
      w: 720,
      h: 900,
      titleId: "Look 03 · Amanda",
      titleEn: "Look 03 · Amanda",
      subId: "Aksen tegas untuk gaya kasual & kerja",
      subEn: "Defined shape for casual and office looks",
      altId: "Amanda mengenakan frame hitam tegas koleksi Lunar Eyewear",
      altEn: "Amanda wearing a bold black optical frame from Lunar Eyewear",
    },
    {
      id: "display-flatlay",
      src: "/images/atelier/display-flatlay.webp",
      w: 1080,
      h: 810,
      titleId: "Kurasi Tray Frame",
      titleEn: "Curated Frame Tray",
      subId: "Acetate pastel, clear, hingga klasik hitam",
      subEn: "Pastel acetate, crystal clear, and classic black",
      altId: "Susunan rapi frame kacamata di atas tray putih Lunar Eyewear",
      altEn: "Neatly arranged eyewear frames on a white display tray",
    },
    {
      id: "display-acetate-wall",
      src: "/images/atelier/display-acetate-wall.webp",
      w: 1120,
      h: 840,
      titleId: "Dinding Koleksi Lengkap",
      titleEn: "Full Collection Wall",
      subId: "Acetate, steel, men & women series",
      subEn: "Acetate, steel, men and women series",
      altId:
        "Dinding display koleksi acetate dan steel backlit di Lunar Eyewear",
      altEn: "Backlit acetate and steel eyewear display wall at Lunar Eyewear",
    },
    {
      id: "display-sunglasses",
      src: "/images/atelier/display-sunglasses.webp",
      w: 1080,
      h: 810,
      titleId: "Sunglasses Top's Pick",
      titleEn: "Sunglasses Top's Pick",
      subId: "Pilihan pelindung UV untuk aktivitas luar ruang",
      subEn: "UV-protective sunglasses for outdoor days",
      altId: "Rak lingkaran display sunglasses di dinding Lunar Eyewear",
      altEn: "Circular sunglasses wall display at Lunar Eyewear",
    },
  ],
};

export default function AtelierShowcase() {
  const { language } = useLanguage();
  const isEn = language === "en";
  const [activeTab, setActiveTab] = useState<AtelierTab>("space");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const photos = PHOTOS_BY_TAB[activeTab];
  const activePhoto = lightboxIdx !== null ? photos[lightboxIdx] : null;

  const [originalId, setOriginalId] = useState<string | null>(null);

  const cards = photos.map((photo, idx) => (
    <button
      key={photo.id}
      type="button"
      className="atelier-card"
      onClick={() => {
        setOriginalId(null);
        setLightboxIdx(idx);
      }}
      aria-label={
        isEn ? `Enlarge ${photo.titleEn}` : `Perbesar ${photo.titleId}`
      }
    >
      <div className="atelier-card-media">
        <img
          src={photo.src}
          alt={isEn ? photo.altEn : photo.altId}
          width={photo.w}
          height={photo.h}
          loading="lazy"
          decoding="async"
        />
      </div>
      <div className="atelier-card-meta">
        <span className="atelier-card-zoom" aria-hidden="true">
          <Maximize2 size={14} />
        </span>
        <strong>{isEn ? photo.titleEn : photo.titleId}</strong>
        <span>{isEn ? photo.subEn : photo.subId}</span>
      </div>
    </button>
  ));

  function selectTab(tab: AtelierTab) {
    if (activeTab === tab) return;
    setActiveTab(tab);
    setLightboxIdx(null);
  }

  return (
    <section
      id="atelier"
      className="atelier-section section"
      aria-labelledby="atelier-title"
    >
      <div className="atelier-head">
        <div>
          <h2 id="atelier-title">
            {isEn
              ? "Space, craft, and precision."
              : "Ruang, alat, dan presisi."}
          </h2>
          <p>
            {isEn
              ? "Explore the gallery, eye exam room and in-house lens lab."
              : "Jelajahi galeri, ruang cek mata, dan lab faset lensa kami."}
          </p>
        </div>
        <div
          className="atelier-tabs"
          role="tablist"
          aria-label={isEn ? "Gallery categories" : "Kategori galeri"}
        >
          {TABS.map((tab, idx) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-controls="atelier-panel"
              aria-selected={activeTab === tab.id}
              tabIndex={activeTab === tab.id ? 0 : -1}
              className="atelier-tab"
              onClick={() => selectTab(tab.id)}
              onKeyDown={(event) => {
                const next = {
                  ArrowRight: idx + 1,
                  ArrowLeft: idx - 1,
                  Home: 0,
                  End: TABS.length - 1,
                }[event.key];
                if (next === undefined) return;
                event.preventDefault();
                const id = TABS[(next + TABS.length) % TABS.length].id;
                selectTab(id);
                document.getElementById(`tab-${id}`)?.focus();
              }}
            >
              {isEn ? tab.labelEn : tab.labelId}
            </button>
          ))}
        </div>
      </div>
      <div
        id="atelier-panel"
        role="tabpanel"
        aria-labelledby={`tab-${activeTab}`}
      >
        <div className={`atelier-grid atelier-grid-${activeTab}`}>{cards}</div>
      </div>

      {activePhoto && lightboxIdx !== null && (
        <Modal
          title={isEn ? activePhoto.titleEn : activePhoto.titleId}
          onClose={() => setLightboxIdx(null)}
        >
          <img
            className="store-lightbox-image"
            src={
              originalId === activePhoto.id
                ? activePhoto.src.replace("-studio.webp", ".webp")
                : activePhoto.src
            }
            width={activePhoto.w}
            height={activePhoto.h}
            loading="lazy"
            decoding="async"
            alt={isEn ? activePhoto.altEn : activePhoto.altId}
          />
          <p className="atelier-lightbox-sub">
            {isEn ? activePhoto.subEn : activePhoto.subId}
          </p>
          {activePhoto.src.endsWith("-studio.webp") && (
            <button
              type="button"
              className="atelier-original"
              aria-pressed={originalId === activePhoto.id}
              onClick={() =>
                setOriginalId(
                  originalId === activePhoto.id ? null : activePhoto.id,
                )
              }
            >
              {originalId === activePhoto.id
                ? isEn
                  ? "View studio retouch"
                  : "Lihat hasil retus"
                : isEn
                  ? "View original photo"
                  : "Lihat foto asli"}
            </button>
          )}
          <div className="gallery-navigation">
            <button
              type="button"
              className="icon-button"
              aria-label={isEn ? "Previous photo" : "Foto sebelumnya"}
              onClick={() =>
                setLightboxIdx(
                  (lightboxIdx + photos.length - 1) % photos.length,
                )
              }
            >
              <ChevronLeft />
            </button>
            <span aria-live="polite">
              {lightboxIdx + 1} / {photos.length}
            </span>
            <button
              type="button"
              className="icon-button"
              aria-label={isEn ? "Next photo" : "Foto berikutnya"}
              onClick={() => setLightboxIdx((lightboxIdx + 1) % photos.length)}
            >
              <ChevronRight />
            </button>
          </div>
        </Modal>
      )}
    </section>
  );
}

import { useContent } from "./content";
import { useLanguage } from "../i18n/context";

export default function ExperienceLinks() {
  const c = useContent();
  const { language } = useLanguage();
  const isLab = location.pathname === "/design-lab";

  const cards = [
    c.tryOn && {
      num: "01",
      href: "/try-on",
      title: language === "id" ? "Virtual Try-On" : "Virtual Try-On",
      desc:
        language === "id"
          ? "Coba frame langsung lewat kamera atau foto dan lihat proporsi terbaik di wajahmu."
          : "Try frames with your camera or photo and find the best proportion for your face.",
    },
    c.photobooth && {
      num: "02",
      href: "/photobooth",
      title: "Lunar Photobooth",
      desc:
        language === "id"
          ? "Ambil pose, pilih tema frame Lunar, dan simpan photostrip atau GIF instan."
          : "Strike a pose, pick a Lunar frame theme, and save your photostrip or GIF.",
    },
    !isLab && {
      num: "03",
      href: "/katalog",
      title: language === "id" ? "Katalog Frame" : "Frame Catalog",
      desc:
        language === "id"
          ? "Jelajahi koleksi frame harian dan seri premium bersih dengan filter bentuk wajah."
          : "Browse clean everyday and premium eyewear frames with shape filters.",
    },
    !isLab && {
      num: "04",
      href: "/softlens",
      title: language === "id" ? "Softlens & Perawatan" : "Softlens & Care",
      desc:
        language === "id"
          ? "Pilihan softlens nyaman berizin Kemenkes RI dan cairan perawatan lengkap untuk seluruh Indonesia."
          : "Comfortable contact lenses and optical care essentials shipped across Indonesia.",
    },
    !isLab && {
      num: "05",
      href: "/home-service",
      title: "Home Service",
      desc:
        language === "id"
          ? "Jadwalkan kunjungan tim optik ke rumah atau kantor lengkap dengan alat pemeriksaan."
          : "Schedule an optical team visit to your home or office.",
    },
  ].filter(Boolean) as { num: string; href: string; title: string; desc: string }[];

  return (
    <section className="lunar-experiences section">
      <div className="section-heading">
        <h2>
          {language === "id" ? "Lihat. Coba. Ekspresikan." : "See. Try. Express."}
        </h2>
      </div>
      <div className={`lunar-exp-grid cols-${cards.length}`}>
        {cards.map((item) => (
          <a key={item.href} href={item.href}>
            <span>{item.num}</span>
            <h3>{item.title} ↗</h3>
            <p>{item.desc}</p>
          </a>
        ))}
      </div>
    </section>
  );
}

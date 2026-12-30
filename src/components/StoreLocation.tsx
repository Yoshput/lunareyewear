import { useState } from "react";
import {
  ArrowUpRight,
  MapPin,
  Maximize2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useLanguage } from "../i18n/context";
import { business, storePhotos, whatsappUrl } from "../business";
import { Modal } from "./Dialogs";
import { WhatsAppIcon } from "./BrandIcons";
export default function StoreLocation() {
  const { tr, language } = useLanguage();
  const [active, setActive] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [hoursOpen, setHoursOpen] = useState(false);
  const total = storePhotos.length;
  const photo = storePhotos[active];
  return (
    <section id="visit" className="store-section section">
      <div className="store-heading">
        <div>
          <h2>{tr("A space to see differently.")}</h2>
        </div>
        <span className="store-coordinate">
          <MapPin size={16} /> 6.8861174° S / 109.1449208° E
        </span>
      </div>
      <div className="store-layout">
        <div className="store-gallery">
          <button
            className="store-feature"
            onClick={() => setExpanded(true)}
            aria-label={`0${active + 1} / 0${total} - ${tr("Enlarge store photo")}`}
          >
            <img
              key={photo.src}
              src={photo.src}
              alt={tr(photo.alt)}
              width="1080"
              height="810"
              loading="lazy"
              decoding="async"
            />
            <span className="photo-badge">
              <span>0{active + 1} / 0{total}</span>
              <Maximize2 size={17} />
            </span>
          </button>
          <div className="photo-selector" aria-label={tr("Store photographs")}>
            {storePhotos.map((p, i) => (
              <button
                key={p.src}
                aria-label={`0${i + 1} - ${tr(p.caption)}`}
                aria-pressed={active === i}
                onClick={() => setActive(i)}
              >
                <img src={p.src} alt="" width="160" height="120" loading="lazy" decoding="async" />
                <span>0{i + 1}</span>
              </button>
            ))}
          </div>
          <p className="photo-caption">
            {tr(photo.caption)}{" "}
            <span>{tr("Original Lunar store photography")}</span>
          </p>
        </div>
        <div className="store-details">
          <h3>{business.name}</h3>
          <address>{business.address}</address>
          <p className="store-plus">
            <MapPin size={14} />
            {business.plusCode}
          </p>
          <div className="store-actions">
            <a
              className="button dark"
              href={business.directions}
              target="_blank"
              rel="noreferrer"
            >
              {tr("Get directions")}
              <ArrowUpRight size={17} />
            </a>
            <a
              className="button whatsapp-button"
              href={whatsappUrl(
                tr(
                  "Hello Lunar Eyewear, I would like to visit your Tegal store. Could you confirm your opening hours?",
                ),
              )}
              target="_blank"
              rel="noreferrer"
            >
              <WhatsAppIcon size={19} />
              {tr("Chat with Lunar")}
            </a>
          </div>
          <a className="store-phone" href="tel:+6285258687315">
            {business.phone}
          </a>
          <p className="demo-note">
            {tr("Please confirm opening hours with our team before visiting.")}
          </p>
          <div className="live-map">
            <iframe
              key={language}
              title={tr("Google Maps - Lunar Eyewear Tegal")}
              src={`https://maps.google.com/maps?q=${business.coordinates}&z=18&hl=${language}&output=embed`}
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
            />
            <a href={business.maps} target="_blank" rel="noreferrer">
              {tr("Open in Google Maps")}
              <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
      </div>

      {/* Balanced standalone Hours Poster Banner (opens in-page lightbox, no Instagram redirect) */}
      <div className="store-hours-band">
        <button
          type="button"
          className="store-hours-thumb"
          onClick={() => setHoursOpen(true)}
          aria-label="Perbesar poster info jam operasional Lunar Eyewear"
        >
          <img
            src="/images/promos/jam-operasional-nataru.webp"
            alt="Poster info jam operasional spesial tahun baru 2026/2027 Lunar Eyewear"
            width="640"
            height="855"
            loading="lazy"
            decoding="async"
          />
          <span className="store-hours-zoom" aria-hidden="true">
            <Maximize2 size={14} />
          </span>
        </button>

        <div className="store-hours-info">
          <h3>Info Jam Operasional Spesial Tahun Baru</h3>
          <p>
            Klik poster di samping untuk melihat tampilan penuh langsung di halaman ini.
          </p>
          <div className="store-hours-pills">
            <div>
              <strong>31 Des · Kamis</strong>
              <span>11.00 - 20.00 WIB</span>
            </div>
            <div>
              <strong>01 Jan · Jumat</strong>
              <span>11.00 - 20.00 WIB</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="button dark store-hours-cta"
          onClick={() => setHoursOpen(true)}
        >
          <span>Lihat Poster</span>
          <Maximize2 size={15} />
        </button>
      </div>

      {hoursOpen && (
        <Modal
          title="Info Jam Operasional Lunar Eyewear"
          onClose={() => setHoursOpen(false)}
        >
          <img
            className="store-lightbox-image"
            src="/images/promos/jam-operasional-nataru.webp"
            alt="Poster info jam operasional spesial tahun baru 2026/2027 Lunar Eyewear"
          />
        </Modal>
      )}
      {expanded && (
        <Modal title={tr(photo.caption)} onClose={() => setExpanded(false)}>
          <img
            className="store-lightbox-image"
            src={photo.src}
            alt={tr(photo.alt)}
          />
          <div className="gallery-navigation">
            <button
              className="icon-button"
              aria-label={tr("Previous photo")}
              onClick={() => setActive((active + total - 1) % total)}
            >
              <ChevronLeft />
            </button>
            <span aria-live="polite">{active + 1} / {total}</span>
            <button
              className="icon-button"
              aria-label={tr("Next photo")}
              onClick={() => setActive((active + 1) % total)}
            >
              <ChevronRight />
            </button>
          </div>
        </Modal>
      )}
    </section>
  );
}

import { ArrowUpRight, Instagram, MapPin } from "lucide-react";
import { useLanguage } from "../i18n/context";
import { WhatsAppIcon } from "./BrandIcons";
import { business, whatsappUrl } from "../business";
import type { Actions } from "../data";

export default function TegalFooter({ onContact }: Pick<Actions, "onContact">) {
  const { tr, language } = useLanguage();
  const isLab =
    typeof location !== "undefined" && location.pathname === "/design-lab";
  const sinceLabel = language === "id" ? business.sinceId : business.sinceEn;

  return (
    <footer className="site-footer tegal-footer">
      <div className="tegal-footer-panel">
        <div className="tegal-footer-content">
          <div className="tegal-footer-brand">
            <div className="tegal-footer-brand-top">
              <a
                href={isLab ? "#home" : "/"}
                aria-label={tr("Lunar Eyewear home")}
              >
                <img
                  className="official-logo"
                  src="/brand/lunar-logo.webp"
                  width="124"
                  height="70"
                  alt="Lunar Eyewear"
                />
              </a>
              <span className="tegal-since-badge">{sinceLabel}</span>
            </div>
            <h2>
              {tr("A clearer journey.")}
              <br />
              <span>{language === "id" ? "Untukmu, di mana pun." : "For you, everywhere."}</span>
            </h2>
            <p className="tegal-footer-desc">
              Optik Modern &amp; Terjangkau · Melayani Seluruh Indonesia &amp; Mancanegara · {business.address}
            </p>
            <div className="tegal-footer-cta">
              <a
                href={business.directions}
                target="_blank"
                rel="noreferrer"
                className="tegal-footer-pill primary"
              >
                <MapPin size={14} />
                <span>{tr("Get directions")}</span>
                <ArrowUpRight size={14} />
              </a>
              <button
                type="button"
                onClick={onContact}
                className="tegal-footer-pill"
              >
                {tr("Connect with Lunar")}
              </button>
            </div>
          </div>

          <div className="footer-link-columns">
            <div>
              <h3>{tr("Explore")}</h3>
              {isLab ? (
                <>
                  <a href="#collections">{tr("Collections")}</a>
                  <a href="#products">{tr("All frames")}</a>
                  <a href="#care">{tr("Eye care")}</a>
                </>
              ) : (
                <>
                  <a href="/katalog">Katalog Frame</a>
                  <a href="/softlens">Softlens</a>
                  <a href="/try-on">Virtual Try-On</a>
                  <a href="/photobooth">Lunar Photobooth</a>
                  <a href="/promo">Promo Instagram</a>
                </>
              )}
            </div>

            <div>
              <h3>{tr("About Lunar")}</h3>
              {isLab ? (
                <>
                  <a href="#story">{tr("Our story")}</a>
                  <a href="#visit">{tr("Visit us")}</a>
                </>
              ) : (
                <>
                  <a href="/#reviews">Ulasan Google</a>
                  <a href="/#faq">Pertanyaan Umum</a>
                  <a href="/#visit">{tr("Visit us")}</a>
                  <a href="/home-service">Home Service</a>
                  <a href="/kebijakan-privasi">Kebijakan Privasi</a>
                  <a href="/syarat-ketentuan">Syarat &amp; Ketentuan</a>
                </>
              )}
            </div>

            <div>
              <h3>{tr("Store & Contact")}</h3>
              <p className="tegal-footer-contact-note">
                {tr(
                  "Free eye check & free parking at Ruko Langon Square, Tegal.",
                )}
              </p>
              <a className="tegal-footer-phone" href="tel:+6285258687315">
                {business.phone}
              </a>
              <div className="footer-social">
                <a
                  href="https://www.instagram.com/lunareyewear.co/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram Lunar Eyewear"
                >
                  <Instagram size={18} />
                </a>
                <a
                  href={whatsappUrl(
                    tr(
                      "Hello Lunar Eyewear, I would like to learn about your frame collection and eye-check services.",
                    ),
                  )}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="WhatsApp Lunar Eyewear"
                >
                  <WhatsAppIcon size={18} />
                </a>
              </div>
              <span className="tegal-footer-handle">@lunareyewear.co</span>
            </div>
          </div>
        </div>

        <figure className="tegal-footer-art">
          <img
            src="/images/tegal-footer.webp"
            width="1440"
            height="576"
            loading="lazy"
            decoding="async"
            alt={tr(
              "Editorial 3D illustration: Taman Poci Kota Tegal on the left, Tugu Poci Slawi on the right, with eyewear in the foreground.",
            )}
          />
          <figcaption>
            <span>Taman Poci · Kota Tegal</span>
            <span>Tugu Poci · Slawi</span>
          </figcaption>
        </figure>
      </div>

      <div className="footer-bottom">
        <span>
          © 2025-{new Date().getFullYear()} Lunar Eyewear · {sinceLabel} ·{" "}
          {tr("From Tegal, for you.")}
        </span>
        <details className="landmark-sources">
          <summary>{tr("About this illustration")}</summary>
          <p>
            {tr(
              "An editorial montage of two separate Tegal landmarks, based on official photographs. Not a real shared panorama.",
            )}
          </p>
          <div className="landmark-links">
            <a href={business.tamanPociMaps} target="_blank" rel="noreferrer">
              Taman Poci · {tr("View on Google Maps")} ↗
            </a>
            <a
              href={business.tuguPociSlawiMaps}
              target="_blank"
              rel="noreferrer"
            >
              Tugu Poci Slawi · {tr("View on Google Maps")} ↗
            </a>
            <a href={business.maps} target="_blank" rel="noreferrer">
              Lunar Eyewear Tegal · Google Maps ↗
            </a>
          </div>
        </details>
      </div>
    </footer>
  );
}

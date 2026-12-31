import HeroWords from "../experience/HeroWords";
import DeferredHeroExhibition from "../components/DeferredHeroExhibition";
import { useLunarScrollMotion } from "../components/useLunarScrollMotion";
import SkyGallery from "../components/SkyGallery";
import { galleryPreview } from "../components/skyPhotos";
import PromoHub from "../components/PromoHub";
import MembershipSection from "../components/MembershipSection";
import AtelierShowcase from "../components/AtelierShowcase";
import FloatingWaDock from "../components/FloatingWaDock";
import YearEndPopup from "../components/YearEndPopup";
import ExperienceLinks from "../experience/ExperienceLinks";
import { useContent } from "../experience/content";
import { useLanguage } from "../i18n/context";
import { products } from "../data";
import type { Actions } from "../data";
import {
  Header,
  HeroLinks,
  ProductImage,
  Collections,
  Products,
  Story,
  Care,
  Visit,
  Footer,
} from "../components/Sections";
import { ArrowUpRight } from "lucide-react";
import "./quiet.css";
export default function QuietAtelier(a: Actions) {
  const { tr, language } = useLanguage();
  const content = useContent();
  const isLab = location.pathname === "/design-lab";
  useLunarScrollMotion(!isLab);
  return (
    <div className="concept quiet">
      <Header {...a} />
      <main id="home">
        <section className="quiet-hero">
          <div className="quiet-title">
            <h1 className="hero-editorial-h1">
              {language === "id"
                ? content.headline.split("\n").map((line, i, arr) => (
                    <span
                      key={i}
                      className={i === 0 ? "hero-line-top" : "hero-line-bottom"}
                    >
                      {line.split(/(\bcerita\b)/i).map((part, j) =>
                        /^cerita$/i.test(part) ? (
                          <strong key={j} className="hero-word-bold">
                            {part}
                          </strong>
                        ) : (
                          part
                        ),
                      )}
                      {i < arr.length - 1 && <br />}
                    </span>
                  ))
                : (
                    <>
                      <span className="hero-line-top">For Every</span>
                      <br />
                      <span className="hero-line-bottom">
                        <strong className="hero-word-bold">Story</strong> You See
                      </span>
                    </>
                  )}
            </h1>
            <p>
              {language === "id"
                ? content.slogan
                : "Modern & affordable optical · Serving all of Indonesia & worldwide"}
            </p>
          </div>
          <div className="quiet-visual">
            {isLab && <HeroWords words={content.words} />}
            {isLab ? (
              <>
                <ProductImage variant="quiet" />
                <div className="hero-product-label">
                  <span className="small-dot" />
                  <div>
                    <strong>{tr("The Orbit")}</strong>
                    <p>{tr("Smoke acetate / Demo collection")}</p>
                  </div>
                  <button
                    className="icon-button"
                    aria-label={tr("Preview The Orbit")}
                    onClick={() => a.onProduct(products[0])}
                  >
                    <ArrowUpRight size={20} />
                  </button>
                </div>
              </>
            ) : (
              <DeferredHeroExhibition words={content.words} />
            )}
          </div>
          <div className="hero-bottom">
            <HeroLinks {...a} />
            {isLab && (
            <div className="hero-bottom-scroll">
              <a href="#collections" className="scroll-link">
                {tr("A new way to see ")}
              </a>
            </div>
          )}
          </div>
        </section>
        <div className="brand-strip">
          <span>{tr("PERSONAL BY DESIGN")}</span>
          <span>{tr("EVERYDAY EXPRESSION")}</span>
          <span>{isLab ? tr("A FRESH PERSPECTIVE") : "INDONESIA & WORLDWIDE"}</span>
          <span>{tr("LUNAR EYEWEAR")}</span>
        </div>
        {isLab ? (
          <>
            <ExperienceLinks />
            <Collections />
            <Products {...a} />
          </>
        ) : (
          <>
            <SkyGallery />
            <PromoHub />
            <MembershipSection />
          </>
        )}
        <Story />
        {!isLab && <AtelierShowcase />}
        <Care {...a} />
        <Visit {...a} />
      </main>
      <Footer {...a} />
      {!isLab && <FloatingWaDock />}
      {!isLab && !galleryPreview && <YearEndPopup />}
    </div>
  );
}

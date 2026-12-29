import { useConceptMotion } from "./components/useConceptMotion";
import { useLanguage } from "./i18n/context";
import { useState, useEffect, lazy, Suspense } from "react";
import {
  Monitor,
  Smartphone,
  ArrowUpRight,
  ArrowLeft,
  ChevronRight,
  FlaskConical,
  Check,
} from "lucide-react";
import { concepts } from "./data";
import type { ConceptId, Product } from "./data";
import QuietAtelier from "./concepts/QuietAtelier";
import { BookingDemo, Contact, ProductDetail, StudioChooser } from "./components/Dialogs";
const SculpturalGallery = lazy(() => import("./concepts/SculpturalGallery"));
const ElectricSignature = lazy(() => import("./concepts/ElectricSignature"));
const EditorialBoutique = lazy(() => import("./concepts/EditorialBoutique"));
const LunarHorizon = lazy(() => import("./concepts/LunarHorizon"));
const views = {
  "quiet-atelier": QuietAtelier,
  "sculptural-gallery": SculpturalGallery,
  "electric-signature": ElectricSignature,
  "editorial-boutique": EditorialBoutique,
  "lunar-horizon": LunarHorizon,
};
function getConcept(): ConceptId {
  const id = new URLSearchParams(location.search).get("concept");
  return concepts.find((c) => c.id === id)?.id ?? "quiet-atelier";
}
export default function App() {
  const { tr, language, setLanguage } = useLanguage();
  const [selected, setSelected] = useState<ConceptId>(getConcept);
  const [paused, setPaused] = useState(
    new URLSearchParams(location.search).get("motion") === "off",
  );
  const [mobile, setMobile] = useState(false);
  const [full, setFull] = useState(false);
  const [modal, setModal] = useState<
    "booking" | "contact" | "studio" | Product | null
  >(null);
  useEffect(() => {
    const fn = () => setSelected(getConcept());
    window.addEventListener("popstate", fn);
    return () => window.removeEventListener("popstate", fn);
  }, []);
  const scrollToBooking = () => {
    const align = (behavior: ScrollBehavior) => {
      const target = document.getElementById("booking");
      if (!target) return false;
      const header = document.querySelector(".lunar-unified-header") as HTMLElement | null;
      const headerH = header ? header.getBoundingClientRect().height : 84;
      const top = Math.max(0, window.scrollY + target.getBoundingClientRect().top - headerH);
      window.scrollTo({ top, behavior });
      return true;
    };
    if (!align("smooth")) return;
    // Re-align once content-visibility sections above expand during the jump
    window.setTimeout(() => {
      const target = document.getElementById("booking");
      const header = document.querySelector(".lunar-unified-header") as HTMLElement | null;
      if (!target) return;
      const headerH = header ? header.getBoundingClientRect().height : 84;
      const delta = target.getBoundingClientRect().top - headerH;
      if (Math.abs(delta) > 6) {
        window.scrollTo({
          top: Math.max(0, window.scrollY + delta),
          behavior: "smooth",
        });
      }
    }, 520);
  };
  useEffect(() => {
    if (location.pathname !== "/design-lab" && location.hash === "#booking") {
      window.setTimeout(() => scrollToBooking(), 220);
    }
  }, []);
  const concept = concepts.find((c) => c.id === selected)!;
  const isLab = location.pathname === "/design-lab";
  const View = isLab ? views[selected] : QuietAtelier;
  const embedded =
    !isLab || new URLSearchParams(location.search).get("embed") === "1";
  useConceptMotion(selected + String(mobile), paused);
  const actions = {
    onProduct: (p: Product) => setModal(p),
    onBook: () => {
      if (!isLab) {
        scrollToBooking();
      } else {
        setModal("booking");
      }
    },
    onContact: () => setModal("contact"),
    onStudio: () => setModal("studio"),
  };
  function choose(id: ConceptId) {
    setSelected(id);
    history.pushState({}, "", `/design-lab?concept=${id}&lang=${language}`);
  }
  return (
    <>
      <a className="skip-link" href="#home">
        {tr("Skip to concept content ")}
      </a>
      {!embedded && (
        <div className={"lab " + (full ? "collapsed" : "")} id="lab">
          <div className="lab-top">
            <a href="#lab" className="lab-brand">
              <img
                className="lab-logo"
                src="/brand/lunar-logo.png"
                alt="Lunar Eyewear"
                width="150"
                height="150"
              />
              <strong>{tr("LUNAR EYEWEAR")}</strong>
              <span className="lab-divider" />
              <span>{tr("Design Lab")}</span>
            </a>
            <div className="lab-top-actions">
              <div
                className="language-switch"
                role="group"
                aria-label="Language / Bahasa"
              >
                {(["id", "en"] as const).map((code) => (
                  <button
                    key={code}
                    lang={code}
                    aria-pressed={language === code}
                    onClick={() => setLanguage(code)}
                  >
                    {code === "id" ? "Indonesia" : "English"}
                  </button>
                ))}
              </div>
              <span className="lab-status">
                <span />
                {tr("EXPLORATION / 01 ")}
              </span>
            </div>
          </div>
          {!full && (
            <>
              <div className="lab-intro">
                <div>
                  <h1>{tr("A new lens on Lunar.")}</h1>
                </div>
                <p>
                  {tr("Five distinct worlds, made to explore. ")}
                  <br />
                  {tr("Find the one that feels like you. ")}
                </p>
              </div>
              <div
                className="concept-selector"
                role="group"
                aria-label={tr("Design concepts")}
              >
                {concepts.map((c, i) => (
                  <button
                    key={c.id}
                    className={
                      "concept-choice " + (selected === c.id ? "selected" : "")
                    }
                    onClick={() => choose(c.id)}
                    aria-pressed={selected === c.id}
                  >
                    <span className="choice-top">
                      <span>0{i + 1}</span>
                      <span
                        className="concept-swatch"
                        style={{ background: c.color }}
                      >
                        {selected === c.id && <Check size={11} />}
                      </span>
                    </span>
                    <strong>{c.name}</strong>
                    <span className="choice-tag">{tr(c.tag)}</span>
                  </button>
                ))}
              </div>
            </>
          )}
          <div className="preview-toolbar">
            <div className="preview-title">
              {full ? (
                <button className="text-button" onClick={() => setFull(false)}>
                  <ArrowLeft size={15} />
                  {tr("Back to gallery ")}
                </button>
              ) : (
                <>
                  <span className="preview-dot" />
                  <strong>{concept.name}</strong>
                  <span className="toolbar-divider">/</span>
                  <span className="preview-subtitle">
                    {tr("Live concept preview")}
                  </span>
                </>
              )}
            </div>
            <div className="preview-controls">
              <button
                className="motion-toggle"
                aria-pressed={paused}
                onClick={() => setPaused(!paused)}
              >
                {tr(paused ? "Resume motion" : "Pause motion")}
              </button>
              <div className="device-switch">
                <button
                  aria-label={tr("Desktop preview")}
                  aria-pressed={!mobile}
                  onClick={() => setMobile(false)}
                >
                  <Monitor size={16} />
                </button>
                <button
                  aria-label={tr("Mobile preview")}
                  aria-pressed={mobile}
                  onClick={() => setMobile(true)}
                >
                  <Smartphone size={16} />
                </button>
              </div>
              <button className="expand-button" onClick={() => setFull(!full)}>
                {tr(full ? "Show concepts" : "Focus view")}
                <ArrowUpRight size={15} />
              </button>
            </div>
          </div>
        </div>
      )}
      {mobile && !embedded ? (
        <div className="mobile-preview-wrap">
          <iframe
            title={tr("Mobile concept preview")}
            src={`/design-lab?concept=${selected}&embed=1&lang=${language}&motion=${paused ? "off" : "on"}`}
            className="mobile-preview"
          />
        </div>
      ) : (
        <div
          className={
            "design-preview" + (!isLab ? " site-live" : "")
          }
          data-motion-paused={paused}
        >
          <Suspense fallback={null}>
            <View key={selected} {...actions} />
          </Suspense>
        </div>
      )}
      {!embedded && (
        <section className="lab-notes">
          <FlaskConical size={22} />
          <div>
            <h2>{tr(concept.tag)}</h2>
            <p>{tr(concept.description)}</p>
            <p className="demo-note">
              {tr(
                "Interactive prototype. Original AI-generated concept imagery. Products, copy, and booking are demonstration content. ",
              )}
            </p>
          </div>
          <button
            className="text-button"
            onClick={() => {
              choose(
                concepts[(concepts.findIndex((c) => c.id === selected) + 1) % 5]
                  .id,
              );
              document
                .getElementById("lab")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            {tr("Next perspective ")}
            <ChevronRight size={18} />
          </button>
        </section>
      )}
      {modal === "booking" ? (
        <BookingDemo onClose={() => setModal(null)} />
      ) : modal === "contact" ? (
        <Contact onClose={() => setModal(null)} />
      ) : modal === "studio" ? (
        <StudioChooser onClose={() => setModal(null)} />
      ) : (
        modal && (
          <ProductDetail
            product={modal}
            onClose={() => setModal(null)}
            onBook={() => setModal("booking")}
          />
        )
      )}
    </>
  );
}

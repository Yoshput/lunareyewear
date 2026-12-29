import { useLanguage } from "../i18n/context";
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
import { ArrowDownRight } from "lucide-react";
import "./electric.css";
export default function ElectricSignature(a: Actions) {
  const { tr } = useLanguage();
  return (
    <div className="concept electric">
      <Header {...a} />
      <main id="home">
        <section className="electric-hero section">
          <div className="electric-copy">
            <h1>
              {tr("See clearly. ")}
              <br />
              {tr("Stand ")}
              <span>{tr("apart.")}</span>
            </h1>
            <p>
              {tr("Perspektif baru. Karakter yang sama. ")}
              <br />
              {tr("Temukan frame yang mengikuti caramu hidup. ")}
            </p>
            <HeroLinks {...a} />
            <ArrowDownRight
              className="electric-arrow"
              size={100}
              strokeWidth={1}
            />
          </div>
          <div className="electric-visual">
            <span className="electric-ring" />
            <ProductImage variant="electric" />
            <span className="electric-stamp">
              {tr("L / 01 ")}
              <br />
              {tr("EVERYDAY ICONS ")}
            </span>
          </div>
        </section>
        <div className="electric-ticker">
          {tr("A LITTLE DIFFERENT. ")}
          <span>{tr("A LOT MORE YOU.")}</span>
          {tr("LUNAR EYEWEAR ↗ ")}
        </div>
        <Products {...a} />
        <Collections />
        <Care {...a} />
        <Story />
        <Visit {...a} />
      </main>
      <Footer {...a} />
    </div>
  );
}

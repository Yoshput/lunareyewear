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
import { ArrowDown } from "lucide-react";
import "./horizon.css";
export default function LunarHorizon(a: Actions) {
  const { tr } = useLanguage();
  return (
    <div className="concept horizon">
      <Header {...a} />
      <main id="home">
        <section className="horizon-hero">
          <div className="horizon-copy">
            <h1>
              {tr("Beyond the ")}
              <br />
              <span>{tr("everyday.")}</span>
            </h1>
            <p>
              {tr("A fresh horizon. A familiar feeling. ")}
              <br />
              {tr("Temukan perspektif barumu bersama Lunar. ")}
            </p>
            <HeroLinks {...a} />
          </div>
          <div className="horizon-product">
            <ProductImage variant="horizon" />
          </div>
          <span className="horizon-coordinate">
            {tr("6.8797° S / 109.1256° E")}
            <br />
            {tr("TEGAL, INDONESIA ")}
          </span>
          <a
            href="#collections"
            className="horizon-scroll"
            aria-label={tr("Discover collections")}
          >
            <ArrowDown size={22} />
          </a>
        </section>
        <Collections />
        <Care {...a} />
        <Products {...a} />
        <Story />
        <Visit {...a} />
      </main>
      <Footer {...a} />
    </div>
  );
}

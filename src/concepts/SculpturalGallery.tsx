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
import "./sculptural.css";
export default function SculpturalGallery(a: Actions) {
  const { tr } = useLanguage();
  return (
    <div className="concept sculptural">
      <Header {...a} />
      <main id="home">
        <section className="sculptural-hero section">
          <div className="gallery-intro">
            <h1>
              {tr("Form. ")}
              <br />
              {tr("Function. ")}
              <br />
              <em>{tr("Feeling.")}</em>
            </h1>
            <p>
              {tr("An everyday object. ")}
              <br />
              {tr("An extraordinary point of view. ")}
            </p>
            <HeroLinks {...a} />
          </div>
          <figure className="gallery-object">
            <ProductImage variant="sculptural" />
            <figcaption>
              <span>{tr("01 - THE ORBIT")}</span>
              <span>{tr("A STUDY IN BALANCE")}</span>
            </figcaption>
          </figure>
          <span className="gallery-index">
            {tr("Objects of ")}
            <br />
            {tr("perspective. ")}
          </span>
        </section>
        <Story />
        <Collections />
        <Products {...a} />
        <Care {...a} />
        <Visit {...a} />
      </main>
      <Footer {...a} />
    </div>
  );
}

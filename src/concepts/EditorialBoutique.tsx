import { useLanguage } from "../i18n/context";
import type { Actions } from "../data";
import { images } from "../data";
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
import "./editorial.css";
export default function EditorialBoutique(a: Actions) {
  const { tr } = useLanguage();
  return (
    <div className="concept editorial">
      <Header {...a} />
      <main id="home">
        <section className="editorial-hero section">
          <h1>
            {tr("In your ")}
            <br />
            <em>{tr("own light.")}</em>
          </h1>
          <div className="editorial-main-image">
            <img
              src={images.portrait}
              alt={tr(
                "AI-generated editorial campaign of a woman wearing sunglasses",
              )}
              fetchPriority="high"
            />
            <span>{tr("THE EVERYDAY ISSUE / DEMO CAMPAIGN")}</span>
          </div>
          <div className="editorial-note">
            <p>
              {tr("Some things don’t need to be loud to make a statement.")}
            </p>
            <HeroLinks {...a} />
          </div>
          <div className="editorial-inset">
            <ProductImage variant="editorial" />
            <span>{tr("01 / OBJECTS WE LOVE")}</span>
          </div>
        </section>
        <Collections />
        <Story />
        <Products {...a} />
        <Visit {...a} />
        <Care {...a} />
      </main>
      <Footer {...a} />
    </div>
  );
}

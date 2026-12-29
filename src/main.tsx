import "./styles.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import Routes from "./experience/Routes";
import LanguageProvider from "./i18n/LanguageProvider";
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LanguageProvider>
      <Routes />
    </LanguageProvider>
  </StrictMode>,
);

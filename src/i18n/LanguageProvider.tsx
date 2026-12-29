import { useState, useEffect } from "react";
import type { ReactNode } from "react";
import { LanguageContext } from "./context";
import type { Language } from "./context";
import { translate } from "./messages";
const key = "lunar-language";
function initialLanguage(): Language {
  const explicit = new URLSearchParams(location.search).get("lang");
  if (explicit === "id" || explicit === "en") return explicit;
  try {
    const saved = localStorage.getItem(key);
    if (saved === "id" || saved === "en") return saved;
  } catch {
    /* Storage may be unavailable in private contexts. */
  }
  return "id";
}
export default function LanguageProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [language, update] = useState<Language>(initialLanguage);
  function setLanguage(next: Language) {
    update(next);
    const url = new URL(location.href);
    url.searchParams.set("lang", next);
    history.replaceState({}, "", url);
  }
  useEffect(() => {
    document.documentElement.lang = language;
    const isLab = location.pathname === "/design-lab";
    document.title = isLab
      ? language === "id"
        ? "Lunar Eyewear - Lab Desain"
        : "Lunar Eyewear - Design Lab"
      : language === "id"
        ? "Lunar Eyewear - Optik Aesthtetic & Termurah di Tegal"
        : "Lunar Eyewear - Aesthetic & Affordable Optical in Tegal";
    try {
      localStorage.setItem(key, language);
    } catch {
      /* The in-memory preference still works. */
    }
  }, [language]);
  useEffect(() => {
    const pop = () => update(initialLanguage());
    const storage = (event: StorageEvent) => {
      if (
        event.key === key &&
        (event.newValue === "id" || event.newValue === "en")
      )
        update(event.newValue);
    };
    window.addEventListener("popstate", pop);
    window.addEventListener("storage", storage);
    return () => {
      window.removeEventListener("popstate", pop);
      window.removeEventListener("storage", storage);
    };
  }, []);
  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        tr: (source) => translate(source, language),
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

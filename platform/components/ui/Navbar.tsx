"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import LunarHeader from "../../../src/components/LunarHeader";

type Language = "id" | "en";
const key = "lunar-language";

export default function Navbar() {
  const pathname = usePathname();
  const [language, setLanguage] = useState<Language>("id");

  useEffect(() => {
    const sync = () => {
      let value = new URLSearchParams(location.search).get("lang");
      try {
        if (value === "id" || value === "en") localStorage.setItem(key, value);
        else value = localStorage.getItem(key);
      } catch {
        /* Private browsing */
      }
      setLanguage(value === "en" ? "en" : "id");
    };
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("popstate", sync);
    };
  }, []);

  function choose(next: Language) {
    setLanguage(next);
    try {
      localStorage.setItem(key, next);
    } catch {
      /* Keep local choice */
    }
    const url = new URL(location.href);
    url.searchParams.set("lang", next);
    history.replaceState(history.state, "", url);
  }

  return (
    <LunarHeader
      key={pathname}
      pathname={pathname}
      language={language}
      setLanguage={choose}
      onBook={() => location.assign("/#booking")}
    />
  );
}

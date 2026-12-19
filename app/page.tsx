"use client";

import React, { useEffect, useState } from "react";
import type { LangMode } from "./data/portfolio";
import PhotographyView from "./ui/photography";
import MusicMakingView from "./ui/musicmaking";

type ActivePage = "photography" | "music";

export default function PortfolioPage() {
  const [activePage, setActivePage] = useState<ActivePage>("photography");
  const [lang, setLang] = useState<LangMode>("vi");

  useEffect(() => {
    if (window.location.hash === "#music") {
      setActivePage("music");
    }
  }, []);

  const switchToMusic = () => {
    setActivePage("music");
    window.history.replaceState(null, "", "#music");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const switchToPhotography = () => {
    setActivePage("photography");
    window.history.replaceState(null, "", "#");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (activePage === "music") {
    return (
      <MusicMakingView
        lang={lang}
        setLang={setLang}
        onSwitchToPhotography={switchToPhotography}
      />
    );
  }

  return (
    <PhotographyView
      lang={lang}
      setLang={setLang}
      onSwitchToMusic={switchToMusic}
    />
  );
}
import React, { useEffect, useState } from "react";
import { HiOutlineArrowUp } from "react-icons/hi";

const SHOW_AFTER = 400; // pixels gescrold

// Knop rechtsonder die verschijnt zodra je naar beneden bent gescrold
export default function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => setVisible(window.scrollY > SHOW_AFTER);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (!visible) return null;

  const goToTop = () => {
    const reduceMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    )?.matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  };

  return (
    <button
      type="button"
      onClick={goToTop}
      aria-label="Naar boven"
      title="Naar boven"
      className="fixed bottom-5 right-5 z-10 grid h-14 w-14 place-items-center rounded-full border border-border bg-button text-2xl shadow-lg shadow-black/50 transition hover:bg-border sm:bottom-8 sm:right-8"
    >
      <HiOutlineArrowUp aria-hidden="true" />
    </button>
  );
}

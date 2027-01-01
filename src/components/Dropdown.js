import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { IoChevronDown } from "react-icons/io5";
import { inputClass } from "./Field";

const MAX_HEIGHT = 288;
export const OPTION_HEIGHT = 40;
const LIST_PADDING = 10; // padding en rand van de lijst samen
const ENOUGH_HEIGHT = 200; // vanaf hier liever korter omlaag dan omhoog
const GAP = 4; // tussen de knop en de lijst
const MARGIN = 8; // tussen de lijst en de rand van het paneel

// Het zichtbare deel van het scrollende paneel waar de dropdown in staat
const getVisibleArea = (element) => {
  let parent = element.parentElement;
  while (parent && !/auto|scroll/.test(getComputedStyle(parent).overflowY)) {
    parent = parent.parentElement;
  }
  const { top, bottom } = parent?.getBoundingClientRect() ?? {
    top: 0,
    bottom: window.innerHeight,
  };
  return { top: Math.max(top, 0), bottom: Math.min(bottom, window.innerHeight) };
};

// Basis voor Select en MultiSelect: een knop met een lijst die naar beneden
// opent, of naar boven als hij daar niet past.
// children is een functie die de lijst tekent en een functie krijgt om te sluiten
export default function Dropdown({
  id,
  label,
  hideLabel, // alleen voor schermlezers
  translucent, // laat de achtergrond doorschijnen, voor op het verloop
  // Zet het label naast de knop in plaats van erboven. Op mobiel lijnt de lijst
  // dan uit met het blok eromheen, dus dat moet daar "relative" zijn
  inline,
  icon, // staat voor de tekst, en vervangt die als er weinig ruimte is
  text,
  placeholder,
  contentHeight,
  listRole = "group",
  children,
}) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({
    openUp: false,
    maxHeight: MAX_HEIGHT,
  });
  const containerRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e) => {
      if (!containerRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  // Houd ook bij een gesloten lijst bij of hij onder de knop past, want het
  // pijltje wijst in de richting waarin de lijst opent
  useLayoutEffect(() => {
    const container = containerRef.current;
    const needed = Math.min(contentHeight + LIST_PADDING, MAX_HEIGHT);

    const updatePosition = () => {
      const area = getVisibleArea(container);
      const button = buttonRef.current.getBoundingClientRect();
      const below = area.bottom - button.bottom - GAP - MARGIN;
      const above = button.top - area.top - GAP - MARGIN;
      const openUp =
        below < Math.min(needed, ENOUGH_HEIGHT) && above > below;
      const maxHeight = Math.max(
        Math.min(openUp ? above : below, MAX_HEIGHT),
        120
      );

      setPosition((current) =>
        current.openUp === openUp && current.maxHeight === maxHeight
          ? current
          : { openUp, maxHeight }
      );
    };

    updatePosition();
    // De knop verschuift ook als andere filters groter of kleiner worden
    const observer =
      window.ResizeObserver && new ResizeObserver(updatePosition);
    for (
      let element = container.parentElement;
      element && element !== document.body;
      element = element.parentElement
    ) {
      observer?.observe(element);
    }
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [contentHeight]);

  const close = () => {
    setOpen(false);
    buttonRef.current.focus();
  };

  return (
    <div
      ref={containerRef}
      className={inline ? "flex min-w-0 items-center gap-3" : "min-w-0"}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.preventDefault(); // anders sluit ook het venster eromheen
          close();
        }
      }}
      onBlur={(e) => {
        // Sluit als je er met Tab uit gaat
        if (e.relatedTarget && !containerRef.current.contains(e.relatedTarget))
          setOpen(false);
      }}
    >
      <p
        id={`${id}-label`}
        className={
          hideLabel
            ? "sr-only"
            : inline
            ? "shrink-0 text-sm text-gray-300 max-sm:sr-only"
            : "mb-1.5 text-sm font-medium text-gray-200"
        }
      >
        {label}
      </p>
      <div className={`${inline ? "sm:relative" : "relative"} ${
          icon
            ? "w-[2.875rem] xl:w-48"
            : inline
            ? "min-w-0 flex-1 sm:w-60"
            : ""
        }`}>
        <button
          ref={buttonRef}
          id={id}
          type="button"
          aria-haspopup={listRole === "listbox" ? "listbox" : undefined}
          aria-expanded={open}
          aria-controls={`${id}-options`}
          aria-labelledby={`${id}-label ${id}`}
          title={icon ? `${label}: ${text}` : undefined}
          onClick={() => setOpen(!open)}
          className={`${inputClass} flex items-center gap-2 text-left ${
            translucent ? "!bg-page/50" : ""
          } ${icon ? "h-[2.875rem] max-xl:justify-center max-xl:!px-0" : ""}`}
        >
          {icon && (
            <span
              aria-hidden="true"
              className="shrink-0 text-xl text-accent-light"
            >
              {icon}
            </span>
          )}
          <span
            className={`min-w-0 flex-1 truncate ${
              text ? "" : "text-gray-400"
            } ${icon ? "max-xl:sr-only" : ""}`}
          >
            {text || placeholder}
          </span>
          <IoChevronDown
            aria-hidden="true"
            className={`shrink-0 text-accent-light transition ${
              open !== position.openUp ? "rotate-180" : ""
            } ${icon ? "max-xl:hidden" : ""}`}
          />
        </button>

        {open && (
          <div
            id={`${id}-options`}
            role={listRole}
            aria-labelledby={`${id}-label`}
            style={{
              [position.openUp ? "bottom" : "top"]: `calc(100% + ${GAP}px)`,
              maxHeight: position.maxHeight,
            }}
            className={`absolute z-10 overflow-y-auto overscroll-contain rounded-xl border border-line bg-button p-1 shadow-2xl shadow-black/60 ${
              inline ? "right-0 w-60 min-w-full" : "inset-x-0"
            }`}
          >
            {children(close)}
          </div>
        )}
      </div>
    </div>
  );
}

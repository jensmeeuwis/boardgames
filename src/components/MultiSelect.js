import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { IoChevronDown } from "react-icons/io5";
import { inputClass } from "./Field";

const MAX_HEIGHT = 288;
const OPTION_HEIGHT = 40;
const LIST_PADDING = 10; // padding en rand van de lijst samen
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

// Dropdown waarin je meerdere opties kunt aanvinken. De lijst opent naar
// beneden, of naar boven als hij daar niet past.
export default function MultiSelect({
  id,
  label,
  placeholder,
  options,
  selected,
  onChange,
}) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ openUp: false, maxHeight: MAX_HEIGHT });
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
  const optionCount = options.length;
  useLayoutEffect(() => {
    const container = containerRef.current;
    const needed = Math.min(
      optionCount * OPTION_HEIGHT + LIST_PADDING,
      MAX_HEIGHT
    );

    const updatePosition = () => {
      const area = getVisibleArea(container);
      const button = buttonRef.current.getBoundingClientRect();
      const below = area.bottom - button.bottom - GAP - MARGIN;
      const above = button.top - area.top - GAP - MARGIN;
      const openUp = needed > below && above > below;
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
    observer?.observe(container.parentElement);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [optionCount]);

  const toggle = (option) =>
    onChange(
      selected.includes(option)
        ? selected.filter((item) => item !== option)
        : [...selected, option]
    );

  return (
    <div
      ref={containerRef}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          buttonRef.current.focus();
        }
      }}
      onBlur={(e) => {
        // Sluit als je er met Tab uit gaat
        if (e.relatedTarget && !containerRef.current.contains(e.relatedTarget))
          setOpen(false);
      }}
    >
      <p id={`${id}-label`} className="mb-2 text-sm font-medium">
        {label}
      </p>
      <div className="relative">
        <button
          ref={buttonRef}
          id={id}
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-options`}
          aria-labelledby={`${id}-label ${id}`}
          onClick={() => setOpen(!open)}
          className={`${inputClass} flex items-center gap-2 text-left`}
        >
          <span
            className={`min-w-0 flex-1 truncate ${
              selected.length === 0 ? "text-gray-400" : ""
            }`}
          >
            {selected.length === 0 ? placeholder : selected.join(", ")}
          </span>
          <IoChevronDown
            aria-hidden="true"
            className={`shrink-0 transition ${
              open !== position.openUp ? "rotate-180" : ""
            }`}
          />
        </button>

        {open && (
          <div
              style={{
              [position.openUp ? "bottom" : "top"]: `calc(100% + ${GAP}px)`,
              maxHeight: position.maxHeight,
            }}
            id={`${id}-options`}
            role="group"
            aria-labelledby={`${id}-label`}
            className="absolute inset-x-0 z-10 overflow-y-auto overscroll-contain rounded-lg border border-border bg-button p-1 shadow-2xl shadow-black/60"
          >
            {options.map((option) => (
              <label
                key={option}
                className="flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 transition hover:bg-border"
              >
                <input
                  type="checkbox"
                  checked={selected.includes(option)}
                  onChange={() => toggle(option)}
                  className="h-4 w-4 accent-[#7da2e8]"
                />
                {option}
              </label>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

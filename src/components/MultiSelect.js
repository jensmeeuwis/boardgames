import React, { useEffect, useRef, useState } from "react";
import { IoChevronDown } from "react-icons/io5";
import { inputClass } from "./Field";

// Dropdown waarin je meerdere opties kunt aanvinken. De lijst opent naar
// beneden en ligt over de inhoud eronder heen.
export default function MultiSelect({
  id,
  label,
  placeholder,
  options,
  selected,
  onChange,
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const buttonRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e) => {
      if (!containerRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  // Scroll het paneel mee als de lijst onder de rand zou vallen
  useEffect(() => {
    if (open) listRef.current.scrollIntoView?.({ block: "nearest" });
  }, [open]);

  const toggle = (option) =>
    onChange(
      selected.includes(option)
        ? selected.filter((item) => item !== option)
        : [...selected, option]
    );

  return (
    <div
      ref={containerRef}
      className="relative"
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
          className={`shrink-0 transition ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          ref={listRef}
          id={`${id}-options`}
          role="group"
          aria-labelledby={`${id}-label`}
          className="absolute inset-x-0 top-full z-10 mt-1 max-h-72 scroll-mb-5 overflow-y-auto overscroll-contain rounded-lg border border-border bg-button p-1 shadow-2xl shadow-black/60"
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
  );
}

import React from "react";

// Met max kun je niet meer dan dat aantal opties kiezen
export default function Chips({
  label,
  hideLabel, // alleen voor schermlezers
  translucent, // laat de achtergrond doorschijnen, voor op het verloop
  options,
  selected,
  onChange,
  max = Infinity,
}) {
  const isFull = selected.length >= max;

  const toggle = (option) =>
    onChange(
      selected.includes(option)
        ? selected.filter((item) => item !== option)
        : [...selected, option]
    );

  return (
    <fieldset>
      <legend
        className={
          hideLabel ? "sr-only" : "mb-2 text-sm font-medium text-gray-200"
        }
      >
        {label}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={selected.includes(option)}
            disabled={isFull && !selected.includes(option)}
            onClick={() => toggle(option)}
            className={`rounded-full border px-3 py-1.5 text-sm transition disabled:pointer-events-none disabled:opacity-40 ${
              selected.includes(option)
                ? "border-white bg-white font-medium text-page"
                : `border-line ${translucent ? "bg-page/50" : "bg-button"} text-gray-200 hover:border-white/25 hover:bg-border`
            }`}
          >
            {option}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

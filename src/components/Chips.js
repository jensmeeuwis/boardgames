import React from "react";

// Met max kun je niet meer dan dat aantal opties kiezen
export default function Chips({
  label,
  hideLabel, // alleen voor schermlezers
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
      <legend className={hideLabel ? "sr-only" : "mb-2 text-sm font-medium"}>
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
                ? "border-white bg-white font-medium text-[#1E203C]"
                : "border-border bg-button text-gray-200 hover:bg-border"
            }`}
          >
            {option}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

import React from "react";

export default function Chips({ label, options, selected, onChange }) {
  const toggle = (option) =>
    onChange(
      selected.includes(option)
        ? selected.filter((item) => item !== option)
        : [...selected, option]
    );

  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={selected.includes(option)}
            onClick={() => toggle(option)}
            className={`rounded-full border px-3 py-1.5 text-sm transition ${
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

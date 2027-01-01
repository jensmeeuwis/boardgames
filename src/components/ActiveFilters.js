import React from "react";
import { IoClose } from "react-icons/io5";
import { EMPTY_FILTERS, getActiveFilters } from "../utils/boardgames";

// De gekozen filters boven de lijst, elk met een kruisje om het weg te halen
export default function ActiveFilters({ filters, setFilters }) {
  const active = getActiveFilters(filters);
  if (active.length === 0) return null;

  return (
    <div
      role="group"
      aria-label="Actieve filters"
      className="mb-5 flex flex-wrap items-center gap-2"
    >
      {active.map(({ id, label, without }) => (
        <button
          key={id}
          type="button"
          onClick={() => setFilters(without)}
          aria-label={`Wis filter ${label}`}
          title="Wis dit filter"
          className="group flex min-w-0 items-center gap-1.5 rounded-full border border-accent/40 bg-primary/30 py-1.5 pl-3 pr-2 text-sm text-[#dbe7ff] transition hover:border-accent hover:bg-primary/60"
        >
          <span className="truncate">{label}</span>
          <IoClose
            aria-hidden="true"
            className="shrink-0 text-base text-accent-light transition group-hover:text-white"
          />
        </button>
      ))}
      {active.length > 1 && (
        <button
          type="button"
          onClick={() => setFilters(EMPTY_FILTERS)}
          className="px-2 py-1.5 text-sm text-accent-light underline-offset-4 transition hover:text-white hover:underline"
        >
          Alles wissen
        </button>
      )}
    </div>
  );
}

import React from "react";
import { IoDice } from "react-icons/io5";
import Field from "./Field";
import Chips from "./Chips";
import MultiSelect from "./MultiSelect";
import { countActiveFilters, EMPTY_FILTERS } from "../utils/boardgames";

export default function Filters({
  filters,
  setFilters,
  options,
  resultCount,
  onRandom,
}) {
  const setFilter = (key, value) =>
    setFilters((current) => ({ ...current, [key]: value }));

  const numberField = (key, label, placeholder) => (
    <Field
      id={`filter-${key}`}
      label={label}
      type="number"
      inputMode="numeric"
      min={0}
      placeholder={placeholder}
      value={filters[key]}
      onChange={(e) => setFilter(key, e.target.value)}
    />
  );

  const chips = (key, label) =>
    options[key].length > 0 && (
      <Chips
        label={label}
        options={options[key]}
        selected={filters[key]}
        onChange={(value) => setFilter(key, value)}
      />
    );

  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="flex flex-col gap-4">
        {numberField("players", "Aantal spelers", "4")}
        <div className="grid grid-cols-2 gap-3">
          {numberField("minDuration", "Min. minuten", "15")}
          {numberField("maxDuration", "Max. minuten", "60")}
        </div>
        {chips("locations", "Locatie")}
        {chips("gamemodes", "Spelmodus")}
        {options.categories.length > 0 && (
          <MultiSelect
            id="filter-categories"
            label="Categorieën"
            placeholder="Alle categorieën"
            options={options.categories}
            selected={filters.categories}
            onChange={(value) => setFilter("categories", value)}
          />
        )}

        {countActiveFilters(filters) > 0 && (
          <button
            type="button"
            onClick={() => setFilters(EMPTY_FILTERS)}
            className="w-full rounded-lg border border-border bg-button px-4 py-2 transition hover:bg-border"
          >
            Wis filters
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={onRandom}
        disabled={resultCount === 0}
        className="group mt-auto flex w-full items-center justify-center gap-3 rounded-lg border border-[#7da2e8]/60 bg-[#4270c4] px-4 py-3 text-lg font-semibold text-white shadow-lg shadow-black/50 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/60 active:translate-y-0 active:shadow-md disabled:pointer-events-none disabled:opacity-50 motion-reduce:transform-none"
      >
        <IoDice
          aria-hidden="true"
          className="h-7 w-7 transition duration-500 group-hover:rotate-[360deg] motion-reduce:transform-none"
        />
        Kies een spel
      </button>
    </div>
  );
}

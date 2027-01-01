import React from "react";
import {
  IoDice,
  IoGameControllerOutline,
  IoHomeOutline,
  IoPeopleOutline,
  IoPricetagsOutline,
  IoStarOutline,
  IoTimeOutline,
} from "react-icons/io5";
import { inputClass } from "./Field";
import Chips from "./Chips";
import MultiSelect from "./MultiSelect";
import { countActiveFilters, EMPTY_FILTERS } from "../utils/boardgames";

const MAX_FRIEND_CHIPS = 2; // bij meer vrienden wordt het een dropdown

// Het icoon vervangt de zichtbare tekst; de naam verschijnt als je erop staat
function FilterRow({ icon: Icon, label, children }) {
  return (
    <div className="flex items-center gap-3">
      <span title={label} className="shrink-0">
        <Icon
          aria-hidden="true"
          className="h-[1.375rem] w-[1.375rem] text-accent-light"
        />
      </span>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export default function Filters({
  filters,
  setFilters,
  options,
  username,
  resultCount,
  onRandom,
}) {
  const setFilter = (key, value) =>
    setFilters((current) => ({ ...current, [key]: value }));

  const numberInput = (key, label, placeholder) => (
    <input
      id={`filter-${key}`}
      aria-label={label}
      title={label}
      type="number"
      inputMode="numeric"
      min={0}
      placeholder={placeholder}
      value={filters[key]}
      onChange={(e) => setFilter(key, e.target.value)}
      className={`${inputClass} !bg-page/50`}
    />
  );

  const chips = (key, label, icon) =>
    options[key].length > 0 && (
      <FilterRow icon={icon} label={label}>
        <Chips
          label={label}
          hideLabel
          translucent
          options={options[key]}
          selected={filters[key]}
          onChange={(value) => setFilter(key, value)}
        />
      </FilterRow>
    );

  const dropdown = (key, label, icon) =>
    options[key].length > 0 && (
      <FilterRow icon={icon} label={label}>
        <MultiSelect
          id={`filter-${key}`}
          label={label}
          hideLabel
          translucent
          placeholder={label}
          options={options[key]}
          selected={filters[key]}
          onChange={(value) => setFilter(key, value)}
        />
      </FilterRow>
    );

  // Jezelf telt niet mee als vriend
  const friendCount = options.locations.filter(
    (name) => name !== username
  ).length;
  const locationFilter = friendCount > MAX_FRIEND_CHIPS ? dropdown : chips;

  return (
    <div className="flex flex-1 flex-col gap-6">
      <div className="flex flex-col gap-5">
        <FilterRow icon={IoPeopleOutline} label="Aantal spelers">
          {numberInput("players", "Aantal spelers", "Spelers")}
        </FilterRow>
        <FilterRow icon={IoTimeOutline} label="Speelduur in minuten">
          <div className="grid grid-cols-2 gap-3">
            {numberInput("minDuration", "Min. minuten", "Min.")}
            {numberInput("maxDuration", "Max. minuten", "Max.")}
          </div>
        </FilterRow>
        {locationFilter("locations", "Locatie", IoHomeOutline)}
        {chips("gamemodes", "Spelmodus", IoGameControllerOutline)}
        {dropdown("categories", "Categorieën", IoPricetagsOutline)}

        <FilterRow icon={IoStarOutline} label="Favorieten">
          <Chips
            label="Favorieten"
            hideLabel
            translucent
            options={["Alleen favorieten"]}
            selected={filters.favorites ? ["Alleen favorieten"] : []}
            onChange={(selected) => setFilter("favorites", selected.length > 0)}
          />
        </FilterRow>

        {countActiveFilters(filters) > 0 && (
          <button
            type="button"
            onClick={() => setFilters(EMPTY_FILTERS)}
            className="self-end text-sm text-accent-light underline-offset-4 transition hover:text-white hover:underline"
          >
            Wis filters
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={onRandom}
        disabled={resultCount === 0}
        className="group mt-auto flex w-full items-center justify-center gap-3 rounded-xl border border-accent/60 bg-primary-hover px-4 py-3 text-lg font-semibold text-white shadow-lg shadow-black/30 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/40 active:translate-y-0 active:shadow-md disabled:pointer-events-none disabled:opacity-50 motion-reduce:transform-none"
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

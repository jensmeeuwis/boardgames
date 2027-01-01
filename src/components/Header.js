import React from "react";
import {
  IoAdd,
  IoFilter,
  IoSearch,
} from "react-icons/io5";
import { BsSortAlphaDown, BsSortAlphaUp } from "react-icons/bs";
import {
  TbLayoutSidebarLeftCollapse,
  TbLayoutSidebarLeftExpand,
} from "react-icons/tb";
import Avatar from "./Avatar";
import Logo from "./Logo";

const iconButtonClass =
  "relative grid h-11 w-11 shrink-0 place-items-center rounded-xl text-2xl transition hover:bg-border";

function FilterCount({ count }) {
  if (count === 0) return null;
  return (
    <span className="absolute right-0 top-0 grid h-5 w-5 place-items-center rounded-full bg-cream text-xs font-bold text-page">
      {count}
    </span>
  );
}

export default function Header({
  search,
  setSearch,
  sortOrder,
  setSortOrder,
  showFilters,
  toggleFilters,
  filtersCollapsed, // alleen op grote schermen
  toggleCollapsed,
  activeFilters,
  onAdd,
  username,
  photo,
  requestCount,
  onProfile,
}) {
  const ascending = sortOrder === "asc";
  const sortLabel = ascending ? "Sorteer van Z naar A" : "Sorteer van A naar Z";

  const collapseLabel = filtersCollapsed
    ? "Filters uitklappen"
    : "Filters inklappen";

  return (
    <header className="sticky top-0 z-30 flex h-[4.5rem] items-center justify-between gap-1 border-b border-line bg-button px-3 shadow-lg shadow-black/20 sm:gap-2 sm:px-6">
      {/* Beide zijkanten zijn even breed, zodat de zoekbalk in het midden staat */}
      <div className="flex items-center gap-2 md:flex-1">
        <button
          type="button"
          onClick={toggleFilters}
          aria-expanded={showFilters}
          aria-controls="filters"
          aria-label="Filters"
          className={`${iconButtonClass} lg:hidden`}
        >
          <IoFilter />
          <FilterCount count={activeFilters} />
        </button>
        <button
          type="button"
          onClick={toggleCollapsed}
          aria-expanded={!filtersCollapsed}
          aria-controls="filters"
          aria-label={collapseLabel}
          title={collapseLabel}
          className={`${iconButtonClass} -ml-2 max-lg:hidden`}
        >
          {filtersCollapsed ? (
            <>
              <TbLayoutSidebarLeftExpand />
              <FilterCount count={activeFilters} />
            </>
          ) : (
            <TbLayoutSidebarLeftCollapse />
          )}
        </button>
        <Logo className="text-xl max-lg:hidden xl:text-2xl" />
      </div>

      <div className="relative min-w-0 max-w-xl flex-1 md:flex-[2]">
        <IoSearch
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
        />
        <input
          type="search"
          aria-label="Zoek een bordspel"
          placeholder="Zoeken..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="block w-full rounded-xl border border-line bg-page py-2.5 pl-10 pr-3 text-base outline-none transition hover:border-white/25 placeholder:text-gray-400 focus:border-accent focus:ring-2 focus:ring-accent/40"
        />
      </div>

      <div className="flex items-center justify-end gap-1 sm:gap-2 md:flex-1">
        <button
          type="button"
          onClick={() => setSortOrder(ascending ? "desc" : "asc")}
          aria-label={sortLabel}
          title={sortLabel}
          className={iconButtonClass}
        >
          {ascending ? <BsSortAlphaDown /> : <BsSortAlphaUp />}
        </button>
        <button
          type="button"
          onClick={onAdd}
          aria-label="Bordspel toevoegen"
          title="Bordspel toevoegen"
          className={`${iconButtonClass} bg-primary hover:bg-primary-hover`}
        >
          <IoAdd />
        </button>
        <button
          type="button"
          onClick={onProfile}
          aria-label={
            requestCount > 0
              ? `Profiel, ${requestCount} nieuwe vriendschapsverzoeken`
              : "Profiel"
          }
          title="Profiel"
          className={`${iconButtonClass} hover:brightness-110`}
        >
          <Avatar name={username} photo={photo} size="header" />
          {requestCount > 0 && (
            <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-red-600 text-xs text-white">
              {requestCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}

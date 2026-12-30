import React from "react";
import { IoStar, IoStarOutline } from "react-icons/io5";

export default function FavoriteButton({
  name,
  isFavorite,
  onToggle,
  className = "",
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={isFavorite}
      aria-label={`Favoriet: ${name}`}
      title={isFavorite ? "Verwijder uit favorieten" : "Maak favoriet"}
      className={`grid h-11 w-11 shrink-0 place-items-center rounded-full bg-button text-2xl transition hover:bg-border ${
        isFavorite ? "text-[#f5c542]" : "text-white"
      } ${className}`}
    >
      {isFavorite ? (
        <IoStar aria-hidden="true" />
      ) : (
        <IoStarOutline aria-hidden="true" />
      )}
    </button>
  );
}

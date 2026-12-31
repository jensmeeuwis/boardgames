import React from "react";
import { IoStar, IoStarOutline } from "react-icons/io5";
import ToggleButton from "./ToggleButton";

export default function FavoriteButton({ name, isFavorite, ...props }) {
  return (
    <ToggleButton
      {...props}
      icon={IoStarOutline}
      activeIcon={IoStar}
      activeClass="text-[#f5c542]"
      isActive={isFavorite}
      label={`Favoriet: ${name}`}
      title={isFavorite ? "Verwijder uit favorieten" : "Maak favoriet"}
    />
  );
}

import React from "react";
import { IoGift, IoGiftOutline } from "react-icons/io5";
import ToggleButton from "./ToggleButton";

export default function WishlistButton({ name, isWished, ...props }) {
  return (
    <ToggleButton
      {...props}
      icon={IoGiftOutline}
      activeIcon={IoGift}
      activeClass="text-accent-light"
      isActive={isWished}
      label={`Wishlist: ${name}`}
      title={isWished ? "Haal van mijn wishlist" : "Zet op mijn wishlist"}
    />
  );
}

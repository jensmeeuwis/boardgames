import React from "react";

// Rond icoontje dat je aan en uit kunt zetten, zoals favoriet of wishlist
export default function ToggleButton({
  icon: Icon,
  activeIcon: ActiveIcon,
  activeClass,
  isActive,
  label,
  title,
  onToggle,
  className = "",
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={isActive}
      aria-label={label}
      title={title}
      className={`grid h-11 w-11 shrink-0 place-items-center rounded-full bg-button text-2xl transition hover:bg-border ${
        isActive ? activeClass : "text-white"
      } ${className}`}
    >
      {isActive ? (
        <ActiveIcon aria-hidden="true" />
      ) : (
        <Icon aria-hidden="true" />
      )}
    </button>
  );
}

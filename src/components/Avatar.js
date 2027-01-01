import React from "react";

const sizes = {
  small: "h-9 w-9 rounded-lg bg-primary/50 text-base text-[#dbe7ff]",
  large: "h-16 w-16 rounded-2xl bg-cream text-3xl text-page",
};

// Vakje met de eerste letter van iemands naam
export default function Avatar({ name, size = "small" }) {
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center font-bold ${sizes[size]}`}
    >
      {name?.[0]?.toUpperCase() ?? "?"}
    </span>
  );
}

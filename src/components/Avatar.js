import React from "react";

const sizes = {
  tiny: "h-6 w-6 rounded-full bg-primary text-[0.6875rem] text-white ring-2 ring-button",
  small: "h-9 w-9 rounded-lg bg-primary/50 text-base text-[#dbe7ff]",
  header: "h-11 w-11 rounded-xl bg-cream text-xl text-page",
  large: "h-16 w-16 rounded-2xl bg-cream text-3xl text-page",
};

// Iemands foto, of anders de eerste letter van de naam
export default function Avatar({ name, photo, size = "small" }) {
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center overflow-hidden font-bold ${sizes[size]}`}
    >
      {photo ? (
        <img src={photo} alt="" className="h-full w-full object-cover" />
      ) : (
        (name?.[0]?.toUpperCase() ?? "?")
      )}
    </span>
  );
}

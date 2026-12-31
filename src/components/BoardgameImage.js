import React, { useState } from "react";
import { IoDice } from "react-icons/io5";

export default function BoardgameImage({ src, alt, className = "" }) {
  const [failedSrc, setFailedSrc] = useState(null);

  if (!src || src === failedSrc) {
    return (
      <div
        className={`grid place-items-center bg-gradient-to-br from-button to-[#355EA9] text-6xl text-white/40 ${className}`}
      >
        <IoDice aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-button ${className}`}>
      {/* Wazige versie vult de ruimte naast foto's met een andere verhouding */}
      <img
        src={src}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full scale-125 object-cover opacity-50 blur-xl"
      />
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        onError={() => setFailedSrc(src)}
        className="relative h-full w-full object-contain"
      />
    </div>
  );
}

import React from "react";

// Pion op een speltegel. Ook gebruikt voor favicon.ico, logo192.png en logo512.png
export function LogoMark(props) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" {...props}>
      <g transform="rotate(-8 50 50)">
        <rect x="9" y="12" width="82" height="82" rx="20" fill="#cbbf9f" />
        <rect x="9" y="7" width="82" height="82" rx="20" fill="#f6f1e4" />
        <path
          fill="#27437c"
          d="M50 17c-8 0-13.500 5.800-13.500 13 0 3.500 1 6 2.500 8.500C30 41 18.500 45.500 18.500 52c0 4 3.500 5.500 7.500 5.500h10.500C35 64 30 69.500 26.500 74.500 24 78 25.500 81 29.500 81h12c2.500 0 3.500-1 4.500-3l4-8.500 4 8.500c1 2 2 3 4.500 3h12c4 0 5.500-3 3-6.500C70 69.500 65 64 63.500 57.500H74c4 0 7.500-1.500 7.500-5.500 0-6.500-11.500-11-20.500-13.500 1.500-2.500 2.500-5 2.500-8.500C63.500 22.800 58 17 50 17z"
        />
      </g>
    </svg>
  );
}

// Schaalt mee met de tekstgrootte die je via className meegeeft
export default function Logo({ className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-[0.35em] font-bold tracking-tight ${className}`}
    >
      <LogoMark className="h-[1.5em] w-[1.5em] shrink-0 drop-shadow-lg" />
      <span>
        Board<span className="text-[#9dbaf0]">Games</span>
      </span>
    </span>
  );
}

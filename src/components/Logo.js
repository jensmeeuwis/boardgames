import React from "react";

// Twee speelkaarten met twee dobbelstenen ervoor. Ook gebruikt voor favicon.ico,
// logo192.png en logo512.png
export function LogoMark(props) {
  return (
    <svg viewBox="0 -3 100 100" aria-hidden="true" {...props}>
      {/* De donkere rand houdt de vormen ook klein uit elkaar */}
      <g stroke="#1e203c" strokeWidth="3">
        <g transform="rotate(-10 30 38)">
          <rect x="9" y="6" width="42" height="62" rx="7" fill="#4270c4" />
          <path
            fill="#9dbaf0"
            stroke="none"
            d="M28.5 38C21.5 32 17 28.5 17 23c0-7 9-9 11.5-2.5C31 14 40 16 40 23c0 5.5-4.5 9-11.5 15z"
          />
        </g>
        <g transform="rotate(8 66 36)">
          <rect x="45" y="5" width="42" height="70" rx="7" fill="#f6f1e4" />
          <g fill="#1e203c" stroke="none">
            <circle cx="66" cy="18.5" r="6.5" />
            <circle cx="58.5" cy="28" r="6.5" />
            <circle cx="73.5" cy="28" r="6.5" />
            <path d="M64 22h4c0 8 1 12 4 16H60c3-4 4-8 4-16z" />
          </g>
        </g>
        <g transform="translate(0 -6) rotate(-8 29 74)">
          <rect x="8" y="53" width="42" height="42" rx="10" fill="#f6f1e4" />
          <g fill="#1e203c" stroke="none">
            <circle cx="19" cy="64" r="4.5" />
            <circle cx="29" cy="74" r="4.5" />
            <circle cx="39" cy="84" r="4.5" />
          </g>
        </g>
        <g transform="translate(0.5 -9) rotate(10 73 75)">
          <rect x="53" y="55" width="40" height="40" rx="10" fill="#7da2e8" />
          <g fill="#1e203c" stroke="none">
            <circle cx="64" cy="66" r="4.5" />
            <circle cx="82" cy="66" r="4.5" />
            <circle cx="64" cy="84" r="4.5" />
            <circle cx="82" cy="84" r="4.5" />
          </g>
        </g>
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
        Board<span className="text-accent-light">Games</span>
      </span>
    </span>
  );
}

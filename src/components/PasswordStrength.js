import React from "react";
import { IoCheckmarkCircle, IoEllipseOutline } from "react-icons/io5";
import { getPasswordStrength, PASSWORD_RULES } from "../utils/password";

const LEVELS = [
  { label: "", color: "" },
  { label: "Zwak", color: "bg-red-400" },
  { label: "Matig", color: "bg-amber-400" },
  { label: "Goed", color: "bg-[#7da2e8]" },
  { label: "Sterk", color: "bg-green-400" },
];

// Balkje met de sterkte en een lijst met de eisen
export default function PasswordStrength({ id, password }) {
  const strength = getPasswordStrength(password);
  const { label, color } = LEVELS[strength];

  return (
    <div id={id} className="-mt-2 text-xs text-gray-300">
      <div className="flex h-4 items-center gap-1">
        {LEVELS.slice(1).map((level, i) => (
          <span
            key={level.label}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              i < strength ? color : "bg-border"
            }`}
          />
        ))}
        <span className="w-11 text-right font-medium text-white">
          {label && <span className="sr-only">Sterkte: </span>}
          {label}
        </span>
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
        {PASSWORD_RULES.map(({ label: rule, test }) => {
          const passed = test(password);
          const Icon = passed ? IoCheckmarkCircle : IoEllipseOutline;
          return (
            <li
              key={rule}
              className={`flex items-center gap-1.5 ${passed ? "text-white" : ""}`}
            >
              <Icon
                aria-hidden="true"
                className={`text-base ${passed ? "text-green-400" : ""}`}
              />
              {rule}
              {passed && <span className="sr-only"> (voldaan)</span>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

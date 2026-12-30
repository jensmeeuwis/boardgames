import React from "react";
import Dropdown, { OPTION_HEIGHT } from "./Dropdown";

// Dropdown waarin je meerdere opties kunt aanvinken
export default function MultiSelect({ options, selected, onChange, ...props }) {
  const toggle = (option) =>
    onChange(
      selected.includes(option)
        ? selected.filter((item) => item !== option)
        : [...selected, option]
    );

  return (
    <Dropdown
      {...props}
      text={selected.join(", ")}
      contentHeight={options.length * OPTION_HEIGHT}
    >
      {() =>
        options.map((option) => (
          <label
            key={option}
            className="flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 transition hover:bg-border"
          >
            <input
              type="checkbox"
              checked={selected.includes(option)}
              onChange={() => toggle(option)}
              className="h-4 w-4 accent-[#7da2e8]"
            />
            {option}
          </label>
        ))
      }
    </Dropdown>
  );
}

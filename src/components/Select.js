import React, { useEffect, useRef } from "react";
import { IoCheckmark } from "react-icons/io5";
import Dropdown, { OPTION_HEIGHT } from "./Dropdown";

const HEADING_HEIGHT = 32;

function OptionList({ options, value, onSelect }) {
  const listRef = useRef(null);
  const getItems = () => [...listRef.current.querySelectorAll("button")];

  // Begin bij de gekozen optie, zodat de pijltjestoetsen meteen werken
  useEffect(() => {
    const items = getItems();
    const selected = items.find(
      (item) => item.getAttribute("aria-selected") === "true"
    );
    (selected ?? items[0])?.focus();
  }, []);

  const handleKeyDown = (e) => {
    const items = getItems();
    const index = items.indexOf(document.activeElement);
    const next = {
      ArrowDown: Math.min(index + 1, items.length - 1),
      ArrowUp: Math.max(index - 1, 0),
      Home: 0,
      End: items.length - 1,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    items[next].focus();
  };

  return (
    <div ref={listRef} role="presentation" onKeyDown={handleKeyDown}>
      {options.map(({ value: optionValue, label, heading }) => (
        <React.Fragment key={optionValue}>
          {heading && (
            <p
              role="presentation"
              className="flex h-8 items-end px-3 pb-1 text-xs font-medium text-gray-400"
            >
              {heading}
            </p>
          )}
          <button
            type="button"
            role="option"
            aria-selected={optionValue === value}
            onClick={() => onSelect(optionValue)}
            className="flex h-10 w-full items-center gap-3 rounded-lg px-3 text-left outline-none transition hover:bg-border focus:bg-border"
          >
            <span className="min-w-0 flex-1 truncate">{label}</span>
            {optionValue === value && (
              <IoCheckmark
                aria-hidden="true"
                className="shrink-0 text-lg text-accent-light"
              />
            )}
          </button>
        </React.Fragment>
      ))}
    </div>
  );
}

// Dropdown waarin je één optie kiest. Opties zijn { value, label, heading? };
// een heading komt als kopje boven die optie te staan.
export default function Select({ options, value, onChange, ...props }) {
  const headings = options.filter(({ heading }) => heading).length;

  return (
    <Dropdown
      {...props}
      listRole="listbox"
      text={options.find((option) => option.value === value)?.label}
      contentHeight={
        options.length * OPTION_HEIGHT + headings * HEADING_HEIGHT
      }
    >
      {(close) => (
        <OptionList
          options={options}
          value={value}
          onSelect={(selected) => {
            close();
            if (selected !== value) onChange(selected);
          }}
        />
      )}
    </Dropdown>
  );
}

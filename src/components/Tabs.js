import React from "react";

// Tabbladen bovenin een venster; tabs zijn { value, label }
export default function Tabs({ tabs, value, onChange }) {
  return (
    <div className="flex gap-1 rounded-lg bg-button p-1">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          aria-pressed={tab.value === value}
          onClick={() => onChange(tab.value)}
          className={`flex-1 rounded-md px-4 py-2.5 font-medium transition ${
            tab.value === value
              ? "bg-[#355EA9]"
              : "text-gray-300 hover:text-white"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

import React from "react";

export const inputClass =
  "block w-full rounded-xl border border-line bg-button px-4 py-2.5 text-base text-white placeholder-gray-400 outline-none transition duration-200 hover:border-white/25 focus:border-accent focus:ring-2 focus:ring-accent/40 autofill:shadow-[inset_0_0_0_1000px_#2c2f44] autofill:[-webkit-text-fill-color:#fff]";

export default function Field({ id, label, ...props }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-gray-200">
        {label}
      </label>
      <input id={id} className={inputClass} {...props} />
    </div>
  );
}

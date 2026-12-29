import React from "react";

export const inputClass =
  "block w-full rounded-lg border border-border bg-button px-4 py-3 text-base text-white placeholder-gray-400 outline-none transition duration-200 focus:border-[#7da2e8] focus:ring-2 focus:ring-[#7da2e8]/40 autofill:shadow-[inset_0_0_0_1000px_#2c2f44] autofill:[-webkit-text-fill-color:#fff]";

export default function Field({ id, label, ...props }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        className={`${inputClass} ${
          props.readOnly ? "cursor-not-allowed opacity-70" : ""
        }`}
        {...props}
      />
    </div>
  );
}

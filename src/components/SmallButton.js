import React from "react";

export default function SmallButton({ primary, ...props }) {
  return (
    <button
      type="button"
      className={`shrink-0 rounded-lg px-3 py-2 text-sm transition disabled:opacity-60 ${
        primary
          ? "bg-[#355EA9] font-medium hover:bg-[#4270c4]"
          : "border border-border bg-button hover:bg-border"
      }`}
      {...props}
    />
  );
}

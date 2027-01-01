import React from "react";

const tagClass = "rounded-full px-2.5 py-0.5 text-xs font-medium leading-5";

// Met max toon je alleen de eerste tags, met daarachter hoeveel er nog zijn
export default function CategoryTags({ categories, max = Infinity }) {
  if (categories.length === 0) return null;

  // "+1" neemt evenveel ruimte in als de tag zelf, dus toon die dan gewoon
  const visible =
    categories.length <= max + 1 ? categories : categories.slice(0, max);
  const hidden = categories.slice(visible.length);

  return (
    <div className="flex flex-wrap gap-1.5">
      {visible.map((category) => (
        <span
          key={category}
          className={`${tagClass} bg-primary/50 text-[#dbe7ff]`}
        >
          {category}
        </span>
      ))}
      {hidden.length > 0 && (
        <span
          title={hidden.join(", ")}
          className={`${tagClass} border border-line text-gray-300`}
        >
          +{hidden.length}
        </span>
      )}
    </div>
  );
}

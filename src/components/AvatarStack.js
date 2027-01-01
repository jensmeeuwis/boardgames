import React from "react";
import Avatar from "./Avatar";

const MAX_SHOWN = 3;

// Kleine rondjes over elkaar heen; people is [{ id, name, photo }]
export default function AvatarStack({ people }) {
  // "+1" neemt evenveel ruimte in als het rondje zelf, dus toon dat dan gewoon
  const visible =
    people.length <= MAX_SHOWN + 1 ? people : people.slice(0, MAX_SHOWN);
  const hidden = people.length - visible.length;

  return (
    <span aria-hidden="true" className="flex -space-x-1">
      {visible.map(({ id, name, photo }) => (
        <Avatar key={id} name={name} photo={photo} size="tiny" />
      ))}
      {hidden > 0 && (
        <span className="grid h-6 min-w-[1.5rem] place-items-center rounded-full bg-border px-1 text-[0.6875rem] font-semibold text-white ring-2 ring-button">
          +{hidden}
        </span>
      )}
    </span>
  );
}

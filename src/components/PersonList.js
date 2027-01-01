import React from "react";
import Avatar from "./Avatar";

// Lijst met mensen; children van een rij zijn de knoppen erachter
export function PersonList({ children }) {
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-xl bg-button empty:hidden">
      {children}
    </ul>
  );
}

export function PersonRow({ name, avatarName = name, photo, children }) {
  return (
    <li className="flex flex-wrap items-center gap-2 px-3 py-2.5">
      <div className="mr-auto flex min-w-0 items-center gap-3">
        <Avatar name={avatarName} photo={photo} />
        <span className="min-w-0 truncate">{name}</span>
      </div>
      {children}
    </li>
  );
}

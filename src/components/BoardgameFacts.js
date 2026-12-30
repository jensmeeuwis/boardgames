import React from "react";
import {
  IoGameControllerOutline,
  IoHomeOutline,
  IoPeopleOutline,
  IoTimeOutline,
} from "react-icons/io5";
import { formatRange } from "../utils/boardgames";

export default function BoardgameFacts({
  boardgame,
  className = "",
  wrap, // toon lange teksten helemaal in plaats van afgekort
}) {
  const { minPlayers, maxPlayers, minDuration, maxDuration } = boardgame;

  const facts = [
    {
      label: "Spelers",
      icon: IoPeopleOutline,
      value: maxPlayers > 0 && formatRange(minPlayers, maxPlayers),
    },
    {
      label: "Speelduur",
      icon: IoTimeOutline,
      value: maxDuration > 0 && `${formatRange(minDuration, maxDuration)} min`,
    },
    {
      label: "Spelmodus",
      icon: IoGameControllerOutline,
      value: boardgame.gamemode,
    },
    { label: "Locatie", icon: IoHomeOutline, value: boardgame.locations.join(", ") },
  ].filter(({ value }) => value);

  return (
    <dl className={`grid grid-cols-2 gap-x-3 gap-y-2 text-sm ${className}`}>
      {facts.map(({ label, icon: Icon, value }) => (
        <div key={label} className="flex min-w-0 items-center gap-2">
          <dt className="shrink-0" title={label}>
            <Icon aria-hidden="true" className="h-5 w-5 text-[#9dbaf0]" />
            <span className="sr-only">{label}</span>
          </dt>
          <dd
            title={value}
            className={`text-gray-200 ${wrap ? "min-w-0 break-words" : "truncate"}`}
          >
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

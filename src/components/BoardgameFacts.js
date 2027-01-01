import React from "react";
import {
  IoGameControllerOutline,
  IoHomeOutline,
  IoPeopleOutline,
  IoTimeOutline,
} from "react-icons/io5";
import { formatRange } from "../utils/boardgames";
import AvatarStack from "./AvatarStack";

export default function BoardgameFacts({
  boardgame,
  className = "",
  compact, // alleen spelers en speelduur
  divided, // met een lijn erboven
  tiles, // elk in een eigen vakje, met lange teksten helemaal zichtbaar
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
    {
      label: "Locatie",
      icon: IoHomeOutline,
      value: boardgame.locations.join(", "),
      people: boardgame.owners, // hun foto's komen in plaats van het icoon
    },
  ]
    .slice(0, compact ? 2 : undefined)
    .filter(({ value }) => value);

  return (
    <dl
      className={`${compact ? "flex flex-wrap gap-x-3 gap-y-1 text-xs" : `grid grid-cols-2 text-sm ${tiles ? "gap-2" : "gap-x-3 gap-y-2"}`} ${divided ? "border-t border-line pt-3" : ""} ${className}`}
    >
      {facts.map(({ label, icon: Icon, value, people }) => (
        <div
          key={label}
          className={`flex min-w-0 items-center ${compact ? "gap-1" : "gap-2"} ${tiles ? `rounded-xl bg-button px-3 py-2.5 ${people?.length > 2 ? "col-span-2" : ""}` : ""}`}
        >
          <dt className="shrink-0" title={label}>
            {people?.length > 0 ? (
              <AvatarStack people={people} />
            ) : (
              <Icon
                aria-hidden="true"
                className={`text-accent-light ${compact ? "h-4 w-4" : "h-5 w-5"}`}
              />
            )}
            <span className="sr-only">{label}</span>
          </dt>
          <dd
            title={value}
            className={`text-gray-200 ${tiles ? "min-w-0 break-words" : "truncate"}`}
          >
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

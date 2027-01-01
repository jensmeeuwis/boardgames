import React from "react";
import { IoThumbsUp, IoThumbsUpOutline } from "react-icons/io5";

export default function VoteButton({
  name,
  count,
  isVoted,
  onToggle,
  className = "",
}) {
  const Icon = isVoted ? IoThumbsUp : IoThumbsUpOutline;

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={isVoted}
      aria-label={`Stem op ${name}, ${count} ${count === 1 ? "stem" : "stemmen"}`}
      title={isVoted ? "Haal je stem weg" : "Stem op dit spel"}
      className={`flex h-11 min-w-[2.75rem] shrink-0 items-center justify-center gap-1.5 rounded-full px-3 text-xl transition ${
        isVoted ? "!bg-primary-hover" : "bg-button hover:bg-border"
      } ${className}`}
    >
      <Icon aria-hidden="true" />
      {count > 0 && <span className="text-base font-semibold">{count}</span>}
    </button>
  );
}

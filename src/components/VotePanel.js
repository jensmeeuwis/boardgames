import React, { useState } from "react";
import BoardgameImage from "./BoardgameImage";
import SmallButton from "./SmallButton";

const MAX_SHOWN = 10; // de rest verschijnt met "Toon alle"

// Alle spellen in een groep met stemmen, en wie erop stemde
export default function VotePanel({
  ranking, // [{ boardgame, voters }], meeste stemmen eerst
  onSelect,
  onReset, // alleen voor de eigenaar van de groep
}) {
  const [confirming, setConfirming] = useState(false);
  const [showAll, setShowAll] = useState(false);

  return (
    <section
      aria-label="Stemmen"
      className="mb-6 rounded-2xl bg-button ring-1 ring-white/5 p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Wat gaan jullie spelen?</h2>
          <p className="text-sm text-gray-300">
            Geef een duimpje aan elk spel dat je wilt spelen.
          </p>
        </div>
        {onReset && ranking.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {confirming ? (
              <>
                <SmallButton
                  onClick={() => {
                    setConfirming(false);
                    onReset();
                  }}
                >
                  Ja, wis alle stemmen
                </SmallButton>
                <SmallButton onClick={() => setConfirming(false)}>
                  Annuleren
                </SmallButton>
              </>
            ) : (
              <SmallButton onClick={() => setConfirming(true)}>
                Nieuwe ronde
              </SmallButton>
            )}
          </div>
        )}
      </div>

      {ranking.length > 0 && (
        <ol className="mt-4 grid gap-2 sm:grid-cols-[repeat(auto-fill,minmax(15rem,1fr))]">
          {ranking
            .slice(0, showAll ? undefined : MAX_SHOWN)
            .map(({ boardgame, voters }) => (
              <li key={boardgame.id}>
                <button
                  type="button"
                  onClick={() => onSelect(boardgame.id)}
                  className="flex w-full items-center gap-3 rounded-xl bg-page p-2 pr-3 text-left transition hover:bg-border"
                >
                  <BoardgameImage
                    src={boardgame.imageUrl}
                    alt=""
                    className="h-12 w-12 shrink-0 rounded-lg !text-2xl"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">
                      {boardgame.name}
                    </span>
                    <span
                      title={voters.join(", ")}
                      className="block truncate text-sm text-gray-300"
                    >
                      {voters.join(", ")}
                    </span>
                  </span>
                  <span className="grid h-8 min-w-[2rem] place-items-center rounded-full bg-primary/50 px-2 font-semibold text-[#dbe7ff]">
                    {voters.length}
                  </span>
                </button>
              </li>
            ))}
        </ol>
      )}
      {ranking.length > MAX_SHOWN && (
        <button
          type="button"
          onClick={() => setShowAll(!showAll)}
          className="mt-3 text-sm text-accent-light underline"
        >
          {showAll ? "Toon minder" : `Toon alle ${ranking.length} spellen`}
        </button>
      )}
    </section>
  );
}

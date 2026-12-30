import React, { useEffect, useState } from "react";
import { searchBoardgames } from "../api/boardgames";
import { formatRange } from "../utils/boardgames";
import BoardgameImage from "./BoardgameImage";
import SmallButton from "./SmallButton";
import WishlistButton from "./WishlistButton";

const MIN_LENGTH = 3;
const DELAY = 500; // wacht tot je klaar bent met typen, dat scheelt reads

// Zoekt of een spel al bestaat, zodat je jezelf daaraan kunt toevoegen
export default function ExistingGames({
  name,
  hasGame,
  onAdd,
  isMine, // (spel-id) => heb je het spel zelf
  isWished,
  onToggleWish,
  disabled,
  emptyText,
}) {
  const [results, setResults] = useState(null); // null = nog niet gezocht
  const [error, setError] = useState(false);
  const text = name.trim();

  useEffect(() => {
    setError(false);
    if (text.length < MIN_LENGTH) {
      setResults(null);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const games = await searchBoardgames(text);
        if (!cancelled) setResults(games);
      } catch (error) {
        console.error("Error searching boardgames: ", error);
        if (!cancelled) setError(true);
      }
    }, DELAY);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [text]);

  return (
    <div aria-live="polite" className="empty:hidden">
      {error && (
        <p className="text-sm text-red-300">
          Zoeken naar bestaande spellen is niet gelukt.
        </p>
      )}
      {results?.length === 0 && emptyText && (
        <p className="text-sm text-gray-300">{emptyText}</p>
      )}
      {results?.length > 0 && (
        <section
          aria-label="Bestaande spellen"
          className="rounded-lg border border-[#7da2e8]/50 p-4"
        >
          <p className="mb-3 text-sm font-medium">
            Bestaat al. Voeg het toe aan je spellen, of zet het op je wishlist.
          </p>
          <ul className="flex max-h-60 flex-col gap-3 overflow-y-auto">
            {results.map((game) => (
              <li key={game.id} className="flex items-center gap-3">
                <BoardgameImage
                  src={game.imageUrl}
                  alt=""
                  className="h-12 w-12 shrink-0 rounded-md !text-2xl"
                />
                <div className="mr-auto min-w-0">
                  <p className="truncate font-medium">{game.name}</p>
                  {game.maxPlayers > 0 && (
                    <p className="text-sm text-gray-300">
                      {formatRange(game.minPlayers, game.maxPlayers)} spelers
                    </p>
                  )}
                </div>
                {!isMine(game.id) && (
                  <WishlistButton
                    name={game.name}
                    isWished={isWished(game.id)}
                    onToggle={() => onToggleWish(game.id)}
                  />
                )}
                {hasGame(game.id) ? (
                  <span className="shrink-0 text-sm text-gray-300">
                    Staat er al in
                  </span>
                ) : (
                  <SmallButton
                    primary
                    disabled={disabled}
                    aria-label={`Voeg ${game.name} toe`}
                    onClick={() => onAdd(game.id)}
                  >
                    Voeg toe
                  </SmallButton>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

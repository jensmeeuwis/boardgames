import React, { useEffect, useRef, useState } from "react";
import { formatRange, searchByName } from "../utils/boardgames";
import BoardgameImage from "./BoardgameImage";
import SmallButton from "./SmallButton";
import WishlistButton from "./WishlistButton";

const MIN_LENGTH = 3; // zoek pas vanaf zoveel tekens

// Zoekt of een spel al bestaat, zodat je jezelf daaraan kunt toevoegen
export default function ExistingGames({
  name,
  games, // alle spellen, null = nog niet geladen
  subscribeToGames, // ontbreekt als games al uit zichzelf bijgewerkt blijft
  hasGame,
  onAdd,
  isMine, // (spel-id) => heb je het spel zelf
  isWished,
  onToggleWish,
  disabled,
  emptyText,
}) {
  const [error, setError] = useState(false);
  const [searching, setSearching] = useState(false);
  const subscribe = useRef(subscribeToGames);
  subscribe.current = subscribeToGames;

  const text = name.trim();
  const canSearch = text.length >= MIN_LENGTH;
  const needsGames = canSearch && !games;
  useEffect(() => {
    if (canSearch) setSearching(true);
  }, [canSearch]);

  // Vanaf je eerste zoekopdracht tot je het venster sluit
  useEffect(() => {
    if (!searching) return;
    return subscribe.current?.((error) => {
      console.error("Error getting boardgames: ", error);
      setError(true);
    });
  }, [searching]);

  const results = canSearch && games ? searchByName(games, text) : null;

  return (
    <div aria-live="polite" className="empty:hidden">
      {needsGames && !error && (
        <p className="text-sm text-gray-300">Spellen laden...</p>
      )}
      {needsGames && error && (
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
          className="rounded-xl border border-accent/40 bg-primary/10 p-4"
        >
          <p className="mb-3 text-sm font-medium">
            {results.length === 1
              ? "Het volgende spel bestaat al. Bedoel je dit spel?"
              : "De volgende spellen bestaan al. Bedoel je een van deze?"}
          </p>
          <p className="mb-3 text-sm font-medium"></p>
          <ul className="flex max-h-60 flex-col gap-3 overflow-y-auto">
            {results.map((game) => (
              <li key={game.id} className="flex items-center gap-3">
                <BoardgameImage
                  src={game.imageUrl}
                  alt=""
                  className="h-12 w-12 shrink-0 rounded-lg !text-2xl"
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

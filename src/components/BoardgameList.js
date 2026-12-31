import React from "react";
import BoardgameImage from "./BoardgameImage";
import BoardgameFacts from "./BoardgameFacts";
import CategoryTags from "./CategoryTags";
import FavoriteButton from "./FavoriteButton";
import VoteButton from "./VoteButton";
import WishlistButton from "./WishlistButton";

const cardButtonClass =
  "absolute shadow-lg shadow-black/40 duration-300 group-hover:-translate-y-1 motion-reduce:transform-none";

// Zoveel kolommen als er passen, dus ook meer als de filters zijn ingeklapt
const getGridClass = (compact) =>
  compact
    ? "grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-3 sm:grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] sm:gap-4"
    : "grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-6";

export function BoardgameListSkeleton({ compact }) {
  return (
    <div
      className={getGridClass(compact)}
      role="status"
      aria-label="Bordspellen laden"
    >
      {Array.from({ length: 8 }, (_, i) => (
        <div
          key={i}
          className={`animate-pulse rounded-2xl bg-button motion-reduce:animate-none ${compact ? "h-64" : "h-[30rem]"}`}
        />
      ))}
    </div>
  );
}

export default function BoardgameList({
  boardgames,
  compact, // kleinere kaarten met alleen het belangrijkste
  favorites,
  onToggleFavorite,
  isMine, // (spel-id) => heb je het spel zelf
  isWished,
  onToggleWish,
  getVote, // (spel) => eigenschappen voor VoteButton, alleen in een groep
  onSelect,
}) {
  return (
    <ul className={getGridClass(compact)}>
      {boardgames.map((boardgame) => (
        <li key={boardgame.id} className="card-in group relative">
          <button
            type="button"
            onClick={() => onSelect(boardgame.id)}
            className="flex h-full w-full flex-col overflow-hidden rounded-2xl bg-button text-left shadow-lg shadow-black/30 outline-none transition duration-300 group-hover:-translate-y-1 group-hover:shadow-2xl group-hover:shadow-black/50 focus-visible:ring-2 focus-visible:ring-white motion-reduce:transform-none"
          >
            <BoardgameImage
              src={boardgame.imageUrl}
              alt=""
              className="aspect-square w-full"
            />
            <div
              className={`flex w-full flex-1 flex-col ${compact ? "gap-1.5 p-3" : "gap-3 p-5"}`}
            >
              <h2
                className={`line-clamp-2 font-semibold ${compact ? "text-base leading-snug" : "text-xl"}`}
              >
                {boardgame.name}
              </h2>
              {!compact && (
                <CategoryTags categories={boardgame.category} max={4} />
              )}
              <BoardgameFacts
                boardgame={boardgame}
                compact={compact}
                className={compact ? "mt-auto" : "mt-auto pt-2"}
              />
            </div>
          </button>
          {getVote && (
            <VoteButton
              {...getVote(boardgame)}
              className={`${cardButtonClass} ${compact ? "left-2 top-2 !h-9 !min-w-[2.25rem] !px-2" : "left-3 top-3"}`}
            />
          )}
          <FavoriteButton
            name={boardgame.name}
            isFavorite={favorites.includes(boardgame.id)}
            onToggle={() => onToggleFavorite(boardgame.id)}
            className={`${cardButtonClass} ${compact ? "right-2 top-2 !h-9 !w-9 !text-xl" : "right-3 top-3"}`}
          />
          {!isMine(boardgame.id) && (
            <WishlistButton
              name={boardgame.name}
              isWished={isWished(boardgame.id)}
              onToggle={() => onToggleWish(boardgame.id)}
              className={`${cardButtonClass} ${
                !compact
                  ? "right-16 top-3"
                  : `!h-9 !w-9 !text-xl ${
                      // Naast het duimpje is er geen plek, dus dan onder de ster
                      getVote
                        ? "right-2 top-[3.25rem]"
                        : "right-[3.25rem] top-2"
                    }`
              }`}
            />
          )}
        </li>
      ))}
    </ul>
  );
}

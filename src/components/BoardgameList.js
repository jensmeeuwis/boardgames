import React from "react";
import BoardgameImage from "./BoardgameImage";
import BoardgameFacts from "./BoardgameFacts";

const gridClass =
  "grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4";

export function BoardgameListSkeleton() {
  return (
    <div className={gridClass} role="status" aria-label="Bordspellen laden">
      {Array.from({ length: 8 }, (_, i) => (
        <div
          key={i}
          className="h-[30rem] animate-pulse rounded-2xl bg-button motion-reduce:animate-none"
        />
      ))}
    </div>
  );
}

export default function BoardgameList({ boardgames, onSelect }) {
  return (
    <ul className={gridClass}>
      {boardgames.map((boardgame) => (
        <li key={boardgame.id} className="card-in">
          <button
            type="button"
            onClick={() => onSelect(boardgame.id)}
            className="flex h-full w-full flex-col overflow-hidden rounded-2xl bg-button text-left shadow-lg shadow-black/30 outline-none transition duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-black/50 focus-visible:ring-2 focus-visible:ring-white motion-reduce:transform-none"
          >
            <BoardgameImage
              src={boardgame.imageUrl}
              alt=""
              className="aspect-square w-full"
            />
            <div className="flex w-full flex-1 flex-col gap-3 p-5">
              <h2 className="line-clamp-2 text-xl font-semibold">
                {boardgame.name}
              </h2>
              {boardgame.category.length > 0 && (
                <p className="line-clamp-2 text-sm text-gray-300">
                  {boardgame.category.join(", ")}
                </p>
              )}
              <BoardgameFacts boardgame={boardgame} className="mt-auto pt-2" />
            </div>
          </button>
        </li>
      ))}
    </ul>
  );
}

import React, { useEffect, useState } from "react";
import {
  getAllCollections,
  isOwned,
  subscribeToCatalog,
} from "../api/boardgames";
import { getUnownedGames } from "../utils/boardgames";
import BoardgameImage from "./BoardgameImage";
import SmallButton from "./SmallButton";

// Spellen die in niemands verzameling staan, zodat een admin ze kan opruimen
export default function UnownedGames({ users, onDelete }) {
  const [games, setGames] = useState(null); // null = nog aan het laden
  const [collections, setCollections] = useState(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [error, setError] = useState("");
  const [handled, setHandled] = useState([]); // verwijderd, of toch in bezit
  const [confirmId, setConfirmId] = useState(null);
  const [busy, setBusy] = useState(false);

  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const handleError = (error) => {
      console.error("Error getting unowned boardgames: ", error);
      setLoadFailed(true);
    };
    setLoadFailed(false);
    getAllCollections().then(setCollections).catch(handleError);
    return subscribeToCatalog(setGames, handleError);
  }, [attempt]);

  const getName = (userId) =>
    users?.find(({ id }) => id === userId)?.name ?? "een onbekende gebruiker";

  const remove = async ({ id, name }) => {
    setError("");
    setBusy(true);
    try {
      // De lijst kan verouderd zijn, en verwijderen is niet terug te draaien
      if (await isOwned(id)) {
        setError(`Iemand heeft ${name} net toegevoegd, dus het blijft staan.`);
      } else {
        await onDelete(id);
      }
      setHandled((current) => [...current, id]);
      setConfirmId(null);
    } catch (error) {
      console.error("Error deleting boardgame: ", error);
      setError(`${name} is niet verwijderd. Probeer het opnieuw.`);
    } finally {
      setBusy(false);
    }
  };

  if (loadFailed) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <p role="alert" className="text-sm text-red-300">
          De spellen konden niet geladen worden.
        </p>
        <SmallButton onClick={() => setAttempt(attempt + 1)}>
          Probeer opnieuw
        </SmallButton>
      </div>
    );
  }
  if (!games || !collections) {
    return (
      <p role="status" className="text-gray-300">
        Spellen laden...
      </p>
    );
  }

  const unowned = getUnownedGames(games, collections).filter(
    ({ id }) => !handled.includes(id)
  );

  return (
    <div className="flex flex-col gap-4">
      <p className="text-gray-300" aria-live="polite">
        {unowned.length === 0
          ? "Elk spel is van iemand. Er valt niets op te ruimen."
          : `${unowned.length} ${
              unowned.length === 1 ? "spel staat" : "spellen staan"
            } bij niemand in de verzameling.`}
      </p>
      {error && (
        <p role="alert" className="text-sm text-red-300">
          {error}
        </p>
      )}
      <ul className="flex flex-col gap-3 empty:hidden">
        {unowned.map((game) => (
          <li
            key={game.id}
            className="flex flex-wrap items-center gap-3 rounded-lg bg-button p-3"
          >
            <BoardgameImage
              src={game.imageUrl}
              alt=""
              className="h-14 w-14 shrink-0 rounded-md !text-2xl"
            />
            {/* Op een telefoon komt de knop onder de tekst */}
            <div className="min-w-0 flex-1 basis-[calc(100%-5rem)] sm:basis-0">
              <p className="break-words font-medium">
                {game.name || "Zonder naam"}
              </p>
              <p className="text-sm text-gray-300">
                {game.userId
                  ? `Aangemaakt door ${getName(game.userId)}`
                  : "Maker onbekend"}
              </p>
              {game.locations.length > 0 && (
                <p className="text-sm text-gray-300">
                  Stond eerst bij {game.locations.join(", ")}
                </p>
              )}
              {game.wishedBy.length > 0 && (
                <p className="text-sm text-[#9dbaf0]">
                  Op de wishlist van {game.wishedBy.map(getName).join(", ")}
                </p>
              )}
              {game.makerMissing && (
                <p className="text-sm text-[#f5c542]">
                  De maker heeft nog geen verzameling en heeft dit spel
                  misschien nog.
                </p>
              )}
            </div>
            {confirmId !== game.id ? (
              <div className="ml-auto">
                <SmallButton
                  disabled={busy}
                  aria-label={`Verwijder ${game.name}`}
                  onClick={() => setConfirmId(game.id)}
                >
                  Verwijder
                </SmallButton>
              </div>
            ) : (
              <div className="flex w-full flex-wrap items-center gap-2">
                <p className="mr-auto text-sm">
                  Definitief verwijderen? Dit kan niet ongedaan worden.
                </p>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => remove(game)}
                  className="rounded-lg bg-red-700 px-3 py-2 text-sm transition hover:bg-red-600 disabled:opacity-60"
                >
                  {busy ? "Verwijderen..." : "Ja, verwijder"}
                </button>
                <SmallButton disabled={busy} onClick={() => setConfirmId(null)}>
                  Annuleren
                </SmallButton>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

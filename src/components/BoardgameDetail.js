import React, { useState } from "react";
import {
  IoAdd,
  IoDice,
  IoGiftOutline,
  IoPencil,
  IoTrashOutline,
} from "react-icons/io5";
import Modal from "./Modal";
import BoardgameImage from "./BoardgameImage";
import BoardgameFacts from "./BoardgameFacts";
import CategoryTags from "./CategoryTags";
import FavoriteButton from "./FavoriteButton";
import VoteButton from "./VoteButton";
import WishlistButton from "./WishlistButton";

const buttonClass =
  "flex items-center justify-center gap-2 rounded-lg border border-border bg-button px-4 py-2.5 transition hover:bg-border disabled:opacity-60";

export default function BoardgameDetail({
  boardgame,
  isMine,
  isFavorite,
  onToggleFavorite,
  isWished,
  onToggleWish,
  vote, // eigenschappen voor VoteButton, alleen in een groep
  wishedBy, // namen van vrienden die dit spel willen
  toggleError,
  canEdit,
  onEdit,
  onAdd,
  onRemove,
  onDelete, // alleen voor een admin: verwijdert het spel bij iedereen
  onReroll,
  onClose,
}) {
  const [confirming, setConfirming] = useState(null); // "remove" of "delete"
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async (action) => {
    setBusy(true);
    setError("");
    try {
      await action();
      onClose();
    } catch (error) {
      console.error("Error updating boardgame: ", error);
      setError("Dat is niet gelukt. Probeer het opnieuw.");
      setBusy(false);
    }
  };

  return (
    <Modal title={boardgame.name} onClose={onClose} closeOnBackdrop wide>
      {/* Foto links en tekst rechts, op een telefoon onder elkaar */}
      <div className="md:grid md:min-h-[28rem] md:grid-cols-2">
        <div className="relative">
          <BoardgameImage
            src={boardgame.imageUrl}
            alt={boardgame.name}
            className="h-72 w-full sm:h-96 md:absolute md:inset-0 md:h-full"
          />
        </div>
        <div className="flex min-w-0 flex-col gap-5 p-6 sm:p-8 md:pt-20">
          <div className="flex items-start justify-between gap-4">
            <h2 className="min-w-0 break-words text-3xl font-semibold">
              {boardgame.name}
            </h2>
            <div className="flex shrink-0 gap-2">
              {vote && <VoteButton {...vote} />}
              {!isMine && (
                <WishlistButton
                  name={boardgame.name}
                  isWished={isWished}
                  onToggle={onToggleWish}
                />
              )}
              <FavoriteButton
                name={boardgame.name}
                isFavorite={isFavorite}
                onToggle={onToggleFavorite}
              />
            </div>
          </div>
          <BoardgameFacts boardgame={boardgame} className="text-base" wrap />
          <CategoryTags categories={boardgame.category} />
          {wishedBy.length > 0 && (
            <p className="flex items-center gap-2 text-gray-200">
              <IoGiftOutline
                aria-hidden="true"
                className="shrink-0 text-xl text-[#9dbaf0]"
              />
              Op de wishlist van {wishedBy.join(", ")}
            </p>
          )}

          {(error || toggleError) && (
            <p role="alert" className="text-sm text-red-300">
              {error || toggleError}
            </p>
          )}

          {confirming ? (
            <div className="flex flex-wrap items-center gap-3">
              <p className="w-full">
                {confirming === "remove"
                  ? `${boardgame.name} uit jouw spellen halen? Anderen die dit spel hebben, houden het gewoon.`
                  : `${boardgame.name} voor iedereen verwijderen? Het verdwijnt ook bij anderen die dit spel hebben.`}
              </p>
              <button
                type="button"
                onClick={() =>
                  run(confirming === "remove" ? onRemove : onDelete)
                }
                disabled={busy}
                className="rounded-lg bg-red-700 px-4 py-2.5 transition hover:bg-red-600 disabled:opacity-60"
              >
                {busy ? "Verwijderen..." : "Ja, verwijder"}
              </button>
              <button
                type="button"
                onClick={() => setConfirming(null)}
                disabled={busy}
                className={buttonClass}
              >
                Annuleren
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap gap-3 empty:hidden">
              {onReroll && (
                <button
                  type="button"
                  onClick={onReroll}
                  className="flex items-center gap-2 rounded-lg bg-[#355EA9] px-4 py-2.5 font-medium transition hover:bg-[#4270c4]"
                >
                  <IoDice aria-hidden="true" /> Gooi opnieuw
                </button>
              )}
              {!isMine && (
                <button
                  type="button"
                  onClick={() => run(onAdd)}
                  disabled={busy}
                  className={buttonClass}
                >
                  <IoAdd aria-hidden="true" className="text-xl" /> Ik heb deze
                  ook
                </button>
              )}
              {canEdit && (
                <button type="button" onClick={onEdit} className={buttonClass}>
                  <IoPencil aria-hidden="true" /> Bewerk
                </button>
              )}
              {isMine && (
                <button
                  type="button"
                  onClick={() => setConfirming("remove")}
                  className={buttonClass}
                >
                  <IoTrashOutline aria-hidden="true" /> Verwijder
                </button>
              )}
              {onDelete && (
                <button
                  type="button"
                  onClick={() => setConfirming("delete")}
                  className={buttonClass}
                >
                  <IoTrashOutline aria-hidden="true" /> Verwijder voor iedereen
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}

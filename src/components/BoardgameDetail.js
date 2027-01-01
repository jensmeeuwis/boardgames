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
import { buttonClass } from "./buttonStyles";
import BoardgameFacts from "./BoardgameFacts";
import CategoryTags from "./CategoryTags";
import FavoriteButton from "./FavoriteButton";
import VoteButton from "./VoteButton";
import WishlistButton from "./WishlistButton";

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
        <div className="relative isolate flex min-w-0 flex-col gap-5 overflow-hidden p-6 sm:p-8 md:pt-20">
          {/* Zachte gloed in de kleuren van de doos, het sterkst naast de foto */}
          {boardgame.imageUrl && (
            <div aria-hidden="true" className="absolute inset-0 -z-10">
              <img
                src={boardgame.imageUrl}
                alt=""
                className="h-full w-full scale-150 object-cover opacity-50 blur-3xl saturate-150"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-page/40 to-page md:bg-gradient-to-r" />
            </div>
          )}

          <div className="flex items-start justify-between gap-4">
            <h2 className="min-w-0 break-words text-2xl font-semibold leading-tight sm:text-3xl">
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
          <BoardgameFacts boardgame={boardgame} tiles />
          <CategoryTags categories={boardgame.category} />
          {wishedBy.length > 0 && (
            <p className="flex items-center gap-2 text-gray-200">
              <IoGiftOutline
                aria-hidden="true"
                className="shrink-0 text-xl text-accent-light"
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
            <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-line pt-5">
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
                className={buttonClass("danger")}
              >
                {busy ? "Verwijderen..." : "Ja, verwijder"}
              </button>
              <button
                type="button"
                onClick={() => setConfirming(null)}
                disabled={busy}
                className={buttonClass()}
              >
                Annuleren
              </button>
            </div>
          ) : (
            <div className="mt-auto flex flex-wrap gap-2 border-t border-line pt-5 empty:hidden">
              {onReroll && (
                <button
                  type="button"
                  onClick={onReroll}
                  className={buttonClass("primary")}
                >
                  <IoDice aria-hidden="true" /> Gooi opnieuw
                </button>
              )}
              {!isMine && (
                <button
                  type="button"
                  onClick={() => run(onAdd)}
                  disabled={busy}
                  className={buttonClass(onReroll ? "secondary" : "primary")}
                >
                  <IoAdd aria-hidden="true" className="text-xl" /> Ik heb deze
                  ook
                </button>
              )}
              {canEdit && (
                <button
                  type="button"
                  onClick={onEdit}
                  className={buttonClass()}
                >
                  <IoPencil aria-hidden="true" /> Bewerk
                </button>
              )}
              {isMine && (
                <button
                  type="button"
                  onClick={() => setConfirming("remove")}
                  className={buttonClass("quietDanger")}
                >
                  <IoTrashOutline aria-hidden="true" /> Verwijder
                </button>
              )}
              {onDelete && (
                <button
                  type="button"
                  onClick={() => setConfirming("delete")}
                  className={buttonClass("quietDanger")}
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

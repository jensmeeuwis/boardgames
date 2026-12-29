import React, { useState } from "react";
import { IoDice, IoPencil, IoTrashOutline } from "react-icons/io5";
import Modal from "./Modal";
import BoardgameImage from "./BoardgameImage";
import BoardgameFacts from "./BoardgameFacts";

const buttonClass =
  "flex items-center justify-center gap-2 rounded-lg border border-border bg-button px-4 py-2.5 transition hover:bg-border disabled:opacity-60";

export default function BoardgameDetail({
  boardgame,
  canEdit,
  onEdit,
  onDelete,
  onReroll,
  onClose,
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const handleDelete = async () => {
    setDeleting(true);
    setError("");
    try {
      await onDelete(boardgame);
      onClose();
    } catch (error) {
      console.error("Error deleting boardgame: ", error);
      setError("Verwijderen is niet gelukt. Probeer het opnieuw.");
      setDeleting(false);
    }
  };

  return (
    <Modal title={boardgame.name} onClose={onClose} closeOnBackdrop>
      <BoardgameImage
        src={boardgame.imageUrl}
        alt={boardgame.name}
        className="h-72 w-full sm:h-96"
      />
      <div className="flex flex-col gap-5 p-6 sm:p-8">
        <h2 className="text-3xl font-semibold">{boardgame.name}</h2>
        <BoardgameFacts boardgame={boardgame} className="text-base" />
        {boardgame.description && (
          <p className="whitespace-pre-line leading-relaxed text-gray-200">
            {boardgame.description}
          </p>
        )}
        {boardgame.category.length > 0 && (
          <p className="text-sm text-gray-300">
            {boardgame.category.join(", ")}
          </p>
        )}

        {error && (
          <p role="alert" className="text-sm text-red-300">
            {error}
          </p>
        )}

        {confirmDelete ? (
          <div className="flex flex-wrap items-center gap-3">
            <p className="w-full">
              Weet je zeker dat je {boardgame.name} wilt verwijderen?
            </p>
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="rounded-lg bg-red-700 px-4 py-2.5 transition hover:bg-red-600 disabled:opacity-60"
            >
              {deleting ? "Verwijderen..." : "Ja, verwijder"}
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              disabled={deleting}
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
            {canEdit && (
              <>
                <button type="button" onClick={onEdit} className={buttonClass}>
                  <IoPencil aria-hidden="true" /> Bewerk
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className={buttonClass}
                >
                  <IoTrashOutline aria-hidden="true" /> Verwijder
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}

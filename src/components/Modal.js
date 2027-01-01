import React, { useEffect, useRef } from "react";
import { IoClose } from "react-icons/io5";

// <dialog> regelt zelf focus, Escape en het blokkeren van de achtergrond
export default function Modal({
  title,
  onClose,
  closeOnBackdrop,
  wide,
  children,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!dialogRef.current.open) dialogRef.current.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-label={title}
      onClose={onClose}
      onClick={(e) => {
        if (closeOnBackdrop && e.target === dialogRef.current) onClose();
      }}
      className={`modal m-auto max-h-[92dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-2xl bg-page p-0 text-white shadow-2xl shadow-black/60 ring-1 ring-white/10 ${
        wide ? "max-w-2xl md:max-w-4xl" : "max-w-2xl"
      }`}
    >
      <div className="relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Sluiten"
          className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-button/90 text-2xl text-gray-200 transition hover:text-white hover:bg-border"
        >
          <IoClose />
        </button>
        {children}
      </div>
    </dialog>
  );
}

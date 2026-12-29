"use client";

import { useEffect, useRef } from "react";
import type { DeleteGenreDialogProps } from "@/features/create-movie/types/create-movie.types";

export default function DeleteGenreDialog({ genreName, isPending, error, onConfirm, onCancel,}: DeleteGenreDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();

    return () => {
      if (dialog?.open) dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="delete-genre-title"
      onCancel={(event) => {
        if (isPending) {
          event.preventDefault();
        } else {
          onCancel();
        }
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-lg border border-gray-300 p-6 shadow-xl backdrop:bg-black/50">

      <h2 id="delete-genre-title" className="mb-3">Delete genre?</h2>

      <p className="mb-6"> Are you sure you want to delete &quot;{genreName}&quot;? </p>

      {error && (
        <p role="alert" className="mb-4 text-red-700">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={isPending}
          className="rounded-lg border border-gray-400 px-4 py-2 disabled:opacity-60">
            No
          </button>
          
        <button
          type="button"
          onClick={onConfirm}
          disabled={isPending}
          className="rounded-lg border border-red-700 bg-red-700 px-4 py-2 text-white disabled:opacity-60">
          {isPending ? "Deleting..." : "Yes, delete"}
        </button>
      </div>
    </dialog>
  );
}

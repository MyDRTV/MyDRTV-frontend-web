"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { FiX } from "react-icons/fi";
import { deleteMovieAction, updateMovieAction } from "@/features/movies/services/movie.actions";
import GenreSelect from "@/features/create-movie/components/GenreSelect";
import type { EditMovieProps, UpdateMovieState } from "@/features/movies/types/movie.types";

const fieldClass ="w-full rounded-lg border border-gray-400 px-4 py-3 focus:border-gray-700 focus:outline-none";

export function EditMovieDialog({ movie, genres, onClose,}: EditMovieProps & { onClose: () => void }) {

  const dialogRef = useRef<HTMLDialogElement>(null);
  const action = updateMovieAction.bind(null, movie.movie_pk);
  const [state, formAction, isPending] = useActionState<UpdateMovieState, FormData>(action, {});
  const [selectedGenre, setSelectedGenre] = useState(movie.genres[0]?.genre_name ?? "");
  const [isDeleting, startDelete] = useTransition();
  const [deleteError, setDeleteError] = useState("");
  const isBusy = isPending || isDeleting;

  // Sletter filmen via backendens DELETE /movies/:id og lukker dialogen
  function handleDelete() {
    if (!window.confirm(`Are you sure you want to delete "${movie.movie_title}"?`)) return;

    setDeleteError("");
    startDelete(async () => {
      const result = await deleteMovieAction(movie.movie_pk);
      if (result.error) {
        setDeleteError(result.error);
      } else {
        onClose();
      }
    });
  }

  // Open the dialog when the component mounts
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();

    return () => {
      if (dialog?.open) dialog.close();
    };
  }, []);

  // Close the dialog when the update is successful
  useEffect(() => {
    if (state.success) onClose();
  }, [state, onClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="edit-movie-title"
      onCancel={(event) => {
        if (isBusy) {
          event.preventDefault();
        } else {
          onClose();
        }
      }}
      className="m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-lg border border-gray-300 bg-white p-6 shadow-xl backdrop:bg-black/50">

      <div className="mb-6 flex items-center justify-between gap-4">
        <h2 id="edit-movie-title">Edit movie</h2>

        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          disabled={isBusy}
          className="cursor-pointer disabled:cursor-not-allowed rounded p-1 opacity-70 transition-opacity hover:bg-gray-200 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600 disabled:opacity-40">
          <FiX aria-hidden="true" size={22} />
        </button>
      </div>

      <form action={formAction} className="flex flex-col gap-4">

        {/* ------------------ TITEL ----------------- */}
        <label className="flex flex-col gap-1">
            Title
          <input
            type="text"
            name="title"
            defaultValue={movie.movie_title}
            required
            className="w-full rounded-lg border border-gray-400 px-4 py-3 focus:border-gray-700 focus:outline-none"
          />
        </label>

        {/* ------------------- RELEASE YEAR ----------------- */}
        <label className="flex flex-col gap-1">
          Release year
          <input
            type="number"
            name="release_year"
            defaultValue={movie.movie_release_year}
            required
            className={fieldClass}
          />
        </label>

        {/* ------------------- GENRE ----------------- */}
        <label className="flex flex-col gap-1">
          Genre
          <GenreSelect
            genres={genres}
            value={selectedGenre}
            onChange={setSelectedGenre}
            includeNewGenre={false}
          />
        </label>

        {/* ------------------- POSTER URL ----------------- */}
        <label className="flex flex-col gap-1">
          Poster URL
          <input
            type="url"
            name="poster_url"
            defaultValue={movie.movie_poster_url}
            required
            className={fieldClass}
          />
        </label>

        {/* ------------------- DESCRIPTION ----------------- */}
        <label className="flex flex-col gap-1">
          Description
          <textarea
            name="description"
            defaultValue={movie.movie_description}
            rows={5}
            className={fieldClass}
          />
        </label>

        {/* -------------------- ERROR MESSAGE ----------------- */}
        {(deleteError || state.error) && (
          <p role="alert" className="text-red-700">
            {deleteError || state.error}
          </p>
        )}

        {/* --------------------- BUTTONS ----------------- */}
        <div className="mt-2 flex justify-end gap-3">

          <button
            type="button"
            onClick={handleDelete}
            disabled={isBusy}
            className="cursor-pointer disabled:cursor-not-allowed rounded-lg border border-red-700 bg-red-700 px-4 py-2 text-white disabled:opacity-60">
            {isDeleting ? "Deleting..." : "Delete movie"}
          </button>

          <button
            type="submit"
            disabled={isBusy}
            className="cursor-pointer disabled:cursor-not-allowed rounded-lg border border-gray-700 bg-gray-700 px-4 py-2 text-white disabled:opacity-60">
            {isPending ? "Saving..." : "Save"}
          </button>

        </div>
      </form>

    </dialog>
  );
}

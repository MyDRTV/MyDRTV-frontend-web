"use client";

import {  useCallback, useState } from "react";
import { FiEdit2 } from "react-icons/fi";
import { EditMovieProps } from "@/features/movies/types/movie.types";
import { EditMovieDialog } from "@/features/movies/components/EditMovieDialog";

export default function EditMovie({ movie, genres }: EditMovieProps) {
  const [isOpen, setIsOpen] = useState(false);
  const closeDialog = useCallback(() => setIsOpen(false), []);

  return (
    <>
      <button
        type="button"
        aria-label={`Edit ${movie.movie_title}`}
        onClick={() => setIsOpen(true)}
        className="absolute right-3 top-3 z-10 rounded-full border border-gray-300 bg-white/90 p-2 shadow transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600">
        <FiEdit2 aria-hidden="true" size={18} />
      </button>

      {isOpen && (
        <EditMovieDialog
          movie={movie}
          genres={genres}
          onClose={closeDialog}/>
      )}
    </>
  );
}

import type { Genre } from "@/features/movies/types/movie.types";

export type CreateMovieProps = {
  genres: Genre[];
};

export type CreateMovieState = { error?: string; success?: string };

export type DeleteGenreDialogProps = {
  genreName: string;
  isPending: boolean;
  error?: string;
  onConfirm: () => void;
  onCancel: () => void;
};

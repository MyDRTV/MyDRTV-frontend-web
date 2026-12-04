import type { OptionProps } from "react-select";
import type { Genre as MovieGenre } from "@/features/movies/types/movie.types";

export type Genre = MovieGenre;

export type CreateMovieProps = {
  genres: Genre[];
};

export type GenreSelectProps = {
  genres: Genre[];
  value: string;
  onChange: (genreName: string) => void;
  onDeleteGenre?: (genre: Genre) => void;
  includeNewGenre?: boolean;
};

export type GenreOptionProps = OptionProps<GenreOption, false> & {
  onDeleteGenre?: (genre: Genre) => void;
};

export type GenreOption = {
  value: string;
  label: string;
  genre?: Genre;
};

export type DeleteGenreDialogProps = {
  genreName: string;
  isPending: boolean;
  error?: string;
  onConfirm: () => void;
  onCancel: () => void;
};
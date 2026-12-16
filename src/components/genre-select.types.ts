import type { OptionProps } from "react-select";
import type { Genre } from "@/features/movies/types/movie.types";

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

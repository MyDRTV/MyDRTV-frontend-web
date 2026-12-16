"use client";

import { useState } from "react";
import { FiX } from "react-icons/fi";
import Select, { components, type StylesConfig } from "react-select";
import type { Genre } from "@/features/movies/types/movie.types";
import type {
  GenreOption,
  GenreOptionProps,
  GenreSelectProps,
} from "./genre-select.types";

function GenreSelectOption({ onDeleteGenre, ...props }: GenreOptionProps) {
  
  return (

    // -------------------- custom option component for react-select ----------
    <components.Option {...props}>
      <div className="flex items-center justify-between gap-2">
        <span>{props.children}</span>

        {props.data.genre && onDeleteGenre && (

          <button
            type="button"
            aria-label={`Delete genre ${props.data.genre.genre_name}`}
            onMouseDown={(event) => {
              event.preventDefault();
              event.stopPropagation();
            }}

            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              const genre = props.data.genre;
              if (genre) onDeleteGenre(genre);
            }}

            className="rounded p-1 opacity-70 transition-opacity hover:bg-gray-200 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600"
          >
            <FiX aria-hidden="true" size={16} />
          </button>
        )}
      </div>
    </components.Option>
  );
}

// --------------------- genre select styles --------------------- //
const genreSelectStyles: StylesConfig<GenreOption, false> = {
  control: (base, state) => ({
    ...base,
    minHeight: "52px",
    borderWidth: "2px",
    borderColor: state.isFocused ? "#2f2f2f" : "#6b7280",
    borderRadius: "0.5rem",
    backgroundColor: "#fff",
    color: "#2f2f2f",
    boxShadow: state.isFocused ? "0 0 0 3px rgba(47, 47, 47, 0.18)" : "none",
    cursor: "pointer",
    "&:hover": { borderColor: "#2f2f2f" },
  }),
  indicatorSeparator: () => ({ display: "none" }),
  dropdownIndicator: (base) => ({
    ...base,
    color: "#4b5563",
    "&:hover": { color: "#111827" },
  }),
  placeholder: (base) => ({ ...base, color: "#6b7280" }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected
      ? "#2f2f2f"
      : state.isFocused
        ? "#f3f4f6"
        : "#fff",
    color: state.isSelected ? "#fff" : "#2f2f2f",
    cursor: "pointer",
  }),
  menu: (base) => ({
    ...base,
    zIndex: 10,
    marginTop: "4px",
    overflow: "hidden",
    border: "1px solid #d1d5db",
    borderRadius: "0.5rem",
    boxShadow: "0 8px 20px rgba(0, 0, 0, 0.12)",
  }),
};

// --------------------- genre select component --------------------- //
export default function GenreSelect({
  genres,
  value,
  onChange,
  onDeleteGenre,
  includeNewGenre = true,
}: GenreSelectProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const options: GenreOption[] = [
    ...(includeNewGenre ? [{ value: "__new__", label: "New genre" }] : []),
    ...genres.map((genre) => ({
      value: genre.genre_name,
      label: genre.genre_name,
      genre,
    })),
  ];

  // Håndterer sletning af genre ved at lukke menuen og kalde onDeleteGenre callback
  function requestDelete(genre: Genre) {
    setIsMenuOpen(false);
    onDeleteGenre?.(genre);
  }

  return (
    <Select<GenreOption, false>
      inputId="genre"
      aria-label="Genre"
      name="genre"
      required
      options={options}
      value={options.find((option) => option.value === value) ?? null}
      onChange={(option) => onChange(option?.value ?? "")}
      components={{
        Option: (props) => (
          <GenreSelectOption
            {...props}
            onDeleteGenre={onDeleteGenre ? requestDelete : undefined}
          />
        ),
      }}
      styles={genreSelectStyles}
      menuIsOpen={isMenuOpen}
      onMenuOpen={() => setIsMenuOpen(true)}
      onMenuClose={() => setIsMenuOpen(false)}
      placeholder="Genre"
      className="min-w-0 flex-1"
    />
  );
}

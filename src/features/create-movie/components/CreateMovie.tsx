"use client";

import { useActionState, useLayoutEffect, useState } from "react";
import GenreSelect from "@/components/GenreSelect";
import Button from "@/components/buttons/Button";
import DeleteGenreDialog from "@/features/create-movie/components/DeleteGenreDialog";
import {
  createMovie,
  deleteGenre,
} from "@/features/create-movie/services/create-movie.service";
import type {
  CreateMovieProps,
  CreateMovieState,
} from "@/features/create-movie/types/create-movie.types";
import type { Genre } from "@/features/movies/types/movie.types";

const inputClass = "w-full rounded-lg border border-gray-400 px-4 py-3 focus:border-gray-700 focus:outline-none";

// Next skjuler siden, når man går væk (cacheComponents), så felterne bliver husket.
// En ny key får React til at starte formularen forfra.
export default function CreateMovie({ genres }: CreateMovieProps) {
  const [formKey, setFormKey] = useState(0);

  // Oprydningen kører, når man forlader siden
  useLayoutEffect(() => {
    return () => setFormKey((key) => key + 1);
  }, []);

  return <CreateMovieForm key={formKey} genres={genres} />;
}

function CreateMovieForm({ genres }: CreateMovieProps) {
  const [state, formAction, isPending] = useActionState< CreateMovieState, FormData>(createMovie, {});

  // Viser plakaten til venstre, mens man skriver URL'en
  const [posterUrl, setPosterUrl] = useState("");

  // Viser feltet til en ny genre, når "New genre" er valgt
  const [isNewGenre, setIsNewGenre] = useState(false);
  const [selectedGenre, setSelectedGenre] = useState("");
  const [genreToDelete, setGenreToDelete] = useState<Genre | null>(null);
  const [deletePending, setDeletePending] = useState(false);
  const [deleteError, setDeleteError] = useState<string>();

  // React nulstiller felterne efter afsendelse, så vores state skal følge med
  function handleReset() {
    setPosterUrl("");
    setIsNewGenre(false);
    setSelectedGenre("");
  }

  function requestGenreDelete(genre: Genre) {
    setDeleteError(undefined);
    setGenreToDelete(genre);
  }

  async function handleDeleteGenre() {
    if (!genreToDelete) return;

    setDeletePending(true);
    setDeleteError(undefined);
    try {
      await deleteGenre(genreToDelete.genre_pk);
      if (selectedGenre === genreToDelete.genre_name) {
        setSelectedGenre("");
        setIsNewGenre(false);
      }
      setGenreToDelete(null);
    } catch (error) {
      setDeleteError(
        error instanceof Error ? error.message : "Couldn't delete genre",
      );
    } finally {
      setDeletePending(false);
    }
  }

  return (
    <form
      action={formAction}
      onReset={handleReset}
      className="flex flex-col gap-8 md:flex-row lg:gap-12">
      {/*===================================================================
                          VENSTRE KOLONNE MED BILLEDE 
      ====================================================================*/}
      <div className="flex w-full shrink-0 flex-col gap-6 md:w-72 lg:w-100">
        <input
          type="url"
          name="poster_url"
          placeholder="Poster URL"
          required
          className={inputClass}
          onChange={(e) => setPosterUrl(e.target.value)}/>
        {posterUrl ? (
          <img
            src={posterUrl}
            alt="Poster preview"
            className="mx-auto w-full max-w-100 rounded-lg border border-gray-400"
          />
        ) : (
          <div className="mx-auto flex aspect-2/3 w-full max-w-100 items-center justify-center rounded-lg border border-gray-400 bg-gray-100 opacity-60">
            Poster preview
          </div>
        )}
      </div>

      {/*===================================================================
                          HØJRE KOLONNE MED INPUTS 
      ====================================================================*/}
      <div className="flex flex-1 flex-col gap-6">
        <input
          type="text"
          name="title"
          placeholder="Title"
          required
          className={inputClass}
        />
        <div className="flex flex-col gap-6 lg:flex-row">
          <input
            type="number"
            name="release_year"
            placeholder="Release year"
            required
            className={`${inputClass} lg:w-40 lg:flex-none`}
          />
          <GenreSelect
            genres={genres}
            value={selectedGenre}
            onChange={(value) => {
              setSelectedGenre(value);
              setIsNewGenre(value === "__new__");
            }}
            onDeleteGenre={requestGenreDelete}
          />
        </div>
        {isNewGenre && (
          <input
            type="text"
            name="new_genre"
            placeholder="New genre"
            required
            maxLength={100}
            className={inputClass}
          />
        )}
        <textarea
          name="description"
          placeholder="Description"
          required
          rows={8}
          className={inputClass}
        />

        {/*===================================================================
                          VALIDATION FEJL OG SUCCESS BESKED 
        ====================================================================*/}
        {state.error && (
          <p role="alert" className="text-red-700">
            {state.error}
          </p>
        )}
        {state.success && (
          <p role="status" className="text-green-700">
            {state.success}
          </p>
        )}

        <div className="flex justify-center">
          <Button disabled={isPending}>
            {isPending ? "Creating movie..." : "Create movie"}
          </Button>
        </div>
      </div>
      {genreToDelete && (
        <DeleteGenreDialog
          genreName={genreToDelete.genre_name}
          isPending={deletePending}
          error={deleteError}
          onConfirm={handleDeleteGenre}
          onCancel={() => {
            if (!deletePending) setGenreToDelete(null);
          }}
        />
      )}
    </form>
  );
}

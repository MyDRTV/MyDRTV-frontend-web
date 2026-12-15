"use server";

import { refresh } from "next/cache";
import { deleteMovie, updateMovie } from "@/features/movies/services/movie.service";
import type { UpdateMovieInput, UpdateMovieState} from "@/features/movies/types/movie.types";

export async function updateMovieAction(movieId: string, _previousState: UpdateMovieState, formData: FormData,): Promise<UpdateMovieState> {

  const title = String(formData.get("title") ?? "").trim();
  const releaseYearValue = String(formData.get("release_year") ?? "").trim();
  const releaseYear = Number(releaseYearValue);
  const description = String(formData.get("description") ?? "").trim();
  const posterUrl = String(formData.get("poster_url") ?? "").trim();
  const genre = String(formData.get("genre") ?? "").trim();

  if (!title || !posterUrl || !genre) {
    return { error: "Title, poster URL, and genre are required." };
  }

  if (!releaseYearValue || !Number.isInteger(releaseYear)) {
    return { error: "Enter a valid release year." };
  }

  const updatedMovie: UpdateMovieInput = {
    title,
    release_year: releaseYear,
    description,
    poster_url: posterUrl,
    genre,
  };

  try {
    await updateMovie(movieId, updatedMovie);
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Couldn't update the movie.",
    };
  }

  refresh();
  return { success: "Movie updated successfully." };
}

export async function deleteMovieAction(movieId: string): Promise<UpdateMovieState> {
  try {
    await deleteMovie(movieId);
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Couldn't delete the movie.",
    };
  }

  refresh();
  return { success: "Movie deleted successfully." };
}

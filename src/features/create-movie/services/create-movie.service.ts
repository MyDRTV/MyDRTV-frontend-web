"use server";

import { refresh } from "next/cache";
import { apiFetch } from "@/lib/api";
import type { CreateMovieState } from "@/features/create-movie/types/create-movie.types";
import { getGenres } from "@/features/movies/services/movie.service";

export async function createMovie(_prev: CreateMovieState, formData: FormData,): Promise<CreateMovieState> {

  let genre = formData.get("genre");


  // ------------------ POST new genre ------------------//

  // Feltet new_genre findes kun, når "New genre" er valgt
  const newGenre = formData.get("new_genre");
  if (newGenre !== null) {
    const name = String(newGenre).trim();
    if (!name) return { error: "Please enter a genre" };

    // Findes genren allerede, bruges den, så den ikke bliver oprettet to gange
    const genres = await getGenres();

    const existing = genres.find((g) => g.genre_name.toLowerCase() === name.toLowerCase(),);

    if (!existing) {
      const genreResponse = await apiFetch("/genres", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      if (!genreResponse.ok) {
        return { error: `Couldn't create genre (status ${genreResponse.status})` };
      }
      // Henter genrerne igen, så den nye kommer med i dropdownen
      refresh();
    }

    genre = existing?.genre_name ?? name;
  }

  // ------------------ POST movie ------------------//
  const response = await apiFetch("/movies", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: formData.get("title"),
      release_year: Number(formData.get("release_year")),
      genre,
      description: formData.get("description"),
      poster_url: formData.get("poster_url"),
    }),
  });

  if (!response.ok) {
    return { error: `Couldn't create movie (status ${response.status})` };
  }

  return { success: "Movie created successfully" };
}

// ------------------ DELETE genre ------------------//
 export const deleteGenre = async (genreId: string): Promise<void> => {
  const response = await apiFetch(`/genres/${encodeURIComponent(genreId)}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error(`Couldn't delete genre (status ${response.status})`);
  }

  refresh();
}

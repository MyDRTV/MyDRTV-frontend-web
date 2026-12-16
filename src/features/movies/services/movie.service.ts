import { apiFetch } from "@/lib/api";
import type {
  Genre,
  Movie,
  PaginatedMovies,
  UpdateMovieInput,
} from "@/features/movies/types/movie.types";

// ------------------ GET all movies ------------------//

export async function getMovies(): Promise<Movie[]> {
  const response = await apiFetch("/movies");
  if (!response.ok) throw new Error(`Kunne ikke hente film (status ${response.status})`);

  // Backend sender filmene i sider: selve filmene ligger i data.
  const result: PaginatedMovies = await response.json();
  return result.data;
}

// ------------------ GET movie by ID ------------------//

// Giver undefined, hvis filmen ikke findes.
export async function getMovie(id: string): Promise<Movie | undefined> {
  const response = await apiFetch(`/movies/${id}`);
  if (!response.ok) return undefined;
  return response.json();
}

// ------------------ GET all genres ------------------//

export async function getGenres(): Promise<Genre[]> {
  const response = await apiFetch("/genres");
  if (!response.ok) throw new Error(`Kunne ikke hente genrer (status ${response.status})`);
  return response.json();
}

// ------------------ FILTER movie by genre ------------------//

export async function filterMovieByGenre(genreName: string): Promise<Movie[]> {
  const response = await apiFetch(
    `/movies/filter-by-genre/${encodeURIComponent(genreName)}`
  );

  if (response.status === 404) return [];

  if (!response.ok) {
    throw new Error(`Kunne ikke filtrere film (status ${response.status})`);
  }

  const result: PaginatedMovies = await response.json();
  return result.data;
}

// ------------------ SEARCH movie by title ------------------//

export async function searchMovieByTitle(title: string): Promise<Movie[]> {
  const response = await apiFetch(
    `/movies/search-by-title/${encodeURIComponent(title)}`
  );

  if (response.status === 404) return [];

  if (!response.ok) {
    throw new Error(`Kunne ikke søge film (status ${response.status})`);
  }

  return response.json();
}

// ------------------ PATCH movie by ID ------------------//

export async function updateMovie(
  id: string,
  updatedMovie: UpdateMovieInput,
): Promise<Movie> {
  const response = await apiFetch(`/movies/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(updatedMovie),
  });

  if (!response.ok) {
    throw new Error(`Couldn't update the movie (status ${response.status})`);
  }

  return response.json();
}

// ------------------ DELETE movie by ID ------------------//

export async function deleteMovie(id: string): Promise<void> {
  const response = await apiFetch(`/movies/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error(`Couldn't delete the movie (status ${response.status})`);
  }
}

import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiFetch } from "@/lib/api";
import {
  deleteMovie,
  filterMovieByGenre,
  getGenres,
  getMovie,
  getMovies,
  searchMovieByTitle,
  updateMovie,
} from "./movie.service";
import type { UpdateMovieInput } from "@/features/movies/types/movie.types";

vi.mock("@/lib/api", () => ({ apiFetch: vi.fn() }));

const apiFetchMock = vi.mocked(apiFetch);
const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status });
const movie = { movie_pk: "movie-1", movie_title: "Test movie" };
const paginatedMovies = { data: [movie], total: 1, page: 1, limit: 20, totalPages: 1 };

describe("movie service", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("returns the movie page data and requests genres", async () => {
    apiFetchMock
      .mockResolvedValueOnce(jsonResponse(paginatedMovies))
      .mockResolvedValueOnce(jsonResponse([{ genre_pk: "genre-1", genre_name: "Drama" }]));

    await expect(getMovies()).resolves.toEqual([movie]);
    await expect(getGenres()).resolves.toEqual([
      { genre_pk: "genre-1", genre_name: "Drama" },
    ]);
    expect(apiFetchMock.mock.calls.map(([path]) => path)).toEqual(["/movies", "/genres"]);
  });

  it("returns a movie or undefined when it does not exist", async () => {
    apiFetchMock
      .mockResolvedValueOnce(jsonResponse(movie))
      .mockResolvedValueOnce(new Response(null, { status: 404 }));

    await expect(getMovie("movie-1")).resolves.toEqual(movie);
    await expect(getMovie("missing")).resolves.toBeUndefined();
    expect(apiFetchMock).toHaveBeenNthCalledWith(1, "/movies/movie-1");
    expect(apiFetchMock).toHaveBeenNthCalledWith(2, "/movies/missing");
  });

  it("encodes genre and title search values and handles no matches", async () => {
    apiFetchMock
      .mockResolvedValueOnce(jsonResponse(paginatedMovies))
      .mockResolvedValueOnce(jsonResponse([movie]))
      .mockResolvedValueOnce(new Response(null, { status: 404 }))
      .mockResolvedValueOnce(new Response(null, { status: 404 }));

    await expect(filterMovieByGenre("Sci-Fi / Drama")).resolves.toEqual([movie]);
    await expect(searchMovieByTitle("A & B")).resolves.toEqual([movie]);
    await expect(filterMovieByGenre("Missing")).resolves.toEqual([]);
    await expect(searchMovieByTitle("Missing")).resolves.toEqual([]);
    expect(apiFetchMock.mock.calls.map(([path]) => path)).toEqual([
      "/movies/filter-by-genre/Sci-Fi%20%2F%20Drama",
      "/movies/search-by-title/A%20%26%20B",
      "/movies/filter-by-genre/Missing",
      "/movies/search-by-title/Missing",
    ]);
  });

  it("updates and deletes movies using their encoded IDs", async () => {
    const updated: UpdateMovieInput = {
      title: "Updated",
      release_year: 2025,
      description: "Description",
      poster_url: "https://example.test/poster.jpg",
      genre: "Drama",
    };
    apiFetchMock
      .mockResolvedValueOnce(jsonResponse(movie))
      .mockResolvedValueOnce(new Response(null, { status: 204 }));

    await expect(updateMovie("id/part", updated)).resolves.toEqual(movie);
    await expect(deleteMovie("id/part")).resolves.toBeUndefined();
    expect(apiFetchMock).toHaveBeenNthCalledWith(1, "/movies/id%2Fpart", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updated),
    });
    expect(apiFetchMock).toHaveBeenNthCalledWith(2, "/movies/id%2Fpart", {
      method: "DELETE",
    });
  });

  it("surfaces API failures from required movie operations", async () => {
    apiFetchMock
      .mockResolvedValueOnce(new Response(null, { status: 500 }))
      .mockResolvedValueOnce(new Response(null, { status: 500 }))
      .mockResolvedValueOnce(new Response(null, { status: 500 }));

    await expect(getMovies()).rejects.toThrow("Kunne ikke hente film (status 500)");
    await expect(getGenres()).rejects.toThrow("Kunne ikke hente genrer (status 500)");
    await expect(updateMovie("movie-1", {
      title: "Updated",
      release_year: 2025,
      description: "Description",
      poster_url: "https://example.test/poster.jpg",
      genre: "Drama",
    })).rejects.toThrow(
      "Couldn't update the movie (status 500)",
    );
  });
});

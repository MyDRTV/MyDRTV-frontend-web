import { beforeEach, describe, expect, it, vi } from "vitest";
import { refresh } from "next/cache";
import { apiFetch } from "@/lib/api";
import { getGenres } from "@/features/movies/services/movie.service";
import { createMovie, deleteGenre } from "./create-movie.service";

vi.mock("next/cache", () => ({ refresh: vi.fn() }));
vi.mock("@/lib/api", () => ({ apiFetch: vi.fn() }));
vi.mock("@/features/movies/services/movie.service", () => ({ getGenres: vi.fn() }));

const apiFetchMock = vi.mocked(apiFetch);
const getGenresMock = vi.mocked(getGenres);
const makeForm = (fields: Record<string, string>) => {
  const form = new FormData();
  for (const [name, value] of Object.entries(fields)) form.set(name, value);
  return form;
};
const movieFields = {
  title: "A test movie",
  release_year: "2025",
  genre: "Drama",
  description: "Description",
  poster_url: "https://example.test/poster.jpg",
};

describe("create-movie service", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    getGenresMock.mockResolvedValue([]);
  });

  it("creates a movie in a selected existing genre", async () => {
    apiFetchMock.mockResolvedValue(new Response(null, { status: 201 }));

    await expect(createMovie({}, makeForm(movieFields))).resolves.toEqual({
      success: "Movie created successfully",
    });
    expect(apiFetchMock).toHaveBeenCalledWith("/movies", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: movieFields.title,
        release_year: 2025,
        genre: "Drama",
        description: movieFields.description,
        poster_url: movieFields.poster_url,
      }),
    });
  });

  it("creates a new genre before creating the movie", async () => {
    apiFetchMock
      .mockResolvedValueOnce(new Response(null, { status: 201 }))
      .mockResolvedValueOnce(new Response(null, { status: 201 }));

    await expect(
      createMovie({}, makeForm({ ...movieFields, genre: "__new__", new_genre: "Mystery" })),
    ).resolves.toEqual({ success: "Movie created successfully" });
    expect(apiFetchMock.mock.calls.map(([path]) => path)).toEqual(["/genres", "/movies"]);
    expect(apiFetchMock.mock.calls[0][1]?.body).toBe(JSON.stringify({ name: "Mystery" }));
    expect(apiFetchMock.mock.calls[1][1]?.body).toContain('"genre":"Mystery"');
    expect(refresh).toHaveBeenCalledOnce();
  });

  it("reuses an existing genre case-insensitively and rejects a blank new genre", async () => {
    getGenresMock.mockResolvedValue([{ genre_pk: "genre-1", genre_name: "Mystery" }]);
    apiFetchMock.mockResolvedValue(new Response(null, { status: 201 }));

    await expect(
      createMovie({}, makeForm({ ...movieFields, genre: "__new__", new_genre: " mystery " })),
    ).resolves.toEqual({ success: "Movie created successfully" });
    expect(apiFetchMock).toHaveBeenCalledOnce();
    expect(apiFetchMock.mock.calls[0][1]?.body).toContain('"genre":"Mystery"');

    await expect(
      createMovie({}, makeForm({ ...movieFields, genre: "__new__", new_genre: "  " })),
    ).resolves.toEqual({ error: "Please enter a genre" });
  });

  it("does not create the movie if creating its genre fails", async () => {
    apiFetchMock.mockResolvedValue(new Response(null, { status: 409 }));

    await expect(
      createMovie({}, makeForm({ ...movieFields, genre: "__new__", new_genre: "Mystery" })),
    ).resolves.toEqual({ error: "Couldn't create genre (status 409)" });
    expect(apiFetchMock).toHaveBeenCalledOnce();
  });

  it("surfaces movie and genre deletion errors", async () => {
    apiFetchMock
      .mockResolvedValueOnce(new Response(null, { status: 500 }))
      .mockResolvedValueOnce(new Response(null, { status: 500 }));

    await expect(createMovie({}, makeForm(movieFields))).resolves.toEqual({
      error: "Couldn't create movie (status 500)",
    });
    await expect(deleteGenre("genre/1")).rejects.toThrow(
      "Couldn't delete genre (status 500)",
    );
    expect(apiFetchMock.mock.calls[1][0]).toBe("/genres/genre%2F1");
  });
});

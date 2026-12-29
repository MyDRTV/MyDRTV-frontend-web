import { beforeEach, describe, expect, it, vi } from "vitest";
import { refresh } from "next/cache";
import { deleteMovie, updateMovie } from "./movie.service";
import { deleteMovieAction, updateMovieAction } from "./movie.actions";

vi.mock("next/cache", () => ({ refresh: vi.fn() }));
vi.mock("./movie.service", () => ({
  deleteMovie: vi.fn(),
  updateMovie: vi.fn(),
}));

const updateMovieMock = vi.mocked(updateMovie);
const deleteMovieMock = vi.mocked(deleteMovie);
const makeForm = (fields: Record<string, string>) => {
  const form = new FormData();
  for (const [name, value] of Object.entries(fields)) form.set(name, value);
  return form;
};
const validFields = {
  title: "Updated title",
  release_year: "2025",
  description: "Updated description",
  poster_url: "https://example.test/poster.jpg",
  genre: "Drama",
};

describe("movie actions", () => {
  beforeEach(() => vi.resetAllMocks());

  it("validates required fields and year before calling the API", async () => {
    await expect(
      updateMovieAction("movie-1", {}, makeForm({ ...validFields, title: " " })),
    ).resolves.toEqual({ error: "Title, poster URL, and genre are required." });
    await expect(
      updateMovieAction("movie-1", {}, makeForm({ ...validFields, release_year: "20x5" })),
    ).resolves.toEqual({ error: "Enter a valid release year." });
    expect(updateMovieMock).not.toHaveBeenCalled();
  });

  it("normalizes the edit form, updates the movie, and refreshes the page", async () => {
    updateMovieMock.mockResolvedValue({} as never);

    await expect(
      updateMovieAction(
        "movie-1",
        {},
        makeForm({
          ...validFields,
          title: "  Updated title  ",
          description: "  Updated description  ",
        }),
      ),
    ).resolves.toEqual({ success: "Movie updated successfully." });
    expect(updateMovieMock).toHaveBeenCalledWith("movie-1", {
      title: "Updated title",
      release_year: 2025,
      description: "Updated description",
      poster_url: validFields.poster_url,
      genre: "Drama",
    });
    expect(refresh).toHaveBeenCalledOnce();
  });

  it("returns update and delete errors and confirms successful deletion", async () => {
    updateMovieMock.mockRejectedValueOnce(new Error("update failed"));
    deleteMovieMock
      .mockRejectedValueOnce(new Error("delete failed"))
      .mockResolvedValueOnce();

    await expect(
      updateMovieAction("movie-1", {}, makeForm(validFields)),
    ).resolves.toEqual({ error: "update failed" });
    await expect(deleteMovieAction("movie-1")).resolves.toEqual({
      error: "delete failed",
    });
    await expect(deleteMovieAction("movie-1")).resolves.toEqual({
      success: "Movie deleted successfully.",
    });
    expect(refresh).toHaveBeenCalledOnce();
  });
});

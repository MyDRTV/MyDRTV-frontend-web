import { expect, test, type APIRequestContext } from "@playwright/test";

const apiURL =
  process.env.E2E_API_URL ??
  process.env.API_URL ??
  "http://127.0.0.1:3001";
const adminEmail = process.env.E2E_ADMIN_EMAIL;
const adminPassword = process.env.E2E_ADMIN_PASSWORD;

async function removeCreatedRecords(
  request: APIRequestContext,
  token: string,
  movieTitle: string,
  updatedTitle: string,
  genreName: string,
) {
  const headers = { Authorization: `Bearer ${token}` };
  for (const title of [movieTitle, updatedTitle]) {
    const moviesResponse = await request.get(
      `${apiURL}/movies/search-by-title/${encodeURIComponent(title)}`,
      { headers },
    );
    if (moviesResponse.ok()) {
      const movies: Array<{ movie_pk: string; movie_title: string }> =
        await moviesResponse.json();
      for (const movie of movies.filter((item) => item.movie_title === title)) {
        const deleted = await request.delete(`${apiURL}/movies/${movie.movie_pk}`, {
          headers,
        });
        expect(deleted.status()).toBe(204);
      }
    } else {
      expect(moviesResponse.status()).toBe(404);
    }
  }

  const genresResponse = await request.get(`${apiURL}/genres`, { headers });
  expect(genresResponse.ok()).toBeTruthy();
  const genres: Array<{ genre_pk: string; genre_name: string }> =
    await genresResponse.json();
  for (const genre of genres.filter((item) => item.genre_name === genreName)) {
    const deleted = await request.delete(`${apiURL}/genres/${genre.genre_pk}`, {
      headers,
    });
    expect(deleted.status()).toBe(204);
  }
}

test("admin can log in, manage a movie and genre, and log out", async ({
  page,
  request,
}) => {
  if (!adminEmail || !adminPassword) {
    throw new Error("Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD for the Docker test database");
  }

  const unique = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const genreName = `E2E genre ${unique}`;
  const movieTitle = `E2E movie ${unique}`;
  const updatedTitle = `E2E updated movie ${unique}`;
  let token: string | undefined;

  try {
    await page.goto("/auth");
    await page.getByPlaceholder("Email").fill(adminEmail);
    await page.getByPlaceholder("Password").fill(adminPassword);
    await page.getByRole("button", { name: "Login" }).click();
    await expect(page).toHaveURL("/");
    await expect(page.getByRole("heading", { name: "Home" })).toBeVisible();
    await expect(page.getByText(adminEmail, { exact: true })).toBeVisible();
    token = (await page.context().cookies()).find((cookie) => cookie.name === "access_token")?.value;
    expect(token).toBeTruthy();

    await page.getByRole("link", { name: "Movies" }).click();
    await expect(page.getByRole("heading", { name: "All movies" })).toBeVisible();
    await page.getByRole("textbox", { name: "Search movies" }).fill("a title that cannot exist");
    await expect(page.getByText("No movies found.")).toBeVisible();
    await page.getByLabel("Clear search and show all movies").click();

    await page.getByRole("link", { name: "Create new movie" }).click();
    await page.getByPlaceholder("Poster URL").fill("https://example.test/e2e-poster.jpg");
    await page.getByPlaceholder("Title").fill(movieTitle);
    await page.getByPlaceholder("Release year").fill("2025");
    await page.getByRole("combobox", { name: "Genre" }).click();
    await page.getByText("New genre", { exact: true }).click();
    await page.getByPlaceholder("New genre").fill(genreName);
    await page.getByPlaceholder("Description").fill("Movie created by the frontend e2e test.");
    await page.getByRole("button", { name: "Create movie" }).click();
    await expect(page.getByRole("status")).toHaveText("Movie created successfully");

    await page.getByRole("link", { name: "Movies" }).click();
    await page.getByRole("link", { name: genreName, exact: true }).click();
    await expect(page.getByRole("heading", { name: movieTitle })).toBeVisible();
    await page.getByRole("textbox", { name: "Search movies" }).fill(movieTitle);
    await expect(page).toHaveURL(new RegExp(`search=${encodeURIComponent(movieTitle)}`));
    await page.getByRole("link", { name: new RegExp(movieTitle) }).click();
    await expect(page.getByRole("heading", { name: movieTitle })).toBeVisible();
    await expect(page.getByText("Movie created by the frontend e2e test.")).toBeVisible();

    await page.getByRole("link", { name: "Movies" }).click();
    await page.getByRole("textbox", { name: "Search movies" }).fill(movieTitle);
    await page.getByRole("button", { name: `Edit ${movieTitle}` }).click();
    await page.getByLabel("Title", { exact: true }).fill(updatedTitle);
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByRole("dialog")).toBeHidden();

    await page.getByRole("textbox", { name: "Search movies" }).fill(updatedTitle);
    await page.getByRole("button", { name: `Edit ${updatedTitle}` }).click();
    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Delete movie" }).click();
    await expect(page.getByRole("dialog")).toBeHidden();

    await page.getByRole("link", { name: "Create new movie" }).click();
    await page.getByRole("combobox", { name: "Genre" }).click();
    await page.getByRole("button", { name: `Delete genre ${genreName}` }).click();
    await expect(page.getByRole("dialog", { name: "Delete genre?" })).toBeVisible();
    await page.getByRole("button", { name: "Yes, delete" }).click();
    await expect(page.getByRole("dialog")).toBeHidden();

    await page.getByRole("button", { name: "Log out" }).click();
    await expect(page).toHaveURL(/\/auth$/);
    await expect(page.getByRole("heading", { name: "Login" })).toBeVisible();
  } finally {
    if (token) {
      await removeCreatedRecords(request, token, movieTitle, updatedTitle, genreName);
    }
  }
});


import Link from "next/link";
import {getMovies, getGenres, filterMovieByGenre, searchMovieByTitle} from "@/features/movies/services/movieService";

// Viser alle film, filtrerer efter genre eller søger efter titel
export default async function MovieList({searchParams}: {searchParams: Promise<{ genre?: string; search?: string }>;}) {
  const { genre: selectedGenre, search: searchQuery } = await searchParams;

  // Hent film afhængigt af søgning eller valgt genre
  const [movies, genres] = await Promise.all([
    searchQuery?.trim() ? searchMovieByTitle(searchQuery.trim()) : selectedGenre ? filterMovieByGenre(selectedGenre) : getMovies(),
    getGenres(),
  ]);

  return (
    <div className="flex flex-col gap-8 md:flex-row md:gap-12">

      {/*===================================================================
                          VENSTRE KOLONNE MED GENRE
      ====================================================================*/}
      <div className="md:w-200">
        <h1>All movies</h1>

        <ul className="mt-8 flex flex-row flex-wrap gap-x-4 gap-y-2 md:flex-col md:gap-2">
          <li>
            <Link
              href="/movies"
              className={`transition-opacity hover:opacity-100 ${ selectedGenre || searchQuery ? "opacity-60" : "" }`}>
              All genres
            </Link>
          </li>

          {genres.map((genre) => (
            <li key={genre.genre_pk}>
              <Link
                href={`/movies?genre=${encodeURIComponent(genre.genre_name)}`}
                className={`transition-opacity hover:opacity-100 ${
                  genre.genre_name === selectedGenre ? "" : "opacity-60"
                }`}
              >
                {genre.genre_name}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/*===================================================================
                            HØJRE KOLONNE MED FILM
      ====================================================================*/}
      <div className="flex-1">

        {/* Søgefelt */}
        <form action="/movies" method="GET" className="mb-8 flex gap-2">
          <input
            type="text"
            name="search"
            placeholder="Search movies..."
            defaultValue={searchQuery || ""}
            className="w-full rounded-lg border border-gray-400 px-4 py-2"
          />

          <button
            type="submit"
            className="rounded-lg border border-gray-400 px-5 py-2"
          >
            Search
          </button>
        </form>

        {/* Nulstil søgning */}
        {searchQuery && (
          <div className="mb-6">
            <p className="mb-2 opacity-60">
              Search results for: "{searchQuery}"
            </p>

            <Link href="/movies" className="underline">
              Clear search
            </Link>
          </div>
        )}

        {/* Filmoversigt */}
        {movies.length > 0 ? (
          <ul className="grid auto-rows-fr grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {movies.map((movie) => (
              <li key={movie.movie_pk}>
                <Link
                  href={`/movies/${movie.movie_pk}`}
                  className="flex h-full flex-col overflow-hidden rounded-lg border border-gray-400"
                >
                  <img
                    src={movie.movie_poster_url}
                    alt={movie.movie_title}
                    className="aspect-2/3 w-full object-cover"
                  />

                  <div className="flex flex-col gap-1 p-3">
                    <p className="opacity-60">
                      {movie.genres.map((genre) => genre.genre_name).join(", ")}
                    </p>
                    <h3>{movie.movie_title}</h3>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="opacity-60"> No movies found.</p>
        )}
      </div>
    </div>
  );
}

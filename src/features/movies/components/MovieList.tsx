
import Link from "next/link";
import { getMovies, getGenres, filterMovieByGenre, searchMovieByTitle,} from "@/features/movies/services/movieService";
import MovieSearch from "@/features/movies/components/MovieSearch";

// Viser alle film, filtrerer efter genre eller søger efter titel
export default async function MovieList({searchParams}: {searchParams: Promise<{ genre?: string; search?: string }>;}) {
  const { genre: selectedGenre, search: searchQuery } = await searchParams;

  // Hent film afhængigt af søgning eller valgt genre
  const [movies, genres] = await Promise.all([
    searchQuery?.trim() ? searchMovieByTitle(searchQuery.trim()) : selectedGenre ? filterMovieByGenre(selectedGenre) : getMovies(),
    getGenres(),
  ]);

  // obs: søgefelt initialiseres i MovieSearch.tsx så dette komponent kan forblive server-side rendered,
  // selvom søgefeltet er client-side rendered.

  return (
    <section aria-labelledby="movies-heading" className="flex flex-col gap-8 md:flex-row md:gap-12">

      <div className="md:w-64 md:shrink-0">
        <h1 id="movies-heading">All movies</h1>

        <aside aria-label="Search and movie filters">

          {/* hent søgefelt */}
          <MovieSearch initialQuery={searchQuery || ""} />

          <nav aria-label="Filter by genre">
            <ul className="mt-8 flex flex-row flex-wrap gap-x-4 gap-y-2 md:flex-col md:gap-2">
              <li>
                <Link href="/movies" aria-current={!selectedGenre && !searchQuery ? "page" : undefined} className={`transition-opacity hover:opacity-100 ${selectedGenre || searchQuery ? "opacity-60" : ""}`}>
                  All genres
                </Link>
              </li>

              {genres.map((genre) => (
                <li key={genre.genre_pk}>
                  <Link
                    href={`/movies?genre=${encodeURIComponent(genre.genre_name)}`}
                    aria-current={genre.genre_name === selectedGenre ? "page" : undefined}
                    className={`transition-opacity hover:opacity-100 ${ genre.genre_name === selectedGenre ? "" : "opacity-60"}`}
                    >{genre.genre_name}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
      </div>

      <div className="flex-1">
        {movies.length > 0 ? (
          <ul className="grid auto-rows-fr grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {movies.map((movie) => (
              <li key={movie.movie_pk}>
                <article>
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
                      <p className="opacity-60">{movie.genres.map((genre) => genre.genre_name).join(", ")}</p>
                      <h2>{movie.movie_title}</h2>
                    </div>
                  </Link>
                </article>
              </li>
            ))}
          </ul>
        ) : (
          <p className="flex min-h-64 w-full items-center justify-center text-center opacity-60"> Ingen film fundet </p>
        )}
      </div>
    </section>
  );
}

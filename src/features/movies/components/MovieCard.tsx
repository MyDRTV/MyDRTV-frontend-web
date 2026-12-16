import Link from "next/link";
import { FaStar } from "react-icons/fa";
import EditMovie from "@/features/movies/components/EditMovie";
import type { Genre, Movie } from "@/features/movies/types/movie.types";

export default function MovieCard({
  movie,
  genres,
}: {
  movie: Movie;
  genres: Genre[];
}) {
  return (
    <article className="relative">
      <EditMovie movie={movie} genres={genres} />

      <Link href={`/movies/${movie.movie_pk}`}
      className="flex h-full flex-col overflow-hidden rounded-lg border border-gray-400">

        <img
          src={movie.movie_poster_url}
          alt={movie.movie_title}
          className="aspect-2/3 w-full object-cover"/>

        <div className="flex flex-col gap-1 p-3">

          <p className="opacity-60">{movie.genres.map((genre) => genre.genre_name).join(", ")}</p>

          <h2>{movie.movie_title}</h2>

          {/* Average rating. Vises ikke, hvis backend ikke har sendt en rating med. */}
          {movie.averageRating !== undefined &&
            (movie.averageRating !== null ? (
              <p className="flex items-center gap-1">
                <FaStar aria-hidden="true" className="text-[#F5B544]" />
                <span className="sr-only">Average rating:</span>
                {movie.averageRating.toFixed(1)}
              </p>
            ) : (
              <p className="opacity-60">No rating</p>
            ))}

        </div>
      </Link>
    </article>
  );
}

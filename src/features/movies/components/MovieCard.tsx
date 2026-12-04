import Link from "next/link";
import type { Movie } from "@/features/movies/types/movie.types";

export default function MovieCard({ movie }: { movie: Movie }) {
  return (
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
          <p className="opacity-60">
            {movie.genres.map((genre) => genre.genre_name).join(", ")}
          </p>
          <h2>{movie.movie_title}</h2>
        </div>
      </Link>
    </article>
  );
}

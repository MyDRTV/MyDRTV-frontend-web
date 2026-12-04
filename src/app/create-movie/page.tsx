import { Suspense } from "react";
import CreateMovie from "@/features/create-movie/components/CreateMovie";
import { getGenres } from "@/features/movies/services/movie.service";

export default function CreateMoviePage() {
  // Suspense skal ligge her på siden: den i layout.tsx dækker ikke klik mellem sider.
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <CreateMovieWithGenres />
    </Suspense>
  );
}

// CreateMovie er en klientkomponent, så genrerne hentes her på serveren og sendes med som prop
async function CreateMovieWithGenres() {
  const genres = await getGenres();
  return <CreateMovie genres={genres} />;
}

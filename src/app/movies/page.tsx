import { Suspense } from "react";
import MovieList from "@/features/movies/components/MovieList";

export default function MoviesPage({ searchParams }: { searchParams: Promise<{ genre?: string }> }) {
  // Suspense skal ligge her på siden: den i layout.tsx dækker ikke klik mellem sider.
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <MovieList searchParams={searchParams} />
    </Suspense>
  );
}

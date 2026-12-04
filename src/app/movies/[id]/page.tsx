import { Suspense } from "react";
import MovieDetails from "@/features/movies/components/MovieDetails";

export default function MoviePage({ params }: { params: Promise<{ id: string }> }) {
  // Suspense skal ligge her på siden: den i layout.tsx dækker ikke klik mellem sider.
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <MovieDetails params={params} />
    </Suspense>
  );
}

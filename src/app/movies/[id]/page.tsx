import { Suspense } from "react";
import MovieSingle from "@/features/movies/components/MovieSingle";

export default function MoviePage({ params }: { params: Promise<{ id: string }> }) {
  // Suspense skal ligge her på siden: den i layout.tsx dækker ikke klik mellem sider.
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <MovieSingle params={params} />
    </Suspense>
  );
}

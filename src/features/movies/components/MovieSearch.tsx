"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FiSearch, FiX } from "react-icons/fi";

export default function MovieSearch({ initialQuery }: { initialQuery: string }) {

  // client-side state for søgefeltet, som opdateres, når brugeren skriver i feltet.
  // det sker da router.replace() ikke opdaterer komponenten, når query string ændres.
  // i stedet kan den opdateres via useEffect, som lytter til urlQuery (som opdateres, når brugeren navigerer med browserens frem/tilbage knapper).
  // timeoutRef bruges til at delaye søgningen, så den kun sker, når brugeren har stoppet med at skrive i 300ms.
  // timeoutRef bruges også til at rydde timeout, når komponenten unmountes, så der ikke sker en navigation, når komponenten ikke længere er mounted.
  // Next.Js genindlæser filmoversigten og severen æaver fetch-requesten.
  // på den måde undgår vi at sende et fetch-request for hver tast, brugeren trykker på, men gør søgningen hurtigere og mere brugervenlig.

  const router = useRouter();
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get("search") ?? "";
  const [query, setQuery] = useState(initialQuery);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // urlQuery opdateres, når brugeren navigerer med browserens frem/tilbage knapper.
  // Vi skal derfor opdatere query state, når urlQuery ændres.
  useEffect(() => {
    setQuery(urlQuery);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, [urlQuery]);

  // Rydder timeout, når komponenten unmountes
  useEffect(() => () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);},
    [],
  );

  // Navigerer til /movies med søgeparameteren, hvis der er en søgning,
  // ellers navigerer til /movies uden søgeparameter.
  function navigateToSearch(value: string) {
    const search = value.trim();
    router.replace(
      search ? `/movies?search=${encodeURIComponent(search)}` : "/movies",
      { scroll: false },
    );
  }

  // Opdaterer query state og navigerer til /movies
  // med søgeparameteren efter 300ms, så søgningen sker efter brugeren har stoppet med at skrive.
  function handleChange(value: string) {
    setQuery(value);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    timeoutRef.current = setTimeout(() => {
      timeoutRef.current = null;
      navigateToSearch(value);
    }, 300);
  }

  // Navigerer til /movies med søgeparameteren, hvis der er en søgning,
  // ellers navigerer til /movies uden søgeparameter.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    navigateToSearch(query);
  }

  // Rydder søgefeltet og navigerer til /movies uden søgeparameter.
  function clearSearch() {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setQuery("");
    router.replace("/movies", { scroll: false });
  }

  return (
    <form action="/movies" method="GET" role="search" onSubmit={handleSubmit} className="mb-8 flex gap-2">

      <label htmlFor="movie-search" className="sr-only">Search movies</label>

      <div className="relative min-w-0 flex-1">
        <input
          id="movie-search"
          type="text"
          name="search"
          placeholder="Search movies..."
          value={query}
          onChange={(event) => handleChange(event.currentTarget.value)}
          className={`w-full rounded-lg border border-gray-400 px-4 py-2 ${query ? "pr-10" : ""}`}/>

          {query && (
          <button
            type="button"
            onClick={clearSearch}
            aria-label="Clear search and show all movies"
            className="absolute inset-y-0 right-0 flex items-center px-3 opacity-60 transition-opacity hover:opacity-100">

            <FiX aria-hidden="true" size={18} />

          </button>
        )}
      </div>

      <button
        type="submit"
        aria-label="Search movies"
        className="flex shrink-0 items-center justify-center rounded-lg border border-gray-400 px-3 transition-colors hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600">
        <FiSearch aria-hidden="true" size={18} />
      </button>
    </form>
  );
}

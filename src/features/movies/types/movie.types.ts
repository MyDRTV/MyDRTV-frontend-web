export type Genre = {
  genre_pk: string;
  genre_name: string;
};

export type Movie = {
  movie_pk: string;
  movie_title: string;
  movie_release_year: string;
  movie_description: string;
  movie_poster_url: string;
  genres: Genre[];

  // Gennemsnitlig rating fra backend. Null betyder, at filmen endnu ikke har ratings.
  averageRating?: number | null;
};

// Svar fra backend, når film sendes i sider.
export type PaginatedMovies = {
  data: Movie[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type UpdateMovieInput = {
  title: string;
  release_year: number;
  description: string;
  poster_url: string;
  genre: string;
};

export type UpdateMovieState = {
  error?: string;
  success?: string;
};

export type EditMovieProps = {
  movie: Movie;
  genres: Genre[];
};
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
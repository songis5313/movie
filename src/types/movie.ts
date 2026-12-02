export type PageId = 'home' | 'explore' | 'collection' | 'ranking' | 'stats';

export type WatchStatus = 'watched' | 'watchlist';

export type EmotionTag =
  | '감동'
  | '여운'
  | '힐링'
  | '긴장감'
  | '설렘'
  | '웃음'
  | '충격'
  | '몰입감';

export const EMOTION_TAGS: EmotionTag[] = [
  '감동',
  '여운',
  '힐링',
  '긴장감',
  '설렘',
  '웃음',
  '충격',
  '몰입감',
];

export interface Genre {
  id: number;
  name: string;
}

export interface Movie {
  id: number;
  title: string;
  original_title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  popularity: number;
  genre_ids: number[];
  isDemo?: boolean;
}

export interface MovieDetail extends Movie {
  genres: Genre[];
  runtime?: number;
  tagline?: string;
}

export interface UserMovieRecord {
  movieId: number;
  title: string;
  originalTitle: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseDate: string;
  overview: string;
  tmdbRating: number;
  genreIds: number[];
  genres: string[];
  status: WatchStatus;
  personalRating: number | null; // 0 ~ 10 (0.5 단위), 감상 완료 시 필수
  rewatchScore: number; // 1 ~ 5
  emotionTags: EmotionTag[];
  review: string;
  createdAt: string;
  updatedAt: string;
  isDemo?: boolean;
}

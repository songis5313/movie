import { DEMO_GENRES, DEMO_MOVIES, getDemoMovieDetail } from '../data/demoMovies';
import type { Genre, Movie, MovieDetail } from '../types/movie';

const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';

export function getPosterUrl(posterPath: string | null): string | null {
  if (!posterPath) return null;
  return `${TMDB_IMAGE_BASE}/w500${posterPath}`;
}

export function getBackdropUrl(backdropPath: string | null): string | null {
  if (!backdropPath) return null;
  return `${TMDB_IMAGE_BASE}/w1280${backdropPath}`;
}

export interface ApiListResult<T> {
  data: T;
  isDemo: boolean;
  notice: string | null;
}

async function fetchProxy<T>(params: Record<string, string>): Promise<{ ok: true; data: T } | { ok: false; code: string; message: string }> {
  const qs = new URLSearchParams(params).toString();
  try {
    const res = await fetch(`/api/tmdb?${qs}`);
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return {
        ok: false,
        code: 'PROXY_UNAVAILABLE',
        message: 'Netlify Functions 서버에 연결할 수 없어 예시 데이터를 표시합니다.',
      };
    }
    const json = await res.json();
    if (!res.ok) {
      return {
        ok: false,
        code: json?.error || 'API_ERROR',
        message: json?.message || '영화 정보를 불러오지 못했습니다.',
      };
    }
    return { ok: true, data: json as T };
  } catch {
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      message: '네트워크 연결이 원활하지 않아 예시 데이터를 표시합니다.',
    };
  }
}

export async function fetchPopularMovies(page = 1): Promise<ApiListResult<Movie[]>> {
  const res = await fetchProxy<{ results: Movie[] }>({
    action: 'popular',
    page: String(page),
  });

  if (!res.ok) {
    const notice =
      res.code === 'TMDB_API_KEY_MISSING'
        ? 'TMDB API 키가 아직 설정되지 않아 예시 데이터로 동작 중입니다.'
        : res.message;
    return {
      data: DEMO_MOVIES,
      isDemo: true,
      notice,
    };
  }

  return {
    data: (res.data.results || []).map((m) => ({ ...m, isDemo: false })),
    isDemo: false,
    notice: null,
  };
}

export async function searchMovies(query: string, page = 1): Promise<ApiListResult<Movie[]>> {
  const trimmed = query.trim();
  if (!trimmed) {
    return { data: [], isDemo: false, notice: null };
  }

  const res = await fetchProxy<{ results: Movie[] }>({
    action: 'search',
    query: trimmed,
    page: String(page),
  });

  if (!res.ok) {
    const lowered = trimmed.toLowerCase();
    const filteredDemo = DEMO_MOVIES.filter(
      (m) =>
        m.title.toLowerCase().includes(lowered) ||
        m.original_title.toLowerCase().includes(lowered)
    );
    return {
      data: filteredDemo,
      isDemo: true,
      notice:
        res.code === 'TMDB_API_KEY_MISSING'
          ? 'TMDB API 키가 설정되지 않아 예시 데이터에서 검색했습니다.'
          : `${res.message} (예시 데이터 검색 결과)`,
    };
  }

  return {
    data: (res.data.results || []).map((m) => ({ ...m, isDemo: false })),
    isDemo: false,
    notice: null,
  };
}

export async function fetchMovieDetail(movie: Movie): Promise<{
  detail: MovieDetail;
  isDemo: boolean;
  error: string | null;
}> {
  if (movie.isDemo) {
    const demoDetail = getDemoMovieDetail(movie.id);
    if (demoDetail) {
      return { detail: demoDetail, isDemo: true, error: null };
    }
  }

  const res = await fetchProxy<MovieDetail>({
    action: 'detail',
    id: String(movie.id),
  });

  if (!res.ok) {
    const fallbackGenres = movie.genre_ids
      .map((gid) => DEMO_GENRES.find((g) => g.id === gid))
      .filter((g): g is Genre => Boolean(g));
    return {
      detail: {
        ...movie,
        genres: fallbackGenres,
      },
      isDemo: Boolean(movie.isDemo),
      error: res.message,
    };
  }

  return {
    detail: { ...res.data, isDemo: false },
    isDemo: false,
    error: null,
  };
}

export async function fetchGenres(): Promise<ApiListResult<Genre[]>> {
  const res = await fetchProxy<{ genres: Genre[] }>({ action: 'genre' });
  if (!res.ok) {
    return {
      data: DEMO_GENRES,
      isDemo: true,
      notice: null,
    };
  }
  return {
    data: res.data.genres || DEMO_GENRES,
    isDemo: false,
    notice: null,
  };
}

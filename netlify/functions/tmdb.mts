const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

type AllowedAction = 'popular' | 'search' | 'detail' | 'genre';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': status === 200 ? 'public, max-age=300' : 'no-store',
    },
  });
}

function buildTmdbUrl(action: AllowedAction, url: URL): string | null {
  const params = new URLSearchParams({
    language: 'ko-KR',
    include_adult: 'false',
  });

  if (action === 'popular') {
    const rawPage = url.searchParams.get('page') ?? '1';
    const page = /^\d+$/.test(rawPage) ? Math.min(Math.max(Number(rawPage), 1), 20) : 1;
    params.set('region', 'KR');
    params.set('page', String(page));
    return `${TMDB_BASE_URL}/movie/popular?${params.toString()}`;
  }

  if (action === 'search') {
    const query = (url.searchParams.get('query') ?? '').trim();
    if (!query || query.length > 100) {
      return null;
    }
    const rawPage = url.searchParams.get('page') ?? '1';
    const page = /^\d+$/.test(rawPage) ? Math.min(Math.max(Number(rawPage), 1), 20) : 1;
    params.set('query', query);
    params.set('page', String(page));
    return `${TMDB_BASE_URL}/search/movie?${params.toString()}`;
  }

  if (action === 'detail') {
    const movieId = (url.searchParams.get('id') ?? '').trim();
    if (!/^\d+$/.test(movieId)) {
      return null;
    }
    return `${TMDB_BASE_URL}/movie/${movieId}?language=ko-KR`;
  }

  if (action === 'genre') {
    return `${TMDB_BASE_URL}/genre/movie/list?language=ko-KR`;
  }

  return null;
}

export default async (req: Request): Promise<Response> => {
  if (req.method !== 'GET') {
    return jsonResponse({ error: 'METHOD_NOT_ALLOWED', message: 'GET 요청만 허용됩니다.' }, 405);
  }

  const apiKey = process.env.TMDB_API_KEY?.trim();
  if (!apiKey || apiKey === 'your_tmdb_api_key_here') {
    return jsonResponse(
      { error: 'TMDB_API_KEY_MISSING', message: '서버에 TMDB_API_KEY가 설정되지 않았습니다.' },
      503
    );
  }

  const requestUrl = new URL(req.url);
  const action = requestUrl.searchParams.get('action') as AllowedAction | null;
  if (!action || !['popular', 'search', 'detail', 'genre'].includes(action)) {
    return jsonResponse(
      { error: 'INVALID_ACTION', message: '허용되지 않은 API 요청입니다.' },
      400
    );
  }

  const targetUrl = buildTmdbUrl(action, requestUrl);
  if (!targetUrl) {
    return jsonResponse(
      { error: 'INVALID_PARAMS', message: '요청 파라미터가 올바르지 않습니다.' },
      400
    );
  }

  try {
    const isBearerToken = apiKey.startsWith('eyJ');
    const finalUrl = isBearerToken
      ? targetUrl
      : `${targetUrl}${targetUrl.includes('?') ? '&' : '?'}api_key=${encodeURIComponent(apiKey)}`;

    const tmdbRes = await fetch(finalUrl, {
      headers: {
        Accept: 'application/json',
        ...(isBearerToken ? { Authorization: `Bearer ${apiKey}` } : {}),
      },
    });

    const data = await tmdbRes.json();
    if (!tmdbRes.ok) {
      return jsonResponse(
        {
          error: 'TMDB_UPSTREAM_ERROR',
          status: tmdbRes.status,
          message: data?.status_message || 'TMDB API 응답 오류가 발생했습니다.',
        },
        tmdbRes.status
      );
    }

    return jsonResponse(data, 200);
  } catch {
    return jsonResponse(
      { error: 'NETWORK_ERROR', message: 'TMDB 서버와 통신할 수 없습니다.' },
      502
    );
  }
};

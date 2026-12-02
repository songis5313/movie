import { useMemo } from 'react';
import { BarChart3, Compass, Film, Heart, Repeat, Star, Trophy } from 'lucide-react';
import type { Movie, PageId, UserMovieRecord } from '../types/movie';
import { getPosterUrl } from '../services/tmdb';
import { getRankedMovies } from '../utils/storage';
import './StatsPage.css';

interface StatsPageProps {
  collection: UserMovieRecord[];
  onSelectMovie: (movie: Movie) => void;
  onNavigate: (page: PageId) => void;
}

function recordToMovie(rec: UserMovieRecord): Movie {
  return {
    id: rec.movieId,
    title: rec.title,
    original_title: rec.originalTitle,
    overview: rec.overview,
    poster_path: rec.posterPath,
    backdrop_path: rec.backdropPath,
    release_date: rec.releaseDate,
    vote_average: rec.tmdbRating,
    popularity: 0,
    genre_ids: rec.genreIds,
    isDemo: rec.isDemo,
  };
}

export function StatsPage({
  collection,
  onSelectMovie,
  onNavigate,
}: StatsPageProps) {
  const watchedRecords = useMemo(
    () => collection.filter((r) => r.status === 'watched' && r.personalRating !== null),
    [collection]
  );

  const stats = useMemo(() => {
    if (watchedRecords.length === 0) return null;

    const totalWatched = watchedRecords.length;
    const sumRating = watchedRecords.reduce((acc, r) => acc + (r.personalRating ?? 0), 0);
    const avgRating = sumRating / totalWatched;

    const ranked = getRankedMovies(watchedRecords);
    const highestMovie = ranked[0];

    const genreCounts = new Map<string, number>();
    const emotionCounts = new Map<string, number>();

    for (const rec of watchedRecords) {
      for (const g of rec.genres) {
        genreCounts.set(g, (genreCounts.get(g) ?? 0) + 1);
      }
      for (const tag of rec.emotionTags) {
        emotionCounts.set(tag, (emotionCounts.get(tag) ?? 0) + 1);
      }
    }

    const sortedGenres = Array.from(genreCounts.entries()).sort((a, b) => b[1] - a[1]);
    const sortedEmotions = Array.from(emotionCounts.entries()).sort((a, b) => b[1] - a[1]);

    const topRewatch = [...watchedRecords]
      .sort((a, b) => {
        if (b.rewatchScore !== a.rewatchScore) return b.rewatchScore - a.rewatchScore;
        return (b.personalRating ?? 0) - (a.personalRating ?? 0);
      })
      .slice(0, 5);

    return {
      totalWatched,
      avgRating,
      highestMovie,
      topGenre: sortedGenres[0] ?? null,
      genreBreakdown: sortedGenres.slice(0, 5),
      topEmotion: sortedEmotions[0] ?? null,
      emotionBreakdown: sortedEmotions.slice(0, 6),
      topRewatch,
    };
  }, [watchedRecords]);

  if (!stats) {
    return (
      <div className="stats-page">
        <div className="section-header">
          <div className="section-title-group">
            <span className="section-eyebrow">TASTE ANALYTICS</span>
            <h1 className="section-title">
              <BarChart3 size={24} color="var(--gold)" />
              나의 취향 통계
            </h1>
          </div>
        </div>

        <div className="empty-state">
          <div className="empty-state-icon">
            <BarChart3 size={26} />
          </div>
          <h3>통계를 계산할 감상 기록이 아직 없습니다</h3>
          <p>
            영화를 ‘감상 완료’로 등록하고 평점과 감정 태그를 남기면, 나만의 취향 분석 리포트가 자동으로 생성됩니다.
          </p>
          <button
            type="button"
            className="btn-primary"
            onClick={() => onNavigate('explore')}
          >
            <Compass size={17} />
            <span>영화 탐색하러 가기</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="stats-page">
      <div className="section-header">
        <div className="section-title-group">
          <span className="section-eyebrow">TASTE ANALYTICS</span>
          <h1 className="section-title">
            <BarChart3 size={24} color="var(--gold)" />
            나의 취향 통계
          </h1>
          <p className="section-subtitle">
            내가 직접 기록한 {stats.totalWatched}편의 영화를 바탕으로 분석한 개인 취향 대시보드입니다.
          </p>
        </div>
      </div>

      {/* 핵심 지표 4개 */}
      <div className="stats-kpi-grid">
        <div className="kpi-card">
          <span className="kpi-label">
            <Film size={16} color="var(--gold)" />
            총 감상 영화 수
          </span>
          <strong className="kpi-value">{stats.totalWatched}편</strong>
          <span className="kpi-sub">
            보고 싶은 영화 {collection.length - stats.totalWatched}편 별도
          </span>
        </div>

        <div className="kpi-card">
          <span className="kpi-label">
            <Star size={16} color="var(--gold)" fill="var(--gold)" />
            전체 평균 개인 평점
          </span>
          <strong className="kpi-value">{stats.avgRating.toFixed(2)}점</strong>
          <span className="kpi-sub">10점 만점 기준</span>
        </div>

        <div className="kpi-card">
          <span className="kpi-label">
            <Trophy size={16} color="var(--gold)" />
            가장 많이 평가한 장르
          </span>
          <strong className="kpi-value">
            {stats.topGenre ? stats.topGenre[0] : '미등록'}
          </strong>
          <span className="kpi-sub">
            {stats.topGenre ? `${stats.topGenre[1]}편 감상` : '장르 정보 없음'}
          </span>
        </div>

        <div className="kpi-card">
          <span className="kpi-label">
            <Heart size={16} color="var(--gold)" />
            최다 선택 감정 태그
          </span>
          <strong className="kpi-value">
            {stats.topEmotion ? `#${stats.topEmotion[0]}` : '미선택'}
          </strong>
          <span className="kpi-sub">
            {stats.topEmotion ? `${stats.topEmotion[1]}회 선택` : '감정 태그를 추가해보세요'}
          </span>
        </div>
      </div>

      {/* 최고 평점 영화 & 분포 */}
      <div className="stats-detail-grid">
        <section className="stats-panel">
          <h2 className="panel-title">
            <Trophy size={18} color="var(--gold)" />
            가장 높은 평가를 받은 영화
          </h2>
          <div
            className="spotlight-movie"
            onClick={() => onSelectMovie(recordToMovie(stats.highestMovie))}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectMovie(recordToMovie(stats.highestMovie));
              }
            }}
          >
            <div className="spotlight-poster">
              {getPosterUrl(stats.highestMovie.posterPath) ? (
                <img
                  src={getPosterUrl(stats.highestMovie.posterPath)!}
                  alt={stats.highestMovie.title}
                />
              ) : (
                <div className="spotlight-fallback">
                  <Film size={24} />
                </div>
              )}
            </div>
            <div className="spotlight-info">
              <span className="spotlight-badge">MY NO.1</span>
              <h3>{stats.highestMovie.title}</h3>
              <p className="spotlight-score">
                내 평점 <strong>{stats.highestMovie.personalRating?.toFixed(1)}</strong> / 10 ·
                재관람 {stats.highestMovie.rewatchScore}/5
              </p>
              {stats.highestMovie.review && (
                <p className="spotlight-quote">“{stats.highestMovie.review}”</p>
              )}
            </div>
          </div>
        </section>

        <section className="stats-panel">
          <h2 className="panel-title">선호 장르 & 감정 분포</h2>
          <div className="bars-group">
            {stats.genreBreakdown.map(([genre, count]) => {
              const pct = Math.round((count / stats.totalWatched) * 100);
              return (
                <div key={genre} className="bar-row">
                  <div className="bar-meta">
                    <span>{genre}</span>
                    <span>
                      {count}편 ({pct}%)
                    </span>
                  </div>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          {stats.emotionBreakdown.length > 0 && (
            <div className="emotion-stat-pills">
              {stats.emotionBreakdown.map(([tag, count]) => (
                <span key={tag} className="emotion-stat-pill">
                  #{tag} <strong>{count}</strong>
                </span>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* 재관람하고 싶은 영화 TOP 5 */}
      <section className="stats-panel">
        <h2 className="panel-title">
          <Repeat size={18} color="var(--gold)" />
          재관람하고 싶은 영화 TOP 5
        </h2>
        <div className="rewatch-top-list">
          {stats.topRewatch.map((rec, idx) => (
            <div
              key={rec.movieId}
              className="rewatch-item"
              onClick={() => onSelectMovie(recordToMovie(rec))}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectMovie(recordToMovie(rec));
                }
              }}
            >
              <span className="rewatch-rank">{idx + 1}</span>
              <div className="rewatch-main">
                <strong>{rec.title}</strong>
                <span>내 평점 {rec.personalRating?.toFixed(1)}점</span>
              </div>
              <span className="rewatch-badge">재관람 {rec.rewatchScore} / 5</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

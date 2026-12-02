import { ArrowRight, Award, Clock, Compass, Film, Sparkles, Star } from 'lucide-react';
import type { Movie, PageId, UserMovieRecord } from '../types/movie';
import { getBackdropUrl } from '../services/tmdb';
import { getRankedMovies } from '../utils/storage';
import { RankingSlider } from '../components/RankingSlider';
import { MovieCard } from '../components/MovieCard';
import './HomePage.css';

interface HomePageProps {
  collection: UserMovieRecord[];
  popularMovies: Movie[];
  popularLoading: boolean;
  isDemo: boolean;
  demoNotice: string | null;
  onNavigate: (page: PageId) => void;
  onSelectMovie: (movie: Movie) => void;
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

export function HomePage({
  collection,
  popularMovies,
  popularLoading,
  isDemo,
  demoNotice,
  onNavigate,
  onSelectMovie,
}: HomePageProps) {
  const rankedMovies = getRankedMovies(collection);
  const top10Ranked = rankedMovies.slice(0, 10);

  const recentWatched = [...collection]
    .filter((rec) => rec.status === 'watched' && rec.personalRating !== null)
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5);

  const heroBackdrop =
    getBackdropUrl(top10Ranked[0]?.backdropPath ?? popularMovies[0]?.backdrop_path ?? null);

  return (
    <div className="home-page">
      {isDemo && demoNotice && (
        <div className="demo-banner" role="status">
          <span>
            <strong>예시 데이터 모드:</strong> {demoNotice}
          </span>
          <span className="demo-badge">예시 데이터</span>
        </div>
      )}

      {/* ① 메인 배너 */}
      <section className="hero-banner">
        {heroBackdrop && (
          <img
            src={heroBackdrop}
            alt="시네마 배경 이미지"
            className="hero-backdrop-img"
          />
        )}
        <div className="hero-backdrop-overlay" />

        <div className="hero-content">
          <div className="hero-brand-pill">
            <Film size={15} />
            <span>CineSlide · PERSONAL FILM ARCHIVE</span>
          </div>

          <h1 className="hero-headline">
            당신의 영화에는
            <br />
            <span className="hero-highlight">당신만의 순위</span>가 있습니다.
          </h1>

          <p className="hero-subcopy">
            남들의 별점이 아닌, 오직 내가 남긴 평점과 재관람 점수로 완성되는 나만의 영화 랭킹 아카이브.
          </p>

          <div className="hero-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={() => onNavigate('explore')}
            >
              <Compass size={18} />
              <span>영화 탐색하기</span>
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onNavigate('ranking')}
            >
              <Award size={18} />
              <span>MY RANKING 보기</span>
            </button>
          </div>

          <div className="hero-stats-bar">
            <div className="hero-stat-item">
              <span className="hero-stat-label">등록한 영화</span>
              <strong className="hero-stat-value">{collection.length}편</strong>
            </div>
            <div className="hero-stat-divider" />
            <div className="hero-stat-item">
              <span className="hero-stat-label">평가 완료</span>
              <strong className="hero-stat-value">{rankedMovies.length}편</strong>
            </div>
          </div>
        </div>
      </section>

      {/* ② MY TOP RANKING */}
      <section className="home-section">
        <div className="section-header">
          <div className="section-title-group">
            <span className="section-eyebrow">MY TOP RANKING</span>
            <h2 className="section-title">
              <Award size={22} color="var(--gold)" />
              내 취향이 만든 TOP 랭킹
            </h2>
            <p className="section-subtitle">
              내가 직접 매긴 개인 평점 · 재관람 점수 · 최근 평가 순으로 자동 정렬됩니다.
            </p>
          </div>

          {rankedMovies.length > 0 && (
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onNavigate('ranking')}
            >
              <span>전체 랭킹 ({rankedMovies.length}편)</span>
              <ArrowRight size={16} />
            </button>
          )}
        </div>

        {top10Ranked.length > 0 ? (
          <RankingSlider records={top10Ranked} onSelectMovie={onSelectMovie} />
        ) : (
          <div className="empty-state">
            <div className="empty-state-icon">
              <Star size={26} />
            </div>
            <h3>아직 평가한 영화가 없습니다</h3>
            <p>
              영화를 탐색하고 ‘감상 완료’로 개인 평점을 남기면, 이곳에 나만의 TOP 랭킹 슬라이더가 자동으로 채워집니다.
            </p>
            <button
              type="button"
              className="btn-primary"
              onClick={() => onNavigate('explore')}
            >
              <Compass size={17} />
              <span>첫 영화 평가하러 가기</span>
            </button>
          </div>
        )}
      </section>

      {/* ③ 영화 탐색 바로가기 */}
      <section className="home-section">
        <div className="section-header">
          <div className="section-title-group">
            <span className="section-eyebrow">DISCOVER MOVIES</span>
            <h2 className="section-title">
              <Sparkles size={21} color="var(--gold)" />
              지금 인기 있는 영화
            </h2>
            <p className="section-subtitle">
              포스터를 눌러 상세 정보를 확인하고 내 컬렉션과 랭킹에 추가해보세요.
            </p>
          </div>

          <button
            type="button"
            className="btn-secondary"
            onClick={() => onNavigate('explore')}
          >
            <span>영화 탐색 바로가기</span>
            <ArrowRight size={16} />
          </button>
        </div>

        {popularLoading ? (
          <div className="loading-grid">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="skeleton-card" />
            ))}
          </div>
        ) : (
          <div className="horizontal-strip">
            {popularMovies.slice(0, 12).map((movie) => {
              const record = collection.find((r) => r.movieId === movie.id);
              return (
                <div key={movie.id} className="strip-card-item">
                  <MovieCard
                    movie={movie}
                    record={record}
                    onClick={onSelectMovie}
                  />
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ④ 나의 최근 감상 기록 */}
      <section className="home-section">
        <div className="section-header">
          <div className="section-title-group">
            <span className="section-eyebrow">RECENTLY RATED</span>
            <h2 className="section-title">
              <Clock size={21} color="var(--gold)" />
              나의 최근 감상 기록
            </h2>
            <p className="section-subtitle">
              최근에 평점과 한 줄 감상평을 남긴 영화들입니다.
            </p>
          </div>

          {recentWatched.length > 0 && (
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onNavigate('collection')}
            >
              <span>나의 컬렉션 보기</span>
              <ArrowRight size={16} />
            </button>
          )}
        </div>

        {recentWatched.length > 0 ? (
          <div className="recent-grid">
            {recentWatched.map((rec) => (
              <div key={rec.movieId} className="recent-card-wrap">
                <MovieCard
                  movie={recordToMovie(rec)}
                  record={rec}
                  onClick={onSelectMovie}
                />
                {rec.review && (
                  <p className="recent-review-quote">“{rec.review}”</p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state compact">
            <p>최근에 평점을 등록한 영화가 아직 없습니다. 위 인기 영화를 클릭해 첫 기록을 남겨보세요!</p>
          </div>
        )}
      </section>
    </div>
  );
}

import { useState } from 'react';
import { Bookmark, CheckCircle2, Film, Star } from 'lucide-react';
import type { Movie, UserMovieRecord } from '../types/movie';
import { getPosterUrl } from '../services/tmdb';
import './MovieCard.css';

interface MovieCardProps {
  movie: Movie;
  record?: UserMovieRecord;
  rank?: number;
  onClick: (movie: Movie) => void;
  showWatchBadge?: boolean;
}

export function MovieCard({
  movie,
  record,
  rank,
  onClick,
  showWatchBadge = true,
}: MovieCardProps) {
  const [imgError, setImgError] = useState(false);
  const posterUrl = !imgError ? getPosterUrl(movie.poster_path) : null;
  const year = movie.release_date ? movie.release_date.slice(0, 4) : '미정';

  return (
    <article
      className={`movie-card ${rank ? 'has-rank' : ''}`}
      onClick={() => onClick(movie)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick(movie);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`${movie.title} 상세 정보 보기`}
    >
      <div className="poster-frame">
        {posterUrl ? (
          <img
            src={posterUrl}
            alt={`${movie.title} 포스터`}
            className="poster-img"
            loading="lazy"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="poster-fallback">
            <Film size={32} />
            <span className="fallback-title">{movie.title}</span>
            {movie.isDemo && <span className="demo-badge">예시 데이터</span>}
          </div>
        )}

        <div className="poster-overlay" />

        {rank !== undefined && (
          <div className={`rank-badge ${rank <= 3 ? `rank-top-${rank}` : ''}`}>
            {rank}위
          </div>
        )}

        {movie.isDemo && posterUrl && (
          <span className="demo-badge poster-demo-tag">예시 데이터</span>
        )}

        {showWatchBadge && record && (
          <div
            className={`collection-pill ${
              record.status === 'watched' ? 'watched' : 'watchlist'
            }`}
          >
            {record.status === 'watched' ? (
              <>
                <CheckCircle2 size={12} />
                <span>감상 완료</span>
              </>
            ) : (
              <>
                <Bookmark size={12} />
                <span>보고 싶은 영화</span>
              </>
            )}
          </div>
        )}
      </div>

      <div className="movie-card-body">
        <h3 className="movie-card-title" title={movie.title}>
          {movie.title}
        </h3>
        <div className="movie-card-meta">
          <span className="movie-year">{year}</span>
          <div className="rating-chips">
            {record?.personalRating !== null && record?.personalRating !== undefined && (
              <span className="rating-chip personal" title="나의 개인 평점">
                <Star size={12} fill="currentColor" />
                내 평점 {record.personalRating.toFixed(1)}
              </span>
            )}
            <span className="rating-chip tmdb" title="TMDB 공식 평점">
              TMDB {movie.vote_average ? movie.vote_average.toFixed(1) : '-'}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

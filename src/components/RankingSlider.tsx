import { useRef } from 'react';
import { ChevronLeft, ChevronRight, Repeat, Star } from 'lucide-react';
import type { Movie, UserMovieRecord } from '../types/movie';
import { MovieCard } from './MovieCard';
import './RankingSlider.css';

interface RankingSliderProps {
  records: UserMovieRecord[];
  onSelectMovie: (movie: Movie) => void;
  showRewatch?: boolean;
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

export function RankingSlider({
  records,
  onSelectMovie,
  showRewatch = false,
}: RankingSliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollByDirection = (direction: 'left' | 'right') => {
    const track = trackRef.current;
    if (!track) return;
    const step = Math.max(track.clientWidth * 0.78, 260);
    track.scrollBy({
      left: direction === 'left' ? -step : step,
      behavior: 'smooth',
    });
  };

  return (
    <div className="ranking-slider-wrapper">
      <button
        type="button"
        className="slider-arrow slider-arrow-left"
        onClick={() => scrollByDirection('left')}
        aria-label="이전 영화 보기"
      >
        <ChevronLeft size={22} />
      </button>

      <div className="ranking-slider-track" ref={trackRef}>
        {records.map((rec, index) => (
          <div key={rec.movieId} className="ranking-slide-item">
            <MovieCard
              movie={recordToMovie(rec)}
              record={rec}
              rank={index + 1}
              onClick={onSelectMovie}
              showWatchBadge={false}
            />
            <div className="ranking-slide-footer">
              <span className="slide-personal-score">
                <Star size={14} fill="currentColor" />
                <strong>{rec.personalRating?.toFixed(1)}</strong>
                <span className="score-max">/ 10</span>
              </span>
              {showRewatch && (
                <span className="slide-rewatch-score" title="재관람 의향">
                  <Repeat size={13} />
                  재관람 {rec.rewatchScore}/5
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        className="slider-arrow slider-arrow-right"
        onClick={() => scrollByDirection('right')}
        aria-label="다음 영화 보기"
      >
        <ChevronRight size={22} />
      </button>
    </div>
  );
}

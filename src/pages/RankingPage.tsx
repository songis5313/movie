import { useState } from 'react';
import { Award, Compass, Film, Repeat, Sparkles, Star } from 'lucide-react';
import { EMOTION_TAGS } from '../types/movie';
import type { EmotionTag, Movie, PageId, UserMovieRecord } from '../types/movie';
import { getPosterUrl } from '../services/tmdb';
import { getRankedMovies } from '../utils/storage';
import { RankingSlider } from '../components/RankingSlider';
import './RankingPage.css';

interface RankingPageProps {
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

export function RankingPage({
  collection,
  onSelectMovie,
  onNavigate,
}: RankingPageProps) {
  const [selectedEmotion, setSelectedEmotion] = useState<EmotionTag | 'ALL'>('ALL');
  const rankedMovies = getRankedMovies(collection, selectedEmotion);
  const totalRatedCount = getRankedMovies(collection, 'ALL').length;

  return (
    <div className="ranking-page">
      <div className="section-header">
        <div className="section-title-group">
          <span className="section-eyebrow">PERSONAL LEADERBOARD</span>
          <h1 className="section-title">
            <Award size={24} color="var(--gold)" />
            MY RANKING
          </h1>
          <p className="section-subtitle">
            개인 평점 → 재관람 점수 → 최근 평가 순으로 자동 결정되는 나만의 영화 순위입니다.
          </p>
        </div>
      </div>

      {/* 감정 태그별 랭킹 필터 */}
      <div className="emotion-filter-panel">
        <div className="emotion-filter-title">
          <Sparkles size={16} color="var(--gold)" />
          <span>감정 태그별 랭킹 모아보기</span>
        </div>
        <div className="emotion-filter-chips">
          <button
            type="button"
            className={`emotion-filter-btn ${selectedEmotion === 'ALL' ? 'active' : ''}`}
            onClick={() => setSelectedEmotion('ALL')}
          >
            전체 ({totalRatedCount})
          </button>
          {EMOTION_TAGS.map((tag) => {
            const count = getRankedMovies(collection, tag).length;
            return (
              <button
                key={tag}
                type="button"
                className={`emotion-filter-btn ${selectedEmotion === tag ? 'active' : ''}`}
                onClick={() => setSelectedEmotion(tag)}
              >
                #{tag} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {rankedMovies.length > 0 ? (
        <>
          <section className="ranking-slider-section">
            <h2 className="sub-heading">
              {selectedEmotion === 'ALL'
                ? `전체 MY RANKING 슬라이더 (${rankedMovies.length}편)`
                : `#${selectedEmotion} 감정 영화 랭킹 (${rankedMovies.length}편)`}
            </h2>
            <RankingSlider
              records={rankedMovies}
              onSelectMovie={onSelectMovie}
              showRewatch
            />
          </section>

          <section className="ranking-list-section">
            <h2 className="sub-heading">상세 순위표</h2>
            <div className="ranking-list">
              {rankedMovies.map((rec, index) => {
                const rank = index + 1;
                const posterUrl = getPosterUrl(rec.posterPath);
                const year = rec.releaseDate ? rec.releaseDate.slice(0, 4) : '미정';
                return (
                  <div
                    key={rec.movieId}
                    className="ranking-row"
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
                    <div className={`row-rank ${rank <= 3 ? `top-${rank}` : ''}`}>
                      {rank}위
                    </div>

                    <div className="row-poster">
                      {posterUrl ? (
                        <img src={posterUrl} alt={rec.title} loading="lazy" />
                      ) : (
                        <div className="row-poster-fallback">
                          <Film size={18} />
                        </div>
                      )}
                    </div>

                    <div className="row-info">
                      <div className="row-title-line">
                        <h3>{rec.title}</h3>
                        <span className="row-year">{year}</span>
                      </div>
                      {rec.review && <p className="row-review">“{rec.review}”</p>}
                      {rec.emotionTags.length > 0 && (
                        <div className="row-tags">
                          {rec.emotionTags.map((t) => (
                            <span key={t} className="mini-tag">
                              #{t}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="row-scores">
                      <div className="row-personal-score">
                        <Star size={16} fill="currentColor" />
                        <span>{rec.personalRating?.toFixed(1)}</span>
                      </div>
                      <div className="row-rewatch-score">
                        <Repeat size={14} />
                        <span>재관람 {rec.rewatchScore}/5</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      ) : (
        <div className="empty-state">
          <div className="empty-state-icon">
            <Award size={26} />
          </div>
          <h3>
            {selectedEmotion === 'ALL'
              ? '아직 랭킹에 등록된 영화가 없습니다'
              : `#${selectedEmotion} 태그가 부여된 평가 영화가 없습니다`}
          </h3>
          <p>
            {selectedEmotion === 'ALL'
              ? '영화를 감상 완료로 등록하고 개인 평점을 남기면 1위부터 자동으로 순위가 매겨집니다.'
              : '다른 감정 태그를 선택하거나 영화 상세 화면에서 감정 태그를 추가해보세요.'}
          </p>
          <button
            type="button"
            className="btn-primary"
            onClick={() =>
              selectedEmotion === 'ALL'
                ? onNavigate('explore')
                : setSelectedEmotion('ALL')
            }
          >
            <Compass size={17} />
            <span>
              {selectedEmotion === 'ALL' ? '영화 탐색하러 가기' : '전체 랭킹 보기'}
            </span>
          </button>
        </div>
      )}
    </div>
  );
}

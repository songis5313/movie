import { useEffect, useState } from 'react';
import {
  Bookmark,
  Calendar,
  CheckCircle2,
  Clock,
  Film,
  Repeat,
  Save,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { EMOTION_TAGS } from '../types/movie';
import type {
  EmotionTag,
  Genre,
  Movie,
  MovieDetail,
  UserMovieRecord,
  WatchStatus,
} from '../types/movie';
import { fetchMovieDetail, getPosterUrl } from '../services/tmdb';
import './MovieDetailModal.css';

interface MovieDetailModalProps {
  movie: Movie;
  existingRecord?: UserMovieRecord;
  genres: Genre[];
  onClose: () => void;
  onSave: (record: UserMovieRecord) => void;
  onDelete: (movieId: number) => void;
}

export function MovieDetailModal({
  movie,
  existingRecord,
  genres,
  onClose,
  onSave,
  onDelete,
}: MovieDetailModalProps) {
  const [detail, setDetail] = useState<MovieDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(true);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);

  const [status, setStatus] = useState<WatchStatus>(
    existingRecord?.status ?? 'watched'
  );
  const [personalRating, setPersonalRating] = useState<number>(
    existingRecord?.personalRating ?? 8.0
  );
  const [rewatchScore, setRewatchScore] = useState<number>(
    existingRecord?.rewatchScore ?? 4
  );
  const [emotionTags, setEmotionTags] = useState<EmotionTag[]>(
    existingRecord?.emotionTags ?? []
  );
  const [review, setReview] = useState<string>(existingRecord?.review ?? '');

  useEffect(() => {
    let active = true;
    setDetailLoading(true);
    setDetailError(null);

    fetchMovieDetail(movie).then((res) => {
      if (!active) return;
      setDetail(res.detail);
      setDetailError(res.error);
      setDetailLoading(false);
    });

    return () => {
      active = false;
    };
  }, [movie]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const toggleEmotion = (tag: EmotionTag) => {
    setEmotionTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const resolvedGenres =
    detail?.genres && detail.genres.length > 0
      ? detail.genres.map((g) => g.name)
      : movie.genre_ids
          .map((id) => genres.find((g) => g.id === id)?.name)
          .filter((name): name is string => Boolean(name));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date().toISOString();
    const record: UserMovieRecord = {
      movieId: movie.id,
      title: detail?.title || movie.title,
      originalTitle: detail?.original_title || movie.original_title,
      posterPath: detail?.poster_path ?? movie.poster_path,
      backdropPath: detail?.backdrop_path ?? movie.backdrop_path,
      releaseDate: detail?.release_date || movie.release_date,
      overview: detail?.overview || movie.overview,
      tmdbRating: detail?.vote_average ?? movie.vote_average,
      genreIds: movie.genre_ids,
      genres: resolvedGenres,
      status,
      personalRating: status === 'watched' ? personalRating : null,
      rewatchScore: status === 'watched' ? rewatchScore : 3,
      emotionTags,
      review: review.trim(),
      createdAt: existingRecord?.createdAt ?? now,
      updatedAt: now,
      isDemo: movie.isDemo,
    };
    onSave(record);
  };

  const posterUrl = !imgError ? getPosterUrl(detail?.poster_path ?? movie.poster_path) : null;
  const displayTitle = detail?.title || movie.title;
  const displayOriginal = detail?.original_title || movie.original_title;
  const displayDate = detail?.release_date || movie.release_date || '개봉일 미정';
  const displayOverview =
    detail?.overview || movie.overview || '등록된 한국어 줄거리 정보가 없습니다.';
  const tmdbScore = (detail?.vote_average ?? movie.vote_average)?.toFixed(1) || '-';

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-movie-title"
    >
      <div className="modal-panel">
        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="상세 창 닫기"
        >
          <X size={20} />
        </button>

        <div className="modal-grid">
          {/* 왼쪽: 영화 정보 */}
          <div className="modal-info-col">
            <div className="modal-poster-wrap">
              {posterUrl ? (
                <img
                  src={posterUrl}
                  alt={`${displayTitle} 포스터`}
                  className="modal-poster"
                  onError={() => setImgError(true)}
                />
              ) : (
                <div className="modal-poster-fallback">
                  <Film size={36} />
                  <span>{displayTitle}</span>
                </div>
              )}
              {movie.isDemo && <span className="demo-badge modal-demo">예시 데이터</span>}
            </div>

            <div className="modal-meta-block">
              <h2 id="modal-movie-title" className="modal-title">
                {displayTitle}
              </h2>
              {displayOriginal && displayOriginal !== displayTitle && (
                <p className="modal-original-title">{displayOriginal}</p>
              )}

              <div className="modal-facts">
                <span className="fact-item">
                  <Calendar size={14} />
                  {displayDate}
                </span>
                {detail?.runtime ? (
                  <span className="fact-item">
                    <Clock size={14} />
                    {detail.runtime}분
                  </span>
                ) : null}
                <span className="fact-item tmdb-fact">
                  TMDB 공식 평점 <strong>{tmdbScore}</strong>
                </span>
              </div>

              {resolvedGenres.length > 0 && (
                <div className="modal-genres">
                  {resolvedGenres.map((g) => (
                    <span key={g} className="genre-chip">
                      {g}
                    </span>
                  ))}
                </div>
              )}

              {detailLoading && (
                <p className="detail-loading-note">상세 정보를 불러오는 중...</p>
              )}
              {detailError && (
                <p className="detail-error-note">
                  일부 상세 정보를 불러오지 못해 기본 정보로 표시합니다.
                </p>
              )}

              <div className="modal-overview">
                <h4>줄거리</h4>
                <p>{displayOverview}</p>
              </div>
            </div>
          </div>

          {/* 오른쪽: 개인 평점 및 감상 기록 폼 */}
          <form className="modal-form-col" onSubmit={handleSubmit}>
            <div className="form-header">
              <span className="section-eyebrow">MY ARCHIVE</span>
              <h3>{existingRecord ? '나의 영화 기록 수정' : '나의 영화 기록 남기기'}</h3>
            </div>

            {/* ① 감상 여부 선택 */}
            <div className="form-group">
              <label className="form-label">감상 여부</label>
              <div className="status-toggle-group">
                <button
                  type="button"
                  className={`status-btn ${status === 'watched' ? 'active' : ''}`}
                  onClick={() => setStatus('watched')}
                >
                  <CheckCircle2 size={17} />
                  <span>감상 완료</span>
                </button>
                <button
                  type="button"
                  className={`status-btn ${status === 'watchlist' ? 'active' : ''}`}
                  onClick={() => setStatus('watchlist')}
                >
                  <Bookmark size={17} />
                  <span>보고 싶은 영화</span>
                </button>
              </div>
            </div>

            {/* ② 나의 개인 평점 & ③ 재관람 점수 */}
            {status === 'watched' ? (
              <>
                <div className="form-group slider-box">
                  <div className="slider-label-row">
                    <label htmlFor="personal-rating-slider" className="form-label">
                      <Star size={16} color="var(--gold)" fill="var(--gold)" />
                      나의 개인 평점 (0 ~ 10점)
                    </label>
                    <span className="slider-live-value">
                      <strong>{personalRating.toFixed(1)}</strong> / 10
                    </span>
                  </div>
                  <input
                    id="personal-rating-slider"
                    type="range"
                    min={0}
                    max={10}
                    step={0.5}
                    value={personalRating}
                    onChange={(e) => setPersonalRating(Number(e.target.value))}
                    className="gold-slider"
                  />
                  <div className="slider-scale">
                    <span>0.0</span>
                    <span>5.0</span>
                    <span>10.0</span>
                  </div>
                </div>

                <div className="form-group slider-box">
                  <div className="slider-label-row">
                    <label htmlFor="rewatch-slider" className="form-label">
                      <Repeat size={16} color="var(--gold)" />
                      재관람 점수 (1 ~ 5점)
                    </label>
                    <span className="slider-live-value">
                      <strong>{rewatchScore}</strong> / 5
                    </span>
                  </div>
                  <input
                    id="rewatch-slider"
                    type="range"
                    min={1}
                    max={5}
                    step={1}
                    value={rewatchScore}
                    onChange={(e) => setRewatchScore(Number(e.target.value))}
                    className="gold-slider"
                  />
                  <div className="slider-scale">
                    <span>1 (한 번으로 충분)</span>
                    <span>3 (기회 되면)</span>
                    <span>5 (꼭 다시!)</span>
                  </div>
                </div>
              </>
            ) : (
              <div className="watchlist-info-box">
                ‘보고 싶은 영화’는 MY TOP RANKING에는 포함되지 않으며, 나의 컬렉션에서 따로 모아볼 수 있습니다.
              </div>
            )}

            {/* ④ 감정 태그 */}
            <div className="form-group">
              <label className="form-label">감정 태그 (복수 선택 가능)</label>
              <div className="emotion-tag-grid">
                {EMOTION_TAGS.map((tag) => {
                  const selected = emotionTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      className={`emotion-chip ${selected ? 'selected' : ''}`}
                      onClick={() => toggleEmotion(tag)}
                    >
                      #{tag}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ⑤ 한 줄 감상평 */}
            <div className="form-group">
              <label htmlFor="one-line-review" className="form-label">
                나의 한 줄 감상평
              </label>
              <textarea
                id="one-line-review"
                rows={3}
                maxLength={160}
                placeholder="이 영화를 보고 느낀 한 줄 기록을 남겨보세요."
                value={review}
                onChange={(e) => setReview(e.target.value)}
                className="review-textarea"
              />
              <span className="char-count">{review.length} / 160</span>
            </div>

            {/* ⑥ 저장 및 삭제 */}
            <div className="form-actions">
              <button type="submit" className="btn-primary save-btn">
                <Save size={17} />
                <span>{existingRecord ? '기록 수정하기' : '기록 저장하기'}</span>
              </button>

              {existingRecord && (
                <button
                  type="button"
                  className="btn-danger"
                  onClick={() => onDelete(movie.id)}
                >
                  <Trash2 size={16} />
                  <span>삭제</span>
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

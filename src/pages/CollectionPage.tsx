import { useMemo, useState } from 'react';
import { BookmarkCheck, Compass } from 'lucide-react';
import type { Movie, PageId, UserMovieRecord } from '../types/movie';
import { MovieCard } from '../components/MovieCard';
import './CollectionPage.css';

interface CollectionPageProps {
  collection: UserMovieRecord[];
  onSelectMovie: (movie: Movie) => void;
  onNavigate: (page: PageId) => void;
}

type TabFilter = 'all' | 'watched' | 'watchlist';
type CollectionSort = 'rating-desc' | 'rating-asc' | 'recent';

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

export function CollectionPage({
  collection,
  onSelectMovie,
  onNavigate,
}: CollectionPageProps) {
  const [tab, setTab] = useState<TabFilter>('all');
  const [sortBy, setSortBy] = useState<CollectionSort>('recent');
  const [genreFilter, setGenreFilter] = useState<string>('all');

  const watchedCount = collection.filter((c) => c.status === 'watched').length;
  const watchlistCount = collection.filter((c) => c.status === 'watchlist').length;

  const availableGenres = useMemo(() => {
    const set = new Set<string>();
    collection.forEach((rec) => rec.genres.forEach((g) => set.add(g)));
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'ko'));
  }, [collection]);

  const filtered = useMemo(() => {
    const base = collection.filter((rec) => {
      if (tab === 'watched' && rec.status !== 'watched') return false;
      if (tab === 'watchlist' && rec.status !== 'watchlist') return false;
      if (genreFilter !== 'all' && !rec.genres.includes(genreFilter)) return false;
      return true;
    });

    return [...base].sort((a, b) => {
      if (sortBy === 'rating-desc') {
        return (b.personalRating ?? -1) - (a.personalRating ?? -1);
      }
      if (sortBy === 'rating-asc') {
        const aVal = a.personalRating ?? 999;
        const bVal = b.personalRating ?? 999;
        return aVal - bVal;
      }
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  }, [collection, tab, sortBy, genreFilter]);

  return (
    <div className="collection-page">
      <div className="section-header">
        <div className="section-title-group">
          <span className="section-eyebrow">MY COLLECTION</span>
          <h1 className="section-title">
            <BookmarkCheck size={24} color="var(--gold)" />
            나의 영화 컬렉션
          </h1>
          <p className="section-subtitle">
            감상 완료한 영화와 보고 싶은 영화를 한눈에 관리하고 언제든 기록을 수정하세요.
          </p>
        </div>
      </div>

      {/* 탭 & 정렬 */}
      <div className="collection-toolbar">
        <div className="tab-group" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'all'}
            className={`tab-btn ${tab === 'all' ? 'active' : ''}`}
            onClick={() => setTab('all')}
          >
            전체 영화 ({collection.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'watched'}
            className={`tab-btn ${tab === 'watched' ? 'active' : ''}`}
            onClick={() => setTab('watched')}
          >
            감상 완료 ({watchedCount})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'watchlist'}
            className={`tab-btn ${tab === 'watchlist' ? 'active' : ''}`}
            onClick={() => setTab('watchlist')}
          >
            보고 싶은 영화 ({watchlistCount})
          </button>
        </div>

        <div className="filter-controls">
          <select
            className="filter-select"
            value={genreFilter}
            onChange={(e) => setGenreFilter(e.target.value)}
            aria-label="컬렉션 장르 필터"
          >
            <option value="all">모든 장르</option>
            {availableGenres.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>

          <select
            className="filter-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as CollectionSort)}
            aria-label="컬렉션 정렬"
          >
            <option value="recent">최근 등록 순</option>
            <option value="rating-desc">내 평점 높은 순</option>
            <option value="rating-asc">내 평점 낮은 순</option>
          </select>
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="collection-grid">
          {filtered.map((rec) => (
            <div key={rec.movieId} className="collection-card-wrap">
              <MovieCard
                movie={recordToMovie(rec)}
                record={rec}
                onClick={onSelectMovie}
              />
              {rec.emotionTags.length > 0 && (
                <div className="mini-tags">
                  {rec.emotionTags.slice(0, 3).map((tag) => (
                    <span key={tag} className="mini-tag">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-state-icon">
            <BookmarkCheck size={24} />
          </div>
          <h3>등록된 영화가 없습니다</h3>
          <p>
            영화 탐색에서 마음에 드는 영화를 찾아 감상 여부와 평점을 등록해보세요.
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
      )}
    </div>
  );
}

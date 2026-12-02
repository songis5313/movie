import { useMemo, useState } from 'react';
import { Compass, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import type { Genre, Movie, UserMovieRecord } from '../types/movie';
import { searchMovies } from '../services/tmdb';
import { MovieCard } from '../components/MovieCard';
import './ExplorePage.css';

interface ExplorePageProps {
  popularMovies: Movie[];
  popularLoading: boolean;
  genres: Genre[];
  collection: UserMovieRecord[];
  isDemo: boolean;
  demoNotice: string | null;
  onSelectMovie: (movie: Movie) => void;
}

type SortOption = 'popularity' | 'rating' | 'latest';
type YearFilter = 'all' | '2020s' | '2010s' | '2000s' | 'classic';

export function ExplorePage({
  popularMovies,
  popularLoading,
  genres,
  collection,
  isDemo,
  demoNotice,
  onSelectMovie,
}: ExplorePageProps) {
  const [queryInput, setQueryInput] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Movie[] | null>(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchNotice, setSearchNotice] = useState<string | null>(null);

  const [selectedGenre, setSelectedGenre] = useState<number | 'all'>('all');
  const [yearFilter, setYearFilter] = useState<YearFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('popularity');

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = queryInput.trim();
    if (!trimmed) {
      setActiveQuery('');
      setSearchResults(null);
      setSearchNotice('검색할 영화 제목을 입력해주세요.');
      return;
    }

    setSearchLoading(true);
    setSearchNotice(null);
    setActiveQuery(trimmed);

    const res = await searchMovies(trimmed);
    setSearchResults(res.data);
    setSearchNotice(res.notice);
    setSearchLoading(false);
  };

  const resetSearch = () => {
    setQueryInput('');
    setActiveQuery('');
    setSearchResults(null);
    setSearchNotice(null);
  };

  const baseList = searchResults !== null ? searchResults : popularMovies;
  const isLoading = searchLoading || (searchResults === null && popularLoading);

  const filteredAndSorted = useMemo(() => {
    const filtered = baseList.filter((movie) => {
      if (selectedGenre !== 'all' && !movie.genre_ids.includes(selectedGenre)) {
        return false;
      }

      if (yearFilter !== 'all') {
        const year = Number(movie.release_date?.slice(0, 4) || 0);
        if (!year) return false;
        if (yearFilter === '2020s' && year < 2020) return false;
        if (yearFilter === '2010s' && (year < 2010 || year > 2019)) return false;
        if (yearFilter === '2000s' && (year < 2000 || year > 2009)) return false;
        if (yearFilter === 'classic' && year >= 2000) return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'rating') {
        return (b.vote_average ?? 0) - (a.vote_average ?? 0);
      }
      if (sortBy === 'latest') {
        return (b.release_date || '').localeCompare(a.release_date || '');
      }
      return (b.popularity ?? 0) - (a.popularity ?? 0);
    });
  }, [baseList, selectedGenre, yearFilter, sortBy]);

  return (
    <div className="explore-page">
      <div className="section-header">
        <div className="section-title-group">
          <span className="section-eyebrow">EXPLORE CINEMA</span>
          <h1 className="section-title">
            <Compass size={24} color="var(--gold)" />
            영화 탐색
          </h1>
          <p className="section-subtitle">
            TMDB의 인기 영화와 한국어 검색 결과를 탐색하고, 나만의 평점을 기록하세요.
          </p>
        </div>
      </div>

      {(isDemo || searchNotice) && (
        <div className="demo-banner" role="status">
          <span>{searchNotice || demoNotice}</span>
          {isDemo && <span className="demo-badge">예시 데이터</span>}
        </div>
      )}

      {/* 검색창 */}
      <form className="search-bar" onSubmit={handleSearch}>
        <div className="search-input-wrap">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="영화 제목을 입력하세요 (예: 인터스텔라, 기생충, 라라랜드)"
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            aria-label="영화 제목 검색"
          />
        </div>
        <button type="submit" className="btn-primary">
          검색
        </button>
        {activeQuery && (
          <button
            type="button"
            className="btn-secondary"
            onClick={resetSearch}
            title="인기 영화 목록으로 돌아가기"
          >
            <RotateCcw size={16} />
            <span>초기화</span>
          </button>
        )}
      </form>

      {/* 필터 & 정렬 */}
      <div className="filter-bar">
        <div className="filter-label">
          <SlidersHorizontal size={16} color="var(--gold)" />
          <span>필터 & 정렬</span>
        </div>

        <div className="filter-controls">
          <select
            className="filter-select"
            value={selectedGenre}
            onChange={(e) =>
              setSelectedGenre(e.target.value === 'all' ? 'all' : Number(e.target.value))
            }
            aria-label="장르 필터"
          >
            <option value="all">모든 장르</option>
            {genres.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>

          <select
            className="filter-select"
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value as YearFilter)}
            aria-label="개봉 연도 필터"
          >
            <option value="all">모든 연도</option>
            <option value="2020s">2020년대</option>
            <option value="2010s">2010년대</option>
            <option value="2000s">2000년대</option>
            <option value="classic">1990년대 이전</option>
          </select>

          <select
            className="filter-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="정렬 기준"
          >
            <option value="popularity">인기순</option>
            <option value="rating">TMDB 평점순</option>
            <option value="latest">최신 개봉순</option>
          </select>
        </div>
      </div>

      {/* 결과 헤더 */}
      <div className="results-summary">
        <span>
          {activeQuery
            ? `"${activeQuery}" 검색 결과 ${filteredAndSorted.length}편`
            : `인기 영화 ${filteredAndSorted.length}편`}
        </span>
      </div>

      {/* 영화 그리드 */}
      {isLoading ? (
        <div className="loading-grid">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="skeleton-card" />
          ))}
        </div>
      ) : filteredAndSorted.length > 0 ? (
        <div className="movie-grid">
          {filteredAndSorted.map((movie) => {
            const record = collection.find((r) => r.movieId === movie.id);
            return (
              <MovieCard
                key={movie.id}
                movie={movie}
                record={record}
                onClick={onSelectMovie}
              />
            );
          })}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-state-icon">
            <Search size={24} />
          </div>
          <h3>조건에 맞는 영화가 없습니다</h3>
          <p>
            {activeQuery
              ? `"${activeQuery}"에 대한 검색 결과가 없거나 필터 조건과 일치하는 영화가 없습니다.`
              : '선택한 장르 또는 연도 필터와 일치하는 영화가 없습니다.'}
          </p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              resetSearch();
              setSelectedGenre('all');
              setYearFilter('all');
            }}
          >
            전체 인기 영화 다시 보기
          </button>
        </div>
      )}
    </div>
  );
}

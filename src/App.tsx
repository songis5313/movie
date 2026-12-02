import { useEffect, useState } from 'react';
import type { Genre, Movie, PageId, UserMovieRecord } from './types/movie';
import { fetchGenres, fetchPopularMovies } from './services/tmdb';
import { loadCollection, removeMovieRecord, upsertMovieRecord } from './utils/storage';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { MovieDetailModal } from './components/MovieDetailModal';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { CollectionPage } from './pages/CollectionPage';
import { RankingPage } from './pages/RankingPage';
import { StatsPage } from './pages/StatsPage';

export function App() {
  const [activePage, setActivePage] = useState<PageId>('home');
  const [collection, setCollection] = useState<UserMovieRecord[]>(() => {
    const loaded = loadCollection();
    return loaded.data;
  });

  const [popularMovies, setPopularMovies] = useState<Movie[]>([]);
  const [popularLoading, setPopularLoading] = useState(true);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [isDemo, setIsDemo] = useState(false);
  const [demoNotice, setDemoNotice] = useState<string | null>(null);

  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  useEffect(() => {
    let active = true;
    setPopularLoading(true);

    Promise.all([fetchPopularMovies(1), fetchGenres()]).then(
      ([popularRes, genresRes]) => {
        if (!active) return;
        setPopularMovies(popularRes.data);
        setIsDemo(popularRes.isDemo);
        setDemoNotice(popularRes.notice);
        setGenres(genresRes.data);
        setPopularLoading(false);
      }
    );

    return () => {
      active = false;
    };
  }, []);

  const handleNavigate = (page: PageId) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveRecord = (record: UserMovieRecord) => {
    const { next, error } = upsertMovieRecord(collection, record);
    setCollection(next);
    setSelectedMovie(null);
    if (error) {
      showToast(error);
    } else {
      showToast(`"${record.title}" 기록이 저장되었습니다.`);
    }
  };

  const handleDeleteRecord = (movieId: number) => {
    const target = collection.find((r) => r.movieId === movieId);
    const { next, error } = removeMovieRecord(collection, movieId);
    setCollection(next);
    setSelectedMovie(null);
    if (error) {
      showToast(error);
    } else {
      showToast(`"${target?.title || '영화'}" 기록이 삭제되었습니다.`);
    }
  };

  const selectedExistingRecord = selectedMovie
    ? collection.find((r) => r.movieId === selectedMovie.id)
    : undefined;

  return (
    <div className="app-shell">
      <Header activePage={activePage} onNavigate={handleNavigate} />

      <main className="main-content">
        {activePage === 'home' && (
          <HomePage
            collection={collection}
            popularMovies={popularMovies}
            popularLoading={popularLoading}
            isDemo={isDemo}
            demoNotice={demoNotice}
            onNavigate={handleNavigate}
            onSelectMovie={setSelectedMovie}
          />
        )}

        {activePage === 'explore' && (
          <ExplorePage
            popularMovies={popularMovies}
            popularLoading={popularLoading}
            genres={genres}
            collection={collection}
            isDemo={isDemo}
            demoNotice={demoNotice}
            onSelectMovie={setSelectedMovie}
          />
        )}

        {activePage === 'collection' && (
          <CollectionPage
            collection={collection}
            onSelectMovie={setSelectedMovie}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'ranking' && (
          <RankingPage
            collection={collection}
            onSelectMovie={setSelectedMovie}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'stats' && (
          <StatsPage
            collection={collection}
            onSelectMovie={setSelectedMovie}
            onNavigate={handleNavigate}
          />
        )}
      </main>

      <Footer />

      {selectedMovie && (
        <MovieDetailModal
          movie={selectedMovie}
          existingRecord={selectedExistingRecord}
          genres={genres}
          onClose={() => setSelectedMovie(null)}
          onSave={handleSaveRecord}
          onDelete={handleDeleteRecord}
        />
      )}

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;

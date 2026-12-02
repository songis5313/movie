import { Award, BarChart3, BookmarkCheck, Compass, Film, Home } from 'lucide-react';
import type { PageId } from '../types/movie';
import './Header.css';

interface HeaderProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
}

const NAV_ITEMS: { id: PageId; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'HOME', icon: Home },
  { id: 'explore', label: '영화 탐색', icon: Compass },
  { id: 'collection', label: '나의 컬렉션', icon: BookmarkCheck },
  { id: 'ranking', label: 'MY RANKING', icon: Award },
  { id: 'stats', label: '취향 통계', icon: BarChart3 },
];

export function Header({ activePage, onNavigate }: HeaderProps) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <button
          type="button"
          className="brand-logo"
          onClick={() => onNavigate('home')}
          aria-label="CineSlide 홈으로 이동"
        >
          <span className="brand-icon-wrap">
            <Film size={20} />
          </span>
          <span className="brand-text">
            Cine<span className="brand-accent">Slide</span>
          </span>
        </button>

        <nav className="main-nav" aria-label="주 메뉴">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activePage === id;
            return (
              <button
                key={id}
                type="button"
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => onNavigate(id)}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon size={16} />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

import { ExternalLink } from 'lucide-react';
import './Footer.css';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <strong className="footer-title">CineSlide</strong>
          <p className="footer-desc">
            나의 취향이 순위가 되는 개인 영화 아카이브 · 모든 감상 기록은 내 브라우저에 안전하게 저장됩니다.
          </p>
        </div>

        <div className="footer-credits">
          <a
            href="https://www.themoviedb.org/"
            target="_blank"
            rel="noopener noreferrer"
            className="tmdb-logo-link"
            aria-label="TMDB 공식 홈페이지 바로가기"
          >
            {/* TMDB 공식 승인 로고 (비율 및 색상 유지) */}
            <svg
              className="tmdb-logo"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 190.24 81.52"
              role="img"
              aria-label="The Movie Database (TMDB)"
            >
              <defs>
                <linearGradient id="tmdb-grad" x1="0" y1="40.76" x2="190.24" y2="40.76" gradientUnits="userSpaceOnUse">
                  <stop offset="0" stopColor="#90cea1" />
                  <stop offset="0.56" stopColor="#3cbec9" />
                  <stop offset="1" stopColor="#00b3e5" />
                </linearGradient>
              </defs>
              <path
                fill="url(#tmdb-grad)"
                d="M105.67,36.06h66.9A17.67,17.67,0,0,0,190.24,18.4h0A17.67,17.67,0,0,0,172.57.73h-66.9A17.67,17.67,0,0,0,88,18.4h0A17.67,17.67,0,0,0,105.67,36.06Zm-88,45h76.9A17.67,17.67,0,0,0,112.24,63.4h0A17.67,17.67,0,0,0,94.57,45.73H17.67A17.67,17.67,0,0,0,0,63.4H0A17.67,17.67,0,0,0,17.67,81.06ZM10.41,35.42h7.8V6.92h10.1V0H.31v6.9h10.1Zm28.1,0h7.8V20.62h12.6v14.8h7.8V0h-7.8V13.72H46.31V0h-7.8Zm40.2,0h28.8v-6.9H86.51V20.92h18.1v-6.9H86.51V6.92h21V0H78.71Zm58.4,45.6h7.8V63.62l9.7,17.4h8.6l-10.7-18.3a11.3,11.3,0,0,0,9.4-11.2c0-7.4-5.7-11.8-14.2-11.8h-10.6Zm7.8-34.5h4.2c3.8,0,6.2,1.9,6.2,5.1s-2.4,5.1-6.2,5.1h-4.2Z"
              />
              <text
                x="118"
                y="72"
                fill="url(#tmdb-grad)"
                fontFamily="Arial, Helvetica, sans-serif"
                fontWeight="700"
                fontSize="26"
                letterSpacing="1"
              >
                TMDB
              </text>
            </svg>
            <ExternalLink size={14} />
          </a>

          <p className="tmdb-notice">
            This product uses the TMDB API but is not endorsed or certified by TMDB.
          </p>
        </div>
      </div>
    </footer>
  );
}

import React from 'react';

interface FooterProps {
  onStartPractice: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onStartPractice }) => {
  return (
    <footer className="site-footer">
      <div className="container site-footer-inner">
        <div className="site-footer-brand">
          <span className="site-footer-orb" aria-hidden="true" />
          <span>أخلاقيات المهنة | سلم ١٠٧</span>
        </div>

        <div className="site-footer-credit">
          <span>تطوير وتشغيل: يزن آشي</span>
          <a
            href="https://yazan01.sa"
            target="_blank"
            rel="noopener noreferrer"
            className="site-footer-domain"
            dir="ltr"
          >
            yazan01.sa
          </a>
          <a
            href="https://kahwini.com/yazan01"
            target="_blank"
            rel="noopener noreferrer"
            className="site-footer-coffee"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M10 2v2" />
              <path d="M14 2v2" />
              <path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1" />
              <path d="M6 2v2" />
            </svg>
            <span>ادعمني بقهوة</span>
          </a>
        </div>

        <div className="site-footer-links">
          <button
            type="button"
            className="site-footer-link"
            onClick={onStartPractice}
          >
            التدريب المقالي
          </button>
          <span className="site-footer-copy" dir="ltr">
            © 2026
          </span>
        </div>
      </div>
    </footer>
  );
};

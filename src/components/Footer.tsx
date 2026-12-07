import React, { useEffect, useRef, useState } from 'react';
import { trackEvent } from '../utils/analytics';

const CONTACT_MAILTO =
  'mailto:ayazashy@gmail.com?subject=' +
  encodeURIComponent('ملاحظات حول منصة سلم ١٠٧ — أخلاقيات المهنة');

interface FooterProps {
  onStartPractice: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onStartPractice }) => {
  const [copied, setCopied] = useState(false);
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const markCopied = () => {
    setCopied(true);
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = window.setTimeout(() => {
      setCopied(false);
      resetTimerRef.current = null;
    }, 2500);
  };

  const handleShare = async () => {
    const url = window.location.origin + window.location.pathname;
    const shareData = {
      title: 'أخلاقيات المهنة — سلم ١٠٧',
      text: 'منصة دراسة وتدريب بالاختيار من متعدد والمقالي لمقرر أخلاقيات المهنة (سلم ١٠٧)',
      url,
    };

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share(shareData);
        trackEvent('platform_shared', { method: 'web_share' });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
      }
    }

    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(url);
        markCopied();
        trackEvent('platform_shared', { method: 'clipboard' });
      } catch {
        // Ignore clipboard permission errors silently
      }
    }
  };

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
          <button
            type="button"
            className="site-footer-share"
            onClick={handleShare}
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
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
            </svg>
            <span>{copied ? 'تم نسخ الرابط' : 'مشاركة المنصة'}</span>
          </button>
          <a
            href={CONTACT_MAILTO}
            className="site-footer-contact"
            title="ayazashy@gmail.com"
            aria-label="للتواصل والملاحظات عبر البريد ayazashy@gmail.com"
            onClick={() => trackEvent('footer_contact_clicked')}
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
              <rect x="2" y="4" width="20" height="16" rx="2" />
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </svg>
            <span>للتواصل والملاحظات</span>
          </a>
        </div>

        <div className="site-footer-links">
          <button
            type="button"
            className="site-footer-link"
            onClick={onStartPractice}
          >
            التدريب والاختبار
          </button>
          <span className="site-footer-copy" dir="ltr">
            © 2026
          </span>
        </div>
      </div>
    </footer>
  );
};

import React from 'react';
import {
  IconBook,
  IconHome,
  IconMoon,
  IconPen,
  IconScale,
  IconSun,
  IconUser,
} from './Icons';

export type AppView = 'overview' | 'study' | 'practice' | 'profile';

interface HeaderProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  retryBadgeCount?: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onNavigate,
  theme,
  onToggleTheme,
  retryBadgeCount = 0,
}) => {
  const navItems: { id: AppView; label: string; mobileLabel: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'الرئيسية', mobileLabel: 'الرئيسية', icon: <IconHome size={18} /> },
    { id: 'study', label: 'المادة العلمية', mobileLabel: 'المادة', icon: <IconBook size={18} /> },
    { id: 'practice', label: 'التدريب والاختبار', mobileLabel: 'التدريب', icon: <IconPen size={18} /> },
    { id: 'profile', label: 'ملف الطالب', mobileLabel: 'ملفي', icon: <IconUser size={18} /> },
  ];

  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <button
            type="button"
            className="brand"
            onClick={() => onNavigate('overview')}
          >
            <span className="brand-icon">
              <IconScale size={18} />
            </span>
            <span>أخلاقيات المهنة — سلم ١٠٧</span>
          </button>

          <nav className="nav-links desktop-nav" aria-label="التنقل الرئيس">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`nav-btn ${currentView === item.id ? 'active' : ''}`}
                onClick={() => onNavigate(item.id)}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.id === 'practice' && retryBadgeCount > 0 && (
                  <span className="nav-count">{retryBadgeCount}</span>
                )}
              </button>
            ))}
          </nav>

          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            aria-label={theme === 'light' ? 'تفعيل الوضع الداكن' : 'تفعيل الوضع الفاتح'}
            title={theme === 'light' ? 'الوضع الداكن' : 'الوضع الفاتح'}
          >
            {theme === 'light' ? <IconMoon size={18} /> : <IconSun size={18} />}
          </button>
        </div>
      </header>

      <nav className="mobile-bottom-nav" aria-label="تنقل الجوال">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`mobile-nav-btn ${currentView === item.id ? 'active' : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            <span className="mobile-nav-icon-wrap">
              {item.icon}
              {item.id === 'practice' && retryBadgeCount > 0 && (
                <span className="mobile-nav-dot" aria-label={`${retryBadgeCount} أسئلة للإعادة`} />
              )}
            </span>
            <span>{item.mobileLabel}</span>
          </button>
        ))}
      </nav>
    </>
  );
};

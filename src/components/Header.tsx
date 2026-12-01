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
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onNavigate,
  theme,
  onToggleTheme,
}) => {
  const navItems: { id: AppView; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'الرئيسية', icon: <IconHome size={17} /> },
    { id: 'study', label: 'المادة العلمية', icon: <IconBook size={17} /> },
    { id: 'practice', label: 'التدريب المقالي', icon: <IconPen size={17} /> },
    { id: 'profile', label: 'ملف الطالب', icon: <IconUser size={17} /> },
  ];

  return (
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

        <nav className="nav-links" aria-label="التنقل الرئيس">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-btn ${currentView === item.id ? 'active' : ''}`}
              onClick={() => onNavigate(item.id)}
            >
              {item.icon}
              <span>{item.label}</span>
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
  );
};


/**
 * @file Header.tsx
 * @author Cerror
 * @description 极简精密顶部导航栏，含单一国际橙标识点、分区导航与亮/暗主题切换
 * @created 2026-12-09
 * @updated 2026-12-09
 */

import React from 'react';
import { PROFILE } from '../data/profile';
import { ThemeMode } from '../hooks/useTheme';
import { AppRoute } from '../utils/router';

interface HeaderProps {
  route: AppRoute;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigateHome: (anchor?: string) => void;
}

/**
 * 顶部导航栏组件
 */
const Header: React.FC<HeaderProps> = ({
  route,
  theme,
  onToggleTheme,
  onNavigateHome,
}) => {
  const isHome = route.view === 'home';

  return (
    <header className="site-header">
      <button
        type="button"
        className="brand-trigger"
        onClick={() => onNavigateHome()}
        aria-label="返回 Cerror 首页"
      >
        <span className="brand-dot" aria-hidden="true" />
        <span className="brand-wordmark">{PROFILE.name}</span>
      </button>

      <nav className="site-nav" aria-label="主导航">
        <button
          type="button"
          className={`nav-item ${isHome || route.view === 'product' ? 'is-active' : ''}`}
          onClick={() => onNavigateHome('works')}
        >
          作品
        </button>
        <button
          type="button"
          className={`nav-item ${route.view === 'garden' ? 'is-active' : ''}`}
          onClick={() => onNavigateHome('garden')}
        >
          手记
        </button>
        <button
          type="button"
          className="nav-item"
          onClick={() => onNavigateHome('experience')}
        >
          轨迹
        </button>
        <a
          href="https://github.com/CerrorJ"
          target="_blank"
          rel="noopener noreferrer"
          className="nav-item"
        >
          GitHub
        </a>

        <span className="nav-sep" aria-hidden="true" />

        <button
          type="button"
          className="theme-switch tabular"
          onClick={onToggleTheme}
          aria-label={theme === 'light' ? '切换至暗色模式' : '切换至浅色模式'}
          title={theme === 'light' ? '切换至暗色模式' : '切换至浅色模式'}
        >
          <span className="theme-indicator" aria-hidden="true" />
          <span>{theme === 'light' ? 'Light' : 'Dark'}</span>
        </button>
      </nav>
    </header>
  );
};

export default Header;

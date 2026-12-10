/**
 * @file App.tsx
 * @author Cerror
 * @description 个人网站主应用，承接产品展陈、数字花园索引、履历及详情阅读视图
 * @created 2025-01-20
 * @updated 2026-12-09
 */

import React, { useEffect } from 'react';
import './styles/tokens.scss';
import './styles/base.scss';
import './styles/markdown.scss';
import './App.scss';
import { PROFILE } from './data/profile';
import { useTheme } from './hooks/useTheme';
import { useHashRoute } from './utils/router';
import analytics from './utils/analytics';
import Header from './components/Header';
import ProductPlates from './components/ProductPlates';
import GardenIndex from './components/GardenIndex';
import ExperienceSection from './components/ExperienceSection';
import ProductDetailView from './components/ProductDetailView';
import GardenReaderView from './components/GardenReaderView';

/**
 * 个人网站根组件
 */
const App: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { route, navigateHome, navigateProduct, navigateGarden } = useHashRoute();

  // 初始化百度统计并监听路由变化上报页面访问
  useEffect(() => {
    analytics.init();
  }, []);

  useEffect(() => {
    const trackPath =
      route.view === 'home'
        ? '/'
        : route.view === 'product'
          ? `/product/${route.slug}`
          : `/garden/${route.slug}`;
    analytics.trackPageView(trackPath);
  }, [route]);

  /**
   * 处理产品点击事件并记录统计
   * @param slug 产品唯一标识
   */
  const handleSelectProduct = (slug: string) => {
    analytics.trackEvent('Product', 'Open', slug, 1);
    navigateProduct(slug);
  };

  /**
   * 处理数字花园条目点击事件并记录统计
   * @param slug 笔记唯一标识
   */
  const handleSelectNote = (slug: string) => {
    analytics.trackEvent('Garden', 'Read', slug, 1);
    navigateGarden(slug);
  };

  return (
    <div className="site-shell">
      <div className="site-container">
        <Header
          route={route}
          theme={theme}
          onToggleTheme={toggleTheme}
          onNavigateHome={navigateHome}
        />

        <main className="site-main">
          {route.view === 'home' && (
            <div className="home-flow">
              {/* 开篇宣言：纯净排印，无多余装饰 */}
              <section className="hero-block" aria-label="个人简介">
                <h1 className="hero-headline">
                  {PROFILE.headlineLine1}
                  <br className="hero-break" />
                  {PROFILE.headlineLine2}
                </h1>
                <p className="hero-bio">{PROFILE.bio}</p>
                <div className="hero-now">
                  <span className="hero-now-label tabular">NOW</span>
                  <span className="hero-now-text">{PROFILE.now}</span>
                </div>
              </section>

              <ProductPlates theme={theme} onSelectProduct={handleSelectProduct} />
              <GardenIndex onSelectNote={handleSelectNote} />
              <ExperienceSection />
            </div>
          )}

          {route.view === 'product' && (
            <ProductDetailView
              slug={route.slug}
              theme={theme}
              onBackHome={() => navigateHome('works')}
              onSelectProduct={handleSelectProduct}
            />
          )}

          {route.view === 'garden' && (
            <GardenReaderView
              slug={route.slug}
              onBackGarden={() => navigateHome('garden')}
              onSelectNote={handleSelectNote}
            />
          )}
        </main>

        {/* 极简页脚：保留联系方式与 ICP 备案 */}
        <footer className="site-footer">
          <div className="footer-left">
            <div className="footer-brand">{PROFILE.name}</div>
            <p className="footer-note">
              {PROFILE.location} · 作品与手记
            </p>
          </div>
          <div className="footer-right tabular">
            <div className="footer-links">
              {PROFILE.links.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target={link.external ? '_blank' : undefined}
                  rel={link.external ? 'noopener noreferrer' : undefined}
                  className="footer-link"
                >
                  {link.label}
                </a>
              ))}
            </div>
            <div className="footer-legal">
              <span>
                © {PROFILE.copyrightYear} {PROFILE.name}
              </span>
              <span className="legal-sep" aria-hidden="true">
                ·
              </span>
              <a
                href={PROFILE.icpUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="beian-link"
              >
                {PROFILE.icpNumber}
              </a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default App;

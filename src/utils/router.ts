/**
 * @file router.ts
 * @author Cerror
 * @description 轻量级 Hash 路由工具，兼容静态托管（OSS / COS / GitHub Pages / Vercel）且支持浏览器前进后退
 * @created 2026-12-09
 * @updated 2026-12-09
 */

import { useEffect, useState, useCallback } from 'react';

/**
 * 站点路由视图联合类型
 */
export type AppRoute =
  | { view: 'home'; anchor?: string }
  | { view: 'product'; slug: string }
  | { view: 'garden'; slug: string };

/**
 * 将当前 URL Hash 解析为结构化路由对象
 * @param hash window.location.hash
 */
export function parseHashRoute(hash: string): AppRoute {
  const cleaned = hash.replace(/^#/, '');

  const productMatch = cleaned.match(/^\/product\/([^/?#]+)/);
  if (productMatch) {
    return { view: 'product', slug: decodeURIComponent(productMatch[1]) };
  }

  const gardenMatch = cleaned.match(/^\/garden\/([^/?#]+)/);
  if (gardenMatch) {
    return { view: 'garden', slug: decodeURIComponent(gardenMatch[1]) };
  }

  if (cleaned === 'works' || cleaned === 'garden' || cleaned === 'experience') {
    return { view: 'home', anchor: cleaned };
  }

  return { view: 'home' };
}

/**
 * 路由订阅与导航 Hook
 */
export function useHashRoute() {
  const [route, setRoute] = useState<AppRoute>(() => parseHashRoute(window.location.hash));

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  /**
   * 跳转至首页或首页指定区块
   * @param anchor 可选区块锚点（works / garden / experience）
   */
  const navigateHome = useCallback((anchor?: string) => {
    if (anchor) {
      window.location.hash = `#${anchor}`;
      setTimeout(() => {
        const el = document.getElementById(anchor);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 40);
    } else {
      window.location.hash = '#/';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  /**
   * 跳转至产品详情页
   * @param slug 产品 slug
   */
  const navigateProduct = useCallback((slug: string) => {
    window.location.hash = `#/product/${encodeURIComponent(slug)}`;
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  /**
   * 跳转至数字花园笔记阅读页
   * @param slug 笔记 slug
   */
  const navigateGarden = useCallback((slug: string) => {
    window.location.hash = `#/garden/${encodeURIComponent(slug)}`;
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  return {
    route,
    navigateHome,
    navigateProduct,
    navigateGarden,
  };
}

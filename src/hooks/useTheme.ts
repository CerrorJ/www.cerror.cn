/**
 * @file useTheme.ts
 * @author Cerror
 * @description 亮/暗双主题状态管理 Hook，支持本地持久化与系统偏好同步
 * @created 2026-12-09
 * @updated 2026-12-09
 */

import { useState, useEffect, useCallback } from 'react';

export type ThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'cerror-theme-mode';

/**
 * 读取初始主题偏好（优先 localStorage，其次系统色系，默认暖石膏白）
 */
function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // 隐私模式可能禁用 localStorage
  }

  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

/**
 * 亮/暗主题控制 Hook
 */
export function useTheme() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.colorScheme = theme;
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // 忽略存储异常
    }
  }, [theme]);

  /**
   * 切换亮色与暗色主题
   */
  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  return {
    theme,
    setTheme,
    toggleTheme,
  };
}

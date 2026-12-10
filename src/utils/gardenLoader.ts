/**
 * @file gardenLoader.ts
 * @author Cerror
 * @description 加载由 scripts/sync-brain.mjs 从 CerrorJ/Cerror-Brain 同步生成的手记数据
 * @created 2026-12-09
 * @updated 2026-12-09
 */

import brainData from '../content/brain-notes.json';
import { renderMarkdownToHtml } from './markdown';

/**
 * 同步生成文件中的单篇原始记录
 */
interface RawBrainNote {
  id: string;
  slug: string;
  title: string;
  topic: string;
  updated: string;
  sourceUrl?: string;
  sourceLabel?: string;
  summary: string;
  readMinutes: number;
  bodyMarkdown: string;
}

/**
 * 同步清单顶层结构
 */
interface BrainManifest {
  sourceRepo: string;
  sourceDir: string;
  syncedAt: string;
  count: number;
  notes: RawBrainNote[];
}

/**
 * 手记单篇模型（含缓存 HTML 渲染结果）
 */
export interface GardenNote {
  id: string;
  slug: string;
  title: string;
  topic: string;
  updated: string;
  sourceUrl?: string;
  sourceLabel?: string;
  summary: string;
  readMinutes: number;
  bodyMarkdown: string;
  bodyHtml: string;
}

const manifest = brainData as BrainManifest;

// 惰性缓存单篇 HTML，避免首页渲染时一次解析全部 34 篇长文
const htmlCache = new Map<string, string>();

const ALL_NOTES: GardenNote[] = manifest.notes.map((item) => ({
  ...item,
  get bodyHtml(): string {
    const cached = htmlCache.get(item.slug);
    if (cached !== undefined) return cached;
    const rendered = renderMarkdownToHtml(item.bodyMarkdown);
    htmlCache.set(item.slug, rendered);
    return rendered;
  },
}));

/**
 * 获取全部手记列表
 */
export function getAllGardenNotes(): GardenNote[] {
  return ALL_NOTES;
}

/**
 * 获取同步来源元信息
 */
export function getBrainSyncMeta() {
  return {
    sourceRepo: manifest.sourceRepo,
    sourceDir: manifest.sourceDir,
    syncedAt: manifest.syncedAt,
    count: manifest.count,
  };
}

/**
 * 提取全部去重主题列表及各自篇数
 */
export function getGardenTopicStats(): { topic: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const note of ALL_NOTES) {
    counts.set(note.topic, (counts.get(note.topic) || 0) + 1);
  }
  return Array.from(counts.entries()).map(([topic, count]) => ({ topic, count }));
}

/**
 * 按 slug 查找单篇手记
 * @param slug 手记唯一标识
 */
export function getGardenNoteBySlug(slug: string): GardenNote | undefined {
  return ALL_NOTES.find((item) => item.slug === slug);
}

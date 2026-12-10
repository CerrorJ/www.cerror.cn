/**
 * @file GardenIndex.tsx
 * @author Cerror
 * @description 手记极简索引列表，默认展示最新 10 篇，支持主题筛选、关键词快搜与展开全部
 * @created 2026-12-09
 * @updated 2026-12-09
 */

import React, { useMemo, useState } from 'react';
import {
  getAllGardenNotes,
  getBrainSyncMeta,
  getGardenTopicStats,
} from '../utils/gardenLoader';

interface GardenIndexProps {
  onSelectNote: (slug: string) => void;
}

const DEFAULT_VISIBLE_COUNT = 10;

/**
 * 手记目录列表组件
 */
const GardenIndex: React.FC<GardenIndexProps> = ({ onSelectNote }) => {
  const allNotes = useMemo(() => getAllGardenNotes(), []);
  const topicStats = useMemo(() => getGardenTopicStats(), []);
  const syncMeta = useMemo(() => getBrainSyncMeta(), []);

  const [activeTopic, setActiveTopic] = useState<string>('all');
  const [query, setQuery] = useState<string>('');
  const [expanded, setExpanded] = useState<boolean>(false);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredNotes = useMemo(() => {
    return allNotes.filter((note) => {
      if (activeTopic !== 'all' && note.topic !== activeTopic) {
        return false;
      }
      if (!normalizedQuery) return true;
      return (
        note.title.toLowerCase().includes(normalizedQuery) ||
        note.topic.toLowerCase().includes(normalizedQuery) ||
        note.summary.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [allNotes, activeTopic, normalizedQuery]);

  // 默认仅在「全部 + 无搜索 + 未展开」时折叠至最新 10 篇，保持首页克制留白
  const shouldCollapse =
    activeTopic === 'all' && !normalizedQuery && !expanded && filteredNotes.length > DEFAULT_VISIBLE_COUNT;

  const visibleNotes = shouldCollapse
    ? filteredNotes.slice(0, DEFAULT_VISIBLE_COUNT)
    : filteredNotes;

  /**
   * 切换主题筛选标签
   * @param topic 主题名或 'all'
   */
  const handleSelectTopic = (topic: string) => {
    setActiveTopic(topic);
    if (topic === 'all') {
      setExpanded(false);
    }
  };

  return (
    <section id="garden" className="section-block" aria-labelledby="garden-heading">
      <div className="section-rule section-rule-wrap">
        <div className="section-title-group">
          <h2 id="garden-heading" className="section-title">
            手记
          </h2>
          <span className="section-subtitle tabular">
            {syncMeta.count} 篇 · 同步自 Cerror-Brain
          </span>
        </div>

        {/* 极简发丝线检索框 */}
        <div className="notes-search">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="检索手记…"
            aria-label="按标题、主题或摘要检索手记"
            className="notes-search-input"
          />
          {query && (
            <button
              type="button"
              className="notes-search-clear tabular"
              onClick={() => setQuery('')}
              aria-label="清空检索词"
            >
              ×
            </button>
          )}
        </div>
      </div>

      {/* 主题筛选行 */}
      <div className="topic-tabs topic-tabs-bar" role="tablist" aria-label="按主题筛选手记">
        <button
          type="button"
          role="tab"
          aria-selected={activeTopic === 'all'}
          className={`topic-tab ${activeTopic === 'all' ? 'is-active' : ''}`}
          onClick={() => handleSelectTopic('all')}
        >
          全部 <span className="topic-count tabular">{allNotes.length}</span>
        </button>
        {topicStats.map(({ topic, count }) => (
          <button
            key={topic}
            type="button"
            role="tab"
            aria-selected={activeTopic === topic}
            className={`topic-tab ${activeTopic === topic ? 'is-active' : ''}`}
            onClick={() => handleSelectTopic(topic)}
          >
            {topic} <span className="topic-count tabular">{count}</span>
          </button>
        ))}
      </div>

      {/* 手记索引列表 */}
      {visibleNotes.length === 0 ? (
        <div className="notes-empty">
          未找到与「{query.trim()}」匹配的手记。
        </div>
      ) : (
        <div className="garden-list">
          {visibleNotes.map((note) => (
            <button
              key={note.slug}
              type="button"
              className="index-row"
              onClick={() => onSelectNote(note.slug)}
            >
              <div className="index-row-main">
                <span className="index-num tabular">{note.id}</span>
                <span className="index-title">{note.title}</span>
              </div>
              <div className="index-row-meta tabular">
                <span className="meta-col-topic-wide">{note.topic}</span>
                <span className="meta-col-date">{note.updated}</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* 展开 / 收起全部开关 */}
      {activeTopic === 'all' && !normalizedQuery && filteredNotes.length > DEFAULT_VISIBLE_COUNT && (
        <div className="notes-expand-bar">
          <button
            type="button"
            className="notes-expand-btn tabular"
            onClick={() => setExpanded((prev) => !prev)}
          >
            {expanded
              ? `收起至最新 ${DEFAULT_VISIBLE_COUNT} 篇 ↑`
              : `展开全部 ${filteredNotes.length} 篇手记 ↓`}
          </button>
        </div>
      )}
    </section>
  );
};

export default GardenIndex;

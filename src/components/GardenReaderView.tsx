/**
 * @file GardenReaderView.tsx
 * @author Cerror
 * @description 手记 Markdown 静谧阅读页，展示整理日期、主题分类、原文入口与相邻手记切换
 * @created 2026-12-09
 * @updated 2026-12-09
 */

import React, { useMemo } from 'react';
import { getAllGardenNotes, getGardenNoteBySlug } from '../utils/gardenLoader';

interface GardenReaderViewProps {
  slug: string;
  onBackGarden: () => void;
  onSelectNote: (slug: string) => void;
}

/**
 * 手记阅读页组件
 */
const GardenReaderView: React.FC<GardenReaderViewProps> = ({
  slug,
  onBackGarden,
  onSelectNote,
}) => {
  const allNotes = useMemo(() => getAllGardenNotes(), []);
  const note = useMemo(() => getGardenNoteBySlug(slug), [slug]);

  if (!note) {
    return (
      <section className="reader-container">
        <button type="button" className="back-link tabular" onClick={onBackGarden}>
          ← 返回手记
        </button>
        <div className="not-found-block">
          <h1>未找到这篇手记</h1>
          <p>请检查链接地址，或返回手记目录浏览其他条目。</p>
        </div>
      </section>
    );
  }

  const currentIdx = allNotes.findIndex((item) => item.slug === note.slug);
  const prevNote = currentIdx > 0 ? allNotes[currentIdx - 1] : null;
  const nextNote = currentIdx < allNotes.length - 1 ? allNotes[currentIdx + 1] : null;

  return (
    <article className="reader-container">
      <button type="button" className="back-link tabular" onClick={onBackGarden}>
        ← 返回手记
      </button>

      <header className="reader-header">
        <div className="reader-meta tabular">
          <span>
            {note.id} · {note.topic}
          </span>
          <span>整理于 {note.updated}</span>
          <span>约 {note.readMinutes} 分钟阅读</span>
        </div>
        <h1 className="reader-title">{note.title}</h1>
        {note.sourceUrl && (
          <div className="reader-external">
            <a
              href={note.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="action-secondary"
            >
              {note.sourceLabel || '查看来源原文'} ↗
            </a>
          </div>
        )}
      </header>

      <div
        className="garden-prose"
        dangerouslySetInnerHTML={{ __html: note.bodyHtml }}
      />

      <nav className="detail-pager" aria-label="相邻手记导航">
        <div>
          {prevNote && (
            <button
              type="button"
              className="pager-btn"
              onClick={() => onSelectNote(prevNote.slug)}
            >
              <span className="pager-hint tabular">← 上一篇</span>
              <span className="pager-title">{prevNote.title}</span>
            </button>
          )}
        </div>
        <div className="pager-right">
          {nextNote && (
            <button
              type="button"
              className="pager-btn"
              onClick={() => onSelectNote(nextNote.slug)}
            >
              <span className="pager-hint tabular">下一篇 →</span>
              <span className="pager-title">{nextNote.title}</span>
            </button>
          )}
        </div>
      </nav>
    </article>
  );
};

export default GardenReaderView;

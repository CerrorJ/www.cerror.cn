/**
 * @file ProductPlates.tsx
 * @author Cerror
 * @description 产品展示区块，采用 Dieter Rams × Rauno 器物展台构图与精简归档索引
 * @created 2026-12-09
 * @updated 2026-12-09
 */

import React from 'react';
import { PRODUCTS, ProductItem } from '../data/products';
import { ThemeMode } from '../hooks/useTheme';
import WireframeCanvas from './WireframeCanvas';
import WeaveDiagram from './WeaveDiagram';

interface ProductPlatesProps {
  theme: ThemeMode;
  onSelectProduct: (slug: string) => void;
}

/**
 * 产品展陈区组件
 */
const ProductPlates: React.FC<ProductPlatesProps> = ({ theme, onSelectProduct }) => {
  const cerebro = PRODUCTS.find((p) => p.slug === 'cerebro3d') as ProductItem;
  const weftpilot = PRODUCTS.find((p) => p.slug === 'weftpilot') as ProductItem;
  const agentTeam = PRODUCTS.find((p) => p.slug === 'agent-team') as ProductItem;
  const archiveProducts = PRODUCTS.filter((p) => !p.featured);

  return (
    <section id="works" className="section-block" aria-labelledby="works-heading">
      <div className="section-rule">
        <h2 id="works-heading" className="section-title">
          作品
        </h2>
        <span className="section-meta tabular">2025 — 2026</span>
      </div>

      {/* 非对称器物展台主网格：左 7 栏交互式 3D 标本，右 5 栏双层产品展台 */}
      <div className="plates-grid">
        {/* 01 · Cerebro3D 交互线框画布展台 */}
        <article className="plate plate-primary">
          <div className="plate-viewport">
            <WireframeCanvas theme={theme} />
            <div className="viewport-topbar tabular">
              <span className="viewport-label-left">
                {cerebro.index} / VIEWPORT
                <span className="viewport-hint"> · 移动光标旋转</span>
              </span>
              {cerebro.liveUrl && (
                <a
                  href={cerebro.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="viewport-label-right"
                >
                  {cerebro.liveLabel} ↗
                </a>
              )}
            </div>
          </div>

          <div
            className="plate-footer"
            role="button"
            tabIndex={0}
            onClick={() => onSelectProduct(cerebro.slug)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectProduct(cerebro.slug);
              }
            }}
          >
            <div className="plate-copy">
              <h3 className="plate-name">{cerebro.name}</h3>
              <p className="plate-desc">{cerebro.summary}</p>
            </div>
            <span className="plate-action tabular">查看详情 →</span>
          </div>
        </article>

        {/* 右侧双层展台 */}
        <div className="plates-stack">
          {/* 02 · 纬舟 WeftPilot 几何编织展台 */}
          <article
            className="plate plate-surface"
            role="button"
            tabIndex={0}
            onClick={() => onSelectProduct(weftpilot.slug)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectProduct(weftpilot.slug);
              }
            }}
          >
            <div className="plate-top-meta tabular">
              <span>
                {weftpilot.index} · {weftpilot.year}
              </span>
              <span>DESKTOP</span>
            </div>

            <WeaveDiagram />

            <div className="plate-copy-row">
              <div className="plate-copy">
                <h3 className="plate-name">{weftpilot.name}</h3>
                <p className="plate-desc">{weftpilot.summary}</p>
              </div>
              <span className="plate-arrow tabular" aria-hidden="true">
                →
              </span>
            </div>
          </article>

          {/* 03 · Agent Team 深炭精密规格展台 */}
          <article
            className="plate plate-contrast"
            role="button"
            tabIndex={0}
            onClick={() => onSelectProduct(agentTeam.slug)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectProduct(agentTeam.slug);
              }
            }}
          >
            <div className="plate-top-meta tabular">
              <span>{agentTeam.index} · KERNEL</span>
              <span className="is-accent">MCP / LARK</span>
            </div>

            <div className="kernel-spec-lines tabular" aria-hidden="true">
              <div className="spec-line">
                <span className="spec-key">THREAD</span>
                <span className="spec-val">STATEFUL SESSION</span>
              </div>
              <div className="spec-line">
                <span className="spec-key">DISPATCH</span>
                <span className="spec-val">PM → DEV → REVIEW → QA</span>
              </div>
              <div className="spec-line">
                <span className="spec-key">GUARD</span>
                <span className="spec-val is-accent">HUMAN APPROVAL GATE</span>
              </div>
            </div>

            <div className="plate-copy-row">
              <div className="plate-copy">
                <h3 className="plate-name">{agentTeam.name}</h3>
                <p className="plate-desc">{agentTeam.summary}</p>
              </div>
              <span className="plate-arrow tabular" aria-hidden="true">
                →
              </span>
            </div>
          </article>
        </div>
      </div>

      {/* 更多开源项目与工具目录精简索引 */}
      {archiveProducts.length > 0 && (
        <div className="archive-strip">
          {archiveProducts.map((item) => (
            <button
              key={item.slug}
              type="button"
              className="index-row"
              onClick={() => onSelectProduct(item.slug)}
            >
              <div className="index-row-main">
                <span className="index-num tabular">{item.index}</span>
                <span className="index-title">{item.name}</span>
                <span className="index-sub">{item.subtitle}</span>
              </div>
              <div className="index-row-meta tabular">
                <span className="index-cat">{item.category}</span>
                <span>{item.year}</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
};

export default ProductPlates;

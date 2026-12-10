/**
 * @file ProductDetailView.tsx
 * @author Cerror
 * @description 单个产品的独立详情视图，展示交互标本、设计背景、核心亮点、规格表与源码入口
 * @created 2026-12-09
 * @updated 2026-12-09
 */

import React from 'react';
import { PRODUCTS, getProductBySlug } from '../data/products';
import { ThemeMode } from '../hooks/useTheme';
import WireframeCanvas from './WireframeCanvas';
import WeaveDiagram from './WeaveDiagram';

interface ProductDetailViewProps {
  slug: string;
  theme: ThemeMode;
  onBackHome: () => void;
  onSelectProduct: (slug: string) => void;
}

/**
 * 产品详情页组件
 */
const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  slug,
  theme,
  onBackHome,
  onSelectProduct,
}) => {
  const product = getProductBySlug(slug);

  if (!product) {
    return (
      <section className="detail-container">
        <button type="button" className="back-link tabular" onClick={onBackHome}>
          ← 返回作品展陈
        </button>
        <div className="not-found-block">
          <h1>未找到该产品记录</h1>
          <p>该条目可能已移动或归档，点击上方返回首页继续浏览。</p>
        </div>
      </section>
    );
  }

  const currentIdx = PRODUCTS.findIndex((p) => p.slug === product.slug);
  const prevProduct = currentIdx > 0 ? PRODUCTS[currentIdx - 1] : null;
  const nextProduct = currentIdx < PRODUCTS.length - 1 ? PRODUCTS[currentIdx + 1] : null;

  return (
    <article className="detail-container">
      <button type="button" className="back-link tabular" onClick={onBackHome}>
        ← 返回作品展陈
      </button>

      <header className="detail-header">
        <div className="detail-eyebrow tabular">
          <span>
            {product.index} / {product.category}
          </span>
          <span>{product.year}</span>
        </div>
        <h1 className="detail-title">{product.name}</h1>
        <p className="detail-tagline">{product.tagline}</p>

        <div className="detail-actions">
          {product.liveUrl && (
            <a
              href={product.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="action-primary"
            >
              在线体验 ↗
            </a>
          )}
          <a
            href={product.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="action-secondary"
          >
            查看 GitHub 仓库 ↗
          </a>
        </div>
      </header>

      {/* 产品专属视觉标本舞台 */}
      {product.specimen === 'wireframe-3d' && (
        <div className="detail-specimen detail-specimen-3d">
          <WireframeCanvas theme={theme} compact />
        </div>
      )}

      {product.specimen === 'weave-diagram' && (
        <div className="detail-specimen detail-specimen-surface">
          <WeaveDiagram />
        </div>
      )}

      {product.specimen === 'kernel-spec' && (
        <div className="detail-specimen detail-specimen-contrast">
          <div className="kernel-spec-lines tabular">
            <div className="spec-line">
              <span className="spec-key">SESSION</span>
              <span className="spec-val">FEISHU THREAD → ISOLATED CLI STATE MACHINE</span>
            </div>
            <div className="spec-line">
              <span className="spec-key">ORCHESTRATION</span>
              <span className="spec-val">STDIO MCP · DISPATCH TICKET · IDEMPOTENT INBOX</span>
            </div>
            <div className="spec-line">
              <span className="spec-key">SAFETY GATE</span>
              <span className="spec-val is-accent">GRILL-ME CLARIFICATION &amp; HUMAN APPROVAL</span>
            </div>
            <div className="spec-line">
              <span className="spec-key">RESILIENCE</span>
              <span className="spec-val">GROUP FAILOVER &amp; PER-BACKEND COOLDOWN</span>
            </div>
          </div>
        </div>
      )}

      {/* 两栏规格与产品详述 */}
      <div className="detail-body-grid">
        <aside className="detail-specs">
          <div className="detail-label tabular">规格 SPECIFICATIONS</div>
          <dl className="spec-dl">
            {product.specs.map((spec) => (
              <div key={spec.label} className="spec-dl-row">
                <dt>{spec.label}</dt>
                <dd className="tabular">{spec.value}</dd>
              </div>
            ))}
          </dl>

          <div className="detail-label tabular" style={{ marginTop: '2rem' }}>
            技术栈 STACK
          </div>
          <div className="stack-list tabular">
            {product.stack.map((tech) => (
              <span key={tech} className="stack-token">
                {tech}
              </span>
            ))}
          </div>
        </aside>

        <div className="detail-narrative">
          <section className="narrative-section">
            <h2 className="narrative-heading">背景与目标</h2>
            {product.overview.map((paragraph, idx) => (
              <p key={idx} className="narrative-para">
                {paragraph}
              </p>
            ))}
          </section>

          <section className="narrative-section">
            <h2 className="narrative-heading">核心架构与实践亮点</h2>
            <ul className="narrative-list">
              {product.highlights.map((point, idx) => (
                <li key={idx}>{point}</li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {/* 上一篇 / 下一篇产品切换 */}
      <nav className="detail-pager" aria-label="相邻产品导航">
        <div>
          {prevProduct && (
            <button
              type="button"
              className="pager-btn"
              onClick={() => onSelectProduct(prevProduct.slug)}
            >
              <span className="pager-hint tabular">← 上一个作品</span>
              <span className="pager-title">{prevProduct.name}</span>
            </button>
          )}
        </div>
        <div className="pager-right">
          {nextProduct && (
            <button
              type="button"
              className="pager-btn"
              onClick={() => onSelectProduct(nextProduct.slug)}
            >
              <span className="pager-hint tabular">下一个作品 →</span>
              <span className="pager-title">{nextProduct.name}</span>
            </button>
          )}
        </div>
      </nav>
    </article>
  );
};

export default ProductDetailView;

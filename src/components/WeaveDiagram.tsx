/**
 * @file WeaveDiagram.tsx
 * @author Cerror
 * @description 纬舟 WeftPilot 极简编织路径矢量标本图（呼应“编织协作路径、有序抵达”概念）
 * @created 2026-12-09
 * @updated 2026-12-09
 */

import React from 'react';

/**
 * 极简编织几何标本组件
 */
const WeaveDiagram: React.FC = () => {
  return (
    <div className="weave-diagram" aria-hidden="true">
      <svg viewBox="0 0 260 80" fill="none" className="weave-svg">
        <line
          x1="8"
          y1="40"
          x2="252"
          y2="40"
          stroke="var(--border-subtle)"
          strokeWidth="1"
        />
        <path
          d="M22 58 L66 20 L110 58 L154 20 L198 58 L238 24"
          stroke="var(--ink-primary)"
          strokeWidth="1.35"
          className="weave-path-primary"
        />
        <path
          d="M22 24 L66 58 L110 20 L154 58 L198 20 L238 54"
          stroke="var(--ink-muted)"
          strokeWidth="1"
          strokeDasharray="3 3"
          className="weave-path-secondary"
        />
        <circle cx="66" cy="20" r="3" fill="var(--ink-primary)" />
        <circle cx="154" cy="20" r="3.4" fill="var(--accent)" />
        <circle cx="238" cy="24" r="3" fill="var(--ink-primary)" />
      </svg>
    </div>
  );
};

export default WeaveDiagram;

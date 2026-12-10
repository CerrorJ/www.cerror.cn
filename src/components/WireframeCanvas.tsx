/**
 * @file WireframeCanvas.tsx
 * @author Cerror
 * @description 可交互的极简 3D 线框二十面体画布，响应光标移动与拖拽，自动适配亮/暗双主题
 * @created 2026-12-09
 * @updated 2026-12-09
 */

import React, { useEffect, useRef, useState } from 'react';
import { ThemeMode } from '../hooks/useTheme';

interface WireframeCanvasProps {
  theme: ThemeMode;
  compact?: boolean;
}

// 黄金比例二十面体顶点与边拓扑（模块级常量，零重复计算）
const PHI = (1 + Math.sqrt(5)) / 2;
const RAW_VERTS: [number, number, number][] = [
  [-1, PHI, 0],
  [1, PHI, 0],
  [-1, -PHI, 0],
  [1, -PHI, 0],
  [0, -1, PHI],
  [0, 1, PHI],
  [0, -1, -PHI],
  [0, 1, -PHI],
  [PHI, 0, -1],
  [PHI, 0, 1],
  [-PHI, 0, -1],
  [-PHI, 0, 1],
];

const EDGES: [number, number][] = [];
for (let i = 0; i < RAW_VERTS.length; i += 1) {
  for (let j = i + 1; j < RAW_VERTS.length; j += 1) {
    const dx = RAW_VERTS[i][0] - RAW_VERTS[j][0];
    const dy = RAW_VERTS[i][1] - RAW_VERTS[j][1];
    const dz = RAW_VERTS[i][2] - RAW_VERTS[j][2];
    if (Math.hypot(dx, dy, dz) < 2.1) {
      EDGES.push([i, j]);
    }
  }
}

/**
 * 极简精密 3D 线框交互标本组件
 */
const WireframeCanvas: React.FC<WireframeCanvasProps> = ({ theme, compact = false }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [angles, setAngles] = useState<{ x: string; y: string }>({ x: '23.0', y: '11.5' });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let rx = 0.4;
    let ry = 0.2;
    let targetRx = 0.4;
    let targetRy = 0.2;
    let pointerActive = false;
    let lastLabelSync = 0;

    /**
     * 读取当前主题对应的光学线条颜色
     */
    const getPalette = () => {
      const styles = getComputedStyle(document.documentElement);
      return {
        stroke: styles.getPropertyValue('--canvas-stroke').trim() || (theme === 'dark' ? '#e8e8e2' : '#111111'),
        node: styles.getPropertyValue('--canvas-node').trim() || (theme === 'dark' ? '#f2f2ee' : '#111111'),
        accent: styles.getPropertyValue('--canvas-accent').trim() || '#e8471c',
      };
    };

    /**
     * 按容器尺寸与设备像素比同步画布分辨率
     */
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
      targetRy = nx * 2.5;
      targetRx = -ny * 1.9;
      pointerActive = true;
    };

    const handlePointerLeave = () => {
      pointerActive = false;
    };

    canvas.addEventListener('pointermove', handlePointerMove);
    canvas.addEventListener('pointerleave', handlePointerLeave);

    /**
     * 逐帧投影与绘制二十面体线框
     */
    const renderFrame = (now: number) => {
      if (width <= 0 || height <= 0) {
        rafId = requestAnimationFrame(renderFrame);
        return;
      }

      const palette = getPalette();
      ctx.clearRect(0, 0, width, height);

      if (!pointerActive && !prefersReduced) {
        targetRy += 0.0042;
        targetRx += 0.0016;
      }

      rx += (targetRx - rx) * 0.065;
      ry += (targetRy - ry) * 0.065;

      const cx = width / 2;
      const cy = height / 2;
      const baseRadius = Math.min(width, height) * (compact ? 0.25 : 0.27);

      // 中心十字标尺与外圈细虚线仪盘
      ctx.strokeStyle = palette.stroke;
      ctx.globalAlpha = 0.2;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - 10, cy);
      ctx.lineTo(cx + 10, cy);
      ctx.moveTo(cx, cy - 10);
      ctx.lineTo(cx, cy + 10);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, baseRadius * 1.38, 0, Math.PI * 2);
      ctx.setLineDash([2, 6]);
      ctx.stroke();
      ctx.setLineDash([]);

      // 坐标投影
      const cosX = Math.cos(rx);
      const sinX = Math.sin(rx);
      const cosY = Math.cos(ry);
      const sinY = Math.sin(ry);

      const projected = RAW_VERTS.map(([x, y, z]) => {
        const x1 = x * cosY - z * sinY;
        const z1 = x * sinY + z * cosY;
        const y2 = y * cosX - z1 * sinX;
        const z2 = y * sinX + z1 * cosX;
        const scale = 3.6 / (4.4 - z2 * 0.45);
        return {
          x: cx + x1 * baseRadius * 0.62 * scale,
          y: cy + y2 * baseRadius * 0.62 * scale,
          z: z2,
        };
      });

      // 绘制边线（按深度映射透明度，营造真实空间景深）
      for (const [a, b] of EDGES) {
        const p1 = projected[a];
        const p2 = projected[b];
        const depth = Math.max(0, Math.min(1, ((p1.z + p2.z) / 2 + 2) / 4));
        ctx.strokeStyle = palette.stroke;
        ctx.globalAlpha = 0.14 + depth * 0.68;
        ctx.lineWidth = 0.8 + depth * 0.45;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }

      // 绘制顶点（0 号顶点使用克制国际橙作为方向参考点）
      projected.forEach((p, idx) => {
        const depth = Math.max(0, Math.min(1, (p.z + 2) / 4));
        ctx.globalAlpha = 0.25 + depth * 0.75;
        ctx.fillStyle = idx === 0 ? palette.accent : palette.node;
        ctx.beginPath();
        ctx.arc(p.x, p.y, idx === 0 ? 3.2 : 1.7, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.globalAlpha = 1;

      // 低频同步角度读数，避免每帧触发 React 重渲染
      if (now - lastLabelSync > 180) {
        lastLabelSync = now;
        const degX = (((rx * 180) / Math.PI) % 360 + 360) % 360;
        const degY = (((ry * 180) / Math.PI) % 360 + 360) % 360;
        setAngles({
          x: degX.toFixed(1),
          y: degY.toFixed(1),
        });
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [theme, compact]);

  return (
    <div className="wireframe-stage">
      <canvas
        ref={canvasRef}
        className="wireframe-canvas"
        aria-label="可交互三维几何线框模型"
      />
      <div className="wireframe-telemetry tabular" aria-hidden="true">
        <span>RX {angles.x}°</span>
        <span>RY {angles.y}°</span>
      </div>
    </div>
  );
};

export default WireframeCanvas;

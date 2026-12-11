/**
 * @file experience.ts
 * @author Cerror
 * @description 过往经历与工程演进时间轴数据（可按个人实际履历随时编辑）
 * @created 2026-12-09
 * @updated 2026-12-09
 */

/**
 * 单条经历数据结构
 */
export interface ExperienceEntry {
  period: string;
  role: string;
  context: string;
  summary: string;
}

/**
 * 工程与产品实践时间轴
 * 后续可直接替换为公司/团队具体履历，或与独立开源里程碑混排
 */
export const EXPERIENCES: ExperienceEntry[] = [
  {
    period: '2026 — 至今',
    role: 'Agent 开发',
    context: 'Linepin · Agent Team · MCP / CLI',
    summary:
      '由前端步入 Agent 工程，以飞书与终端 CLI 搭起多 Agent 生产内核 Agent Team，并向本机 AI 开发工作台「Linepin · 拾线」收束。',
  },
  {
    period: '2024 — 2025',
    role: '前端与 Web3D 图形',
    context: 'Cerebro3D · vue3-three-editor · Three.js / WebGL',
    summary:
      '沉入 WebGL 与三维视界，从 Vue 3 原型一路迭代至基于 React Three Fiber 的在线 3D 编辑器 Cerebro3D，沉淀场景架构与粒子天气系统。',
  },
  {
    period: '2017 — 2023',
    role: '前端工程',
    context: 'TypeScript · React / Vue · Architecture',
    summary:
      '在复杂交互、组件秩序与前端工程化之间打磨手感，留下持续写代码的习惯。',
  },
];

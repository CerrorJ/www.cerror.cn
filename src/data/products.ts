/**
 * @file products.ts
 * @author Cerror
 * @description 产品展示数据配置，基于 GitHub (CerrorJ) 真实项目维护
 * @created 2026-12-09
 * @updated 2026-12-09
 */

import githubReposData from '../content/github-repos.json';

/**
 * GitHub 同步仓库原始记录结构
 */
interface SyncedGithubRepo {
  name: string;
  fullName: string;
  description: string;
  language: string;
  topics: string[];
  stars: number;
  homepage?: string;
  repoUrl: string;
  createdYear: string;
  pushedAt: string;
}

/**
 * 产品视觉标本类型
 */
export type ProductSpecimenType = 'wireframe-3d' | 'weave-diagram' | 'kernel-spec' | 'minimal-index';

/**
 * 产品技术规格条目
 */
export interface ProductSpecItem {
  label: string;
  value: string;
}

/**
 * 产品数据结构
 */
export interface ProductItem {
  slug: string;
  index: string;
  name: string;
  subtitle: string;
  year: string;
  category: string;
  featured: boolean;
  specimen: ProductSpecimenType;
  tagline: string;
  summary: string;
  overview: string[];
  highlights: string[];
  stack: string[];
  specs: ProductSpecItem[];
  repoUrl: string;
  liveUrl?: string;
  liveLabel?: string;
}

/**
 * 手工精写的核心作品与已策展归档项目
 */
const CURATED_PRODUCTS: ProductItem[] = [
  {
    slug: 'cerebro3d',
    index: '01',
    name: 'Cerebro3D',
    subtitle: '在线 Web3D 场景编辑器',
    year: '2025',
    category: 'WEB3D / INTERACTIVE',
    featured: true,
    specimen: 'wireframe-3d',
    tagline: '在浏览器中完成三维场景构建、特效编排与实时预览。',
    summary: '基于 React Three Fiber 与 Three.js 的在线三维场景编辑器，集成粒子、动画关键帧与天气系统。',
    overview: [
      'Cerebro3D 是一套面向 Web 端的三维场景可视化编辑工具，目标是降低浏览器 3D 场景搭建与预览的工程门槛，让开发者与创作者可以直接在浏览器内完成场景编排。',
      '整体基于 React 18、TypeScript 与 React Three Fiber 构建，围绕声明式场景树管理、资源中心、粒子特效、动画关键帧与天气系统进行了模块化拆分，并支持线上直接访问体验。',
    ],
    highlights: [
      '声明式 3D 场景架构：基于 React Three Fiber 与 Three.js 封装场景树、相机与材质控制。',
      '内置粒子与天气系统：支持火焰、烟雾、雪花、雨雾等多种环境与粒子参数调节。',
      '关键帧动画与资源中心：提供在线动画编排能力与模型、材质、广告牌资源管理。',
      '前瞻探索 WebGPU 渲染管线与大场景压缩存储加载。',
    ],
    stack: ['React 18', 'TypeScript', 'React Three Fiber', 'Three.js', 'TailwindCSS', 'SCSS', 'Vite'],
    specs: [
      { label: '类型', value: 'Web 3D Editor' },
      { label: '渲染引擎', value: 'Three.js / WebGL2' },
      { label: '线上地址', value: 'cerebro3d.cerror.cn' },
      { label: '仓库状态', value: 'Public · MIT' },
    ],
    repoUrl: 'https://github.com/CerrorJ/Cerebro3D',
    liveUrl: 'https://cerebro3d.cerror.cn',
    liveLabel: 'cerebro3d.cerror.cn',
  },
  {
    slug: 'linepin',
    index: '02',
    name: 'Linepin · 拾线',
    subtitle: '本机 AI 开发工作台',
    year: '2026',
    category: 'DESKTOP / AI WORKBENCH',
    featured: true,
    specimen: 'weave-diagram',
    tagline: '面向个人与小团队的本机 AI 开发工作台。',
    summary: '面向个人与小团队的本机 AI 开发工作台。组织角色、团队、项目、需求与任务 Run 验收，消费 Agent-Team 内核并保留飞书入口。',
    overview: [
      'Linepin · 拾线是一套面向个人与小团队的本机 AI 开发工作台，以 Electron + React 承载桌面端主线，把角色、项目、需求与任务编织进清晰的本地协作路径。',
      '架构上以 Agent-Team 作为唯一执行内核，项目、角色、Run、调度、Git、CLI 与验收均由内核维护，桌面端严格消费固定版本协议产物，并支持中英文与浅色/深色主题偏好。',
    ],
    highlights: [
      '双 CLI 团队闭环：通过 CLI 驱动 Claude Code / Codex 执行能力，并保留飞书本机连接入口。',
      '角色生命周期与试运行：支持六步创建、独立运行设置、CLI 分项检查与固定版本快照启停。',
      '确定性执行与交付验收：覆盖执行前检查、Run 历史追溯、人工处理、技能与备份恢复闭环。',
      '跨平台桌面工程：已打通 Electron 开发/打包运行与 Windows / macOS 双平台 CI 验证。',
    ],
    stack: ['Electron', 'React', 'TypeScript', 'Agent-Team Kernel', 'CLI Orchestration'],
    specs: [
      { label: '定位', value: 'Local AI Dev Workbench' },
      { label: '核心内核', value: 'Agent-Team' },
      { label: '桌面形态', value: 'Electron + React' },
      { label: '仓库路径', value: 'CerrorJ/linepin' },
    ],
    repoUrl: 'https://github.com/CerrorJ/linepin',
  },
  {
    slug: 'agent-team',
    index: '03',
    name: 'Agent Team',
    subtitle: '多 Agent 个人生产系统内核',
    year: '2026',
    category: 'KERNEL / MCP & LARK',
    featured: true,
    specimen: 'kernel-spec',
    tagline: '把飞书变成 Claude Code 与 Codex 的多 Agent 协作指挥台。',
    summary: '基于飞书与 CLI 的多 Agent 个人生产系统内核，支持工具级实时进度、人类审批与故障自动接力。',
    overview: [
      '终端 AI 编程工具虽强，但在真实工程交付中常受限于“必须守在终端前、单兵上下文过载、黑盒运行不可控、模糊需求直接盲目开工”四大痛点。',
      'Agent Team 将每个飞书话题（Thread）映射为独立的持久化 CLI 会话，通过 stdio MCP 在 Team Leader、产品、研发、审查与测试 Bot 之间确定性流转交接单，并在遇到需求歧义或高危命令时主动暂停交由人类决策。',
    ],
    highlights: [
      'Thread as Task 状态机：支持 creating / active / idle / closed 持久化与服务重启无缝恢复。',
      '确定性交接与收件箱防重：基于 taskId / dispatchId / round 交接单模型与幂等去重机制。',
      '飞书 2.0 实时进度卡片：内置 1 秒节流合并，展示工具级中文轨迹、耗时、Token 与一键中止。',
      '分组容灾与故障接力：精准区分限流、额度耗尽、认证与服务异常，按模型冷却并调度同组备用 Bot。',
    ],
    stack: ['Node.js >=22', 'TypeScript Strict', 'Lark WebSocket', 'MCP SDK', 'Claude Code / Codex'],
    specs: [
      { label: '核心模型', value: 'Thread as Task' },
      { label: '通信协议', value: 'stdio MCP + Lark WS' },
      { label: '人工安全网', value: 'Grill-me & Approval Gate' },
      { label: '运行时', value: 'Node 22 / pnpm' },
    ],
    repoUrl: 'https://github.com/CerrorJ/Agent-Team',
  },
  {
    slug: 'cerror-skills-tools-agents',
    index: '04',
    name: 'Skills · Tools · Agents',
    subtitle: '个人 Agent 工程资源目录',
    year: '2026',
    category: 'CURATION / INDEX',
    featured: false,
    specimen: 'minimal-index',
    tagline: '面向日常 Agent 开发与使用的个人技能、工具与协作协议索引。',
    summary: '系统整理 25 个工程与设计 Skills、3 个高频 CLI/MCP 工具与 7 个 Agent 框架，按真实开发场景直接选用。',
    overview: [
      '在长期使用与构建 AI Agent 的过程中，真正决定产出上限的往往不是模型本身，而是围绕需求澄清、测试驱动、视觉品味约束和真实浏览器验收所建立的工作流资产。',
      '这个仓库按「需求澄清 → 工程实现 → 前端视觉打磨 → 浏览器验收与调研」四条真实工作场景，持续收录并标注每一项 Skill、Tool 与 Agent 项目的用途和上游出处。',
    ],
    highlights: [
      '按场景路由：覆盖新需求交付、旧界面去油腻重构、TDD 验证与跨会话 Handoff。',
      '前端品味专题：收录 frontend-design、anti-ui-slop、unslop 等反模板化视觉约束。',
      '透明溯源：每项资源清晰标注适用时机与上游开源地址，便于快速复用。',
    ],
    stack: ['Markdown', 'Agent Skills', 'MCP Tools', 'Engineering Workflow'],
    specs: [
      { label: '收录规模', value: '25 Skills · 3 Tools · 7 Agents' },
      { label: '更新频率', value: '持续维护' },
      { label: '仓库路径', value: 'CerrorJ/cerror-skills-tools-agents' },
    ],
    repoUrl: 'https://github.com/CerrorJ/cerror-skills-tools-agents',
  },
  {
    slug: 'vue3-three-editor',
    index: '05',
    name: 'vue3-three-editor',
    subtitle: 'Vue 3 三维编辑器早期原型',
    year: '2025',
    category: 'WEB3D / PROTOTYPE',
    featured: false,
    specimen: 'minimal-index',
    tagline: '基于 Vue 3 + TypeScript + Three.js 的 Web3D 编辑器技术探索。',
    summary: '在 Cerebro3D 之前的架构验证原型，探索 Vue 3 响应式状态与 Three.js 命令式渲染循环的边界划分。',
    overview: [
      '在正式构建 Cerebro3D 之前，通过 Vue 3 + Vite + Three.js 搭建了早期三维场景编辑器原型，用于验证画布交互、视图控制与 UI 状态解耦方案。',
      '这段原型实践直接沉淀为后续转向 React Three Fiber 声明式场景树架构的关键经验。',
    ],
    highlights: [
      '验证 Three.js 渲染循环与前端响应式框架代理对象隔离的最佳实践。',
      '为后续 Cerebro3D 的场景序列化、控制器封装与模块化架构奠定基础。',
    ],
    stack: ['Vue 3', 'TypeScript', 'Three.js', 'Vite'],
    specs: [
      { label: '类型', value: 'Architecture Prototype' },
      { label: '年份', value: '2025.03' },
      { label: '仓库路径', value: 'CerrorJ/vue3-three-editor' },
    ],
    repoUrl: 'https://github.com/CerrorJ/vue3-three-editor',
  },
];

/**
 * 从 GitHub URL 中提取小写仓库名，用于去重匹配
 * @param url 仓库链接
 */
function extractRepoKey(url: string): string {
  const clean = url.replace(/\/+$/, '');
  return (clean.split('/').pop() || '').toLowerCase();
}

/**
 * 将新出现的 GitHub 公开原创仓库转换为自动归档作品项
 * @param repo GitHub 仓库元数据
 * @param nextIndex 自动编号
 */
function mapSyncedRepoToProduct(repo: SyncedGithubRepo, nextIndex: number): ProductItem {
  const year = repo.pushedAt.slice(0, 4) || repo.createdYear;
  const categoryParts = [repo.language ? repo.language.toUpperCase() : 'OPEN SOURCE', 'GITHUB'];
  const summary = repo.description || `开源项目 ${repo.name}，托管于 GitHub (${repo.fullName})。`;
  const stack = [
    ...(repo.language ? [repo.language] : []),
    ...repo.topics.slice(0, 5),
  ];

  return {
    slug: repo.name.toLowerCase().replace(/[^a-z0-9-_]/g, '-'),
    index: String(nextIndex).padStart(2, '0'),
    name: repo.name,
    subtitle: repo.language ? `${repo.language} 开源项目` : '开源项目',
    year,
    category: categoryParts.join(' / '),
    featured: false,
    specimen: 'minimal-index',
    tagline: summary,
    summary,
    overview: [
      summary,
      `该作品由 GitHub 定时同步脚本自动从 ${repo.fullName} 收录，可在仓库中查看完整代码、提交历史与文档说明。`,
    ],
    highlights: [
      `最近代码更新于 ${repo.pushedAt}。`,
      ...(repo.stars > 0 ? [`当前 GitHub Star：${repo.stars}。`] : []),
      ...(repo.homepage ? [`已提供在线访问地址：${repo.homepage}。`] : []),
    ],
    stack: stack.length > 0 ? stack : ['GitHub'],
    specs: [
      { label: '仓库路径', value: repo.fullName },
      { label: '最近更新', value: repo.pushedAt },
      ...(repo.language ? [{ label: '主要语言', value: repo.language }] : []),
      ...(repo.stars > 0 ? [{ label: 'Stars', value: String(repo.stars) }] : []),
    ],
    repoUrl: repo.repoUrl,
    liveUrl: repo.homepage,
    liveLabel: repo.homepage ? repo.homepage.replace(/^https?:\/\//, '') : undefined,
  };
}

/**
 * 合并手工精写作品与 GitHub 新增原创公开仓库
 */
function buildMergedProducts(): ProductItem[] {
  const syncedRepos = (githubReposData.repos || []) as SyncedGithubRepo[];
  const curatedKeys = new Set(CURATED_PRODUCTS.map((item) => extractRepoKey(item.repoUrl)));

  const extraProducts = syncedRepos
    .filter((repo) => !curatedKeys.has(repo.name.toLowerCase()))
    .map((repo, idx) => mapSyncedRepoToProduct(repo, CURATED_PRODUCTS.length + idx + 1));

  return [...CURATED_PRODUCTS, ...extraProducts];
}

/**
 * 全站展示作品列表（精写主展台 + 自动同步新增原创仓库）
 */
export const PRODUCTS: ProductItem[] = buildMergedProducts();

/**
 * 根据 slug 获取单个产品详情
 * @param slug 产品唯一标识
 */
export function getProductBySlug(slug: string): ProductItem | undefined {
  return PRODUCTS.find((item) => item.slug === slug);
}

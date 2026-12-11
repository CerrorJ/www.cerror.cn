/**
 * @file profile.ts
 * @author Cerror
 * @description 个人基础信息、定位宣言、联系方式与备案配置
 * @created 2026-12-09
 * @updated 2026-12-09
 */

/**
 * 个人外部链接项
 */
export interface SocialLink {
  label: string;
  href: string;
  external?: boolean;
}

/**
 * 个人基础档案配置
 * 修改此文件即可同步更新全站个人介绍与页脚信息
 */
export const PROFILE = {
  name: 'Cerror',
  handle: 'CerrorJ',
  location: '北京',
  headlineLine1: '少言，多造。',
  headlineLine2: '作品之外，别无注脚。',
  bio: 'Cerror。做 Agent 开发，偏爱安静而有秩序的系统。这里不写简历，只留仍在演进的作品，与无人催促时的手记。',
  now: '推进「Linepin · 拾线」本机 AI 开发工作台与 Agent-Team 协作内核；闲时维护个人 Skills 与工具索引。',
  sinceYear: '2017',
  copyrightYear: '2026',
  icpNumber: '京ICP备2025130821号',
  icpUrl: 'https://beian.miit.gov.cn/',
  links: [
    { label: 'GitHub', href: 'https://github.com/CerrorJ', external: true },
    {
      label: 'Skills 目录',
      href: 'https://github.com/CerrorJ/cerror-skills-tools-agents',
      external: true,
    },
    { label: 'Email', href: 'mailto:chijun192@gmail.com', external: false },
  ] as SocialLink[],
};

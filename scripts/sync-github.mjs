/**
 * @file sync-github.mjs
 * @author Cerror
 * @description 自动拉取 GitHub (CerrorJ) 公开原创仓库，生成 src/content/github-repos.json
 *              主展台作品仍保留 src/data/products.ts 精写文案，新创建的原创仓库会自动收录进归档列表
 * @created 2026-12-09
 * @updated 2026-12-09
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const OUTPUT_JSON_PATH = path.join(ROOT_DIR, 'src', 'content', 'github-repos.json');
const GITHUB_USER = process.env.GITHUB_USERNAME || 'CerrorJ';

// 不作为作品展示的仓库（如本站自身、Profile 仓库）
const IGNORED_REPOS = new Set(['www.cerror.cn', GITHUB_USER.toLowerCase()]);

/**
 * 调用 GitHub REST API 拉取用户全部公开仓库
 */
async function fetchPublicRepos() {
  const token = process.env.GITHUB_TOKEN || process.env.BRAIN_READ_TOKEN || '';
  const headers = {
    'User-Agent': 'cerror-homepage-sync',
    Accept: 'application/vnd.github+json',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const url = `https://api.github.com/users/${encodeURIComponent(GITHUB_USER)}/repos?per_page=100&sort=updated&type=owner`;
  const res = await fetch(url, { headers });

  if (!res.ok) {
    throw new Error(`拉取 GitHub 仓库失败 (${res.status} ${res.statusText})`);
  }

  return res.json();
}

/**
 * 提取年份字符串（YYYY）
 * @param {string} isoDate ISO 时间字符串
 */
function extractYear(isoDate) {
  if (!isoDate) return String(new Date().getFullYear());
  const match = String(isoDate).match(/^(\d{4})/);
  return match ? match[1] : String(new Date().getFullYear());
}

/**
 * 执行同步主流程
 */
async function main() {
  console.log(`正在拉取 GitHub (${GITHUB_USER}) 公开原创仓库...`);
  const allRepos = await fetchPublicRepos();

  const originalRepos = allRepos
    .filter((repo) => {
      if (!repo || repo.fork || repo.private || repo.archived) return false;
      if (IGNORED_REPOS.has(String(repo.name || '').toLowerCase())) return false;
      return true;
    })
    .map((repo) => ({
      name: repo.name,
      fullName: repo.full_name,
      description: (repo.description || '').trim(),
      language: repo.language || '',
      topics: Array.isArray(repo.topics) ? repo.topics : [],
      stars: Number(repo.stargazers_count || 0),
      homepage: (repo.homepage || '').trim() || undefined,
      repoUrl: repo.html_url,
      createdYear: extractYear(repo.created_at),
      pushedAt: (repo.pushed_at || repo.updated_at || '').slice(0, 10),
    }))
    .sort((a, b) => b.pushedAt.localeCompare(a.pushedAt));

  const payload = {
    user: GITHUB_USER,
    syncedAt: new Date().toISOString().slice(0, 10),
    count: originalRepos.length,
    repos: originalRepos,
  };

  fs.mkdirSync(path.dirname(OUTPUT_JSON_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_JSON_PATH, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');

  console.log(
    `同步完成：共拉取 ${originalRepos.length} 个原创公开仓库（${originalRepos.map((r) => r.name).join(' / ')}）。`,
  );
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});

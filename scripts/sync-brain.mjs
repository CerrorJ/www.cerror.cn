/**
 * @file sync-brain.mjs
 * @author Cerror
 * @description 从私有仓库 CerrorJ/Cerror-Brain 的 Resources/ 目录同步手记与配图到本站
 *              通过 --no-checkout 直接读取 Git 对象，彻底规避 Windows 长路径与特殊字符文件名限制
 * @created 2026-12-09
 * @updated 2026-12-09
 */

import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const OUTPUT_JSON_PATH = path.join(ROOT_DIR, 'src', 'content', 'brain-notes.json');
const ASSETS_OUT_DIR = path.join(ROOT_DIR, 'public', 'brain-assets');

const REPO_OWNER = process.env.BRAIN_REPO_OWNER || 'CerrorJ';
const REPO_NAME = process.env.BRAIN_REPO_NAME || 'Cerror-Brain';
const REPO_BRANCH = process.env.BRAIN_REPO_BRANCH || 'main';
const SOURCE_SUBDIR = (process.env.BRAIN_SOURCE_DIR || 'Resources').replace(/^\/+|\/+$/g, '');

// 跳过的索引文件或非正文文件
const IGNORED_FILENAMES = new Set(['_index.md', '公众号文章索引.md', 'README.md', 'index.md']);

/**
 * 递归收集本地目录下所有相对路径（仅在 BRAIN_LOCAL_PATH 模式使用）
 * @param {string} rootDir 根目录
 * @param {string} currentDir 当前目录
 * @returns {string[]}
 */
function walkLocalRelPaths(rootDir, currentDir = rootDir) {
  if (!fs.existsSync(currentDir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(currentDir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const full = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkLocalRelPaths(rootDir, full));
    } else if (entry.isFile()) {
      results.push(path.relative(rootDir, full).replace(/\\/g, '/'));
    }
  }
  return results;
}

/**
 * 解析可选 YAML 风格 Frontmatter
 * @param {string} raw 原始文本
 */
function parseFrontmatter(raw) {
  const normalized = raw.replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) {
    return { meta: {}, body: normalized.trim() };
  }

  const meta = {};
  for (const line of match[1].split('\n')) {
    const sep = line.indexOf(':');
    if (sep === -1) continue;
    const key = line.slice(0, sep).trim();
    let val = line.slice(sep + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (key) meta[key] = val;
  }

  return { meta, body: match[2].trim() };
}

/**
 * 根据相对路径生成稳定短 Slug，确保 URL 简洁且跨平台一致
 * @param {string} relPath 仓库内相对路径
 */
function createStableSlug(relPath) {
  return crypto.createHash('sha256').update(relPath.replace(/\\/g, '/')).digest('hex').slice(0, 10);
}

/**
 * 从文件名提取默认标题（去掉前置序号如 "01 "）
 * @param {string} fileName 文件名
 */
function titleFromFilename(fileName) {
  return fileName.replace(/\.md$/i, '').replace(/^\d+[\s._-]+/, '').trim();
}

/**
 * 格式化日期为 YYYY.MM.DD
 * @param {string} rawDate 原始日期字符串
 */
function formatDisplayDate(rawDate) {
  if (!rawDate) return '';
  const match = rawDate.match(/(\d{4})[-./](\d{1,2})(?:[-./](\d{1,2}))?/);
  if (!match) return rawDate;
  const year = match[1];
  const month = match[2].padStart(2, '0');
  const day = match[3] ? match[3].padStart(2, '0') : '';
  return day ? `${year}.${month}.${day}` : `${year}.${month}`;
}

/**
 * 提取正文首段纯文本作为摘要
 * @param {string} body 正文
 */
function extractSummary(body) {
  for (const rawLine of body.split('\n')) {
    const line = rawLine.trim();
    if (!line) continue;
    if (
      line.startsWith('#') ||
      line.startsWith('>') ||
      line.startsWith('![') ||
      line.startsWith('```') ||
      line.startsWith('|') ||
      /^[-*]\s+/.test(line)
    ) {
      continue;
    }
    const clean = line
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/\[\[([^|\]]+)\|([^\]]+)\]\]/g, '$2')
      .replace(/\[\[([^\]]+)\]\]/g, '$1')
      .replace(/[*_`]/g, '')
      .trim();
    if (clean.length > 16) {
      return clean.length > 120 ? `${clean.slice(0, 120).trim()}…` : clean;
    }
  }
  return '';
}

/**
 * 估算中英文阅读时长（分钟）
 * @param {string} text Markdown 正文
 */
function estimateReadMinutes(text) {
  const plain = text.replace(/```[\s\S]*?```/g, ' ').replace(/[#>*`[\]()_-]/g, ' ');
  const cnChars = (plain.match(/[\u4e00-\u9fa5]/g) || []).length;
  const enWords = (plain.replace(/[\u4e00-\u9fa5]/g, ' ').match(/[A-Za-z0-9]+/g) || []).length;
  return Math.max(1, Math.round((cnChars + enWords * 1.4) / 360));
}

/**
 * 创建知识库读取适配器（支持本地目录或 Git --no-checkout 远端仓库）
 */
function openBrainSource() {
  if (process.env.BRAIN_LOCAL_PATH) {
    const localDir = path.resolve(process.env.BRAIN_LOCAL_PATH);
    if (!fs.existsSync(localDir)) {
      throw new Error(`指定的本地目录不存在: ${localDir}`);
    }
    return {
      listFiles: () => walkLocalRelPaths(localDir),
      readText: (relPath) => fs.readFileSync(path.join(localDir, relPath), 'utf8'),
      readBuffer: (relPath) => fs.readFileSync(path.join(localDir, relPath)),
      getCommitDate: () => new Date().toISOString().slice(0, 10),
      cleanup: () => {},
    };
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cerror-brain-'));
  const token = process.env.BRAIN_READ_TOKEN || process.env.GITHUB_TOKEN || '';
  const cloneUrl = token
    ? `https://x-access-token:${token}@github.com/${REPO_OWNER}/${REPO_NAME}.git`
    : `https://github.com/${REPO_OWNER}/${REPO_NAME}.git`;

  console.log(`正在拉取 ${REPO_OWNER}/${REPO_NAME} (${REPO_BRANCH})...`);
  try {
    execFileSync(
      'git',
      [
        'clone',
        '--depth',
        '1',
        '--no-checkout',
        '--branch',
        REPO_BRANCH,
        '--single-branch',
        cloneUrl,
        tmpDir,
      ],
      { stdio: ['ignore', 'pipe', 'pipe'] },
    );
  } catch (err) {
    fs.rmSync(tmpDir, { recursive: true, force: true });
    const stderr = err?.stderr ? String(err.stderr).replace(/x-access-token:[^@]+@/g, 'x-access-token:***@') : '';
    throw new Error(
      `拉取 ${REPO_OWNER}/${REPO_NAME} 失败。请确认已配置 GitHub 访问凭证或在 CI 中设置 BRAIN_READ_TOKEN。\n${stderr}`,
    );
  }

  return {
    listFiles: () => {
      const out = execFileSync(
        'git',
        ['-C', tmpDir, '-c', 'core.quotepath=false', 'ls-tree', '-r', '--name-only', 'HEAD'],
        { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 },
      );
      return out
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);
    },
    readText: (relPath) =>
      execFileSync('git', ['-C', tmpDir, 'show', `HEAD:${relPath}`], {
        encoding: 'utf8',
        maxBuffer: 20 * 1024 * 1024,
      }),
    readBuffer: (relPath) =>
      execFileSync('git', ['-C', tmpDir, 'show', `HEAD:${relPath}`], {
        maxBuffer: 30 * 1024 * 1024,
      }),
    getCommitDate: (relPath) => {
      try {
        return execFileSync('git', ['-C', tmpDir, 'log', '-1', '--format=%cs', '--', relPath], {
          encoding: 'utf8',
          stdio: ['ignore', 'pipe', 'ignore'],
        }).trim();
      } catch {
        return '';
      }
    },
    cleanup: () => fs.rmSync(tmpDir, { recursive: true, force: true }),
  };
}

/**
 * 执行同步主流程
 */
function main() {
  const source = openBrainSource();

  try {
    const allFiles = source.listFiles();
    const sourcePrefix = `${SOURCE_SUBDIR}/`;

    const mdRelPaths = allFiles.filter((relPath) => {
      if (!relPath.startsWith(sourcePrefix)) return false;
      if (!relPath.toLowerCase().endsWith('.md')) return false;
      const baseName = path.posix.basename(relPath);
      if (baseName.startsWith('.') || IGNORED_FILENAMES.has(baseName)) return false;
      return true;
    });

    // 构建附件查找索引（attachments/...）
    const attachmentByRel = new Map();
    const attachmentByBase = new Map();
    for (const relPath of allFiles) {
      if (!relPath.startsWith('attachments/')) continue;
      const base = path.posix.basename(relPath);
      if (base.startsWith('.')) continue;
      attachmentByRel.set(relPath, relPath);
      attachmentByRel.set(relPath.slice('attachments/'.length), relPath);
      if (!attachmentByBase.has(base)) {
        attachmentByBase.set(base, relPath);
      }
    }

    // 第一遍：解析文章元数据并建立 Wikilink 索引
    const rawEntries = [];
    const wikilinkLookup = new Map();

    for (const relPath of mdRelPaths) {
      const relFromSource = relPath.slice(sourcePrefix.length);
      const parts = relFromSource.split('/');
      const topic = parts.length > 1 ? parts[0] : '未分类';
      const fileName = parts[parts.length - 1];
      const fileStem = fileName.replace(/\.md$/i, '');

      const rawText = source.readText(relPath);
      const { meta, body: initialBody } = parseFrontmatter(rawText);

      // 支持未来通过 Frontmatter 显式标记私密笔记不公开
      if (meta.private === 'true' || meta.publish === 'false') {
        continue;
      }

      let body = initialBody;
      let title = meta.title || '';

      const h1Match = body.match(/^#\s+(.+)\n?/);
      if (h1Match) {
        if (!title) title = h1Match[1].trim();
        body = body.slice(h1Match[0].length).trimStart();
      }
      if (!title) {
        title = titleFromFilename(fileName);
      }

      let sourceUrl = meta.sourceUrl || meta.externalUrl || '';
      let sourceLabel = meta.sourceLabel || '';
      let updatedRaw = meta.updated || meta.date || '';

      const metaQuoteMatch = body.match(/^>\s*(.+)\n?/);
      if (metaQuoteMatch) {
        const quoteLine = metaQuoteMatch[1];
        const linkMatch = quoteLine.match(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/);
        const dateMatch = quoteLine.match(/(\d{4}[-./]\d{1,2}[-./]\d{1,2})/);

        if (linkMatch || dateMatch) {
          if (linkMatch && !sourceUrl) {
            sourceLabel = linkMatch[1].trim();
            sourceUrl = linkMatch[2].trim();
          }
          if (dateMatch && !updatedRaw) {
            updatedRaw = dateMatch[1];
          }
          if (quoteLine.includes('阅读整理于') || quoteLine.includes('原文')) {
            body = body.slice(metaQuoteMatch[0].length).replace(/^(?:>\s*\n)+/, '').trimStart();
          }
        }
      }

      if (!updatedRaw) {
        updatedRaw = source.getCommitDate(relPath) || '2026-11-06';
      }

      const slug = meta.slug || createStableSlug(relPath);
      const entry = {
        slug,
        title,
        topic: meta.topic || topic,
        updated: formatDisplayDate(updatedRaw),
        updatedSort: updatedRaw.replace(/[./]/g, '-'),
        sourceUrl: sourceUrl || undefined,
        sourceLabel: sourceLabel || undefined,
        summary: meta.summary || extractSummary(body),
        readMinutes: estimateReadMinutes(body),
        bodyMarkdown: body,
        relPath,
        relFromSource,
      };

      rawEntries.push(entry);
      wikilinkLookup.set(relFromSource.replace(/\.md$/i, ''), entry);
      wikilinkLookup.set(fileStem, entry);
      wikilinkLookup.set(title, entry);
    }

    // 清理并按需复制被文章引用的配图到 public/brain-assets/
    fs.rmSync(ASSETS_OUT_DIR, { recursive: true, force: true });
    let copiedAssetCount = 0;

    /**
     * 解析并复制被文章引用的图片附件
     * @param {string} targetRef 图片引用
     * @param {string} noteRelPath 文章在仓库内的相对路径
     */
    const resolveAndCopyImage = (targetRef, noteRelPath) => {
      const cleanRef = decodeURIComponent(targetRef.trim().split('|')[0]).replace(/\\/g, '/');
      if (/^https?:\/\//i.test(cleanRef)) {
        return cleanRef;
      }

      const normalizedRel = path.posix.normalize(
        path.posix.join(path.posix.dirname(noteRelPath), cleanRef),
      );

      let matchedAssetRel = null;
      if (attachmentByRel.has(normalizedRel)) {
        matchedAssetRel = attachmentByRel.get(normalizedRel);
      } else if (attachmentByRel.has(cleanRef)) {
        matchedAssetRel = attachmentByRel.get(cleanRef);
      } else if (attachmentByBase.has(path.posix.basename(cleanRef))) {
        matchedAssetRel = attachmentByBase.get(path.posix.basename(cleanRef));
      }

      if (!matchedAssetRel) return null;

      const ext = path.posix.extname(matchedAssetRel) || '.png';
      const safeName = `${crypto.createHash('md5').update(matchedAssetRel).digest('hex').slice(0, 10)}${ext}`;

      fs.mkdirSync(ASSETS_OUT_DIR, { recursive: true });
      const destPath = path.join(ASSETS_OUT_DIR, safeName);
      if (!fs.existsSync(destPath)) {
        fs.writeFileSync(destPath, source.readBuffer(matchedAssetRel));
        copiedAssetCount += 1;
      }

      return `/brain-assets/${safeName}`;
    };

    // 第二遍：重写 Obsidian 图片与双链语法
    const processedNotes = rawEntries.map((entry) => {
      let body = entry.bodyMarkdown;

      body = body.replace(/!\[\[([^\]]+)\]\]/g, (_match, inner) => {
        const [ref, alt] = inner.split('|');
        const publicUrl = resolveAndCopyImage(ref, entry.relPath);
        if (!publicUrl) return '';
        const safeAlt = (alt || path.posix.basename(ref, path.posix.extname(ref))).trim();
        return `![${safeAlt}](${publicUrl})`;
      });

      body = body.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (match, alt, rawUrl) => {
        const trimmed = rawUrl.trim();
        if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('/brain-assets/')) {
          return match;
        }
        const publicUrl = resolveAndCopyImage(trimmed, entry.relPath);
        return publicUrl ? `![${alt}](${publicUrl})` : '';
      });

      body = body.replace(/\[\[([^\]]+)\]\]/g, (_match, inner) => {
        const [rawTarget, alias] = inner.split('|');
        const cleanTarget = rawTarget.split('#')[0].replace(/\.md$/i, '').trim();
        const linked = wikilinkLookup.get(cleanTarget);
        const label = (alias || titleFromFilename(path.posix.basename(cleanTarget))).trim();
        if (linked) {
          return `[${label}](#/garden/${linked.slug})`;
        }
        return label;
      });

      return {
        slug: entry.slug,
        title: entry.title,
        topic: entry.topic,
        updated: entry.updated,
        updatedSort: entry.updatedSort,
        sourceUrl: entry.sourceUrl,
        sourceLabel: entry.sourceLabel,
        summary: entry.summary,
        readMinutes: entry.readMinutes,
        bodyMarkdown: body.trim(),
        relFromSource: entry.relFromSource,
      };
    });

    // 按日期倒序，同日按目录和编号自然排序
    processedNotes.sort((a, b) => {
      const byDate = b.updatedSort.localeCompare(a.updatedSort);
      if (byDate !== 0) return byDate;
      return a.relFromSource.localeCompare(b.relFromSource, 'zh-CN', { numeric: true });
    });

    const finalNotes = processedNotes.map((note, idx) => ({
      id: String(idx + 1).padStart(2, '0'),
      slug: note.slug,
      title: note.title,
      topic: note.topic,
      updated: note.updated,
      sourceUrl: note.sourceUrl,
      sourceLabel: note.sourceLabel,
      summary: note.summary,
      readMinutes: note.readMinutes,
      bodyMarkdown: note.bodyMarkdown,
    }));

    const payload = {
      sourceRepo: `${REPO_OWNER}/${REPO_NAME}`,
      sourceDir: SOURCE_SUBDIR,
      syncedAt: new Date().toISOString().slice(0, 10),
      count: finalNotes.length,
      notes: finalNotes,
    };

    fs.mkdirSync(path.dirname(OUTPUT_JSON_PATH), { recursive: true });
    fs.writeFileSync(OUTPUT_JSON_PATH, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');

    const topicsSummary = [...new Set(finalNotes.map((n) => n.topic))];
    console.log(
      `同步完成：共收录 ${finalNotes.length} 篇手记（${topicsSummary.length} 个主题：${topicsSummary.join(' / ')}），复制配图 ${copiedAssetCount} 张。`,
    );
  } finally {
    source.cleanup();
  }
}

main();

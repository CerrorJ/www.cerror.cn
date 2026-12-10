/**
 * @file markdown.ts
 * @author Cerror
 * @description 零依赖轻量级 Markdown 解析与安全 HTML 渲染器，支持图片、表格、代码块与引用块
 * @created 2026-12-09
 * @updated 2026-12-09
 */

/**
 * 解析后的 Frontmatter 键值对
 */
export interface FrontmatterResult {
  meta: Record<string, string>;
  body: string;
}

/**
 * 转义 HTML 特殊字符，防止 XSS 注入
 * @param text 原始文本
 */
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * 校验链接或图片协议安全性，仅放行 http/https/mailto/相对路径
 * @param rawUrl 原始地址
 */
function sanitizeUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('#') ||
    trimmed.startsWith('/')
  ) {
    return escapeHtml(trimmed);
  }
  return '#';
}

/**
 * 解析行内 Markdown 语法（行内代码、图片、链接、加粗、斜体）
 * @param line 单行文本
 */
function parseInline(line: string): string {
  const codePlaceholders: string[] = [];

  // 先提取行内代码，避免内部符号被二次转义或格式化
  let processed = line.replace(/`([^`]+)`/g, (_match, code: string) => {
    const token = `@@INLINE_CODE_${codePlaceholders.length}@@`;
    codePlaceholders.push(`<code>${escapeHtml(code)}</code>`);
    return token;
  });

  processed = escapeHtml(processed);

  // 行内图片 ![alt](url)
  processed = processed.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_m, alt: string, url: string) => {
    const safeSrc = sanitizeUrl(url);
    return `<img src="${safeSrc}" alt="${alt}" loading="lazy" />`;
  });

  // 链接 [text](url)
  processed = processed.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, label: string, url: string) => {
    const safeHref = sanitizeUrl(url);
    const isExternal = safeHref.startsWith('http://') || safeHref.startsWith('https://');
    const attrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `<a href="${safeHref}"${attrs}>${label}</a>`;
  });

  // 加粗 **text**
  processed = processed.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

  // 斜体 *text*
  processed = processed.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1<em>$2</em>');

  // 还原行内代码占位
  codePlaceholders.forEach((snippet, idx) => {
    processed = processed.replace(`@@INLINE_CODE_${idx}@@`, snippet);
  });

  return processed;
}

/**
 * 解析 Markdown 文件顶部的 YAML 风格 Frontmatter
 * @param raw 原始 Markdown 文本
 */
export function parseFrontmatter(raw: string): FrontmatterResult {
  const normalized = raw.replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);

  if (!match) {
    return { meta: {}, body: normalized.trim() };
  }

  const meta: Record<string, string> = {};
  const lines = match[1].split('\n');

  for (const line of lines) {
    const sep = line.indexOf(':');
    if (sep === -1) continue;
    const key = line.slice(0, sep).trim();
    let value = line.slice(sep + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (key) {
      meta[key] = value;
    }
  }

  return {
    meta,
    body: match[2].trim(),
  };
}

/**
 * 将 Markdown 正文渲染为语义化 HTML
 * 支持标题、独立配图、段落、代码块、引用、无序/有序列表、表格与分割线
 * @param markdown Markdown 正文
 */
export function renderMarkdownToHtml(markdown: string): string {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // 围栏代码块 ```lang
    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1;
      const langAttr = lang ? ` data-lang="${escapeHtml(lang)}"` : '';
      blocks.push(`<pre${langAttr}><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
      continue;
    }

    // 水平分割线
    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      blocks.push('<hr />');
      i += 1;
      continue;
    }

    // 独立图片块 ![alt](url)
    const imageBlockMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imageBlockMatch) {
      const alt = escapeHtml(imageBlockMatch[1].trim());
      const src = sanitizeUrl(imageBlockMatch[2]);
      blocks.push(`<figure class="md-figure"><img src="${src}" alt="${alt}" loading="lazy" /></figure>`);
      i += 1;
      continue;
    }

    // 标题 # ~ ####
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      blocks.push(`<h${level}>${parseInline(headingMatch[2])}</h${level}>`);
      i += 1;
      continue;
    }

    // 引用块 >（自动过滤空引用行）
    if (trimmed.startsWith('>')) {
      const quoteParagraphs: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        const content = lines[i].trim().replace(/^>\s?/, '').trim();
        if (content) {
          quoteParagraphs.push(`<p>${parseInline(content)}</p>`);
        }
        i += 1;
      }
      if (quoteParagraphs.length > 0) {
        blocks.push(`<blockquote>${quoteParagraphs.join('')}</blockquote>`);
      }
      continue;
    }

    // Markdown 表格
    if (
      trimmed.includes('|') &&
      i + 1 < lines.length &&
      /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1].trim())
    ) {
      const parseCells = (row: string) =>
        row
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((cell) => cell.trim());

      const headers = parseCells(lines[i]);
      i += 2;
      const bodyRows: string[][] = [];
      while (i < lines.length && lines[i].trim().includes('|')) {
        bodyRows.push(parseCells(lines[i]));
        i += 1;
      }

      const thead = `<thead><tr>${headers.map((h) => `<th>${parseInline(h)}</th>`).join('')}</tr></thead>`;
      const tbody = `<tbody>${bodyRows
        .map((r) => `<tr>${r.map((c) => `<td>${parseInline(c)}</td>`).join('')}</tr>`)
        .join('')}</tbody>`;
      blocks.push(`<div class="md-table-wrap"><table>${thead}${tbody}</table></div>`);
      continue;
    }

    // 无序列表
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(`<li>${parseInline(lines[i].trim().replace(/^[-*]\s+/, ''))}</li>`);
        i += 1;
      }
      blocks.push(`<ul>${items.join('')}</ul>`);
      continue;
    }

    // 有序列表
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(`<li>${parseInline(lines[i].trim().replace(/^\d+\.\s+/, ''))}</li>`);
        i += 1;
      }
      blocks.push(`<ol>${items.join('')}</ol>`);
      continue;
    }

    // 普通段落
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('>') &&
      !/^!\[([^\]]*)\]\(([^)]+)\)$/.test(lines[i].trim()) &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !/^(-{3,}|\*{3,})$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    blocks.push(`<p>${parseInline(paraLines.join(' '))}</p>`);
  }

  return blocks.join('\n');
}

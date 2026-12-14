/* ============================================================
   Markdown Preview (GFM-compatible, 100% client-side)
   Zero external dependencies, XSS-safe HTML escaping & URL filter.
   ============================================================ */
(function () {
  'use strict';

  function escHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeUrl(url) {
    const raw = String(url || '').trim();
    if (!raw) return '#';
    const cleaned = raw.replace(/[\u0000-\u0020]+/g, '');
    if (cleaned.startsWith('#') || cleaned.startsWith('/') || cleaned.startsWith('./') || cleaned.startsWith('../')) {
      return raw;
    }
    const schemeMatch = cleaned.match(/^([a-zA-Z][a-zA-Z0-9+.-]*):/);
    if (!schemeMatch) {
      return raw;
    }
    const scheme = schemeMatch[1].toLowerCase();
    if (scheme === 'http' || scheme === 'https' || scheme === 'mailto') {
      return raw;
    }
    return '#';
  }

  function parseLinkTarget(rawTarget) {
    let s = rawTarget.trim();
    let title = '';
    const titleMatch = s.match(/^(.*?)\s+(?:"([^"]*)"|'([^']*)')\s*$/);
    if (titleMatch) {
      s = titleMatch[1].trim();
      title = titleMatch[2] !== undefined ? titleMatch[2] : titleMatch[3];
    }
    if (s.startsWith('<') && s.endsWith('>')) {
      s = s.slice(1, -1).trim();
    }
    return { url: sanitizeUrl(s), title };
  }

  function parseInline(text) {
    if (!text) return '';

    const tokens = [];
    const stash = html => {
      const idx = tokens.length;
      tokens.push(html);
      return `\u0000MDT${idx}\u0000`;
    };

    // 1. Protect inline code spans (`...` or ``...``)
    let out = String(text).replace(/(`+)([\s\S]*?)\1/g, (_, ticks, code) => {
      let inner = code;
      if (inner.length >= 2 && inner.startsWith(' ') && inner.endsWith(' ') && inner.trim().length > 0) {
        inner = inner.slice(1, -1);
      }
      return stash(`<code>${escHtml(inner)}</code>`);
    });

    // 2. Protect escaped punctuation (\* \_ \` \[ \] \\ etc.)
    out = out.replace(/\\([\\`*_{}[\]()#+\-.!|>~])/g, (_, ch) => stash(escHtml(ch)));

    // 3. Images ![alt](url "title")
    out = out.replace(/!\[([^\]]*)\]\(([^)\n]+)\)/g, (_, alt, target) => {
      const { url, title } = parseLinkTarget(target);
      const titleAttr = title ? ` title="${escHtml(title)}"` : '';
      return stash(`<img src="${escHtml(url)}" alt="${escHtml(alt)}"${titleAttr} loading="lazy">`);
    });

    // 4. Links [label](url "title")
    out = out.replace(/\[([^\]]+)\]\(([^)\n]+)\)/g, (_, label, target) => {
      const { url, title } = parseLinkTarget(target);
      const titleAttr = title ? ` title="${escHtml(title)}"` : '';
      return stash(`<a href="${escHtml(url)}"${titleAttr} target="_blank" rel="noopener noreferrer">${parseInlineNoLinks(label)}</a>`);
    });

    // 5. Autolinks <https://...> or <mailto:...>
    out = out.replace(/<((?:https?:\/\/|mailto:)[^>\s]+)>/gi, (_, rawUrl) => {
      const safe = sanitizeUrl(rawUrl);
      const label = rawUrl.replace(/^mailto:/i, '');
      return stash(`<a href="${escHtml(safe)}" target="_blank" rel="noopener noreferrer">${escHtml(label)}</a>`);
    });

    // 6. Bare URLs
    out = out.replace(/(^|[\s(>])((?:https?:\/\/)[^\s<)"']+)/gi, (m, pre, rawUrl) => {
      let url = rawUrl;
      let trailing = '';
      while (/[.,;:!?)]$/.test(url)) {
        if (url.endsWith(')') && (url.match(/\(/g) || []).length >= (url.match(/\)/g) || []).length) {
          break;
        }
        trailing = url.slice(-1) + trailing;
        url = url.slice(0, -1);
      }
      const safe = sanitizeUrl(url);
      return `${pre}${stash(`<a href="${escHtml(safe)}" target="_blank" rel="noopener noreferrer">${escHtml(url)}</a>`)}${trailing}`;
    });

    // 7. Escape remaining raw HTML characters
    out = escHtml(out);

    // 8. Emphasis, strong & strikethrough
    out = formatEmphasis(out);

    // 9. Restore stashed tokens (iterate in case nested)
    let guard = 0;
    while (out.includes('\u0000MDT') && guard++ < 10) {
      out = out.replace(/\u0000MDT(\d+)\u0000/g, (_, i) => tokens[Number(i)] || '');
    }
    return out;
  }

  function parseInlineNoLinks(text) {
    let out = escHtml(String(text));
    out = formatEmphasis(out);
    return out;
  }

  function formatEmphasis(str) {
    let out = str;
    out = out.replace(/~~(?=\S)(.+?)(?<=\S)~~/g, '<del>$1</del>');
    out = out.replace(/\*\*\*(?=\S)(.+?)(?<=\S)\*\*\*/g, '<strong><em>$1</em></strong>');
    out = out.replace(/___(?=\S)(.+?)(?<=\S)___/g, '<strong><em>$1</em></strong>');
    out = out.replace(/\*\*(?=\S)(.+?)(?<=\S)\*\*/g, '<strong>$1</strong>');
    out = out.replace(/__(?=\S)(.+?)(?<=\S)__/g, '<strong>$1</strong>');
    out = out.replace(/(^|[^\w*])\*(?=\S)([^*\n]+?)(?<=\S)\*(?!\w)/g, '$1<em>$2</em>');
    out = out.replace(/(^|[^\w_])_(?=\S)([^_\n]+?)(?<=\S)_(?!\w)/g, '$1<em>$2</em>');
    return out;
  }

  function splitTableRow(line) {
    let s = line.trim();
    if (s.startsWith('|')) s = s.slice(1);
    if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1);
    const cells = [];
    let cur = '';
    for (let i = 0; i < s.length; i++) {
      if (s[i] === '\\' && i + 1 < s.length && s[i + 1] === '|') {
        cur += '|';
        i++;
      } else if (s[i] === '|') {
        cells.push(cur.trim());
        cur = '';
      } else {
        cur += s[i];
      }
    }
    cells.push(cur.trim());
    return cells;
  }

  function parseTableAlignments(line) {
    if (!line || !line.includes('|') && !/^\s*:?-{2,}:?\s*$/.test(line)) return null;
    const raw = splitTableRow(line);
    if (raw.length === 0) return null;
    const aligns = [];
    for (const cell of raw) {
      if (!/^:?-{2,}:?$/.test(cell)) return null;
      const left = cell.startsWith(':');
      const right = cell.endsWith(':');
      if (left && right) aligns.push('center');
      else if (right) aligns.push('right');
      else if (left) aligns.push('left');
      else aligns.push('');
    }
    return aligns;
  }

  function isFenceStart(line) {
    const m = line.match(/^\s{0,3}(`{3,}|~{3,})(.*)$/);
    if (!m) return null;
    const fence = m[1];
    const info = m[2].trim();
    if (fence[0] === '`' && info.includes('`')) return null;
    return { char: fence[0], len: fence.length, lang: info.split(/\s+/)[0] || '' };
  }

  function isBlockBoundary(lines, idx) {
    const line = lines[idx];
    if (!line.trim()) return true;
    if (isFenceStart(line)) return true;
    if (/^\s{0,3}#{1,6}(?:\s|$)/.test(line)) return true;
    if (/^\s{0,3}(?:(\*\s*){3,}|(-\s*){3,}|(_\s*){3,})$/.test(line)) return true;
    if (/^\s{0,3}>/.test(line)) return true;
    if (/^\s*(?:[-*+]|\d+[.)])\s+/.test(line)) return true;
    if (idx + 1 < lines.length && line.includes('|') && parseTableAlignments(lines[idx + 1])) return true;
    return false;
  }

  function matchListItem(line) {
    const m = line.match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/);
    if (!m) return null;
    const indent = m[1].replace(/\t/g, '  ').length;
    const ordered = /\d/.test(m[2]);
    let content = m[3];
    let isTask = false;
    let checked = false;
    const taskMatch = content.match(/^\[( |x|X)\]\s+(.*)$/);
    if (taskMatch) {
      isTask = true;
      checked = taskMatch[1].toLowerCase() === 'x';
      content = taskMatch[2];
    }
    return { indent, ordered, content, isTask, checked };
  }

  function renderBlocks(lines, opts) {
    const out = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];

      // Blank line
      if (!line.trim()) {
        i++;
        continue;
      }

      // Code block placeholder
      const ph = line.match(/^\u0000MDCODE(\d+)\u0000$/);
      if (ph) {
        out.push(opts.codeBlocks[Number(ph[1])] || '');
        i++;
        continue;
      }

      // Heading
      const heading = line.match(/^\s{0,3}(#{1,6})(?:\s+(.*?))?\s*#*$/);
      if (heading && /^\s{0,3}#{1,6}(?:\s|$)/.test(line)) {
        const level = heading[1].length;
        const text = (heading[2] || '').replace(/\s+#+\s*$/, '').trim();
        out.push(`<h${level}>${parseInline(text)}</h${level}>`);
        i++;
        continue;
      }

      // Horizontal rule
      if (/^\s{0,3}(?:(\*\s*){3,}|(-\s*){3,}|(_\s*){3,})$/.test(line)) {
        out.push('<hr>');
        i++;
        continue;
      }

      // Blockquote
      if (/^\s{0,3}>/.test(line)) {
        const quoteLines = [];
        while (i < lines.length && (/^\s{0,3}>/.test(lines[i]) || (lines[i].trim() !== '' && quoteLines.length > 0 && !isBlockBoundary(lines, i)))) {
          quoteLines.push(lines[i].replace(/^\s{0,3}>\s?/, ''));
          i++;
        }
        out.push(`<blockquote>${renderBlocks(quoteLines, opts)}</blockquote>`);
        continue;
      }

      // GFM Table
      if (i + 1 < lines.length && line.includes('|')) {
        const aligns = parseTableAlignments(lines[i + 1]);
        if (aligns) {
          const headers = splitTableRow(line);
          i += 2;
          const rows = [];
          while (i < lines.length && lines[i].trim() && lines[i].includes('|') && !isFenceStart(lines[i])) {
            rows.push(splitTableRow(lines[i]));
            i++;
          }
          const colCount = Math.max(aligns.length, headers.length);
          let tbl = '<div class="md-table-wrap"><table><thead><tr>';
          for (let c = 0; c < colCount; c++) {
            const align = aligns[c] ? ` style="text-align:${aligns[c]}"` : '';
            tbl += `<th${align}>${parseInline(headers[c] || '')}</th>`;
          }
          tbl += '</tr></thead>';
          if (rows.length) {
            tbl += '<tbody>';
            for (const row of rows) {
              tbl += '<tr>';
              for (let c = 0; c < colCount; c++) {
                const align = aligns[c] ? ` style="text-align:${aligns[c]}"` : '';
                tbl += `<td${align}>${parseInline(row[c] || '')}</td>`;
              }
              tbl += '</tr>';
            }
            tbl += '</tbody>';
          }
          tbl += '</table></div>';
          out.push(tbl);
          continue;
        }
      }

      // Lists (ordered, unordered, task)
      const firstItem = matchListItem(line);
      if (firstItem) {
        const listRes = parseList(lines, i, firstItem.indent);
        out.push(listRes.html);
        i = listRes.nextIndex;
        continue;
      }

      // Paragraph
      const para = [];
      while (i < lines.length && lines[i].trim() && !/^\u0000MDCODE\d+\u0000$/.test(lines[i]) && !isBlockBoundary(lines, i)) {
        para.push(lines[i]);
        i++;
      }
      const joined = para
        .map((l, idx) => {
          const hardBreak = / {2,}$/.test(l) || /\\$/.test(l);
          const clean = l.replace(/ {2,}$/, '').replace(/\\$/, '');
          const html = parseInline(clean);
          if (idx === para.length - 1) return html;
          return html + (hardBreak || opts.breaks ? '<br>' : ' ');
        })
        .join('');
      out.push(`<p>${joined}</p>`);
    }

    return out.join('\n');
  }

  function parseList(lines, startIdx, baseIndent) {
    const first = matchListItem(lines[startIdx]);
    const tag = first.ordered ? 'ol' : 'ul';
    const items = [];
    let i = startIdx;

    while (i < lines.length) {
      if (!lines[i].trim()) {
        // Look ahead past blank lines to see if list continues at baseIndent
        let j = i;
        while (j < lines.length && !lines[j].trim()) j++;
        const nextItem = j < lines.length ? matchListItem(lines[j]) : null;
        if (nextItem && nextItem.indent === baseIndent && nextItem.ordered === first.ordered) {
          i = j;
          continue;
        }
        break;
      }

      const item = matchListItem(lines[i]);
      if (!item) break;
      if (item.indent < baseIndent) break;
      if (item.indent === baseIndent && item.ordered !== first.ordered) break;

      if (item.indent > baseIndent) {
        // Nested list attached to previous item
        const sub = parseList(lines, i, item.indent);
        if (items.length) {
          items[items.length - 1] += sub.html;
        } else {
          items.push(`<li>${sub.html}</li>`);
        }
        i = sub.nextIndex;
        continue;
      }

      // Current-level list item
      i++;
      const extraLines = [item.content];
      while (i < lines.length && lines[i].trim() && !matchListItem(lines[i]) && !isBlockBoundary(lines, i)) {
        extraLines.push(lines[i].trim());
        i++;
      }
      const textHtml = parseInline(extraLines.join(' '));
      let bodyHtml = item.isTask
        ? `<input type="checkbox" disabled${item.checked ? ' checked' : ''}><span>${textHtml}</span>`
        : textHtml;

      // Check for nested sub-list right below
      while (i < lines.length) {
        const subItem = matchListItem(lines[i]);
        if (subItem && subItem.indent > baseIndent) {
          const sub = parseList(lines, i, subItem.indent);
          bodyHtml += sub.html;
          i = sub.nextIndex;
        } else {
          break;
        }
      }

      const cls = item.isTask ? ' class="md-task"' : '';
      items.push(`<li${cls}>${bodyHtml}</li>`);
    }

    return {
      html: `<${tag}>${items.join('')}</${tag}>`,
      nextIndex: i
    };
  }

  function renderMarkdown(src, options) {
    const opts = {
      breaks: options && options.breaks !== undefined ? Boolean(options.breaks) : true,
      codeBlocks: []
    };

    const normalized = String(src || '').replace(/\r\n?/g, '\n');
    if (!normalized.trim()) return '';

    const rawLines = normalized.split('\n');
    const processedLines = [];
    let i = 0;

    // Extract fenced code blocks into placeholders first
    while (i < rawLines.length) {
      const fence = isFenceStart(rawLines[i]);
      if (fence) {
        i++;
        const codeLines = [];
        const closeRe = new RegExp(`^\\s{0,3}${fence.char}{${fence.len},}\\s*$`);
        while (i < rawLines.length && !closeRe.test(rawLines[i])) {
          codeLines.push(rawLines[i]);
          i++;
        }
        if (i < rawLines.length) i++; // consume closing fence
        const langLabel = fence.lang ? escHtml(fence.lang) : 'text';
        const codeHtml = `<div class="md-codeblock"><div class="md-code-head"><span>${langLabel}</span><button type="button" class="md-code-copy" data-copy-code>Copy</button></div><pre><code>${escHtml(codeLines.join('\n'))}</code></pre></div>`;
        const idx = opts.codeBlocks.length;
        opts.codeBlocks.push(codeHtml);
        processedLines.push(`\u0000MDCODE${idx}\u0000`);
        continue;
      }
      processedLines.push(rawLines[i]);
      i++;
    }

    return renderBlocks(processedLines, opts);
  }

  const SAMPLE_MD = `# Markdown Preview — MyTools

Chào mừng đến với công cụ **Markdown Preview** thuần client-side! Dán nội dung Markdown vào ô phía trên để xem trước ngay bên dưới.

## Định dạng chữ & Liên kết
- **Chữ đậm**, *chữ nghiêng*, ***đậm & nghiêng***, ~~gạch ngang~~ và \`inline code\`.
- Liên kết an toàn: [MyTools Docs](https://github.com) hoặc URL trực tiếp https://example.com.

> **Mẹo:** Bạn có thể chuyển nhanh giữa chế độ **Xem trước** và **Mã HTML** để copy HTML sạch vào blog hoặc email.

## Danh sách công việc (Task List)
- [x] Hỗ trợ tiêu đề H1–H6, danh sách lồng nhau
- [x] Hỗ trợ bảng (GFM Table) & căn lề cột
- [ ] Dán đoạn Markdown của bạn vào để thử ngay!

## Bảng dữ liệu (GFM Table)

| Công cụ | Danh mục | Trạng thái |
|:---|:---:|---:|
| Markdown Preview | Văn bản | Sẵn sàng |
| Diff Text | Văn bản | Sẵn sàng |
| QR Code | Tạo mã | Sẵn sàng |

## Code Block

\`\`\`javascript
function greet(name) {
  return \`Xin chào, \${name}!\`;
}
console.log(greet("MyTools"));
\`\`\`
`;

  function flashButton(btn, label) {
    const orig = btn.textContent;
    btn.textContent = label;
    btn.classList.add('copied');
    setTimeout(() => {
      btn.textContent = orig;
      btn.classList.remove('copied');
    }, 1200);
  }

  function copyText(text, btn, msg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => flashButton(btn, msg)).catch(() => fallbackCopy(text, btn, msg));
    } else {
      fallbackCopy(text, btn, msg);
    }
  }

  function fallbackCopy(text, btn, msg) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      flashButton(btn, msg);
    } catch (_) {
      // ignore
    }
    ta.remove();
  }

  function initMarkdownPreview() {
    const input = document.getElementById('md_input');
    const preview = document.getElementById('md_preview');
    const htmlCode = document.getElementById('md_html_code');
    if (!input || !preview || !htmlCode) return;

    const breaksEl = document.getElementById('md_breaks');
    const wordsEl = document.getElementById('md_words');
    const linesEl = document.getElementById('md_lines');
    const charsEl = document.getElementById('md_chars');
    const sampleBtn = document.getElementById('md_sample');
    const copyHtmlBtn = document.getElementById('md_copy_html');
    const downloadBtn = document.getElementById('md_download');
    const clearBtn = document.getElementById('md_clear');
    const modeBtns = document.querySelectorAll('.md-mode-btn');

    let lastHtml = '';

    function updateStats(text) {
      const chars = text.length;
      const lines = text ? text.replace(/\r\n?/g, '\n').split('\n').length : 0;
      const trimmed = text.trim();
      const words = trimmed ? trimmed.split(/\s+/).length : 0;
      if (wordsEl) wordsEl.textContent = words.toLocaleString('en-US');
      if (linesEl) linesEl.textContent = lines.toLocaleString('en-US');
      if (charsEl) charsEl.textContent = chars.toLocaleString('en-US');
    }

    function update() {
      const src = input.value;
      updateStats(src);
      const html = renderMarkdown(src, { breaks: breaksEl ? breaksEl.checked : true });
      lastHtml = html;
      if (html) {
        preview.innerHTML = html;
        htmlCode.textContent = html;
      } else {
        preview.innerHTML = '<div class="empty-hint">Chưa có nội dung — dán đoạn Markdown vào ô phía trên để xem trước.</div>';
        htmlCode.textContent = '';
      }
    }

    input.addEventListener('input', update);
    if (breaksEl) breaksEl.addEventListener('change', update);

    modeBtns.forEach(btn => btn.addEventListener('click', () => {
      modeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const isHtml = btn.dataset.mdmode === 'html';
      preview.style.display = isHtml ? 'none' : '';
      htmlCode.style.display = isHtml ? '' : 'none';
    }));

    preview.addEventListener('click', e => {
      const btn = e.target.closest('[data-copy-code]');
      if (!btn) return;
      const block = btn.closest('.md-codeblock');
      const code = block ? block.querySelector('pre code') : null;
      if (code) copyText(code.textContent, btn, '✓ Đã copy');
    });

    if (sampleBtn) {
      sampleBtn.addEventListener('click', () => {
        input.value = SAMPLE_MD;
        update();
      });
    }

    if (copyHtmlBtn) {
      copyHtmlBtn.addEventListener('click', () => {
        if (!lastHtml) return;
        copyText(lastHtml, copyHtmlBtn, '✓ Đã copy HTML');
      });
    }

    if (downloadBtn) {
      downloadBtn.addEventListener('click', () => {
        const blob = new Blob([input.value], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'document.md';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        input.value = '';
        update();
        input.focus();
      });
    }

    update();
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initMarkdownPreview);
    } else {
      initMarkdownPreview();
    }
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { renderMarkdown, sanitizeUrl, escHtml };
  }
})();

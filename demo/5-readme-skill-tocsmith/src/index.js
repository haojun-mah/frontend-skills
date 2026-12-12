// Core heading parsing and table-of-contents generation.

const FENCE = /^(```|~~~)/;

/**
 * Turn a heading into a GitHub-style anchor slug.
 * Lowercase, strip punctuation, spaces to hyphens, collapse repeats.
 */
export function slugify(heading) {
  return heading
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

/**
 * Find ATX headings outside fenced code blocks.
 * Returns [{ level, text, line }], line is 1-based.
 */
export function parseHeadings(markdown) {
  const headings = [];
  let inFence = false;

  markdown.split('\n').forEach((line, index) => {
    if (FENCE.test(line.trim())) {
      inFence = !inFence;
      return;
    }
    if (inFence) return;

    const match = /^(#{1,6})\s+(.*\S)\s*$/.exec(line);
    if (!match) return;

    headings.push({
      level: match[1].length,
      text: match[2].replace(/\s+#+\s*$/, ''),
      line: index + 1,
    });
  });

  return headings;
}

/**
 * Build a Markdown list of links to the headings in a document.
 * Options: maxDepth (default 3), anchorPrefix (default ''), bullet (default '-').
 */
export function generateToc(markdown, options = {}) {
  const { maxDepth = 3, anchorPrefix = '', bullet = '-' } = options;
  const headings = parseHeadings(markdown).filter((h) => h.level <= maxDepth);
  if (headings.length === 0) return '';

  const base = Math.min(...headings.map((h) => h.level));
  return headings
    .map((h) => {
      const indent = '  '.repeat(h.level - base);
      const anchor = `${anchorPrefix}${slugify(h.text)}`;
      return `${indent}${bullet} [${h.text}](#${anchor})`;
    })
    .join('\n');
}

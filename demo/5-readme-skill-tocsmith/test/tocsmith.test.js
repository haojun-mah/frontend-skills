import test from 'node:test';
import assert from 'node:assert/strict';
import { slugify, parseHeadings, generateToc } from '../src/index.js';

test('slugify lowercases and hyphenates', () => {
  assert.equal(slugify('Quick Start'), 'quick-start');
});

test('slugify drops punctuation but keeps unicode letters', () => {
  assert.equal(slugify('What is tocsmith?'), 'what-is-tocsmith');
  assert.equal(slugify('Café notes'), 'café-notes');
});

test('parseHeadings skips fenced code blocks', () => {
  const md = '# One\n\n```sh\n# not a heading\n```\n\n## Two\n';
  assert.deepEqual(parseHeadings(md).map((h) => h.text), ['One', 'Two']);
});

test('parseHeadings records 1-based line numbers', () => {
  const headings = parseHeadings('# One\n\ntext\n\n### Three\n');
  assert.deepEqual(headings.map((h) => h.line), [1, 5]);
});

test('generateToc nests by heading level', () => {
  const toc = generateToc('# A\ntext\n## B\n### C\n## D');
  assert.equal(toc, '- [A](#a)\n  - [B](#b)\n    - [C](#c)\n  - [D](#d)');
});

test('generateToc respects maxDepth', () => {
  const toc = generateToc('# A\n### C', { maxDepth: 2 });
  assert.equal(toc, '- [A](#a)');
});

test('generateToc applies anchorPrefix', () => {
  const toc = generateToc('## Install', { anchorPrefix: 'user-content-' });
  assert.equal(toc, '- [Install](#user-content-install)');
});

test('generateToc returns an empty string when there are no headings', () => {
  assert.equal(generateToc('plain text only'), '');
});

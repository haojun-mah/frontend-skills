<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="brand/icon-on-dark.svg">
    <img src="brand/icon.svg" width="64" height="64" alt="tocsmith icon">
  </picture>
</p>

<h1 align="center">tocsmith</h1>

<div align="center">

**Read the whole file, or jump. tocsmith builds the table of contents and gets the anchors right.**

A zero-dependency Markdown table-of-contents generator for Node 20 and newer.

No dependencies · Node 20+ · 8 tests

[Quick start](#quick-start) · [What it does](#what-it-does) · [Project health](#project-health) · [License](#license)

![tests](https://img.shields.io/badge/tests-8%20passing-1b4332) ![node](https://img.shields.io/badge/node-20%20%7C%2022-0d1b2a) ![license](https://img.shields.io/badge/license-MIT-0d1b2a)

<a href="#quick-start"><img src="brand/button-run.svg" width="380" height="56" alt="Run tocsmith: node bin/tocsmith.js docs/guide.md"></a>

```bash
node bin/tocsmith.js docs/guide.md
```

</div>

tocsmith reads a Markdown file, finds its ATX headings, and prints a linked list of them. It skips headings inside fenced code blocks, nests by level, and slugifies the way GitHub does, so `What is tocsmith?` becomes `#what-is-tocsmith` and the link lands.

The library is one file of ES modules with no dependencies. Point it at a README, get a table of contents, or let `--write` put one in place behind markers so the next run updates it instead of appending a second copy.

## Quick start

Node 20 or newer. The workflow in `.github/workflows/ci.yml` pins the same two versions (20 and 22), so a local pass is the same check CI would run. Check yours with `node -v`.

```bash
npm test
node bin/tocsmith.js docs/guide.md
```

Expected output, from the five headings in [docs/guide.md](docs/guide.md):

```text
- [Writing docs that hold up](#writing-docs-that-hold-up)
  - [Keep one idea per section](#keep-one-idea-per-section)
  - [Show the command](#show-the-command)
    - [Paste the output](#paste-the-output)
  - [Link the source](#link-the-source)
```

That is the TOC on stdout. Add `--write` to replace the marked block inside the file instead.

To get the `tocsmith` command on your PATH, install the checkout:

```bash
npm install -g .
tocsmith docs/guide.md
```

## What it does

<table>
<tr>
<td width="50%" valign="top">

### Skips code fences

A `#` inside a shell block or a Python comment is not a heading. The parser tracks fence state, so example code never leaks into the TOC.

</td>
<td width="50%" valign="top">

### GitHub anchor slugs

Lowercase, punctuation stripped, spaces to hyphens, repeats collapsed. Unicode letters survive, so `Café notes` links as `#café-notes`.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### Nests by heading level

An `h3` under an `h2` is indented under it. `--max-depth 2` keeps the shape shallow.

</td>
<td width="50%" valign="top">

### In-place updates

`--write` wraps the TOC in `<!-- toc:start -->` and `<!-- toc:end -->` markers and replaces that block on the next run.

</td>
</tr>
</table>

## Usage

### Command line

```text
Usage: tocsmith [options] [file]

Generate a Markdown table of contents for a file (reads stdin when omitted).

Options:
  --max-depth <n>        Deepest heading level to include (default: 3)
  --anchor-prefix <str>  Prefix added to every anchor (default: none)
  --write                Replace the TOC block in place
  -h, --help             Show this help
```

Read from stdin when the document is not on disk:

```bash
curl -s https://example.com/notes.md | node bin/tocsmith.js --max-depth 2
```

Add a prefix when the renderer rewrites anchors:

```bash
node bin/tocsmith.js --anchor-prefix user-content- docs/guide.md
```

Exit codes are 0 for success, 2 for a bad argument, and 1 when the file cannot be read.

### Library

The package exports three functions and runs no side effects on import.

```js
import { parseHeadings, slugify, generateToc } from './src/index.js';

const markdown = '# One\n\ntext\n\n## Two\n';
parseHeadings(markdown);
// [{ level: 1, text: 'One', line: 1 }, { level: 2, text: 'Two', line: 5 }]

slugify('What is tocsmith?');
// 'what-is-tocsmith'

generateToc(markdown, { maxDepth: 3, anchorPrefix: '', bullet: '-' });
// '- [One](#one)\n  - [Two](#two)'
```

`parseHeadings` returns 1-based `line` numbers so an editor integration can jump to the heading. `generateToc` returns an empty string when a document has no headings, which is easier to guard than `null`.

### Options

| Option | Default | What it changes |
|---|---|---|
| `maxDepth` | `3` | Deepest heading level included in the output |
| `anchorPrefix` | `''` | String placed before every slug |
| `bullet` | `'-'` | List marker for each line |

## Non-goals

- **Setext headings.** `Title` underlined with `===` is not detected. ATX (`#`) only.
- **Duplicate anchors.** Two headings with the same text produce the same slug. GitHub appends a numeric suffix; tocsmith does not.
- **Rendering.** This reads and writes Markdown. It does not render HTML, rewrite link text, or touch anything outside the marked block.
- **Link validation.** A TOC that points at a missing heading is still printed. Checking the links is your job, or your CI's.

## Project structure

```text
tocsmith/
├── 📄 bin/tocsmith.js          CLI entry, argument parsing, stdin and --write
├── 📄 src/index.js             parseHeadings, slugify, generateToc
├── 📄 test/tocsmith.test.js    node:test suite, 8 cases
├── 📄 docs/guide.md            sample document used in the examples above
├── 📄 .github/workflows/ci.yml configured for node 20 and 22, runs npm test
└── 📄 LICENSE                  MIT
```

## Development

```bash
npm test
npm run lint
```

Tests use the Node test runner, so there is no framework to install: `node --test` picks up `test/tocsmith.test.js`. Lint is a syntax check on both entry files, not a style checker.

```text
$ npm test
# tests 8
# pass 8
# fail 0
```

## Project health

| Category | Status | Score |
|:---------|:------:|------:|
| Tests | ████████████████░░░░ | 80% |
| CI/CD | ████████████░░░░░░░░ | 60% |
| Type safety | ██████████░░░░░░░░░░ | 50% |
| Documentation | ████████████████░░░░ | 80% |
| Coverage | ░░░░░░░░░░░░░░░░░░░░ | 0% |

> **Overall: 54%**, honest for a tool this size

The scores come from the repo. One test file exists and its eight tests pass. The workflow is written for two Node versions on push and pull requests, but this checkout has no GitHub remote, so it has never run and the row is scored at 60 rather than 100. The code is plain JavaScript with JSDoc annotations rather than checked types. There is a README and a docs guide but no generated API reference. Nothing reports coverage, so that row is zero on purpose. A full bar for coverage would have looked better and meant nothing.

## Contributing

Issues and pull requests are welcome. A behavior change without a test is a change nobody can check, so add the test in the same commit.

## License

MIT. See [LICENSE](LICENSE).

<p align="center">Built by tocsmith contributors · <a href="LICENSE">MIT</a></p>

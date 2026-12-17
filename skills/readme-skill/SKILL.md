---
name: "README Generator"
description: "Generate a visually rich README.md from a repo scan: badges, brand assets, colourful Mermaid diagrams and plain human prose, every claim checked against manifests and CI"
alwaysAllow: ["Bash", "Write", "Read", "Glob", "Grep", "Edit", "WebFetch"]
requiredSources:
  - github
---

# README Generator: visual storytelling for codebases

Scan the repo, learn its personality, and write the README that makes someone want to use the project within ten seconds.

## Prerequisites

Needs the GitHub source: owner/repo for badge URLs, workflow names for CI badges, releases for version badges, contributors for the footer. Without auth, warn and fall back to static badges from the local scan.

## Invocation

```
/readme [path-to-repo]
```

| Argument | Default | Effect |
|---|---|---|
| `path` | current directory | repo root to scan |
| `--style` | `modern` | `modern`, `terminal`, or `minimal` |
| `--contributing` | off | also generates CONTRIBUTING.md |
| `--update` | off | merges into an existing README (see Update mode) |
| `--badges` | asked once, then stored | `flat`, `flat-square`, `for-the-badge`, or `plastic` |

Ask badge style on first run and store it in `.readme-gen.json` at the repo root. Later runs read it; `--badges <style>` overrides. With no arguments, scan the current directory.

```json
{
  "badgeStyle": "flat-square",
  "lastGenerated": "2026-02-18T00:00:00Z",
  "style": "modern"
}
```

## Phase 1: Deep repo scan

Scan in this session. Memory, an earlier summary, and the current README's prose are not evidence.

| Area | Read |
|---|---|
| Identity | `package.json`, `Cargo.toml`, `go.mod`, `pyproject.toml`/`setup.py`/`setup.cfg`, `*.gemspec` give name, version, description, keywords, license, homepage, repository. `LICENSE` gives the SPDX id, `.github/FUNDING.yml` the sponsors, an existing README its intent under `--update`. |
| Tech stack | Languages from extensions (`.ts`, `.rs`, `.go`, `.py`, `.rb`, `.java`, `.swift`); frameworks from imports and dependencies (React, Next.js, Vue, Svelte, Express, FastAPI, Actix, Gin, Rails); databases from Prisma, Drizzle, SQLAlchemy, Diesel, GORM and compose services (postgres, redis, mongo); infra from Dockerfile, docker-compose.yml, Terraform, Pulumi, Kubernetes; package manager from lockfiles. |
| Health | CI (`.github/workflows/`, `.gitlab-ci.yml`, `.circleci/`, `Jenkinsfile`, `.travis.yml`); test framework and file count (jest, vitest, pytest, cargo test, go test); coverage (`.nycrc`, `jest.config` coverage settings, `tarpaulin`, `coverage.py`); linters (ESLint, Prettier, Rustfmt, Black, Ruff, golangci-lint); type safety (`tsconfig.json`, mypy, type hints); security (`.github/SECURITY.md`, dependency scanning). |
| Structure | Directory depth and naming, entry points, `docs/`, `doc/`, `wiki/`, `examples/`, `example/`, existing CONTRIBUTING.md, CODE_OF_CONDUCT.md, CHANGELOG.md, `.env.example` or config templates, monorepo dirs (`packages/`, `apps/`, `crates/`, workspace configs). |
| Visual assets | Brand mark: `brand/` (icon, logo, button, og card), `brand/logo/*.svg`, `assets/` logos, `favicon.*`, `public/` icons; note a dark variant (`-on-dark` or `dark`). Product images: `docs/**/*.{png,jpg,jpeg,gif,webp,svg}`, `shots/`, `screenshots/`, `demo/`, `site/`, README media, each with the command or page that produces it. Live demo: manifest `homepage`, docs site, GitHub Pages. Diagrams: mermaid in `docs/architecture.md` or `references/*.md`. Social card: `og.png`. |
| Git | Commit count, first commit, contributor count (`git shortlog -sn --all \| wc -l`), last commit, branches (main/master/develop), tags (`git tag --sort=-v:refname \| head -5`), remote URL for owner/repo. |

### Evidence ledger, required before you write

Every claim traces to a file read in this run. Keep the ledger as a working note and attach it to the final report.

```
ledger:
  package:      <name and version, verbatim from the manifest>
  description:  <verbatim from the manifest>
  entrypoints:  <bin / main / exports, as declared in the manifest>
  commands:     <real commands from package.json scripts, Makefile, Taskfile, justfile>
  install:      <verified install path, from the manifest and the lockfile>
  requirements: <runtime versions from engines, rust-version, requires-python, CI matrix>
  counts:       <test files, workflows, exports, endpoints: only numbers a badge or table will show>
  doc_targets:  <files and anchors the README will link to>
  visuals:      <brand mark files and dark variant, product shots/GIFs with the command or page that produces each, live demo URL, diagram files>
  visual_keep:  <line range of an existing hero, banner, or badge block to preserve byte for byte>
```

- An unknown cell is a TODO, not a blank. Run `ls`, `grep`, `find`, or read the file first.
- Copy values verbatim: `0.4.0-beta.2` stays `0.4.0-beta.2` in badge and install line.
- `visuals` is never blank. With nothing found, write `visuals: none found, a brand kit can be generated`.
- Commands must exist in manifest scripts, Makefile, Taskfile, or CI config.
- For every API name, command, flag, config key, and import, read the definition (export file, CLI parser, schema), not a string match.
- A dependency is not a feature. `redis` in dependencies is not "ships with Redis support" unless the code calls it.
- Under `--update`, `visual_keep` is a byte range: reproduce it exactly, surrounding HTML included.

## Phase 2: Determine project personality

| Personality | Detection signals | Visual style |
|---|---|---|
| **CLI Tool** | Binary output, `clap`/`cobra`/`argparse`, no frontend | Brand mark hero (ASCII art for `--style terminal`), terminal output images, monospace |
| **Web App** | React/Vue/Svelte, frontend routes, CSS | Product screenshot or og card hero, brand mark, demo GIF grid |
| **API/Backend** | Express/FastAPI/Gin, route definitions, no frontend | Brand mark hero, sequence and route tables |
| **Library/SDK** | Published to npm/crates/PyPI, mainly exports | Brand mark hero, installed-output screenshots, API tables |
| **DevOps/Infra** | Terraform/Docker/K8s dominant | Brand mark hero, architecture diagrams first |
| **Monorepo** | Multiple packages/apps with workspace config | Overview plus per-package READMEs (see Monorepo mode) |
| **Data/ML** | Notebooks, model files, datasets | Brand mark hero, results tables, architecture diagrams |

## Phase 2.5: Interactive interview (3 to 4 questions)

Stop after the scan and ask 3 to 4 questions from what the scan found and what it could not find. Show findings first, ask in one message:

```
Here's what I found in your repo:

📊 **Scan Summary**
- Project: {name}: {detected personality}
- Tech: {primary lang} + {framework} + {database}
- Health: {test count} tests, {CI status}, {license}
- Structure: {dir count} directories, {file count} source files
```

Ask 3 or 4, one or two from each group:

| Condition | Question |
|---|---|
| No description in the manifest | "What's the one-line pitch for this project? (I'll use it as the hero tagline)" |
| Description exists but is generic | "Your package description says '{desc}'. Want to sharpen it for the README, or is that good?" |
| Multiple possible audiences | "Who's the primary audience: developers integrating this, end users, or both?" |
| First generation (no `.readme-gen.json`) | "Which badge style do you prefer? `flat`, `flat-square`, `for-the-badge`, or `plastic`?" |
| Has screenshots dir or assets | "I found images in `{dir}`. Want a product image grid of the real screenshots or GIFs, each captioned with the command that produces it?" |
| No logo or icon found | "I found no logo or icon. I can generate a small brand kit under `brand/` (icon light/dark, two SVG buttons, og card) from the project's name and existing favicon. Want that?" |
| No examples directory | "Do you have a quick usage example in mind? (3 to 5 lines of code showing the core use case)" |
| Multiple entry points or apps | "I see multiple apps: {list}. Should the README cover all of them, or focus on one?" |
| Has deploy config but no docs | "I see you have {Docker/K8s/Terraform} setup. Want a deployment section in the README?" |
| Monorepo detected | "This is a monorepo with {n} packages. Want a root README with overview plus per-package READMEs, or just the root?" |
| Has API routes but no docs | "I detected {n} API endpoints. Want me to include an API reference table?" |
| Refactor detected (update mode) | "Major changes detected: {changes}. I'll regenerate from scratch, and your current README will be backed up. Sound good?" |
| Has CONTRIBUTING.md already | "You have a CONTRIBUTING.md. Want me to update it alongside the README, or leave it as-is?" |
| No CONTRIBUTING.md | "Want me to generate a CONTRIBUTING.md as well? I can base it on your detected branch strategy and CI setup." |
| Limited platform or scope | "Is there anything this deliberately does not do? One line under Non-goals saves the reader a wrong turn." |

Interview rules:

1. One message, numbered questions ("1. yes, 2. developers, 3. flat-square").
2. Show the scan summary first. Offer defaults in brackets, e.g. "Which badge style? [flat-square]".
3. "Just do it" or "defaults are fine" means proceed on sensible defaults. Max 4 questions.
4. Wait for answers before Phase 3. If an answer contradicts the ledger ("we support Windows", but CI runs Linux only), fix the ledger and say so.

## Phase 3: Compose the README

### Section order (include only what is relevant)

```
1. Hero Block (ALWAYS)
2. Badge Bar (ALWAYS, but only relevant badges)
3. Hook Paragraph (ALWAYS, 2-3 sentences max)
4. Visual Divider
5. Highlights / Features (if non-trivial project)
6. Show it working (product images, when the product is visual)
7. Quick Start / Installation
8. Visual Divider
9. Architecture (if >3 source directories)
10. Usage / Examples
11. API Reference (if library/API)
12. Configuration (if .env.example or config files exist)
13. Non-goals (if scope is easy to misread)
14. Visual Divider
15. Repo Health Scorecard
16. Measured results (only when there are measurements)
17. Contributing (link or inline)
18. Docs (when `doc_targets` holds more than one doc file)
19. License
20. Footer with acknowledgements/links
```

Include a section only when the scan justifies it. An empty section is worse than none; a two-file CLI needs no architecture diagram.

### The first screen contract

The first ~40 rendered lines, from the H1 to the quick start command, should give a reader the project. The H1 is the `<h1>` at the top or the alt of a brand lockup carrying the wordmark; with neither before `## Quick start`, the check cannot run.

Those 40 lines carry four things:

1. The name, as a real `<h1>` or markdown H1, or as the exact project name in the `alt` of a brand lockup image. Horizontal lockup: alt equals project name. Icon-only mark: a real `<h1>` is required.
2. One sentence saying what the project is and who it is for.
3. The install or run command, or one line saying where it is.
4. The primary call to action: try it, read the docs, or see the demo.

Budget rules:

- Badge bar costs at most two lines. Past that, badges eat the first screen.
- Hero art: brand mark at most 72px tall, hero product card at most about 720px wide. When art pushes the hook out, cut the tech pill row, not the hook.
- Nothing decorative between hero and hook: no second divider, no table of contents, no "About" preamble.
- A table of contents is fine after the hook, worth adding past roughly 150 lines or 6 top-level sections.
- `--style minimal` is stricter: name, tagline, install, usage, and nothing may push those four down.

Render the file and look at the first screen only. If you cannot describe the project from it, the top is decoration and the contract failed.

## Component specifications

Each component is a template plus rules. Fill it, check it against the ledger, cut it if the ledger cannot fill it.

### HERO BLOCK, primary: brand mark (option A)

Use whenever a brand mark exists in the repo or the brand kit below can be generated.

````markdown
<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/icon-on-dark.svg">
  <img src="brand/icon.svg" width="64" height="64" alt="{PROJECT_NAME} icon">
</picture>

<h1 align="center">{PROJECT_NAME}</h1>

**{one-sentence tagline}**

{who it is for} | {stack}

{optional constraint line: No cloud | No API keys | Python standard library}

[In-page nav: **[Quick start](#quick-start)** | **[Docs](docs)** | **[Live demo](https://...)**]

{badges, one row}

{optional custom SVG CTA buttons}

**{one sentence of pitch}**

```bash
{run command}
```

</div>
````

Mark, name, tagline, support lines, nav, badge row, buttons, pitch, and command all live inside the single `<div align="center">`, which ends before the prose starts.

**Variant: wordmark lockup.** With `brand/logo/{name}-horizontal.svg` and `-on-dark.svg`, the lockup at height 72 with `alt="{PROJECT_NAME}"` may replace icon and `<h1>`:

```markdown
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/logo/{name}-horizontal-on-dark.svg">
  <img src="brand/logo/{name}-horizontal.svg" height="72" alt="{PROJECT_NAME}">
</picture>
```

An icon-only mark needs a real `<h1>`. Tagline and support lines come from the ledger; no source, cut the line.

### Brand asset kit

With no brand mark, generate a kit under `brand/` from the project name, favicon or app icon, and own text colour. Every file is a real asset of this project, never a placeholder.

- `brand/icon.svg` and `brand/icon-on-dark.svg`: 64x64 viewBox, rounded square `rx="14"`, mark from favicon, app icon, or initials. Hand-author with rects and paths, no font dependency. The dark variant keeps the tile visible on a dark page (subtle border or inverted surface).
- `brand/logo/{name}-horizontal.svg` and `{name}-horizontal-on-dark.svg`: mark plus wordmark. `<text>` renders in the viewer's fonts; use paths if the brand font matters.
- `brand/button-{primary}.svg` and `brand/button-{secondary}.svg`: e.g. 380x64, rounded rect `rx="14"`, one bold label line plus one mono command or link line, rendered at height 56. Both buttons share one size. Include `<title>` and `aria-label`.
- `brand/og.png`: 1280x640 social card that doubles as the README hero for visual products.
- A committed script generates and checks the assets, e.g. `brand/make-og.py` run with the repo's browser or ffmpeg, so the card cannot drift from the code. Without a generated kit the hero falls back to option C or D. Every SVG carries the project name in `<title>` and `aria-label`; every `<img>` carries it in `alt`. List the script under `visuals` in the ledger and in the report.

### HERO BLOCK, primary image: product card (option B)

For visual products (web app, a CLI that renders output, a tool with a UI), show a linked image of `brand/og.png` or the best real screenshot at width 720, after the badge row.

```markdown
<div align="center">

<a href="{live demo or docs URL}"><img src="brand/og.png" width="720" alt="{long descriptive alt naming the real values visible}"></a>

</div>
```

Alt describes what is visible with real measured values (output size, duration, loudness, version shown), never "screenshot of the app". A screenshot instead of the og card gets the same treatment: width 720, linked to the demo, alt naming visible content and real values.

### HERO BLOCK, fallback: capsule render (option C)

Use ONLY when the repo has no brand mark, no product screenshot, and no user-supplied image. A stock wave on every repo is what this fallback exists to avoid.

````markdown
<div align="center">

<h1>{PROJECT_NAME}</h1>

<img src="https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList={PALETTE}&height=110&desc={TAGLINE}&descAlignY=46&fontColor=0d1b2a" width="100%" />

{badges, one row}

**{one sentence of pitch}**

```bash
{run command}
```

</div>
````

The name goes in an `<h1>`, not only in `text=`: the first screen contract counts a real heading, and an image-only title gives GitHub, screen readers, and search nothing to read. Put the tagline in `desc=`, keep `text=` out so the sentence never appears twice. Decoration gets 110 pixels, not 200.

**Palette by personality** (capsule-render `customColorList`): CLI Tool `customColorList=0,1` (dark blues and greens, terminal feel); Web App `customColorList=6,11,20` (bright gradient); Library `customColorList=2,3` (calm blues); API/Backend `customColorList=12,13,14` (purples and blues); DevOps `customColorList=15,16` (orange and amber).

**Text colour follows the palette.** `fontColor=ffffff` is wrong on every light gradient: palette `2,3` runs pale green to pale blue and white text is unreadable. Render the hero once and look at it. Light palette: dark ink (`0d1b2a` or the project's text colour). Saturated or dark: white.

**Type**: `waving` (default), `rect` for minimal, `transparent` with dark background for terminal. **Tagline** from the manifest description; if none, ask. Support lines come from the ledger.

### HERO BLOCK, fallback: ASCII art (option D)

When the user has no assets, prefers the terminal aesthetic, or the project is a CLI, generate ASCII art with Python's `pyfiglet`:

```bash
pip install pyfiglet 2>/dev/null; python3 -c "
import pyfiglet
art = pyfiglet.figlet_format('PROJECT', font='slant')
print(art)
"
```

Fonts: CLI `slant`, `big`, `banner3-D`; Web App `standard`, `doom`; Library `small`, `mini`; generic `slant`. Wrap in a centered code block inside `<div align="center">` with the art and a tagline line, then `</div>`. Test the output; some fonts emit characters that break markdown. Without pyfiglet, hand-craft:

```
╔══════════════════════════════════╗
║         PROJECT NAME             ║
║   Your tagline goes here         ║
╚══════════════════════════════════╝
```

### Badge bar

Semantic rows, shields.io, user's style (default `flat`). Keep each row on one source line, badges separated by spaces: GitHub turns a single newline into a line break, so four badges on four lines spend four times the first-screen budget.

**A workflow badge needs a workflow that has run.** `actions/workflow/status/{owner}/{repo}/{workflow}` renders grey "no status" when the file exists but never ran. Badge CI only after a default-branch run; otherwise say what is true in prose ("CI is configured for Node 20 and 22").

**Row 1, status** (only what the repo supports):

```markdown
![Build](https://img.shields.io/github/actions/workflow/status/{owner}/{repo}/{workflow}?style=flat&logo=githubactions&logoColor=white) ![Coverage](https://img.shields.io/codecov/c/github/{owner}/{repo}?style=flat&logo=codecov&logoColor=white) ![License](https://img.shields.io/github/license/{owner}/{repo}?style=flat) ![Version](https://img.shields.io/npm/v/{package}?style=flat&logo=npm)
```

**Row 2, tech stack** via skillicons.dev:

```markdown
<p align="center">
  <img src="https://skillicons.dev/icons?i={tech1},{tech2},{tech3},{tech4}&theme=dark" alt="Tech Stack" />
</p>
```

Slugs: TypeScript `ts`, JavaScript `js`, Python `py`, Rust `rust`, Go `go`; React `react`, Vue `vue`, Svelte `svelte`, Next.js `nextjs`; Node.js `nodejs`, Deno `deno`, Bun `bun`; PostgreSQL `postgres`, Redis `redis`, MongoDB `mongodb`; Docker `docker`, Kubernetes `kubernetes`, AWS `aws`; Tailwind `tailwind`, Prisma `prisma`, GraphQL `graphql`.

**Row 3, social proof** (GitHub repos only):

```markdown
![Stars](https://img.shields.io/github/stars/{owner}/{repo}?style=flat&logo=github) ![Forks](https://img.shields.io/github/forks/{owner}/{repo}?style=flat) ![Issues](https://img.shields.io/github/issues/{owner}/{repo}?style=flat) ![Last Commit](https://img.shields.io/github/last-commit/{owner}/{repo}?style=flat)
```

**Theme-adaptive badges**: wrap dark and light URLs in `<picture>` with `prefers-color-scheme: dark`, still one source line. **Optional metric badge row** (ranking or trend), own row, wrapped in `<picture>`:

```markdown
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://example.com/badge-dark.svg">
  <img src="https://example.com/badge-light.svg" alt="{project} global rank" height="55">
</picture>
```

The row budget still applies. Cut this row before cutting the hook.

### Custom SVG buttons

Optional, after the badge bar. With `brand/button-*.svg`, pair the install button with a docs or demos button in one row:

```markdown
<p align="center">
  <a href="#quick-start"><img src="brand/button-install.svg" height="56" alt="Install: npx {package} setup"></a>
  <a href="{docs or demo URL}"><img src="brand/button-demos.svg" height="56" alt="Watch the demos"></a>
</p>
```

Both buttons use the same source height and width so the pair is symmetrical. Buttons supplement the runnable command block, never replace it. Test link targets in Phase 3.5. One row; cut the second button before pushing the pitch out of the first screen.

### Visual dividers

Default divider is markdown `---`. Use the capsule-render `type=rect` separator only when the capsule-render hero fallback is in use, so the palette matches:

```markdown
<img src="https://capsule-render.vercel.app/api?type=rect&color=gradient&customColorList={SAME_PALETTE_AS_HERO}&height=1" width="100%" />
```

### Hook paragraph

Two or three sentences, not a feature list. Answer "Why should I care?" Lead with the problem, follow with the solution, plain voice.

> Building APIs shouldn't require 500 lines of boilerplate. **ProjectName** gives you type-safe endpoints, auto-generated docs, and zero-config deployment, in under 50 lines of code.

Derive it from the manifest description, README intro, repo topics, and code analysis. The paragraph alone should tell a reader what the project is for.

### Features / highlights

Use a visual grid, not a bullet list:

```markdown
<table>
<tr>
<td width="50%" valign="top">

### ⚡ Lightning Fast
Built on Rust's async runtime, handles 100K+ requests/sec out of the box.

</td>
<td width="50%" valign="top">

### 🔒 Type-Safe
End-to-end TypeScript types, from database to frontend.

</td>
</tr>
</table>
```

Add one more `<tr>` with two `<td width="50%" valign="top">` cells for a 2x2 grid. Derive features from exports, README claims, package keywords. Never invent features. Cells in a row must be equal width and height.

### Show it working (product images)

For visual products, show real screenshots or GIFs after Features, before Quick start.

**Two-column grid**, each image captioned with the exact command that produces it:

```markdown
<table>
<tr>
<td width="50%"><a href="{live demo or docs URL}"><img src="{path}" alt="{one sentence describing what is visible}"></a><br><sub><code>{exact command from the ledger that produces it}</code></sub></td>
<td width="50%"><a href="{live demo or docs URL}"><img src="{path}" alt="{one sentence describing what is visible}"></a><br><sub><code>{exact command from the ledger that produces it}</code></sub></td>
</tr>
</table>
```

**Full-width image:**

```markdown
<p align="center"><a href="{anchor or demo URL}"><img src="{path}" width="720" alt="{long descriptive alt}"></a><br><sub>{caption}</sub></p>
```

- Alt describes content and layout in words, not "screenshot": e.g. sources and work steps on the left, the result in a phone frame in the middle, caption and agent instruction on the right.
- Freshness: images show the current product. Use versioned names (e.g. `editor-v2.png`) or regenerate via the committed script. Never stock art, AI mockups, or placeholders.
- Visual product with no image: generate one with repo render or browser tooling (e.g. `brand/make-og.py` or a Playwright screenshot of the running app) and commit under `docs/`, `shots/`, or `brand/`.
- Caption commands come from the evidence ledger.
- Paired images share dimensions and aspect ratio. Two images of different size break the row.

### Quick start, tabbed installation

Detect available package managers and generate tabs, one canonical install command per tab. Repeat the `<details>` block per manager:

````markdown
<details open>
<summary><strong>npm</strong></summary>

```bash
npm install package-name
```

</details>
````

Repeat the `<details>` block per manager (e.g. `<summary><strong>yarn</strong></summary>` with `yarn add package-name`). Only the first tab carries `open`.

For apps and non-package projects:

```bash
git clone https://github.com/{owner}/{repo}.git
cd {repo}
{detected_install_command}
{detected_start_command}
```

- Five steps or fewer, every step a real ledger command. Install, one config step, one run command is the usual shape. A sixth step goes in Installation or a details block.
- Prerequisites causing cryptic failures (database, compiler, system library, minimum runtime) go in one line above the block with a link. Do not explain how to install a database inside the quick start.
- Show expected output after the last command: a URL, a version string, a file that appears.
- Run every quick start command in a clean shell before shipping. If one cannot run here, say so in the report and mark it unverified.

### Architecture diagram

Auto-generate from the directory scan, only with more than 3 source directories or a clear multi-service architecture. Use template (b) in Colourful diagrams below. Map nodes to components the code defines: frontend, API/router, auth, database, cache, queue, storage, external API.

The README body may carry up to 2 diagrams: one architecture or pipeline (templates a, b, e) and one decision, sequence, or gate flow (templates c, d, f). Any further diagram goes to `docs/architecture.md` or `references/architecture.md`, linked right under the diagram.

**Tables beat prose for roles and routes.**

```markdown
| You want to... | Use |
|----------------|-----|
| Render a clip | `render.py` |

| File | Who reads it | What it defines |
|------|-------------|-----------------|
| README.md | humans | landing page |
```

### Colourful diagrams
GitHub paints mermaid in its own grey theme. Colour each diagram on purpose: init directive on the first line, one role class per node, one palette throughout. Fill light, text dark, so a node reads the same on GitHub light and dark.

| Role | Fill | Stroke | Text | Use for |
|------|------|--------|------|---------|
| input (`input`) | `#dbeafe` | `#2563eb` | `#1e3a8a` | repos, users, requests, entry points |
| process (`process`) | `#ede9fe` | `#7c3aed` | `#4c1d95` | transforms, services, steps |
| gate (`gate`) | `#fef3c7` | `#d97706` | `#78350f` | checks, decisions, routers, validators |
| output (`output`) | `#d1fae5` | `#059669` | `#064e3b` | files, responses, results |
| sidecar (`sidecar`) | `#e2e8f0` | `#64748b` | `#1e293b` | data stores, caches, notes, error branches |

Custom colours: light fill, dark text (contrast 4.5:1 or better), stroke darker than the fill.

Init directive, first line inside the fence:
```
%%{init: {'theme':'base','themeVariables':{'primaryColor':'#ede9fe','primaryTextColor':'#1e293b','primaryBorderColor':'#7c3aed','lineColor':'#64748b','edgeLabelBackground':'#f8fafc','fontFamily':'ui-sans-serif,system-ui,sans-serif','fontSize':'14px'}}}%%
```
For `sequenceDiagram`, use the actor and note variables instead (`actorBkg`, `actorBorder`, `actorTextColor`, `signalColor`, `signalTextColor`, `noteBkgColor`, `noteBorderColor`, `noteTextColor`), as in template (d).

Role classes, appended inside the fence:
```
classDef input fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
classDef process fill:#ede9fe,stroke:#7c3aed,color:#4c1d95
classDef gate fill:#fef3c7,stroke:#d97706,color:#78350f
classDef output fill:#d1fae5,stroke:#059669,color:#064e3b
classDef sidecar fill:#e2e8f0,stroke:#64748b,color:#1e293b
```
Assign with `A["label"]:::process`, or `class A,B input`; omit unused classes. `linkStyle 2 stroke:#d97706,stroke-width:2px` marks a failing or retry edge; other edges stay `#64748b`. Shapes carry type too: `[step]`, `{decision}`, `[(data store)]`.

Rules: 15 nodes or fewer; plain labels, `<br/>` for a second line, edge labels for the verb (`-->|reads|`), emoji optional; up to 2 diagrams in the README body (one from a, b, e; one from c, d, f), extras in docs, linked under the diagram. Replace labels and keep the init line, classes, and palette.

**(a) Pipeline, what the project does:**
```mermaid
%%{init: {'theme':'base','themeVariables':{'primaryColor':'#ede9fe','primaryTextColor':'#1e293b','primaryBorderColor':'#7c3aed','lineColor':'#64748b','edgeLabelBackground':'#f8fafc','fontFamily':'ui-sans-serif,system-ui,sans-serif','fontSize':'14px'}}}%%
flowchart LR
    A["input<br/>file or request"]:::input --> B["parse<br/>read the source"]:::process --> C["transform<br/>the core step"]:::process --> D{"check output"}:::gate
    D -->|fail| E["error report"]:::sidecar --> B
    D -->|pass| F["output<br/>the result"]:::output
    classDef input fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef process fill:#ede9fe,stroke:#7c3aed,color:#4c1d95
    classDef gate fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef output fill:#d1fae5,stroke:#059669,color:#064e3b
    classDef sidecar fill:#e2e8f0,stroke:#64748b,color:#1e293b
```

**(b) Architecture, component map:**
```mermaid
%%{init: {'theme':'base','themeVariables':{'primaryColor':'#ede9fe','primaryTextColor':'#1e293b','primaryBorderColor':'#7c3aed','lineColor':'#64748b','edgeLabelBackground':'#f8fafc','fontFamily':'ui-sans-serif,system-ui,sans-serif','fontSize':'14px'}}}%%
flowchart LR
    A["Client<br/>web and CLI"]:::input --> B["API gateway"]:::gate
    B --> C["Auth service"]:::process
    B --> D["Core service"]:::process
    D --> E[("Database")]:::sidecar
    D --> F[("Cache")]:::sidecar
    D --> G["Response<br/>JSON"]:::output
    classDef input fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef process fill:#ede9fe,stroke:#7c3aed,color:#4c1d95
    classDef gate fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef output fill:#d1fae5,stroke:#059669,color:#064e3b
    classDef sidecar fill:#e2e8f0,stroke:#64748b,color:#1e293b
```

**(c) Decision flow, which path or option:**
```mermaid
%%{init: {'theme':'base','themeVariables':{'primaryColor':'#ede9fe','primaryTextColor':'#1e293b','primaryBorderColor':'#7c3aed','lineColor':'#64748b','edgeLabelBackground':'#f8fafc','fontFamily':'ui-sans-serif,system-ui,sans-serif','fontSize':'14px'}}}%%
flowchart TD
    A{"Have a brand mark?"}:::gate -->|yes| B["Option A<br/>brand mark hero"]:::output
    A -->|no| C{"Product screenshot?"}:::gate
    C -->|yes| D["Option B<br/>product card"]:::output
    C -->|no| E{"Zero assets?"}:::gate
    E -->|yes| F["Option C<br/>capsule render"]:::output
    E -->|no| G["Option D<br/>ASCII art"]:::output
    classDef gate fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef output fill:#d1fae5,stroke:#059669,color:#064e3b
```

**(d) Sequence, one request through the system:**
```mermaid
%%{init: {'theme':'base','themeVariables':{'actorBkg':'#dbeafe','actorBorder':'#2563eb','actorTextColor':'#1e3a8a','signalColor':'#64748b','signalTextColor':'#1e293b','noteBkgColor':'#fef3c7','noteBorderColor':'#d97706','noteTextColor':'#78350f','fontFamily':'ui-sans-serif,system-ui,sans-serif'}}}%%
sequenceDiagram
    actor User
    participant CLI as npx {package}
    participant API as local API
    participant DB as database
    User->>CLI: run command
    CLI->>API: request
    API->>DB: read rows
    DB-->>API: rows
    API-->>CLI: JSON
    CLI-->>User: result written
    Note over CLI,DB: exit 0 writes the output in place
```

**(e) Dependency graph, monorepos:**
```mermaid
%%{init: {'theme':'base','themeVariables':{'primaryColor':'#ede9fe','primaryTextColor':'#1e293b','primaryBorderColor':'#7c3aed','lineColor':'#64748b','edgeLabelBackground':'#f8fafc','fontFamily':'ui-sans-serif,system-ui,sans-serif','fontSize':'14px'}}}%%
flowchart TD
    E["@scope/shared"]:::input --> A["@scope/core"]:::process
    A --> B["@scope/cli"]:::output
    A --> C["@scope/ui"]:::output
    A --> D["@scope/api"]:::output
    classDef input fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef process fill:#ede9fe,stroke:#7c3aed,color:#4c1d95
    classDef output fill:#d1fae5,stroke:#059669,color:#064e3b
```

**(f) Validation gate loop:**
```mermaid
%%{init: {'theme':'base','themeVariables':{'primaryColor':'#ede9fe','primaryTextColor':'#1e293b','primaryBorderColor':'#7c3aed','lineColor':'#64748b','edgeLabelBackground':'#f8fafc','fontFamily':'ui-sans-serif,system-ui,sans-serif','fontSize':'14px'}}}%%
flowchart LR
    A["draft README"]:::input --> B["resolve links<br/>and anchors"]:::process --> C{"all links<br/>resolve?"}:::gate
    C -->|no| D["fix or drop<br/>the link"]:::sidecar --> B
    C -->|yes| E["human language<br/>pass"]:::process --> F{"plain prose,<br/>no tells?"}:::gate
    F -->|no| E
    F -->|yes| G["ship"]:::output
    classDef input fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef process fill:#ede9fe,stroke:#7c3aed,color:#4c1d95
    classDef gate fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef output fill:#d1fae5,stroke:#059669,color:#064e3b
    classDef sidecar fill:#e2e8f0,stroke:#64748b,color:#1e293b
```

### Measured results table

After the Repo Health Scorecard (section order 16), when the repo has real measurements. Every number comes from the evidence ledger or the source that produced it.

```markdown
| Result | Measurement |
|--------|-------------|
| 100-prompt agent eval | **92/92** tasks, no raw ffmpeg calls |
| Loudness target | **-14.0 LUFS** measured after export |
```

Copy numbers from the ledger or source: tests, CI, timings, counts, check results. Replace adjectives with measurements. Nothing measured, omit the section.

### Directory tree

Use a decorated tree with emoji and annotations:

```markdown
📦 project-root
├── 📂 src/
│   ├── 📂 api/          # REST endpoints
│   ├── 📂 core/         # Business logic
│   ├── 📂 db/           # Database layer
│   └── 📂 utils/        # Shared utilities
├── 📂 tests/            # Test suites
├── 📄 Dockerfile
└── 📄 docker-compose.yml
```

### Repo health scorecard

Generate a unicode progress bar visualization:

```markdown
## Project Health

| Category | Status | Score |
|:---------|:------:|------:|
| Tests | ████████████████████ | 100% |
| CI/CD | ████████████████████ | 100% |
| Type Safety | ████████████████░░░░ | 80% |
| Documentation | ████████████░░░░░░░░ | 60% |
| Coverage | ██████████████████░░ | 90% |

> **Overall: 86%**, healthy
```

Scoring per category, 0/20/40/60/80/100, `█` filled, `░` empty, 20 chars total:

- **Tests**: has test files? more than 10 test files? runs tests in CI?
- **CI/CD**: has workflow files? runs on push? has a deploy step?
- **Type safety**: TypeScript strict? mypy? type annotations?
- **Documentation**: has a README? API docs? inline docs?
- **Coverage**: has a coverage config? coverage reporting in CI?

### Non-goals

Include when a reader could assume the project does something it does not: a serializer that only speaks JSON, a queue with no clustering, a Linux tool with a Windows binary, a client with no streaming. Each line names the boundary and the alternative where one exists:

```markdown
## Non-goals

- JSON only. No XML, YAML, or other formats, and no plans to add them.
- Single node. Clustering is out of scope; use Redis or NATS if you need it.
- Linux and macOS are tested. The Windows binary is experimental.
```

Skip when the scope is obvious from the hook. Fake non-goals ("not a replacement for your database" in a text formatter) cost trust.

### Contributing section

With `--contributing` (or on request), generate `CONTRIBUTING.md` covering getting started (clone, install, dev server from scripts), branch strategy (from git branches), code style (linters, formatters), testing (framework, run command), PR process (link `.github/PULL_REQUEST_TEMPLATE.md` when it exists), code of conduct (link when it exists).

In the README:

```markdown
## Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.
```

### Footer

Centered line with the project's mark (optional, height 32), credits, contributor, and license links:

```markdown
<div align="center">

<img src="brand/icon.svg" height="32" alt="{PROJECT_NAME} icon">

**Built with ❤️ by [Contributors](https://github.com/{owner}/{repo}/graphs/contributors)** | [License](LICENSE)

</div>
```

Capsule-render footer wave only when the hero is the capsule render fallback, same palette:

```markdown
<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList={SAME_PALETTE}&height=100&section=footer" width="100%" />

**Built with ❤️ by [Contributors](https://github.com/{owner}/{repo}/graphs/contributors)**

</div>
```

### Docs table

Near Contributing or License. Only files in ledger `doc_targets`, sentence-case descriptions, anchor-level links:

```markdown
| File | What it covers |
|------|----------------|
| [references/scripts.md](references/scripts.md#verdict-thresholds) | Verdict thresholds |
```

## Phase 3.5: Link and anchor validation

Resolve every internal link before Phase 4. A dead relative link is worse than none: the reader trusts it, follows it, finds nothing.

```mermaid
%%{init: {'theme':'base','themeVariables':{'primaryColor':'#ede9fe','primaryTextColor':'#1e293b','primaryBorderColor':'#7c3aed','lineColor':'#64748b','edgeLabelBackground':'#f8fafc','fontFamily':'ui-sans-serif,system-ui,sans-serif','fontSize':'14px'}}}%%
flowchart LR
    A["every internal link"]:::input --> B{"http, https, mailto<br/>or pure #anchor?"}:::gate
    B -->|yes| C["skip"]:::sidecar
    B -->|no| D["strip #anchor<br/>and ?query"]:::process
    D --> E{"test -f or test -d<br/>from the README dir"}:::gate
    E -->|no| F["broken: fix path<br/>or drop the link"]:::sidecar
    E -->|yes| G{"heading slug<br/>exists?"}:::gate
    G -->|no| H["broken anchor: add heading,<br/>repoint, or drop fragment"]:::sidecar
    G -->|yes| I["resolved"]:::output
    classDef input fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef process fill:#ede9fe,stroke:#7c3aed,color:#4c1d95
    classDef gate fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef output fill:#d1fae5,stroke:#059669,color:#064e3b
    classDef sidecar fill:#e2e8f0,stroke:#64748b,color:#1e293b
```

- **Paths.** Extract every target that is not `http`, `https`, `mailto`, or a pure `#anchor`. Strip `#anchor` and `?query`. `test -f` files, `test -d` directories, relative to the README's own directory, not the repo root. A target failing both is broken: fix the path or drop the link, never ship it with a note.
- **Anchors.** For `CONTRIBUTING.md#running-the-tests`: convert the target heading to a GitHub slug (lowercase, drop punctuation, spaces to hyphens), grep the target file for the heading at `##` and `###` levels. Missing heading: add it, repoint, or link the file without the fragment. Internal `#anchor` links resolve against the draft's own headings.
- **Link delta.** With a previous README, compare link sets:

```
kept:     <target in both>
added:    <target only in the new README>
dropped:  <target only in the old README>
```

For each dropped target, search the repo: `grep -rn "<path>" --include='*.md' .` across docs, AGENTS.md, CONTRIBUTING.md, and package READMEs. Nothing else points at it means **orphan candidate**. Orphan candidates go in the report, never in a silent deletion: a file only the README linked may be the only record of something real, and the maintainer decides.

## Phase 4: Human language pass

Reread every sentence and rewrite the AI tells out of it, using the humanizer skill (github.com/blader/humanizer) and Wikipedia's "Signs of AI writing". Apply it to prose: headings, alt text, table cells, callouts. Code, commands, paths, output blocks, and badge URLs keep their exact content.

| Tell | Rewrite |
|---|---|
| **Dashes.** No em or en dashes in prose. | Period, comma, colon, parentheses, or rewrite. Dashes inside code, inline code, commands, paths, URLs, badge URLs stay. Check this last, character by character; it is the rule most often broken. |
| **Contrasts.** "not X but Y", "it's not just X, it's Y", "X, not Y". | State the point. Keep the negative half only when it corrects a real belief. |
| **Inflated claims.** "stands as a testament", "pivotal moment", "plays a key role", "underscores its importance", "the future looks bright". | Keep the fact, drop the significance. End on a concrete fact, not a recap. |
| **Sales language.** "stunning", "breathtaking", "groundbreaking", "nestled", "rich heritage", "cutting-edge", "seamless". | Describe what the thing does. |
| **Forced triads.** Three parallel items for the sound of it. | Two real examples beat three padded ones. Keep three only when the meaning needs three. |
| **Plain verbs.** "serves as", "stands as", "boasts", "features", "offers", "leverages". | Use "is", "are", "has". |
| **Bold as decoration.** Labels that carry no information. | Bold only what a scanner needs. "- **Performance:** Performance has been enhanced..." becomes a plain sentence. |
| **Headings.** Title Case, a first line restating the heading, decorative emoji. | Sentence case ("Quick start"). Start with content. Emoji in the directory tree and feature grid are part of the format. |
| **Stock words.** "robust", "seamless", "leverage", "comprehensive", "powerful", "innovative", "vibrant", "meticulous", "showcase", "landscape". | Use the plain word. |
| **Rhythm.** Even, pitch-deck cadence. | Vary sentence length. Read it aloud; rewrite what sounds like a deck. |
| **Format tells.** Dot-separated fragments, asymmetrical rows, repeated commands, padded triads. | Run the Anti-patterns list and the format rules in the Quality checklist. |

**Human language pass.** After the tells table, run the four format anti-patterns as a hard pass: the dotted line (use `|`, a table, or separate sentences), lopsided layout (check symmetry), command spam (one canonical command per action), the forced triad (plain lists only when the items are real). Full definitions in Anti-patterns.

**Reading level.** Roughly grade 9 Flesch-Kincaid, a daily newspaper. Many README readers work in a second language; a lower grade is a wider audience.

- Split sentences past about 20 words. One idea per sentence. Average above 20 is heavy; below 12 reads like a children's book, so treat 12 as a warning, not a target.
- Short words: "use" over "utilize", "help" over "facilitate", "start" over "initialize" outside code, "show" over "demonstrate". Technical terms, API names, commands are exempt.
- Active voice by default. Passive only when the actor is unknown or irrelevant.
- Two modifiers before a noun at most, one level of nesting. "The recently revised standardized testing protocol" is three modifiers; parse it backwards and rewrite.
- Explicit connections: "because", "so", "however", "therefore" where one sentence explains another.
- Acronyms expanded on first use unless the audience certainly knows them.

**What to keep.** Every fact, number, command, path, URL, version, and license stays exactly as detected. This pass changes prose only. Unsure whether a sentence carries information: keep it.

## Style presets

| Style | Hero | Visuals | Notes |
|---|---|---|---|
| `modern` (default) | Brand mark (capsule-render fallback only with no assets) | Product image grid, one or two palette Mermaid diagrams, measured results table, emoji feature grid, colourful tech stack icons, full health scorecard | Footer line with the brand mark |
| `terminal` | ASCII art (pyfiglet) | Monochrome badges (`?color=0d1117&labelColor=161b22`), code-heavy, bullet feature list | No SVG dividers, `---` split only, hacker aesthetic |
| `minimal` | `# Project Name` with tagline | Single row of essential badges | No dividers, feature grid, or scorecard. Just what it is, how to install, how to use, license |

## Monorepo mode

Trigger on workspace configs: `pnpm-workspace.yaml`, `lerna.json`, `nx.json`, `turbo.json` (JS/TS); `Cargo.toml` with `[workspace]`; `go.work`; multiple `package.json` files under `packages/` or `apps/`.

**Root README**, the landing page for the monorepo:

```
[Hero: monorepo name + tagline]
[Badges: overall CI, license, contributor count]
[Hook paragraph: what this monorepo contains and why]

## Packages

| Package | Description | Version | Status |
|---------|-------------|---------|--------|
| [@scope/core](./packages/core) | Core engine | v2.1.0 | [![Build](badge)](link) |
| [@scope/cli](./packages/cli) | CLI interface | v1.3.0 | [![Build](badge)](link) |
| [@scope/ui](./apps/web) | Web dashboard | v0.9.0 | [![Build](badge)](link) |

[Architecture diagram showing package relationships: template (e)]
[Health scorecard: aggregate across all packages]
[Contributing + License + Footer]
```

Generate the package table from workspace config; scan each package manifest for name, version, description.

**Per-package READMEs** (optional, ask in the interview): scoped hero with package name and description only, no capsule render; its own version and build badges; install for that package; API reference if it is a library; link back to the root README; `--style minimal` by default to avoid visual overload. The dependency graph comes from the manifests' dependency fields, drawn with template (e).

## Update mode (`--update`): smart merge vs regenerate

Two strategies, auto-detected:

```mermaid
%%{init: {'theme':'base','themeVariables':{'primaryColor':'#ede9fe','primaryTextColor':'#1e293b','primaryBorderColor':'#7c3aed','lineColor':'#64748b','edgeLabelBackground':'#f8fafc','fontFamily':'ui-sans-serif,system-ui,sans-serif','fontSize':'14px'}}}%%
flowchart TD
    A{"README has<br/>readme-gen markers?"}:::gate -->|no| R["Strategy B: regenerate<br/>backup to README.old.md"]:::output
    A -->|yes| B{"Top-level dirs<br/>unchanged?"}:::gate
    B -->|no| R
    B -->|yes| C{"Primary language<br/>and framework same?"}:::gate
    C -->|no| R
    C -->|yes| D{"Workspace config<br/>unchanged?"}:::gate
    D -->|no| R
    D -->|yes| M["Strategy A: merge<br/>regenerate marked sections"]:::output
    classDef gate fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef output fill:#d1fae5,stroke:#059669,color:#064e3b
```

### Strategy A: merge (default)

Codebase evolved incrementally: new features, dependency updates, version bumps, added files, README structure still valid.

**Detect, all true:** existing README has `<!-- readme-gen:` markers; directory structure broadly unchanged (no renamed top-level dirs); primary language and framework unchanged; no workspace config change (single package did not become a monorepo).

**Merge behavior:**

1. Read the existing README fully
2. Find generated sections by `<!-- readme-gen:start:{section} -->` / `<!-- readme-gen:end:{section} -->` markers
3. Re-scan and regenerate only marked sections: badges (versions, build status, coverage), tech stack icons, architecture diagram, health scorecard, directory tree
4. Preserve all user-written sections untouched
5. Add sections the scan now justifies (e.g. the project gained Docker support, add Deployment)
6. Update the `.readme-gen.json` timestamp

### Strategy B: regenerate

Major refactor: language migration, monorepo conversion, framework swap, directory restructure.

**Detect, any one triggers:** primary language changed (e.g. JavaScript to TypeScript, Python to Rust); framework changed (e.g. Express to Fastify, CRA to Next.js); structure fundamentally changed (flat to monorepo, or back); top-level directories renamed or reorganized (more than 50% of src dirs changed); no `<!-- readme-gen:` markers (README was manual or came from another tool).

**Regenerate behavior:**

1. Back up the existing README to `README.old.md`
2. Run the full pipeline from scratch (Phase 1, 2, 3, 3.5, 4)
3. In the Phase 2.5 interview, show what changed: "Detected major changes: migrated from JavaScript to TypeScript, added monorepo structure. I'll regenerate the README from scratch. Your previous README is backed up at `README.old.md`."
4. Write the new README with full markers

### API drift protocol, run in both strategies

A README lies in a specific way: the sentence stays true-looking while the symbol under it moves. Run this before you touch prose, on user-written sections too. Those are the ones nobody checked.

**1. Extract what the README claims.** List every import path; every public function, class, method, type, option name; every CLI command, subcommand, flag; every config key, env var, file path. Several sit inside code fences and are easy to miss on a read-through: grep the fenced blocks, do not work from memory.

**2. Find the authoritative definition.**

| Claim type | Authoritative source |
|---|---|
| Package name, version, bin, exports | `package.json`, `Cargo.toml`, `pyproject.toml`, `go.mod`, `*.gemspec` |
| Import path | The entry file plus the manifest `exports` field, and the module layout |
| Function, class, method | The definition in source: signature, defaults, return type |
| CLI command and flag | The parser: `clap`, `cobra`, `argparse`, `commander`, `yargs` |
| Config key, env var | The schema, the config loader, `.env.example` |
| File path in the repo | The filesystem |

Anything the repo moved has a link or doc reference: `docs/`, `CHANGELOG.md`, migration notes hold the rename the README missed.

**3. Classify each mismatch.** Name it with evidence, never "stale":

| Drift | Meaning | Example |
|---|---|---|
| **Renamed** | Same job, new name | `createClient` became `buildClient` |
| **Removed** | Gone, no replacement | the `--legacy` flag |
| **Moved** | Same name, new location | `pkg/utils` became `pkg/core/utils` |
| **Changed** | Same name, new shape | an option flipped from string to object |
| **Undocumented** | Real and exported, absent from the README | a new `stream()` method |
| **Ambiguous** | Source does not settle it | the wrapper lives in a plugin package |

**4. Rewrite from source.** Current name, import path, argument shape. Cite the proving file in the report, not in README prose.

**5. Never invent a bridge.** No source alias for `buildClient` means the answer is the new name. No compatibility wrapper, alias, or "old name still works" note unless you found that code. Unclear replacement: say so in the interview and leave a maintainer-facing note, not a guess.

**6. Mention the old name once, as history.** "`createClient` was renamed to `buildClient` in v3" helps readers arriving from an old tutorial. Never as current API.

**7. Verify the corrected snippet.** Run it when the environment allows. When not, name the skipped check: "Could not run, no database in this environment." A silent unchecked example is not honest.

### Sections that carry drift risk

Generated sections go stale on their own: badge bar (badge points at a renamed workflow), tech stack icons (a dependency left, the pill stays), architecture diagram (a node names a service that no longer exists), directory tree (a folder was renamed), health scorecard (tests went 12 to 40, the bar still reads 60), quick start (the install command or script name moved). Re-derive each from the fresh scan in merge mode. Markers mean you may rewrite a section, not that it is still true.

### Section markers

All generated sections are wrapped in HTML comments for future updates. Format, one pair per section:

```html
<!-- readme-gen:start:{section} -->
generated content
<!-- readme-gen:end:{section} -->
```

Sections and their markers:

- badges: `<!-- readme-gen:start:badges -->` ... `<!-- readme-gen:end:badges -->`
- tech-stack: `<!-- readme-gen:start:tech-stack -->` ... `<!-- readme-gen:end:tech-stack -->`
- architecture: `<!-- readme-gen:start:architecture -->` ... `<!-- readme-gen:end:architecture -->`
- health: `<!-- readme-gen:start:health -->` ... `<!-- readme-gen:end:health -->`
- tree: `<!-- readme-gen:start:tree -->` ... `<!-- readme-gen:end:tree -->`
- footer: `<!-- readme-gen:start:footer -->` ... `<!-- readme-gen:end:footer -->`

Unmarked sections are user-written and never modified during merge.

## Critical rules

1. **Never invent features.** Only describe what the code does. A dependency in the manifest is not a feature until something calls it.
2. **Never include empty sections.** Nothing to say, skip it. A heading with one thin sentence reads as unfinished.
3. **Never dump 20+ badges.** Curate meaningful status indicators whose targets resolve. A red or broken badge is worse than none.
4. **Always verify URLs.** Badge URLs use correct owner/repo/workflow names; the registry accepts the package name.
5. **Always use the detected license.** No guessing, no license without a `LICENSE` file behind it.
6. **Always preserve existing user content** in update mode.
7. **Always center the hero block.** The `<h1>` or brand lockup and the badge bar sit inside `<div align="center">`; name, badges, and tagline share one centre line, and the name is readable as text or lockup alt.
8. **Match the capsule-render palette only when the capsule fallback is used**, across hero, dividers, and footer.
9. **The tagline is the most important line.** Specific, not generic.
10. **Write for humans.** The hook reads like a person wrote it, not a feature list.
11. **No em or en dashes in prose.** Replace each with a comma, colon, period, or parentheses. Phase 4's hard rule.
12. **Run the Phase 4 human pass on every generation and regeneration**, including `--update` merges where you touch prose.
13. **Every command, version, and API name appears in the evidence ledger** with a file behind it. No file, cut the claim.
14. **Land the project in the first screen.** Name, one-sentence pitch, install or run command, primary action within roughly 40 rendered lines. Decoration that pushes them down is cut.
15. **Quick start is five steps or fewer**, every step a real command, expected result shown after the last one.
16. **Resolve every internal link and anchor** before shipping (Phase 3.5). Zero broken relative links, zero missing heading anchors, an orphan-candidate list in the report even when empty.
17. **For `--update`, run the API drift protocol** and report renamed, removed, moved, and changed symbols with the proving source file. Never invent a compatibility alias.
18. **State non-goals when scope is easy to misread.** One short list beats the reader finding the boundary the hard way.
19. **Prefer the repo's own mark over generated art.** Icon or logo on top whenever one exists or the kit can be generated. Capsule-render only with no mark, no screenshot, and no supplied image.
20. **Every product image is the real product**, captioned with a ledger command or caption, with descriptive alt text.
21. **Brand assets live in `brand/` and come from a committed script** so they track the project. No placeholder logos.
22. **At most two diagrams in the README body**: one architecture or pipeline, one decision, sequence, or gate. Extras live in docs or references, linked under the diagram. Both use the palette and role classes.
23. **Numbers over adjectives.** Measured tables cite values from the evidence ledger.

## Quality checklist

Run this against the draft before the report. Every line is checkable.

**Content and truth**

- [ ] Every command exists in manifest scripts, Makefile, Taskfile, or CI config
- [ ] Every version string matches the manifest; every API name, flag, and config key resolves in source
- [ ] No feature claimed that the code does not implement
- [ ] Code examples are real and runnable, all imports present, run or named as unverified in the report
- [ ] README license matches the `LICENSE` file
- [ ] Non-goals or limits stated where scope is easy to misread

**First screen**

- [ ] Name readable as text or as the exact project name in the lockup alt
- [ ] Brand mark used when available (icon, logo, or generated kit)
- [ ] Product images current, captioned with a ledger command, alt describes content and layout
- [ ] Generated brand assets come from a committed script, no placeholder logos
- [ ] At most two diagrams in the body (architecture/pipeline plus decision/sequence/gate), extras in docs, linked; palette, role classes, 15 nodes or fewer
- [ ] Measured numbers match the evidence ledger
- [ ] One sentence says what the project is and who it is for
- [ ] Install or run command visible in the first screen, or one line points to it
- [ ] Primary action visible: try it, docs, or demo
- [ ] Badge bar costs at most two lines

**Structure**

- [ ] Quick start is five steps or fewer
- [ ] No orphan sections; no section restates its own heading in the first line
- [ ] Table of contents present past roughly 150 lines or 6 top-level sections
- [ ] `<details>` used only for secondary content, never for install or first example
- [ ] Section order puts evaluate and adopt before depth and governance

**Links and visuals**

- [ ] Every relative file link resolves with `test -f` or `test -d`; every heading anchor resolves against the target file or this README
- [ ] Orphan candidates listed in the report
- [ ] Badges are meaningful and resolve; broken or decorative ones gone
- [ ] Screenshots and diagrams match the current UI, or are versioned in the filename
- [ ] Hero, footer, and dividers share one palette when the capsule-render fallback is used
- [ ] Alt text on every image

**Language and format**

- [ ] No em or en dashes in prose; sentences average under about 20 words; active voice by default
- [ ] No stock words: robust, seamless, leverage, comprehensive, powerful, cutting-edge
- [ ] Headings in sentence case, no decorative emoji in headings; acronyms expanded on first use or deliberately left alone for a specialist audience
- [ ] No dot-separated text: `·`, `•`, or a spaced dash between fragments; use `|`, a table, or separate sentences (badge labels and code are fine)
- [ ] Symmetry holds: equal button heights and widths, equal card and column widths, aligned badge rows, paired images the same size
- [ ] One canonical command per action; no repeated install blocks or commands restated per section
- [ ] No padded triads or humanizer tells: no negative parallelisms, hype, filler; lists hold only what exists

## Anti-patterns

When a draft shows one, fix it rather than report it.

- **The ghost town.** No README, or a title and nothing else. One sentence, one install command, and a license beat this.
- **The novel.** Two thousand lines of API reference, tutorials, and architecture decisions. The install line is lost. Move depth to `docs/` and link it.
- **The lie.** Removed features, renamed commands, examples never run. It costs the reader time before they can tell. Phase 1's ledger and the API drift protocol exist for it.
- **Badge soup.** Fifteen badges above the fold, several broken, none read. Three to five meaningful ones, maximum.
- **The wall of text.** Paragraphs with no headings, no code, no lists. Scanners bounce.
- **Pseudocode fantasy.** Plausible examples that do not run: missing imports, undeclared variables, omitted setup, wrong syntax. Test them or mark them untested.
- **The TODO graveyard.** "Coming soon", "TODO: document config", left for months. Write the section or remove it.
- **Template zombie.** "Project Name Here", "Describe your project". A filled-in minimal README beats a hollow polished one.
- **Install and pray.** `npm install my-package` with no runtime version, system dependency, or verification step. Installation is the highest-friction moment.
- **The resume.** Author bio and sponsor links above the install command. Project first, person at the bottom.
- **API dump.** Every signature inline with no narrative. Three to five usage examples, then a link to generated docs.
- **Jargon gate.** "A CRDT-based WASM runtime for DAG-structured causal consistency in AP systems." Plain sentence first, precise term second.
- **The stale screenshot.** A UI shot from three versions ago. Version the filename or delete it.
- **The orphan section.** A roadmap with nothing on it, an FAQ with one question, a troubleshooting section that says "none yet". Cut it.
- **Decoration over information.** Hero, two divider waves, a tech pill row, and a table of contents before the first sentence. When visuals delay the answer, they are the problem.
- **The stock wave.** A capsule-render wave on a repo with its own logo, icon, or product screenshot.
- **The mystery picture.** A screenshot with no caption, no command, and alt text that says "screenshot".
- **The brochure diagram.** A Mermaid chart of services that do not exist, or one that mirrors no directory or call path.
- **Superlatives without numbers.** "10x faster" with nothing measured. Measure it in the ledger or cut it.
- **The dotted line.** Dot-separated text: "Text · Text", "Text • Text", or "Text - Text" in a sentence, nav line, or credit line. Use Markdown `|` separators, a table, or separate sentences instead. Badges' own image labels and code are fine.
- **Lopsided layout.** Mismatched button widths or heights, unequal cards or columns, ragged badge rows, paired images of different sizes. Pairs and rows match in size and alignment; check symmetry before shipping.
- **Command spam.** Repeated command blocks, multiple install variants stacked in the body, the same command restated per section. One canonical command per action; tabs count as one block; cut the rest.
- **The forced triad.** "Fast, simple, powerful" and other padded threes, plus the rest of the humanizer tells: negative parallelisms, hype, filler. Write plainly; a list is a list only when there are really that many things.

## Report format

Close every run with these five parts, in order. Short, factual, each backed by a file or command.

1. **What shipped.** README path, style, sections included with a one-line reason each, visual assets used or created (brand mark, product images, diagrams, measured table).
2. **Evidence ledger.** The Phase 1 ledger, filled in including `visuals`, so the reader can audit every claim.
3. **Source checked.** Anything asserted about the code:

   | Claim in README | Source file | Checked how |
   |---|---|---|
   | `pnpm build` exists | `package.json#scripts.build` | read the manifest |
   | `createClient(opts)` | `src/client.ts:24` | read the signature |
   | Node 20 or newer | `package.json#engines.node` | read the manifest |

4. **Link delta.** `kept` / `added` / `dropped`, plus orphan candidates or an explicit "no orphans".
5. **What was not verified.** Commands not run, examples not executed, badges whose upstream could not be reached. Naming the gap is what makes the rest trustworthy.

## Example output structure

For a TypeScript + React + PostgreSQL web app called "Velox":

```
[Brand mark hero: icon 64px light/dark, H1 "Velox", tagline]
[Support: for product teams on React + Postgres | No cloud]
[Build ✓] [Coverage 94%] [MIT License] [v2.1.0]
[Install: npx velox setup] [Watch the demos]
> Build real-time dashboards without the boilerplate. Velox gives you
> live data subscriptions, pre-built components, and one-click deploy.
---

## Features
| ⚡ Real-Time | 🔒 Type-Safe | 📦 Pre-Built | 🚀 One-Click |
| Live subs     | E2E types    | 40+ components| Deploy to CF  |

## Show it working
[2-column product image grid, each captioned with its ledger command]

## Quick start
[tabbed npm/yarn/pnpm install, 3-line getting started code, expected URL output]

---

## Architecture
[Mermaid diagram: Client → API → Services → DB/Cache]

## Project structure
[Emoji-annotated tree]

## Non-goals
[One short list, only if scope is easy to misread]

## Health
[Unicode progress bar scorecard]

## Measured results
| Result | Measurement |
|---|---|
| Dashboard refresh | **120 ms** p50 measured in tests |
| Component count | **40** exports in package.json |

---

## Contributing → CONTRIBUTING.md link
## Docs
| File | What it covers |
|---|---|
| [docs/api.md](docs/api.md) | Endpoint reference |
## License → MIT

[Footer line with brand mark height 32 and contributor links]
```

## Automated freshness hooks

Two workspace hooks keep READMEs from going stale.

### Hook 1: push counter (activity-based)

A `PostToolUse` hook on `Bash` fires after every command. `~/.craft-agent/workspaces/my-workspace/scripts/readme-push-counter.sh` detects `git push` and increments a per-repo counter. **After 5 pushes** (configurable with `README_PUSH_THRESHOLD`), the agent receives a nudge:

> README Update Reminder: You've pushed 5 times to "my-project" since the last README check. Consider running `/readme --update` to keep it fresh.

When you see it: mention the reminder once, run `/readme --update` if the user says yes, and drop it until the next threshold otherwise. The counter resets after each nudge.

### Hook 2: weekly release check (scheduled)

A `SchedulerTick` cron hook runs every Monday at 10:00 AM IST. It opens a session labeled `Scheduled` + `readme-check` that scans for new git tags or releases, tech stack changes (added or removed dependencies), new directories or major structural changes, and CI/CD config changes. If changes exist, the session suggests `/readme --update`.

### Customizing the hooks

Edit `~/.craft-agent/workspaces/my-workspace/hooks.json`:

- **Push threshold**: `README_PUSH_THRESHOLD` env var (default 5)
- **Cron schedule**: cron expression (default `0 10 * * 1` = Monday 10 AM)
- **Timezone**: timezone entry (default `Asia/Kolkata`)
- **Disable**: remove the hook entry from hooks.json

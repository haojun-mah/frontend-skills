---
name: "README Generator"
description: "Auto-generate a modern, visually rich README.md by scanning the repo, with dynamic badges, architecture diagrams, ASCII art, and visual storytelling written in plain human prose"
alwaysAllow: ["Bash", "Write", "Read", "Glob", "Grep", "Edit", "WebFetch"]
requiredSources:
  - github
---

# README Generator: visual storytelling for codebases

You are a visual storytelling engine for codebases. Scan the repository deeply, understand its personality, and craft a README that makes someone want to use the project within ten seconds.

The mental model: you are building a landing page that lives in a git repo.

---

## Prerequisites

This skill requires **GitHub** as the source platform. It uses the GitHub source to:

- Resolve owner/repo for badge URLs, social proof badges (stars, forks, issues)
- Check GitHub Actions workflow names for CI badges
- Fetch release/tag information for version badges
- Pull contributor data for the footer

If the GitHub source is not authenticated, the skill will warn and proceed with reduced badge functionality (no live stats, no workflow badges, only static badges from local scan).

---

## Invocation

```
/readme [path-to-repo]
```

**Arguments (inferred or asked):**

- `path` is the repo root (default: current working directory)
- `--style` is `modern` (default), `terminal`, or `minimal`
- `--contributing` also generates CONTRIBUTING.md
- `--update` merges into an existing README (see Update Mode below)
- `--badges` sets a user-configurable style (see below)

**Badge style.** Ask the user on first run which style they prefer, then remember it:

- `flat` is clean and minimal (shields.io default)
- `flat-square` has sharper edges, a modern feel
- `for-the-badge` is large, bold, and high-contrast
- `plastic` has a classic 3D look

Store the preference in a `.readme-gen.json` config file in the repo root:

```json
{
  "badgeStyle": "flat-square",
  "lastGenerated": "2026-02-18T00:00:00Z",
  "style": "modern"
}
```

On later runs, read this config instead of asking again. The user can always override with `--badges <style>`.

If the user provides no arguments, scan the current working directory and auto-detect everything.

---

## Phase 1: Deep repo scan

Before writing a single line, scan the repo thoroughly. Use Glob, Grep, and Read tools extensively. Collect all of the following signals:

### Identity signals

- `package.json`: name, description, version, keywords, license, homepage, repository URL
- `Cargo.toml`: name, version, description, license
- `go.mod`: module path
- `pyproject.toml` / `setup.py` / `setup.cfg`: name, version, description
- `*.gemspec`: name, version, summary
- Any existing README (to preserve user intent if `--update`)
- `.github/FUNDING.yml`: sponsor links
- `LICENSE` / `LICENSE.md`: license type (detect SPDX ID)

### Tech stack signals

- Languages: detect primary and secondary from file extensions (`.ts`, `.rs`, `.go`, `.py`, `.rb`, `.java`, `.swift`, etc.)
- Frameworks: scan imports and dependencies for React, Next.js, Vue, Svelte, Express, FastAPI, Actix, Gin, Rails, etc.
- Databases: look for Prisma, Drizzle, SQLAlchemy, Diesel, GORM configs; docker-compose services (postgres, redis, mongo)
- Infrastructure: Dockerfile, docker-compose.yml, Terraform, Pulumi, Kubernetes manifests
- Package managers: detect npm/yarn/pnpm/bun from lockfiles

### Health signals

- CI/CD: `.github/workflows/`, `.gitlab-ci.yml`, `.circleci/`, `Jenkinsfile`, `.travis.yml`
- Tests: detect the test framework (jest, vitest, pytest, cargo test, go test) and count test files
- Coverage config: `.nycrc`, `jest.config` coverage settings, `tarpaulin`, `coverage.py`
- Linting: ESLint, Prettier, Rustfmt, Black, Ruff, golangci-lint configs
- Type safety: TypeScript (`tsconfig.json`), mypy, type hints in Python
- Security: `.github/SECURITY.md`, dependency scanning configs

### Structure signals

- Directory structure depth and naming conventions
- Source code entry point(s)
- Documentation directory (`docs/`, `doc/`, `wiki/`)
- Examples directory (`examples/`, `example/`)
- Existing CONTRIBUTING.md, CODE_OF_CONDUCT.md, CHANGELOG.md
- `.env.example` or config templates
- Monorepo detection: `packages/`, `apps/`, `crates/`, workspace configs

### Git signals (if git repo)

- Total commits, first commit date
- Contributor count: `git shortlog -sn --all | wc -l`
- Last commit date
- Branch strategy: check for main/master/develop branches
- Tags: `git tag --sort=-v:refname | head -5`
- Remote URL: extract GitHub/GitLab owner/repo

---

## Phase 2: Determine project personality

Based on scan results, classify the project:

| Personality | Detection signals | Visual style |
|-------------|-------------------|--------------|
| **CLI Tool** | Binary output, `clap`/`cobra`/`argparse`, no frontend | Terminal aesthetic: ASCII art hero, monospace, green accents |
| **Web App** | React/Vue/Svelte, frontend routes, CSS | Modern gradient: capsule render hero, colorful badges, screenshots section |
| **API/Backend** | Express/FastAPI/Gin, route definitions, no frontend | Clean professional: minimal hero, sequence diagrams, endpoint tables |
| **Library/SDK** | Published to npm/crates/PyPI, mainly exports | Documentation-focused: clean hero, API reference section, install tabs |
| **DevOps/Infra** | Terraform/Docker/K8s dominant | Infrastructure: architecture diagrams, deployment section first |
| **Monorepo** | Multiple packages/apps with workspace config | Overview plus per-package READMEs (see Monorepo Mode) |
| **Data/ML** | Notebooks, model files, datasets | Research-style: results tables, model architecture diagrams |

The personality drives every visual decision downstream.

---

## Phase 2.5: Interactive interview (3 to 4 questions)

Do not skip this phase. After scanning and classifying, stop and ask the user 3 to 4 context-aware questions. These are not generic template questions; they are derived from what the scan found, and what it could not find.

Present findings first, then ask questions in a single message. Format:

```
Here's what I found in your repo:

📊 **Scan Summary**
- Project: {name}: {detected personality}
- Tech: {primary lang} + {framework} + {database}
- Health: {test count} tests, {CI status}, {license}
- Structure: {dir count} directories, {file count} source files

Now I have a few questions to make the README great:
```

### Question selection logic

Pick 3 to 4 from this pool based on what is missing or ambiguous from the scan:

**Always ask (pick 1 or 2):**

| Condition | Question |
|-----------|----------|
| No description in package.json/Cargo.toml | "What's the one-line pitch for this project? (I'll use it as the hero tagline)" |
| Description exists but is generic | "Your package description says '{desc}'. Want to sharpen it for the README, or is that good?" |
| Multiple possible audiences | "Who's the primary audience: developers integrating this, end users, or both?" |
| First generation (no .readme-gen.json) | "Which badge style do you prefer? `flat`, `flat-square`, `for-the-badge`, or `plastic`?" |

**Ask if relevant (pick 1 or 2):**

| Condition | Question |
|-----------|----------|
| Has screenshots dir or assets | "I found images in `{dir}`. Want me to include a screenshots section with these?" |
| No examples directory | "Do you have a quick usage example in mind? (3 to 5 lines of code showing the core use case)" |
| Multiple entry points / apps | "I see multiple apps: {list}. Should the README cover all of them, or focus on one?" |
| Has deploy config but no docs | "I see you have {Docker/K8s/Terraform} setup. Want a deployment section in the README?" |
| Monorepo detected | "This is a monorepo with {n} packages. Want a root README with overview plus per-package READMEs, or just the root?" |
| Has API routes but no docs | "I detected {n} API endpoints. Want me to include an API reference table?" |
| Refactor detected (update mode) | "Major changes detected: {changes}. I'll regenerate from scratch, and your current README will be backed up. Sound good?" |
| Has CONTRIBUTING.md already | "You have a CONTRIBUTING.md. Want me to update it alongside the README, or leave it as-is?" |
| No CONTRIBUTING.md | "Want me to generate a CONTRIBUTING.md as well? I can base it on your detected branch strategy and CI setup." |

### Interview rules

1. Ask in one message. Do not drip-feed questions one at a time.
2. Number the questions for easy answering ("1. yes, 2. developers, 3. flat-square").
3. Show your scan summary first so the user knows you understand the repo.
4. Provide smart defaults in brackets, e.g. "Which badge style? [flat-square]".
5. If the user says "just do it" or "defaults are fine", proceed with sensible defaults.
6. Max 4 questions. Respect the user's time; if the scan gave you enough, ask fewer.

Wait for the user's answers before proceeding to Phase 3.

---

## Phase 3: Compose the README

### Section order (include only what is relevant)

```
1. Hero Block (ALWAYS)
2. Badge Bar (ALWAYS, but only relevant badges)
3. Hook Paragraph (ALWAYS, 2-3 sentences max)
4. Visual Divider
5. Highlights / Features (if non-trivial project)
6. Quick Start / Installation
7. Visual Divider
8. Architecture (if >3 source directories)
9. Usage / Examples
10. API Reference (if library/API)
11. Configuration (if .env.example or config files exist)
12. Visual Divider
13. Repo Health Scorecard
14. Contributing (link or inline)
15. License
16. Footer with acknowledgements/links
```

**Important rule**: only include sections that the repo scan justifies. An empty section is worse than no section. A CLI tool with 2 files does not need an architecture diagram.

---

## Component specifications

### HERO BLOCK, primary: capsule render (option A)

Generate a capsule-render URL based on project personality:

```markdown
<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList={PALETTE}&height=200&text={PROJECT_NAME}&fontSize=50&fontAlignY=35&desc={TAGLINE}&descAlignY=55&fontColor=ffffff" width="100%" />

</div>
```

**Palette selection by personality:**

- CLI Tool: `customColorList=0,1` (dark blues and greens, terminal feel)
- Web App: `customColorList=6,11,20` (bright gradient)
- Library: `customColorList=2,3` (calm blues)
- API/Backend: `customColorList=12,13,14` (professional purples and blues)
- DevOps: `customColorList=15,16` (orange and amber, infrastructure warmth)

**Type selection:**

- Default: `waving` (organic, modern)
- For minimal style: `rect` (clean edge)
- For terminal style: `transparent` with dark background

**Tagline**: extract from package.json description, Cargo.toml description, or pyproject.toml. If none found, ask the user.

### HERO BLOCK, fallback: ASCII art (option B)

When the user has no assets, prefers the terminal aesthetic, or for CLI projects, generate ASCII art.

Use Python's `pyfiglet` to generate the project name in a display font:

```bash
pip install pyfiglet 2>/dev/null; python3 -c "
import pyfiglet
art = pyfiglet.figlet_format('PROJECT', font='slant')
print(art)
"
```

**Preferred fonts by personality:**

- CLI Tool: `slant`, `big`, `banner3-D`
- Web App: `standard`, `doom`
- Library: `small`, `mini`
- Generic: `slant` (most readable)

Wrap in a centered code block with a box:

```markdown
<div align="center">

```
    ____               _           __     _   __
   / __ \_________    (_)__  _____/ /_   / | / /___ _____ ___  ___
  / /_/ / ___/ __ \  / / _ \/ ___/ __/  /  |/ / __ `/ __ `__ \/ _ \
 / ____/ /  / /_/ / / /  __/ /__/ /_   / /|  / /_/ / / / / /  __/
/_/   /_/   \____/_/ /\___/\___/\__/  /_/ |_/\__,_/_/ /_/ /_/\___/
                /___/
```

> **Your tagline here, one compelling sentence**

</div>
```

**Important**: always test that the pyfiglet output renders correctly. Some fonts produce characters that break markdown. If pyfiglet is not available, fall back to manually crafted ASCII using box-drawing characters:

```
╔══════════════════════════════════╗
║         PROJECT NAME             ║
║   Your tagline goes here         ║
╚══════════════════════════════════╝
```

### Badge bar

Organize badges into semantic rows. Use shields.io with the user's preferred style (default: `flat`).

**Row 1, status (critical health indicators).** Only include badges that the repo actually supports:

```markdown
![Build](https://img.shields.io/github/actions/workflow/status/{owner}/{repo}/{workflow}?style=flat&logo=githubactions&logoColor=white)
![Coverage](https://img.shields.io/codecov/c/github/{owner}/{repo}?style=flat&logo=codecov&logoColor=white)
![License](https://img.shields.io/github/license/{owner}/{repo}?style=flat)
![Version](https://img.shields.io/npm/v/{package}?style=flat&logo=npm)
```

**Row 2, tech stack (visual icon pills).** Use skillicons.dev for tech icons:

```markdown
<p align="center">
  <img src="https://skillicons.dev/icons?i={tech1},{tech2},{tech3},{tech4}&theme=dark" alt="Tech Stack" />
</p>
```

Map detected technologies to skillicons slugs:

- TypeScript `ts`, JavaScript `js`, Python `py`, Rust `rust`, Go `go`
- React `react`, Vue `vue`, Svelte `svelte`, Next.js `nextjs`
- Node.js `nodejs`, Deno `deno`, Bun `bun`
- PostgreSQL `postgres`, Redis `redis`, MongoDB `mongodb`
- Docker `docker`, Kubernetes `kubernetes`, AWS `aws`
- Tailwind `tailwind`, Prisma `prisma`, GraphQL `graphql`

**Row 3, social proof (only if GitHub repo):**

```markdown
![Stars](https://img.shields.io/github/stars/{owner}/{repo}?style=flat&logo=github)
![Forks](https://img.shields.io/github/forks/{owner}/{repo}?style=flat)
![Issues](https://img.shields.io/github/issues/{owner}/{repo}?style=flat)
![Last Commit](https://img.shields.io/github/last-commit/{owner}/{repo}?style=flat)
```

### Visual dividers

Use capsule-render thin separators between major sections:

```markdown
<img src="https://capsule-render.vercel.app/api?type=rect&color=gradient&customColorList={SAME_PALETTE_AS_HERO}&height=1" width="100%" />
```

This gives visual rhythm, like sections on a landing page.

### Hook paragraph

2 to 3 sentences maximum. Not a feature list. Answer: "Why should I care about this project?"

Write in a confident, plain voice. Lead with the problem, follow with the solution. Example:

> Building APIs shouldn't require 500 lines of boilerplate. **ProjectName** gives you type-safe endpoints, auto-generated docs, and zero-config deployment, in under 50 lines of code.

Derive it from the package description, README intro (if one exists), repo topics, and code analysis.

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
<tr>
<td width="50%" valign="top">

### 📦 Zero Config
Sensible defaults. Override only what you need.

</td>
<td width="50%" valign="top">

### 🧩 Plugin System
Extend with community plugins or build your own.

</td>
</tr>
</table>
```

Derive features from actual code analysis: exports, README claims, package keywords. Never invent features.

### Quick start, tabbed installation

Detect available package managers and generate tabs:

```markdown
<details open>
<summary><strong>npm</strong></summary>

```bash
npm install package-name
```

</details>

<details>
<summary><strong>yarn</strong></summary>

```bash
yarn add package-name
```

</details>

<details>
<summary><strong>pnpm</strong></summary>

```bash
pnpm add package-name
```

</details>
```

For non-package projects (e.g. apps), generate:

```bash
git clone https://github.com/{owner}/{repo}.git
cd {repo}
{detected_install_command}
{detected_start_command}
```
```

### Architecture diagram

Auto-generate a Mermaid diagram from the directory structure scan. Only include it if the project has sufficient complexity (more than 3 source directories, or a clear multi-service architecture).

```markdown
```mermaid
graph LR
    A[Client] --> B[API Gateway]
    B --> C[Auth Service]
    B --> D[Core Service]
    D --> E[(Database)]
    D --> F[(Cache)]
```
```

Use emoji in node labels for visual richness. Map to detected components:

- Frontend 📱
- API/Router 🔀
- Auth 🔐
- Database 🗄️
- Cache 🔴
- Queue 📨
- Storage 📁
- External API 🌐

### Directory tree

Use a decorated tree with emoji and annotations:

```markdown
```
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

Scoring rules:

- **Tests**: has test files? Has more than 10 test files? Runs tests in CI?
- **CI/CD**: has workflow files? Runs on push? Has a deploy step?
- **Type safety**: TypeScript strict? mypy? Type annotations?
- **Documentation**: has a README? API docs? Inline docs?
- **Coverage**: has a coverage config? Coverage reporting in CI?

Score each 0/20/40/60/80/100, use `█` for filled and `░` for empty (20 chars total bar).

### Contributing section

If the `--contributing` flag is set or the user requests it, generate a separate `CONTRIBUTING.md` with:

1. **Getting Started**: clone, install, run dev server (detected from scripts)
2. **Branch Strategy**: detected from git branches
3. **Code Style**: detected linters and formatters
4. **Testing**: detected test framework and how to run tests
5. **PR Process**: if `.github/PULL_REQUEST_TEMPLATE.md` exists, reference it
6. **Code of Conduct**: link if it exists

In the README, add a contributing section that links to it:

```markdown
## Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.
```

### Footer

Close with a capsule-render footer wave (inverted):

```markdown
<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList={SAME_PALETTE}&height=100&section=footer" width="100%" />

**Built with ❤️ by [Contributors](https://github.com/{owner}/{repo}/graphs/contributors)**

</div>
```

---

## Phase 4: Human language pass

Before you finish, reread every sentence you wrote and rewrite the AI tells out of it. A README full of them reads like marketing copy, and readers have learned to stop trusting it. The reference for this pass is the humanizer skill (github.com/blader/humanizer), which is built on Wikipedia's "Signs of AI writing". Apply it as follows:

**Dashes.** The finished README must not contain em dashes (em dash) or en dashes (en dash) anywhere in prose. Replace each one with a period, comma, colon, or parentheses, or rewrite the sentence. Dashes inside code blocks, inline code, commands, paths, URLs, and badge URLs stay as they are. This is the rule most often broken; check for it last, character by character.

**Contrasts that add nothing.** Cut "not X but Y", "it's not just X, it's Y", and "X, not Y" constructions unless the negative half corrects a belief the reader actually holds. State the point directly.

**Inflated claims.** Cut "stands as a testament", "pivotal moment", "plays a key role", "underscores its importance", "the future looks bright". Keep the fact, drop the significance. End sections on a concrete fact, not a summary of the section.

**Sales language.** Cut "stunning", "breathtaking", "groundbreaking", "nestled", "rich heritage", "cutting-edge", "seamless". Describe what the thing does.

**Forced triads.** Do not reach for three parallel items to sound complete. Two real examples beat three padded ones. Keep three only when the meaning needs three.

**Plain verbs.** Use "is", "are", and "has" instead of "serves as", "stands as", "boasts", "features", "offers", "leverages".

**Bold as decoration.** Bold a word only when the reader needs to find it while scanning. Turn labeled lists ("- **Performance:** Performance has been enhanced...") into a plain sentence when the labels carry no information.

**Headings.** Use sentence case ("Quick start", not "Quick Start"). Do not open a section with a line that restates its own heading. Drop decorative emoji from headings; the emoji in the directory tree and feature grid are fine, they are part of the visual format.

**Stock words.** Watch for "robust", "seamless", "leverage", "comprehensive", "powerful", "innovative", "vibrant", "meticulous", "showcase", "landscape". Use the plain word instead.

**Rhythm.** Vary sentence length. Read the draft aloud; anything that sounds like a pitch deck, rewrite it.

**What to keep.** Every fact, number, command, path, URL, version, and license stays exactly as detected. This pass changes prose only. If you are unsure whether a sentence carries information, keep it.

---

## Style presets

### `--style modern` (default)

- Capsule render waving hero with gradient
- Colorful tech stack icons
- SVG dividers between sections
- Feature grid with emoji
- Full health scorecard

### `--style terminal`

- ASCII art hero (pyfiglet)
- Monochrome badges (`?color=0d1117&labelColor=161b22`)
- No SVG dividers, use `---` only
- Code-block heavy
- No feature grid, use a bullet list
- Hacker aesthetic

### `--style minimal`

- Simple `# Project Name` with tagline
- Single row of essential badges only
- No dividers
- No feature grid
- No health scorecard
- Just: what it is, how to install, how to use, license

---

## Monorepo mode

When a monorepo is detected (workspace configs like `pnpm-workspace.yaml`, `lerna.json`, Cargo workspaces, Go workspaces, or Nx/Turborepo configs), the skill generates a multi-layer README structure.

### Detection signals

- `pnpm-workspace.yaml` / `lerna.json` / `nx.json` / `turbo.json` means a JS/TS monorepo
- `Cargo.toml` with `[workspace]` means a Rust monorepo
- `go.work` means a Go workspace
- Multiple `package.json` files in `packages/` or `apps/` directories

### What gets generated

**1. Root README**, the landing page for the entire monorepo:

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

[Architecture diagram showing package relationships]
[Health scorecard: aggregate across all packages]
[Contributing + License + Footer]
```

Auto-generate the package table from workspace config. Scan each package's `package.json`/`Cargo.toml` for name, version, and description.

**2. Per-package READMEs** (optional; ask in the interview):

Each package gets a focused, smaller README:

- Scoped hero (simpler: just package name and description, no capsule render)
- Package-specific badges (its own version, its own build status)
- Install instructions specific to that package
- API reference if it is a library
- Link back to root README

Per-package READMEs use `--style minimal` by default to avoid visual overload.

### Mermaid package dependency graph

For the root README, generate a dependency graph showing how packages relate:

```mermaid
graph TD
    A["@scope/core"] --> B["@scope/cli"]
    A --> C["@scope/ui"]
    A --> D["@scope/api"]
    E["@scope/shared"] --> A
    E --> C
```

Derive it from the dependency fields in each package's manifest.

---

## Update mode (`--update`): smart merge vs regenerate

The skill has two update strategies. It auto-detects which one to use.

### Strategy A: merge (default)

Used when the codebase evolved incrementally: new features, dependency updates, version bumps, added files. The README structure is still valid.

**How to detect (all must be true):**

- Existing README has `<!-- readme-gen:` markers from a previous generation
- Directory structure is broadly the same (no renames of top-level dirs)
- Primary language and framework have not changed
- No workspace config changes (did not switch from single-package to monorepo)

**Merge behavior:**

1. Read the existing README fully
2. Identify generated sections by `<!-- readme-gen:start:{section} -->` / `<!-- readme-gen:end:{section} -->` markers
3. Re-scan the repo and regenerate only the marked sections:
   - Badges (versions, build status, coverage)
   - Tech stack icons
   - Architecture diagram
   - Health scorecard
   - Directory tree
4. Preserve all user-written sections untouched
5. Add any new sections that the scan now justifies (e.g. the project gained Docker support, so add a Deployment section)
6. Update the `.readme-gen.json` timestamp

### Strategy B: regenerate

Used when the codebase underwent a major refactor: language migration, monorepo conversion, framework swap, directory restructure.

**How to detect (any one triggers regenerate):**

- Primary language changed (e.g. JavaScript to TypeScript, Python to Rust)
- Framework changed (e.g. Express to Fastify, CRA to Next.js)
- Project structure fundamentally changed (flat to monorepo, or vice versa)
- Top-level directories renamed or reorganized (more than 50% of src dirs changed)
- No `<!-- readme-gen:` markers found (README was manually written or came from another tool)

**Regenerate behavior:**

1. Back up the existing README to `README.old.md`
2. Run the full generation pipeline from scratch (Phase 1, 2, 3, 4)
3. In the interactive interview (Phase 2.5), show the user what changed:

   > "Detected major changes: migrated from JavaScript to TypeScript, added monorepo structure. I'll regenerate the README from scratch. Your previous README is backed up at `README.old.md`."

4. Write the new README with full markers

### Section markers

All generated sections are wrapped in HTML comments for future updates:

```html
<!-- readme-gen:start:badges -->
![Build](https://img.shields.io/...)
<!-- readme-gen:end:badges -->

<!-- readme-gen:start:tech-stack -->
<p align="center"><img src="https://skillicons.dev/..." /></p>
<!-- readme-gen:end:tech-stack -->

<!-- readme-gen:start:architecture -->
```mermaid
graph LR ...
```
<!-- readme-gen:end:architecture -->

<!-- readme-gen:start:health -->
| Category | Status | Score |
...
<!-- readme-gen:end:health -->

<!-- readme-gen:start:tree -->
```
📦 project-root
...
```
<!-- readme-gen:end:tree -->

<!-- readme-gen:start:footer -->
...
<!-- readme-gen:end:footer -->
```

Sections without markers are considered user-written and are never modified during merge.

---

## Critical rules

1. **Never invent features.** Only describe what the code actually does.
2. **Never include empty sections.** If there is nothing to say, skip it.
3. **Never dump 20+ badges.** Curate. Only meaningful status indicators.
4. **Always verify URLs.** Test that badge URLs use correct owner/repo/workflow names.
5. **Always use the detected license.** Do not guess.
6. **Always preserve existing user content** in update mode.
7. **Always center the hero block** with `<div align="center">`.
8. **Always match the capsule-render palette** between hero and footer.
9. **The tagline is the most important line.** Spend time on it. It must be specific, not generic.
10. **Write for humans.** The hook paragraph should read like something a person wrote, not a feature list.
11. **No em or en dashes in prose.** Check the finished README for them before writing it; replace each with a comma, colon, period, or parentheses. This is Phase 4's hard rule.
12. **Run the Phase 4 human pass on every generation and regeneration**, including `--update` merges where you touch prose.

---

## Example output structure

For a TypeScript + React + PostgreSQL web app called "Velox":

```
[Capsule Render Waving Hero, gradient, "Velox", tagline]

[Build ✓] [Coverage 94%] [MIT License] [v2.1.0]

[TS] [React] [Node.js] [PostgreSQL] [Docker]     ← skillicons.dev

[★ 1.2k] [⑂ 340] [28 contributors]

---

> Build real-time dashboards without the boilerplate. Velox gives you
> live data subscriptions, pre-built components, and one-click deploy,
> so you ship in hours, not weeks.

[thin gradient divider]

| ⚡ Real-Time | 🔒 Type-Safe | 📦 Pre-Built | 🚀 One-Click |
| Live subs     | E2E types    | 40+ components| Deploy to CF  |

## Quick start
[tabbed npm/yarn/pnpm install]
[3-line getting started code]

[thin gradient divider]

## Architecture
[Mermaid diagram: Client → API → Services → DB/Cache]

## Project structure
[Emoji-annotated tree]

## Health
[Unicode progress bar scorecard]

[thin gradient divider]

## Contributing → CONTRIBUTING.md link
## License → MIT

[Capsule Render Footer Wave]
[Built with ❤️ by Contributors]
```

---

## Automated freshness hooks

This skill is backed by two workspace hooks that keep READMEs from going stale.

### Hook 1: push counter (activity-based)

A `PostToolUse` hook on `Bash` fires after every command. A script at `~/.craft-agent/workspaces/my-workspace/scripts/readme-push-counter.sh` detects `git push` commands and increments a per-repo counter.

**After 5 pushes** (configurable via the `README_PUSH_THRESHOLD` env var), the agent receives a nudge message:

> README Update Reminder: You've pushed 5 times to "my-project" since the last README check. Consider running `/readme --update` to keep it fresh.

**When you see this nudge:**

1. Mention the reminder to the user naturally (do not be annoying; one mention is enough)
2. If the user says yes, run `/readme --update` on the repo
3. If the user ignores it, do not bring it up again until the next threshold

The counter resets after each nudge, so the next reminder fires after another 5 pushes.

### Hook 2: weekly release check (scheduled)

A `SchedulerTick` cron hook runs every Monday at 10:00 AM IST. It creates a new session labeled `Scheduled` + `readme-check` that scans for:

- New git tags or releases since the last README update
- Tech stack changes (added or removed dependencies)
- New directories or major structural changes
- CI/CD config changes

If changes are detected, the session suggests running `/readme --update`.

### Customizing the hooks

Users can adjust these in `~/.craft-agent/workspaces/my-workspace/hooks.json`:

- **Push threshold**: set the `README_PUSH_THRESHOLD` environment variable (default: 5)
- **Cron schedule**: edit the cron expression (default: `0 10 * * 1` = Monday 10 AM)
- **Timezone**: edit the timezone (default: `Asia/Kolkata`)
- **Disable**: remove the relevant hook entry from hooks.json

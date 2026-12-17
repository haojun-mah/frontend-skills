<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/banner-on-dark.svg">
  <img src="brand/banner.svg" width="900" height="440" alt="Frontend Skills: six agent skills on one shelf. frontend-design sets taste, ui-ux-pro-max brings design data, design-taste-frontend and hallmark verify the page, readme-skill narrates the README and video-demo composites the demo video.">
</picture>

<h1 align="center">Frontend Skills</h1>

**Six agent skills for frontend, UI and documentation work, each with a demo you can open in this repo.**

Claude Code, Cursor, Codex, Pi or any agent that reads `SKILL.md`

No build step | Every skill ships a demo

<p>
  <a href="https://haojun-mah.github.io/frontend-skills/"><b>Website</b></a> |
  <a href="#the-shelf">The shelf</a> |
  <a href="#the-demos">The demos</a> |
  <a href="#how-the-shelf-fits-together">How it fits</a> |
  <a href="#quick-start">Quick start</a> |
  <a href="#docs">Docs</a> |
  <a href="#credits">Credits</a>
</p>

[![GitHub last commit](https://img.shields.io/github/last-commit/haojun-mah/frontend-skills?style=flat&logo=github)](https://github.com/haojun-mah/frontend-skills/commits) [![GitHub Repo stars](https://img.shields.io/github/stars/haojun-mah/frontend-skills?style=flat&logo=github)](https://github.com/haojun-mah/frontend-skills/stargazers) [![GitHub forks](https://img.shields.io/github/forks/haojun-mah/frontend-skills?style=flat&logo=github)](https://github.com/haojun-mah/frontend-skills/network/members)

<p>
  <a href="#quick-start"><img src="brand/button-install.svg" height="56" alt="Install the shelf: npx skills add haojun-mah/frontend-skills --all"></a>
  &nbsp;
  <a href="#the-demos"><img src="brand/button-demos.svg" height="56" alt="Open the demos: six demos, no build step"></a>
</p>

```bash
npx skills add haojun-mah/frontend-skills --all
```

</div>

Most frontend agent skills fail one of two ways: taste with no floor, or a floor with no taste. This shelf has both. Two skills set the design direction, two verifiers check the finished page and fail what drifts, one writes the README from what the repo proves, and one cuts a narrated 1080p demo. Each skill ships with a demo you can open in a browser in this repo. None of it is a framework or a package you import: they are instructions and scripts an agent reads.

---

**Contents:** [The shelf](#the-shelf) | [The demos](#the-demos) | [Quick start](#quick-start) | [How the shelf fits together](#how-the-shelf-fits-together) | [Project health](#project-health) | [What was measured](#what-was-measured) | [Non-goals](#non-goals) | [Docs](#docs) | [License](#license) | [Credits](#credits)

## The shelf

<table>
<tr>
<td width="50%" valign="top">

### [frontend-design](skills/frontend-design/SKILL.md): taste
Anthropic's skill for one committed visual direction per page. It names five defaults that models reach for, then asks for a direction the brief earned: warm cream with a serif, an acid accent on near-black, broadsheet rules, the SaaS card kit, template chrome.

</td>
<td width="50%" valign="top">

### [ui-ux-pro-max](skills/ui-ux-pro-max/SKILL.md): data
A searchable design system, queried through `scripts/search.py` instead of guessed at: 89 styles, 194 product palettes, 74 font pairings, 141 UX guidelines, 105 icons, 25 chart types, 20 motion presets, 23 stacks.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### [design-taste-frontend](skills/design-taste-frontend/SKILL.md): verifier
Nine house rules, 22 reference files, and `consistency.mjs`. That runner photographs a page at several widths, reports findings on 43 checks, and writes a JSON report plus a screenshot beside each finding it can frame.

</td>
<td width="50%" valign="top">

### [hallmark](skills/hallmark/SKILL.md): verifier
A hard floor against generated-UI defaults: 90 gates in six groups (39 Floor, 50 Reflex, 1 Ledger), 26 finish checks, a lint runner (`sloplint.mjs`) and a render check.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### [readme-skill](skills/readme-skill/SKILL.md): narrator
Reads the repo before it writes. Six phases: scan, personality, interview, compose, resolve every link, then a human language pass. An evidence ledger pins each claim to a manifest, a script or a CI file. An API drift pass checks documented commands against the real exports. Twenty-three critical rules cover what a README usually gets wrong. Its demo, [tocsmith](demo/5-readme-skill-tocsmith/), is a real CLI with the README this skill wrote and the render that checked it.

</td>
<td width="50%" valign="top">

### [video-demo](skills/video-demo/SKILL.md): compositor
Builds a 45 to 90 second 1080p demo without a text-to-video model. A scene spec renders HTML frames through playwright, and SoCLaaS narrates each scene. Then `assemble.js` cuts them with pairwise crossfades, a 4 percent push-in and `loudnorm` to -16 LUFS. One critique pass scores six criteria and fixes what it finds. Its demo, [the shelf's own cut](demo/6-video-demo/), went 23/30 to 27/30 in that pass. The cut was filmed before this skill joined the repo, so its shelf scene still says five skills; the demo page says so.

</td>
</tr>
</table>

The verifiers are what make the shelf worth trusting; a skill that claims taste but cannot check its own output is just a longer prompt. The narrator applies the same idea to prose, checking the repo before it writes the sentence. The compositor applies it to video, scoring the cut and regenerating what falls short.

---

## The demos

Every demo is self-contained HTML in [`demo/`](demo/). Click through, or look at the screenshot first.

<table>
<tr>
<td width="50%" valign="top"><a href="demo/1-frontend-design-skylark.html"><img src="shots/demo-1.jpg" alt="Skylark landing page: warm paper ground, ink navy serif headline reading Half the birds pass over at night, a dark call-to-action button, and two small orange bar charts of bird passages on the right"></a><br><sub><code>demo/1-frontend-design-skylark.html</code> | dawn birdwatching alerts, one committed look</sub></td>
<td width="50%" valign="top"><a href="demo/2-ui-ux-pro-max-ledger.html"><img src="shots/demo-2.jpg" alt="Ledger billing dashboard: blue sidebar with Overview, Invoices, Customers, a row of four stat cards, a net volume line chart rising to 112,839, and a recent invoices table"></a><br><sub><code>demo/2-ui-ux-pro-max-ledger.html</code> | billing dashboard from the design data search</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><a href="demo/3-taste-kolin/index.html"><img src="shots/demo-3.jpg" alt="Kolin kettle product page: a fixed top nav, a large headline fading over a colour photograph of a glass pour-over kettle and a dark gooseneck kettle on a kitchen counter"></a><br><sub><code>demo/3-taste-kolin/index.html</code> | enamel kettle page built on the skill's own assets</sub></td>
<td width="50%" valign="top"><a href="demo/4-hallmark-before-after/index.html"><img src="shots/demo-4.jpg" alt="Hallmark before and after page: title One page, before and after the audit, two buttons to open each half, and side-by-side screenshots of a purple gradient hero and a clean editorial page"></a><br><sub><code>demo/4-hallmark-before-after/index.html</code> | one landing page before and after the audit</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><a href="demo/5-readme-skill-tocsmith/rendered.html"><img src="shots/demo-5.jpg" alt="The tocsmith README rendered as GitHub shows it: a project icon above the tocsmith title, a bold pitch line, one row of three badges, and the run command with the quick start section"></a><br><sub><code>demo/5-readme-skill-tocsmith/rendered.html</code> | the tocsmith README as GitHub renders it</sub></td>
<td width="50%" valign="top"><a href="demo/6-video-demo/index.html"><img src="shots/demo-6.jpg" alt="The video demo page: a dark navy title screen reading The shelf: five skills with five outlined cards for taste, data, verifier, verifier and narrator, and a footer line"></a><br><sub><code>demo/6-video-demo/index.html</code> | a 69.6s narrated cut of this shelf</sub></td>
</tr>
</table>

- **Skylark** shows `frontend-design` committing to one look (warm paper, ink navy, a single coral signal) instead of a default gradient hero.
- **Ledger** runs the design-system search in `ui-ux-pro-max` for a data-dense dashboard. The page is built from the palette and the Fira Sans with Fira Code pairing it returned.
- **Kolin** is built on the `design-taste-frontend` assets folder itself: its `assets/` is byte-identical to the skill's, plus `starter.html`. The page is the skill's layout system running on real product copy. The skill's own checker still finds findings on it, so this demo is a build with findings, not a clean pass.
- **Hallmark's** before and after is one landing page going from 47 gate failures to zero. Both halves are in the folder: `node skills/hallmark/scripts/sloplint.mjs demo/4-hallmark-before-after/before.html` still prints 47 FAIL, and running it on `after.html` prints clean.
- **tocsmith** is a real Markdown table-of-contents CLI with eight tests. Its README was written by `readme-skill`, then rendered the way GitHub renders it by `python3 render.py` in that folder: the screenshot is the check. The README leads with the project's own icon above the title, one badge row, and the run command above the fold. [How it was checked](demo/5-readme-skill-tocsmith/notes.md).
- **The 69.6s cut** is this shelf describing itself: six HTML scenes narrated by `qwen3-tts` and cut on one ffmpeg timeline. It was filmed when the shelf had five skills, so the cards scene and the narration say five; the demo page calls that out rather than pretending otherwise. It carries three keyframes from the finished file, a 3 second GIF of the push-in and the rubric that took it from 23/30 to 27/30. The 8.6MB video is not in the repo, only the frames and the spec that produced it.

---

## Quick start

The `skills` CLI installs a skill into `.agents/skills/<name>`, where Codex, Cursor, Pi and the rest read it, and symlinks Claude Code to the same folder. One command installs all six from this repo:

```sh
npx skills add haojun-mah/frontend-skills --all
```

Add `-g` to install for every project instead of the current one. To take a single skill, use its own command:

| Skill | Source | Install on its own |
|---|---|---|
| frontend-design | [anthropics/skills](https://github.com/anthropics/skills) | `npx skills add anthropics/skills --skill frontend-design` |
| ui-ux-pro-max | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | `npx skills add nextlevelbuilder/ui-ux-pro-max-skill --skill ui-ux-pro-max` |
| design-taste-frontend | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | `npx skills add github.com/Leonxlnx/taste-skill --skill design-taste-frontend` |
| hallmark | [Nutlope/hallmark](https://github.com/nutlope/hallmark) | `npx skills add nutlope/hallmark` |
| readme-skill | this repo | `npx skills add haojun-mah/frontend-skills --skill "README Generator"` |
| video-demo | this repo | `npx skills add haojun-mah/frontend-skills --skill "Video Demo Generator"` |

The `--skill` flag matters on the first three: those repos hold more than one skill, and without it the CLI installs all of them. The last two land under their frontmatter names, `readme-generator` and `video-demo-generator`, rather than their folder names. Each folder in [`skills/`](skills/) is self-contained, so copying one into `~/.agents/skills/` works too.

Three of the six want something beyond Node before their main check will run. `design-taste-frontend` wants Node 22 or newer plus Chrome, Edge or Chromium. `ui-ux-pro-max` queries its data through `scripts/search.py`, so it wants Python 3. `video-demo` wants `ffmpeg` with `ffprobe`, a Chromium for playwright and a `SOCLAAS_API_KEY` for the narration. Hallmark's `sloplint.mjs` is the exception: it runs on Node alone, and only its optional render tier (`capture.mjs`, `sloplint-render.mjs`) reaches for puppeteer.

---

## How the shelf fits together

```mermaid
flowchart LR
  A["frontend-design<br/>taste"] -->|direction| C
  B["ui-ux-pro-max<br/>design data"] -->|palette, type, layout| C
  C["Page build<br/>HTML, CSS"] -->|the finished page| D
  C -->|the same page| E
  D["design-taste-frontend<br/>verifier: house rules + consistency runner"] -->|findings| F["A page worth shipping"]
  E["hallmark<br/>verifier: 90 gates"] -->|findings| F
  R["Repo source<br/>manifest, tests, CI"] -->|read first| G["readme-skill<br/>narrator: evidence ledger"]
  G -->|the README| H["video-demo<br/>compositor: scenes, TTS, ffmpeg"]
  H -->|the 1080p cut| I["Demo you can open"]
```

The two direction skills run first and set what the page is. The two verifiers then read the built page independently and report what drifted; a page that passes both is worth writing up. `readme-skill` reads the repo it is describing before it writes the README, and `video-demo` turns that material into a narrated cut. Every arrow is a hand-off in the workflow, not an import: each skill is its own folder.

Six folders sit at the root: `skills/`, `demo/`, `shots/`, `brand/`, `assets/` and `img/`. Each demo in `demo/` maps to one skill folder, and each shot in `shots/` is the first screen of one demo. `index.html` is a static page with no build step that links them all.

## Project health

| Category | Status | Score |
|:---------|:------:|------:|
| Tests | ████████████░░░░░░░░ | 60% |
| CI/CD | ████████████░░░░░░░░ | 60% |
| Type safety | ░░░░░░░░░░░░░░░░░░░░ | 0% |
| Documentation | ████████████████░░░░ | 80% |
| Coverage | ░░░░░░░░░░░░░░░░░░░░ | 0% |

> **Overall: 40%.** Each category averages its scoring rules: Tests (files exist, tests run in CI, fewer than 10 files) 60%, CI/CD (workflow exists and runs on push, no deploy step) 60%, Documentation 80%, type safety and coverage 0. Six test files exist (8 tocsmith tests plus 5 Hallmark `node:test` files). `.github/workflows/ci.yml` runs the five Hallmark suites on Node 22 for pushes and pull requests; a second workflow in `demo/5-readme-skill-tocsmith/.github/workflows/ci.yml` covers tocsmith. The repo has no root package or build script, no type checker config and no coverage config. Every skill has a `SKILL.md`.

---

## What was measured

| Result | Measurement |
|---|---|
| Hallmark on this site | **0 FAIL**, 11 REFLEX, 11 WARN, 34 NOTE on `index.html` by `node skills/hallmark/scripts/sloplint.mjs index.html`; the optional render tier did not run because puppeteer is not installed here |
| Hallmark demo, before and after | **47 FAIL**, 1 REFLEX, 7 WARN on `before.html` to clean (0 FAIL, 0 REFLEX, 0 WARN) on `after.html` by `sloplint.mjs` |
| tocsmith demo | **8** tests pass, 0 fail (`cd demo/5-readme-skill-tocsmith && node --test`) |
| tocsmith README audit | **PASSED**, no prose dashes, every relative link and heading anchor resolves (`./demo/5-readme-skill-tocsmith/audit.sh README.md`) |
| Video cut rubric | **23/30** to **27/30** across two critique passes, per [`skills/video-demo/example/rubric.md`](skills/video-demo/example/rubric.md) |

The first four rows were re-run in this pass. Several checks time text and paint, so a count can move with the fonts, the Chromium and the machine. Read these as measurements, not scores.

## Non-goals

- No root package or build script. The repo is a set of skill folders plus a static site. Root CI is one workflow, `.github/workflows/ci.yml`, and it runs the Hallmark test suites only.
- The 69.6s video file is not committed. Only three keyframes, a 3s GIF and the rubric are.
- `shots/demo-1.jpg` to `demo-4.jpg` and `demo-6.jpg` have no committed script that regenerates them. Only `shots/demo-5.jpg` is regenerated by `render.py`.

## Docs

| File | What it covers |
|---|---|
| [`skills/frontend-design/SKILL.md`](skills/frontend-design/SKILL.md) | Taste: one committed visual direction per page, and the five defaults to avoid |
| [`skills/ui-ux-pro-max/SKILL.md`](skills/ui-ux-pro-max/SKILL.md) | Searchable design data: styles, palettes, font pairings, UX guidelines |
| [`skills/design-taste-frontend/SKILL.md`](skills/design-taste-frontend/SKILL.md) | Verifier: house rules and the `consistency.mjs` runner |
| [`skills/hallmark/SKILL.md`](skills/hallmark/SKILL.md) | Verifier: 90 gates and the `sloplint.mjs` lint runner |
| [`skills/hallmark/references/gates.md`](skills/hallmark/references/gates.md) | All 90 gate rows, tiers, waivers and finish checks |
| [`skills/readme-skill/SKILL.md`](skills/readme-skill/SKILL.md), [§ Component specifications](skills/readme-skill/SKILL.md#component-specifications) | Narrator: six phases, evidence ledger, API drift pass, and the components to compose |
| [`skills/video-demo/SKILL.md`](skills/video-demo/SKILL.md) | Compositor: scene spec, HTML frames, narration, ffmpeg assembly, rubric |
| [`skills/video-demo/example/rubric.md`](skills/video-demo/example/rubric.md) | Both scoring passes on the reference cut |
| [`demo/5-readme-skill-tocsmith/notes.md`](demo/5-readme-skill-tocsmith/notes.md) | How the tocsmith README was built and checked, and what the render caught |
| [`demo/6-video-demo/index.html`](demo/6-video-demo/index.html) | The 69.6s cut: keyframes, GIF, and the rubric behind 23/30 to 27/30 |
| [`index.html`](index.html) | The showcase site, published on GitHub Pages |

## License

There is no root `LICENSE` file. Per folder: `skills/frontend-design/LICENSE.txt` is Apache 2.0, `skills/hallmark/LICENSE` is MIT, and `demo/5-readme-skill-tocsmith/LICENSE` is MIT. `skills/ui-ux-pro-max`, `skills/design-taste-frontend`, `skills/readme-skill` and `skills/video-demo` ship no licence file in this repo, so check the upstream projects before you redistribute them.

## Credits

- Four of the six skills belong to their authors: [anthropics/skills](https://github.com/anthropics/skills) (frontend-design), [nextlevelbuilder](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) (ui-ux-pro-max), [Leonxlnx](https://github.com/Leonxlnx/taste-skill) (design-taste-frontend), [Nutlope](https://github.com/nutlope/hallmark) (hallmark). Two of those folders carry their upstream licence file: `frontend-design` ships Anthropic's `LICENSE.txt` (Apache 2.0) and `hallmark` ships MIT. `ui-ux-pro-max` and `design-taste-frontend` ship no licence file here, so read the upstream repo before you redistribute them.
- `readme-skill` is this repo's own. Its evidence ledger, API drift protocol, link delta check and readability pass adapt ideas from three other projects: [event4u-app/agent-config](https://github.com/event4u-app/agent-config) (evidence-first workflow, audience decisions), [adewale/good-readme](https://github.com/adewale/good-readme) (repo anatomy, anti-patterns, drift) and [nateberkopec/dotfiles](https://github.com/nateberkopec/dotfiles) (readme-writer). The visual system, the phases and the voice are unchanged. The checks are what came in from outside.
- The site's hero photograph is a Wikimedia Commons stand-in, [CC BY 2.0 by Shixart1985](img/credits.json), credited in the site footer.
- `video-demo` is this repo's own, built for the cut its demo opens: six scenes of this shelf, narrated by `qwen3-tts` on the SoCLaaS endpoint. The pairwise crossfade merge, the `RIFF` magic byte check and the `loudnorm` target came out of debugging that assembly on an 8GB machine, and the rubric in the skill is the one that scored the cut twice.

<div align="center">

Built by [Contributors](https://github.com/haojun-mah/frontend-skills/graphs/contributors)

</div>

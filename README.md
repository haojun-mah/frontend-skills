<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="brand/icon-on-dark.svg">
    <img src="brand/icon.svg" width="64" height="64" alt="Frontend Skills icon">
  </picture>
</p>

<div align="center">

<h1>Frontend Skills</h1>

**Six skills you install into an agent: two set the design direction, two check the finished page, one writes the README to match, one cuts the demo video.**

Claude Code, Cursor, Codex, Pi or any agent that reads `SKILL.md`.

No build step · One command per skill · Every skill ships a demo

<p>
  <a href="https://haojun-mah.github.io/frontend-skills/"><b>Website</b></a> ·
  <a href="#the-shelf">The shelf</a> ·
  <a href="#the-demos-one-per-skill">The demos</a> ·
  <a href="#how-the-shelf-fits-together">How it fits</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#docs">Docs</a> ·
  <a href="#credits">Credits</a>
</p>

[![GitHub last commit](https://img.shields.io/github/last-commit/haojun-mah/frontend-skills?style=flat&logo=github)](https://github.com/haojun-mah/frontend-skills/commits) [![GitHub Repo stars](https://img.shields.io/github/stars/haojun-mah/frontend-skills?style=flat&logo=github)](https://github.com/haojun-mah/frontend-skills/stargazers) [![GitHub forks](https://img.shields.io/github/forks/haojun-mah/frontend-skills?style=flat&logo=github)](https://github.com/haojun-mah/frontend-skills/network/members)

<p>
  <a href="#quick-start"><img src="brand/button-install.svg" height="56" alt="Install the shelf: npx skills add haojun-mah/frontend-skills --all"></a>
  &nbsp;
  <a href="#the-demos-one-per-skill"><img src="brand/button-demos.svg" height="56" alt="Open the demos"></a>
</p>

```bash
npx skills add haojun-mah/frontend-skills --all
```

</div>

Most frontend agent skills fail one of two ways: taste with no floor, or a floor with no taste. This shelf carries one of each kind. A taste skill and a design data skill set the direction. Two verifiers check the finished page and fail what drifts. A narrator checks a repo before it writes the page describing it. A compositor turns the same shelf into a narrated 1080p demo. Each skill ships with a demo you can open in a browser from this repo. Nothing here is a framework or a package you import; they are instructions and scripts an agent reads.

---

## The shelf

<table>
<tr>
<td width="50%" valign="top">

### [frontend-design](skills/frontend-design/): taste
Anthropic's skill for one committed visual direction per page. It names five defaults that models reach for, then asks for a direction the brief earned: warm cream with a serif, an acid accent on near-black, broadsheet rules, the SaaS card kit, template chrome.

</td>
<td width="50%" valign="top">

### [ui-ux-pro-max](skills/ui-ux-pro-max/): data
A searchable design system, queried through `scripts/search.py` instead of guessed at: 80 styles (51 of them active), 194 product palettes, 74 font pairings, 141 UX guidelines, 105 icons, 25 chart types, 20 motion presets, 23 stacks.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### [design-taste-frontend](skills/design-taste-frontend/): verifier
Nine house rules, 22 reference files, and `consistency.mjs`. That runner photographs a page at five widths, scores it against 145 checks, and writes a JSON report plus a screenshot beside each finding it can frame.

</td>
<td width="50%" valign="top">

### [hallmark](skills/hallmark/): verifier
A hard floor against generated-UI defaults: 90 gates in six groups, 26 finish checks, a lint runner (`sloplint.mjs`) and a render check.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### [readme-skill](skills/readme-skill/): narrator
Reads the repo before it writes. Six phases: scan, personality, interview, compose, resolve every link, then a human language pass. An evidence ledger pins each claim to a manifest, a script or a CI file. An API drift pass checks documented commands against the real exports. Twenty-three critical rules cover what a README usually gets wrong. Its demo, [tocsmith](demo/5-readme-skill-tocsmith/), is a real CLI with the README this skill wrote and the render that checked it.

</td>
<td width="50%" valign="top">

### [video-demo](skills/video-demo/): compositor
Builds a 45 to 90 second 1080p demo without a text-to-video model. A scene spec renders HTML frames through playwright, and SoCLaaS narrates each scene. Then `assemble.js` cuts them with pairwise crossfades, a 4 percent push-in and `loudnorm` to -16 LUFS. One critique pass scores six criteria and fixes what it finds. Its demo, [the shelf's own cut](demo/6-video-demo/), went 23/30 to 27/30 in that pass. The cut was filmed before this skill joined the repo, so its shelf scene still says five skills; the demo page says so.

</td>
</tr>
</table>

The verifiers are what make the shelf worth trusting. A skill that claims taste but cannot check its own output is a longer prompt. The narrator points the same idea at prose: it checks the repo before it writes the sentence. The compositor points it at video: it measures the mix, scores the cut, and regenerates.

---

## How the shelf fits together

```mermaid
flowchart LR
  A["frontend-design<br/>taste"] -->|direction| C
  B["ui-ux-pro-max<br/>design data"] -->|palette, type, layout| C
  C["Page build<br/>HTML, CSS"] -->|the finished page| D
  C -->|the same page| E
  D["design-taste-frontend<br/>verifier: 145 checks"] -->|findings| F["A page worth shipping"]
  E["hallmark<br/>verifier: 90 gates"] -->|findings| F
  R["Repo source<br/>manifest, tests, CI"] -->|read first| G["readme-skill<br/>narrator: evidence ledger"]
  G -->|the README| H["video-demo<br/>compositor: scenes, TTS, ffmpeg"]
  H -->|the 1080p cut| I["Demo you can open"]
```

The two direction skills run first and set what the page is. The two verifiers then read the built page independently and report what drifted; a page that passes both is worth writing up. `readme-skill` reads the repo it is describing before it writes the README, and `video-demo` turns that material into a narrated cut. Every arrow is a hand-off in the workflow, not an import: each skill is its own folder.

---

## The demos, one per skill

Every demo is self-contained HTML in [`demo/`](demo/). Click through, or look at the screenshot first.

<table>
<tr>
<td width="50%" valign="top"><a href="demo/1-frontend-design-skylark.html"><img src="shots/demo-1.jpg" alt="Skylark landing page: warm paper ground, ink navy serif headline reading Half the birds pass over at night, a dark call-to-action button, and two small orange bar charts of bird passages on the right"></a><br><sub><code>frontend-design</code> · dawn birdwatching alerts, one committed look</sub></td>
<td width="50%" valign="top"><a href="demo/2-ui-ux-pro-max-ledger.html"><img src="shots/demo-2.jpg" alt="Ledger billing dashboard: blue sidebar with Overview, Invoices, Customers, a row of four stat cards, a net volume line chart rising to 112,839, and a recent invoices table"></a><br><sub><code>ui-ux-pro-max</code> · billing dashboard from the design data search</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><a href="demo/3-taste-kolin/index.html"><img src="shots/demo-3.jpg" alt="Kolin kettle product page: a fixed top nav, a large headline fading over a colour photograph of a glass pour-over kettle and a dark gooseneck kettle on a kitchen counter"></a><br><sub><code>design-taste-frontend</code> · enamel kettle page on the skill's own assets</sub></td>
<td width="50%" valign="top"><a href="demo/4-hallmark-before-after/index.html"><img src="shots/demo-4.jpg" alt="Hallmark before and after page: title One page, before and after the audit, two buttons to open each half, and side-by-side screenshots of a purple gradient hero and a clean editorial page"></a><br><sub><code>hallmark</code> · one page, 47 gate failures to zero</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><a href="demo/5-readme-skill-tocsmith/rendered.html"><img src="shots/demo-5.jpg" alt="The tocsmith README rendered as GitHub shows it: a project icon above the tocsmith title, a bold pitch line, one row of three badges, and the run command with the quick start section"></a><br><sub><code>readme-skill</code> · a real CLI's README, rendered and checked</sub></td>
<td width="50%" valign="top"><a href="demo/6-video-demo/index.html"><img src="shots/demo-6.jpg" alt="The video demo page: a dark navy title screen reading The shelf: five skills with five outlined cards for taste, data, verifier, verifier and narrator, and a footer line"></a><br><sub><code>video-demo</code> · a 69.6s narrated cut of this shelf</sub></td>
</tr>
</table>

- **Skylark** shows `frontend-design` committing to one look (warm paper, ink navy, a single coral signal) instead of a default gradient hero.
- **Ledger** runs the design-system search in `ui-ux-pro-max` for a data-dense dashboard. The page is built from the palette and the Fira Sans with Fira Code pairing it returned.
- **Kolin** is built on the `design-taste-frontend` assets folder itself: its `assets/` is byte-identical to the skill's, plus `starter.html`. The page is the skill's layout system running on real product copy. The skill's own checker still finds 13 or 14 FAIL and 28 WARN across five widths, so this demo is a build with findings, not a clean pass.
- **Hallmark's** before and after is one landing page going from 47 gate failures to zero. Both halves are in the folder, and `node skills/hallmark/scripts/sloplint.mjs demo/4-hallmark-before-after/before.html` still prints 47 FAIL and `after.html` still prints clean.
- **tocsmith** is a real Markdown table-of-contents CLI with eight tests. Its README was written by `readme-skill`, then rendered the way GitHub renders it: the screenshot is the check. The README leads with the project's own icon above the title, one badge row, and the run command above the fold. [How it was checked](demo/5-readme-skill-tocsmith/notes.md).
- **The 69.6s cut** is this shelf describing itself: six HTML scenes, six narrations from `qwen3-tts`, one ffmpeg timeline. It was filmed when the shelf had five skills, so the cards scene lists five and the narration says five. The demo page calls that out rather than pretending otherwise. It carries three keyframes from the finished file, a 3 second GIF of the push-in, and the rubric that took it from 23/30 to 27/30. The 8.6MB video is not in the repo; the frames and the spec that produced it are.

---

## What was measured

| Result | Measurement |
|---|---|
| Hallmark on this site | **0 FAIL**, 11 REFLEX, 11 WARN, 34 NOTE on the full-width run (1440, 1024, 820, 768, 390); the optional render tier did not run because puppeteer is not installed here |
| Taste consistency on this site | **46 FAIL**, 33 WARN across five widths; a second run on the same commit on another machine gave 35 FAIL and 38 WARN, so the counts move between runs |
| Hallmark demo, before and after | **47** gate failures to **0** on one landing page |
| tocsmith demo | **8** tests pass; the link and anchor audit reports **0** broken links |
| Video cut rubric | **23/30** to **27/30** in one critique pass |

Several checks time text and paint, so a count can move with the fonts, the Chromium and the machine. Read these as measurements, not scores.

---

## The live site

One static page with no build step, published at [haojun-mah.github.io/frontend-skills](https://haojun-mah.github.io/frontend-skills/). It was built with the same shelf it presents: the layout system, palette and type come from `design-taste-frontend`.

Both verifiers run against it, and the numbers below are from a full-width run on this commit (1440, 1024, 820, 768, 390):

- Hallmark `sloplint.mjs`: **0 FAIL**, 11 REFLEX, 11 WARN, 34 NOTE. The render tier (`sloplint-render.mjs`) additionally needs puppeteer, which is not installed here, so those checks did not run.
- Taste `consistency.mjs`: **46 FAIL**, 33 WARN across the five widths.

Read those as measurements, not scores. A second run of the taste checker on the same commit, on another machine, came back 35 FAIL and 38 WARN with the same kinds of finding, and the Kolin numbers below move by a finding between runs too. Several checks time text and paint, so the count shifts with the fonts, the Chromium and the machine. What does not shift is the substance: the page is not clean, and the failures are the layout ones listed next.

The failures are layout findings, not noise. The shelf runs taller than one screen. The install section has no visual and leaves 58% of itself empty at 1440. Three card panels spill past the card they sit on. The linked demo cards do not answer the pointer, and body text over the hero picture reads 1.7:1 at its worst. Fixing those is a separate change to `index.html`, not a README change.

---

## Quick start

The `skills` CLI installs a skill into `.agents/skills/<name>`, where Codex, Cursor, Pi and the rest read it, and symlinks Claude Code to the same folder. One command per skill:

```sh
npx skills add anthropics/skills --skill frontend-design
npx skills add nextlevelbuilder/ui-ux-pro-max-skill --skill ui-ux-pro-max
npx skills add github.com/Leonxlnx/taste-skill --skill design-taste-frontend
npx skills add nutlope/hallmark
npx skills add haojun-mah/frontend-skills --skill "README Generator"
npx skills add haojun-mah/frontend-skills --skill "Video Demo Generator"
```

The `--skill` flag matters on the first three: those repos hold more than one skill, and without it the CLI installs all of them. The last two lines install this repo's `readme-skill` and `video-demo`, which land under their frontmatter names, `readme-generator` and `video-demo-generator`, rather than their folder names.

Or take all six from this repo in one command, which is what the shelf install above does:

```sh
npx skills add haojun-mah/frontend-skills --all
```

Add `-g` to any line to install for every project instead of the current one. The CLI prints the folder it wrote:

```text
✓ ./.agents/skills/<name>
```

Or copy the folders straight out of this repo into `~/.agents/skills/`:

```sh
git clone https://github.com/haojun-mah/frontend-skills.git
cp -r frontend-skills/skills/<skill-name> ~/.agents/skills/
```

Each folder in [`skills/`](skills/) is self-contained and needs no install step. Three of the six want something beyond Node before their main check will run. `design-taste-frontend` wants Node 22 or newer plus Chrome, Edge or Chromium. `ui-ux-pro-max` queries its data through `scripts/search.py`, so it wants Python 3. `video-demo` wants `ffmpeg` with `ffprobe`, a Chromium for playwright, and a `SOCLAAS_API_KEY` for the narration. Hallmark's `sloplint.mjs` is the exception: it runs on Node alone, and only its optional render tier (`capture.mjs`, `sloplint-render.mjs`) reaches for puppeteer.

---

## Project structure

```
📦 frontend-skills
├── 📂 skills/
│   ├── 📂 frontend-design/         # taste, from Anthropic
│   ├── 📂 ui-ux-pro-max/           # searchable design data
│   ├── 📂 design-taste-frontend/   # verifier: house rules + consistency runner
│   ├── 📂 hallmark/                # verifier: 90 gates + sloplint
│   ├── 📂 readme-skill/            # narrator: evidence ledger, then the README
│   └── 📂 video-demo/              # compositor: scenes, frames, TTS, ffmpeg cut
├── 📂 demo/                        # one self-contained demo per skill
│   ├── 📄 1-frontend-design-skylark.html
│   ├── 📄 2-ui-ux-pro-max-ledger.html
│   ├── 📂 3-taste-kolin/           # the kettle page, on the skill's own assets
│   ├── 📂 4-hallmark-before-after/ # one page, 47 failures, then zero
│   ├── 📂 5-readme-skill-tocsmith/ # a real CLI, its README, and render.py
│   └── 📂 6-video-demo/            # the cut, its keyframes, its rubric
├── 📂 shots/                       # the six demo screenshots above
├── 📂 brand/                       # this repo's brand kit
│   ├── 📄 icon.svg, icon-on-dark.svg
│   ├── 📂 logo/                    # horizontal lockups, light and dark
│   ├── 📄 button-install.svg, button-demos.svg
│   ├── 📄 og.png, og.html          # social card (1280x640)
│   └── 📄 make-og.py               # screenshots og.html to og.png with Chrome
├── 📂 assets/                      # site design tokens, layout, motion
├── 📂 img/                         # hero photograph and credits.json
├── 📄 index.html                   # the showcase site (GitHub Pages)
├── 📄 favicon.svg
├── 📄 share.jpg
└── 📄 README.md
```

---

## Docs

| File | What it covers |
|---|---|
| [`skills/frontend-design/SKILL.md`](skills/frontend-design/SKILL.md) | Taste: one committed visual direction per page, and the five defaults to avoid |
| [`skills/ui-ux-pro-max/SKILL.md`](skills/ui-ux-pro-max/SKILL.md) | Searchable design data: styles, palettes, font pairings, UX guidelines |
| [`skills/design-taste-frontend/SKILL.md`](skills/design-taste-frontend/SKILL.md) | Verifier: house rules and the `consistency.mjs` runner |
| [`skills/hallmark/SKILL.md`](skills/hallmark/SKILL.md) | Verifier: 90 gates and the `sloplint.mjs` lint runner |
| [`skills/readme-skill/SKILL.md`](skills/readme-skill/SKILL.md) · [§ Component specifications](skills/readme-skill/SKILL.md#component-specifications) | Narrator: six phases, evidence ledger, API drift pass, and the components to compose |
| [`skills/video-demo/SKILL.md`](skills/video-demo/SKILL.md) | Compositor: scene spec, HTML frames, narration, ffmpeg assembly, rubric |
| [`demo/5-readme-skill-tocsmith/notes.md`](demo/5-readme-skill-tocsmith/notes.md) | How the tocsmith README was built and checked, and what the render caught |
| [`demo/6-video-demo/index.html`](demo/6-video-demo/index.html) | The 69.6s cut: keyframes, GIF, and the rubric behind 23/30 to 27/30 |
| [`index.html`](index.html) | The showcase site, published on GitHub Pages |

---

## Credits

- Four of the six skills belong to their authors: [anthropics/skills](https://github.com/anthropics/skills) (frontend-design), [nextlevelbuilder](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) (ui-ux-pro-max), [Leonxlnx](https://github.com/Leonxlnx/taste-skill) (design-taste-frontend), [Nutlope](https://github.com/nutlope/hallmark) (hallmark). Two of those folders carry their upstream licence file: `frontend-design` ships Anthropic's `LICENSE.txt` (Apache 2.0) and `hallmark` ships MIT. `ui-ux-pro-max` and `design-taste-frontend` ship no licence file here, so read the upstream repo before you redistribute them.
- `readme-skill` is this repo's own. Its evidence ledger, API drift protocol, link delta check and readability pass adapt ideas from three other projects: [event4u-app/agent-config](https://github.com/event4u-app/agent-config) (evidence-first workflow, audience decisions), [adewale/good-readme](https://github.com/adewale/good-readme) (repo anatomy, anti-patterns, drift) and [nateberkopec/dotfiles](https://github.com/nateberkopec/dotfiles) (readme-writer). The visual system, the phases and the voice are unchanged. The checks are what came in from outside.
- The site's hero photograph is a Wikimedia Commons stand-in, [CC BY 2.0 by Shixart1985](img/credits.json), credited in the site footer.
- `video-demo` is this repo's own, built for the cut its demo opens: six scenes of this shelf, narrated by `qwen3-tts` on the SoCLaaS endpoint. The pairwise crossfade merge, the `RIFF` magic byte check and the `loudnorm` target came out of debugging that assembly on an 8GB machine, and the rubric in the skill is the one that scored the cut twice.

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/icon-on-dark.svg">
  <img src="brand/icon.svg" width="32" height="32" alt="Frontend Skills icon">
</picture>

Built with ❤️ by [Contributors](https://github.com/haojun-mah/frontend-skills/graphs/contributors)

</div>

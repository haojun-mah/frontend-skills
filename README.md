<div align="center">

<h1>Frontend Skills</h1>

<img src="https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList=6,11,20&height=110&desc=Taste%2C%20design%20data%2C%20two%20verifiers%2C%20one%20narrator%2C%20one%20compositor&descAlignY=46&fontColor=0d1b2a" width="100%" />

[![GitHub last commit](https://img.shields.io/github/last-commit/haojun-mah/frontend-skills?style=flat&logo=github)](https://github.com/haojun-mah/frontend-skills/commits) [![GitHub Repo stars](https://img.shields.io/github/stars/haojun-mah/frontend-skills?style=flat&logo=github)](https://github.com/haojun-mah/frontend-skills/stargazers) [![GitHub forks](https://img.shields.io/github/forks/haojun-mah/frontend-skills?style=flat&logo=github)](https://github.com/haojun-mah/frontend-skills/network/members)

**Six skills you install into an agent. Two set the design direction, two check the finished page, one writes the README to match, one cuts the demo video.**

```bash
npx skills add haojun-mah/frontend-skills --all
```

</div>

Most frontend agent skills fail one of two ways: taste with no floor, or a floor with no taste. This shelf carries one of each kind. A taste skill and a design data skill set the direction. Two verifiers check the finished page and fail what drifts. A narrator checks a repo before it writes the page describing it. A compositor turns the same shelf into a narrated 1080p demo. Each skill ships with a demo you can open in a browser from this repo. Nothing here is a framework or a package you import; they are instructions and scripts an agent reads.

**Jump to:** [the demos](#the-demos-one-per-skill) (open any of them in a browser), [the shelf](#the-shelf), [the live site](#the-live-site), [quick start](#quick-start), [structure](#project-structure), [credits](#credits).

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
Reads the repo before it writes. Six phases: scan, personality, interview, compose, resolve every link, then a human language pass. An evidence ledger pins each claim to a manifest, a script or a CI file. An API drift pass checks documented commands against the real exports. Eighteen critical rules cover what a README usually gets wrong. Its demo, [tocsmith](demo/5-readme-skill-tocsmith/), is a real CLI with the README this skill wrote and the render that checked it.

</td>
<td width="50%" valign="top">

### [video-demo](skills/video-demo/): compositor
Builds a 45 to 90 second 1080p demo without a text-to-video model. A scene spec renders HTML frames through playwright, and SoCLaaS narrates each scene. Then `assemble.js` cuts them with pairwise crossfades, a 4 percent push-in and `loudnorm` to -16 LUFS. One critique pass scores six criteria and fixes what it finds. Its demo, [the shelf's own cut](demo/6-video-demo/), went 23/30 to 27/30 in that pass. The cut was filmed before this skill joined the repo, so its shelf scene still says five skills; the demo page says so.

</td>
</tr>
</table>

The verifiers are what make the shelf worth trusting. A skill that claims taste but cannot check its own output is a longer prompt. The narrator points the same idea at prose: it checks the repo before it writes the sentence. The compositor points it at video: it measures the mix, scores the cut, and regenerates.

---

## The demos, one per skill

Every demo is self-contained HTML in [`demo/`](demo/). Click through, or look at the screenshot first.

| Demo | Built by | Screenshot |
|---|---|---|
| [Skylark: dawn birdwatching alerts](demo/1-frontend-design-skylark.html) | frontend-design | [![Skylark](shots/demo-1.jpg)](demo/1-frontend-design-skylark.html) |
| [Ledger: billing dashboard](demo/2-ui-ux-pro-max-ledger.html) | ui-ux-pro-max | [![Ledger](shots/demo-2.jpg)](demo/2-ui-ux-pro-max-ledger.html) |
| [Kolin: enamel kettle product page](demo/3-taste-kolin/index.html) | design-taste-frontend | [![Kolin](shots/demo-3.jpg)](demo/3-taste-kolin/index.html) |
| [Hallmark before and after: 47 failures to 0](demo/4-hallmark-before-after/index.html) | hallmark | [![Hallmark](shots/demo-4.jpg)](demo/4-hallmark-before-after/index.html) |
| [tocsmith: a CLI README](demo/5-readme-skill-tocsmith/rendered.html) | readme-skill | [![tocsmith](shots/demo-5.jpg)](demo/5-readme-skill-tocsmith/rendered.html) |
| [A 69.6s cut of this shelf](demo/6-video-demo/index.html) | video-demo | [![Video demo](shots/demo-6.jpg)](demo/6-video-demo/index.html) |

- **Skylark** shows `frontend-design` committing to one look (warm paper, ink navy, a single coral signal) instead of a default gradient hero.
- **Ledger** runs the design-system search in `ui-ux-pro-max` for a data-dense dashboard. The page is built from the palette and the Fira Sans with Fira Code pairing it returned.
- **Kolin** is built on the `design-taste-frontend` assets folder itself: its `assets/` is byte-identical to the skill's, plus `starter.html`. The page is the skill's layout system running on real product copy. The skill's own checker still finds 13 or 14 FAIL and 28 WARN across five widths, so this demo is a build with findings, not a clean pass.
- **Hallmark's** before and after is one landing page going from 47 gate failures to zero. Both halves are in the folder, and `node skills/hallmark/scripts/sloplint.mjs demo/4-hallmark-before-after/before.html` still prints 47 FAIL and `after.html` still prints clean.
- **tocsmith** is a real Markdown table-of-contents CLI with eight tests. Its README was written by `readme-skill`, then rendered the way GitHub renders it: the screenshot is the check. That run is why the hero text is dark and the badges share one line. [How it was checked](demo/5-readme-skill-tocsmith/notes.md).
- **The 69.6s cut** is this shelf describing itself: six HTML scenes, six narrations from `qwen3-tts`, one ffmpeg timeline. It was filmed when the shelf had five skills, so the cards scene lists five and the narration says five. The demo page calls that out rather than pretending otherwise. It carries three keyframes from the finished file, a 3 second GIF of the push-in, and the rubric that took it from 23/30 to 27/30. The 8.6MB video is not in the repo; the frames and the spec that produced it are.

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
├── 📂 assets/                      # site design tokens, layout, motion
├── 📂 img/                         # hero photograph and credits.json
├── 📄 index.html                   # the showcase site (GitHub Pages)
├── 📄 favicon.svg
├── 📄 share.jpg
└── 📄 README.md
```

---

## Credits

- Four of the six skills belong to their authors: [anthropics/skills](https://github.com/anthropics/skills) (frontend-design), [nextlevelbuilder](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) (ui-ux-pro-max), [Leonxlnx](https://github.com/Leonxlnx/taste-skill) (design-taste-frontend), [Nutlope](https://github.com/nutlope/hallmark) (hallmark). Two of those folders carry their upstream licence file: `frontend-design` ships Anthropic's `LICENSE.txt` (Apache 2.0) and `hallmark` ships MIT. `ui-ux-pro-max` and `design-taste-frontend` ship no licence file here, so read the upstream repo before you redistribute them.
- `readme-skill` is this repo's own. Its evidence ledger, API drift protocol, link delta check and readability pass adapt ideas from three other projects: [event4u-app/agent-config](https://github.com/event4u-app/agent-config) (evidence-first workflow, audience decisions), [adewale/good-readme](https://github.com/adewale/good-readme) (repo anatomy, anti-patterns, drift) and [nateberkopec/dotfiles](https://github.com/nateberkopec/dotfiles) (readme-writer). The visual system, the phases and the voice are unchanged. The checks are what came in from outside.
- The site's hero photograph is a Wikimedia Commons stand-in, [CC BY 2.0 by Shixart1985](img/credits.json), credited in the site footer.
- `video-demo` is this repo's own, built for the cut its demo opens: six scenes of this shelf, narrated by `qwen3-tts` on the SoCLaaS endpoint. The pairwise crossfade merge, the `RIFF` magic byte check and the `loudnorm` target came out of debugging that assembly on an 8GB machine, and the rubric in the skill is the one that scored the cut twice.

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList=6,11,20&height=100&section=footer" width="100%" />

</div>

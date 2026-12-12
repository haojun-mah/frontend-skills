<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList=6,11,20&height=200&text=Frontend%20Skills&fontSize=50&fontAlignY=35&desc=Four%20agent%20skills%20for%20frontend%20work%2C%20each%20proven%20by%20a%20demo%20it%20actually%20built&descAlignY=55&fontColor=ffffff" width="100%" />

[![GitHub last commit](https://img.shields.io/github/last-commit/haojun-mah/frontend-skills?style=flat&logo=github)](https://github.com/haojun-mah/frontend-skills/commits)
[![GitHub Repo stars](https://img.shields.io/github/stars/haojun-mah/frontend-skills?style=flat&logo=github)](https://github.com/haojun-mah/frontend-skills/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/haojun-mah/frontend-skills?style=flat&logo=github)](https://github.com/haojun-mah/frontend-skills/network/members)

</div>

> Frontend agent skills fail in one of two directions: taste with no floor, or floors with no taste. This shelf takes one of each kind — a taste skill, a data skill, and two verifiers that photograph the output and fail what drifts — and proves all four with demos you can open in a browser right now.

---

## The shelf

<table>
<tr>
<td width="50%" valign="top">

### 🎨 [frontend-design](skills/frontend-design/) — taste
Anthropic's taste skill. One distinctive visual direction per page, judged against the defaults a model falls into: gradients, purple, emoji headings.

</td>
<td width="50%" valign="top">

### 📊 [ui-ux-pro-max](skills/ui-ux-pro-max/) — data
A searchable design system: 80 styles, 194 product palettes, 74 font pairings and 141 UX guidelines it looks up, then applies without guessing.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### ✅ [design-taste-frontend](skills/design-taste-frontend/) — verifier
A taste checker with 58 layout rules, a starter kit, and a consistency runner that photographs the page at five widths and fails what drifts.

</td>
<td width="50%" valign="top">

### 🚧 [hallmark](skills/hallmark/) — verifier
A hard floor against generated-UI defaults, 110 gates deep, with a lint runner (`sloplint.mjs`) and a render check.

</td>
</tr>
</table>

The two verifiers are what make the shelf trustworthy: a skill that claims taste but can't check its own output is just a longer prompt.

---

## The demos — one per skill

Every demo is self-contained HTML in [`demo/`](demo/). Click through, or look at the screenshot first:

| Demo | Built by | Screenshot |
|---|---|---|
| [Skylark — dawn birdwatching alerts](demo/1-frontend-design-skylark.html) | frontend-design | [![Skylark](shots/demo-1.jpg)](demo/1-frontend-design-skylark.html) |
| [Ledger — billing dashboard](demo/2-ui-ux-pro-max-ledger.html) | ui-ux-pro-max | [![Ledger](shots/demo-2.jpg)](demo/2-ui-ux-pro-max-ledger.html) |
| [Kolin — enamel kettle product page](demo/3-taste-kolin/index.html) | design-taste-frontend | [![Kolin](shots/demo-3.jpg)](demo/3-taste-kolin/index.html) |
| [Hallmark before/after — 47 gates to 0](demo/4-hallmark-before-after/index.html) | hallmark | [![Hallmark](shots/demo-4.jpg)](demo/4-hallmark-before-after/index.html) |

- **Skylark** shows `frontend-design` producing one committed look (warm paper, ink navy, a single coral signal) instead of a generic gradient hero.
- **Ledger** uses the skill's palette and typography data — columns, stat cards, status pills, an invoice table.
- **Kolin** was built as a variant and photographed at five widths by the taste skill's consistency runner.
- **Hallmark's** before/after shows one landing page fall from 47 gate failures to zero, with the gate list the audit caught.

---

## The showcase site

The [live site](https://haojun-mah.github.io/frontend-skills/) is a single-page static showcase (HTML/CSS/JS, no build step) — and it was built with the same shelf it presents. The layout system, palette and type come from `design-taste-frontend`, and both verifiers were run against it until both came back clean:

- taste consistency runner: **0 FAIL** (crops at 1440 and 390)
- Hallmark `sloplint.mjs`: **0 FAIL**

---

## Quick start

Install any skill into `.agents/skills/` or `~/.pi/agent/skills/`:

<details open>
<summary><strong>npx skills (one command each)</strong></summary>

```sh
npx skills add anthropics/skills --skill frontend-design
npx skills add nextlevelbuilder/ui-ux-pro-max-skill
npx skills add github.com/Leonxlnx/taste-skill --skill design-taste-frontend
npx skills add nutlope/hallmark
```

</details>

<details>
<summary><strong>or copy from this repo</strong></summary>

```sh
git clone https://github.com/haojun-mah/frontend-skills.git
cp -r frontend-skills/skills/<skill-name> ~/.agents/skills/
```

Each folder in [`skills/`](skills/) is self-contained.

</details>

---

## Project structure

```
📦 frontend-skills
├── 📂 skills/
│   ├── 📂 frontend-design/        # taste (Anthropic)
│   ├── 📂 ui-ux-pro-max/          # searchable design data
│   ├── 📂 design-taste-frontend/  # verifier: gates + consistency runner
│   └── 📂 hallmark/               # verifier: 110-gate lint + render check
├── 📂 demo/                       # one self-contained demo per skill
├── 📂 shots/                      # demo screenshots (this README)
├── 📂 assets/                     # site design tokens + system
├── 📂 img/                        # hero image + credits
├── 📄 index.html                  # the showcase site (GitHub Pages)
└── 📄 README.md
```

---

## Credits

- The four skills belong to their authors: [anthropics/skills](https://github.com/anthropics/skills) (frontend-design), [nextlevelbuilder](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) (ui-ux-pro-max), [Leonxlnx](https://github.com/Leonxlnx/taste-skill) (design-taste-frontend), [Nutlope](https://github.com/nutlope/hallmark) (hallmark). Each folder keeps its upstream licence.
- The site's hero photograph is a Wikimedia Commons stand-in, [CC BY 2.0 by Shixart1985](img/credits.json), credited in the footer.

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList=6,11,20&height=100&section=footer" width="100%" />

</div>

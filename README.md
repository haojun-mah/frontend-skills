# Frontend Skills

A curated shelf of agent skills for frontend and UI work — four SKILL.md-format skills, each one proven by a demo it actually built. The [showcase site](https://haojun-mah.github.io/frontend-skills/site/) presents all four; the demos are self-contained HTML files you can open directly.

## Why these four

Frontend agent skills fail in one of two directions: taste with no floor, or floors with no taste. This shelf takes one of each kind:

| Skill | What it is | Kind |
|---|---|---|
| [frontend-design](skills/frontend-design/) | Anthropic's taste skill: one distinctive visual direction per page, judged against the defaults a model falls into (gradients, purple, emoji headings) | taste |
| [ui-ux-pro-max](skills/ui-ux-pro-max/) | A searchable design system: palettes, typography scales and UI formulas it looks up, then applies without guessing | data |
| [design-taste-frontend](skills/design-taste-frontend/) | A taste checker with 58 layout rules, a starter kit, and a consistency runner that photographs the page at five widths and fails what drifts | verifier |
| [hallmark](skills/hallmark/) | A hard floor against generated-UI defaults, 110 gates deep, with a lint runner (`sloplint.mjs`) and a render check | verifier |

The two verifiers are what make the shelf trustworthy: a skill that claims taste but can't check its own output is just a longer prompt.

## The demos (one per skill)

Each demo is a single self-contained HTML file in `demo/`:

- **[demo/1-frontend-design-skylark.html](demo/1-frontend-design-skylark.html)** — a landing-page hero for "Skylark", a dawn birdwatching-alert product, in a serif newsprint direction. Shows `frontend-design` producing one committed look (warm paper, ink navy, a single coral signal) instead of a generic gradient hero.
- **[demo/2-ui-ux-pro-max-ledger.html](demo/2-ui-ux-pro-max-ledger.html)** — a billing dashboard snippet for "Ledger" using the skill's palette and typography data (columns, stat cards, status pills, an invoice table).
- **[demo/3-taste-kolin/index.html](demo/3-taste-kolin/index.html)** — a product page for "Kolin", an enamel kettle, built as a variant and photographed at five widths by the taste skill's consistency runner.
- **[demo/4-hallmark-before-after/](demo/4-hallmark-before-after/)** — one landing page shown before and after a Hallmark audit: 47 gate failures fall to zero, with the gate list the audit caught.

## The site

`site/` is a single-page static showcase (HTML/CSS/JS, no build step). It was built with the same shelf it presents — the layout system, palette and type come from `design-taste-frontend`, and both verifiers were run against it until both came back clean:

- taste consistency runner: **0 FAIL** (crops at 1440 and 390)
- Hallmark `sloplint.mjs`: **0 FAIL**

## Install

Any of them, into `.agents/skills/` or `~/.pi/agent/skills/`:

```sh
npx skills add anthropics/skills --skill frontend-design
npx skills add nextlevelbuilder/ui-ux-pro-max-skill
npx skills add github.com/Leonxlnx/taste-skill --skill design-taste-frontend
npx skills add nutlope/hallmark
```

Or copy a folder from `skills/` here into your agent's skills directory — each one is self-contained.

## Credits

- The four skills belong to their authors: [anthropics/skills](https://github.com/anthropics/skills) (frontend-design), [nextlevelbuilder](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) (ui-ux-pro-max), [Leonxlnx](https://github.com/Leonxlnx/taste-skill) (design-taste-frontend), [Nutlope](https://github.com/nutlope/hallmark) (hallmark). Each folder keeps its upstream licence.
- The site's hero photograph is a Wikimedia Commons stand-in, [CC BY 2.0 by Shixart1985](img/credits.json), credited in the footer.

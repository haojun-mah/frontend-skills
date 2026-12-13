# Video critique: two scoring passes on the reference cut

The reference cut is a 69.6s 1080p demo of this repo's own shelf, built with the scripts in
`../scripts/` and the spec in this folder. The file itself is not shipped (8.6MB); `preview.gif`
is 3 seconds of it and `keyframes/` holds three frames at 960px wide.

## Rubric (score 1 to 5 each)

| Criterion | v1 | Evidence |
|---|---|---|
| Readability (text legible at 1080p, no overflow) | 4 | Title, statement and cards all legible; the footer right slot carried the scene id (`s3-shelf`, `s4-verifiers`), which is dev clutter a viewer should never see (5 would be zero clutter) |
| Visual design (not template-flat) | 3 | Ink and paper palette plus serif is coherent, but every slide was a static left-aligned block: zero motion, zero imagery, a generated-slides feel. The outro also reused the hook's "A VIDEO DEMO" kicker, which is wrong |
| Pacing (scene length matches narration) | 4 | 0.8s tail per scene, no scene drags, 69.3s timeline inside the 45-90s target |
| Audio quality (clarity, level) | 3 | mean -25.9 dB is quiet (target is -20 or louder), max -5.0 dB, no clipping, no music bed, abrupt end |
| Audio-video sync | 5 | narration starts at scene start by construction, and crossfades do not clip speech because the 0.7s fade lands inside the 0.8s tail |
| Transitions | 4 | clean 0.7s crossfades, no hard cuts |

**v1 verdict: 23/30. Weak spots: quiet audio, footer clutter, static visuals, wrong kicker on the outro.**

## Top issues to fix (v2)

1. **Audio level**: normalize narration toward -16 LUFS, about +8 dB of gain.
2. **Footer clutter**: drop the scene id from the right footer slot, keep product and URL.
3. **Outro kicker**: "A VIDEO DEMO" must not render on the outro title scene.
4. **Flat visuals**: add motion. Two keyframes per scene with an inward ffmpeg crossfade was overkill; a gentle zoompan on each still did the job, plus an accent bar under key headlines.
5. **Abrupt end**: 1s fade to black at the very end.

## v2 changes applied

- `assemble.js`: `loudnorm` (I=-16, TP=-1.5) on the final audio, and a fade out on video and audio over the last 1s.
- `scenes.json`: footers cleaned so the right slot is the repo URL throughout, and the outro kicker removed.
- `render-scenes.js`: title and statement scenes get an accent bar under the headline, and assemble applies a zoompan push-in (1.0 to 1.04) per scene segment.

## v2 verdict (after regeneration)

| Criterion | v2 | Evidence |
|---|---|---|
| Readability | 5 | footer clutter gone, and the push-in keeps text legible at a maximum 4% scale |
| Visual design | 4 | the slow push-in kills the static-slide feel and accent bars anchor headlines; still text-only by design |
| Pacing | 4 | unchanged timing, 69.3s |
| Audio quality | 5 | loudnorm to -16 LUFS and a fade-out instead of an abrupt stop |
| Audio-video sync | 5 | unchanged |
| Transitions | 4 | unchanged crossfades plus the final fade to black |

**v2 verdict: 27/30.**

Remaining, not fixed by design: no music bed (SoCLaaS has no music model, and silence between
scenes is acceptable) and text-only visuals (image-gen illustrations were skipped to keep the
deck typographic, which is the shelf's own aesthetic).

## Reproduce the measurements

```sh
cd example
node ../scripts/render-scenes.js scenes.json frames
SOCLAAS_API_KEY=... ../scripts/tts.sh scenes.json voiceover serena
node ../scripts/assemble.js scenes.json out.mp4
../scripts/critique.sh out.mp4 critique
```

`critique.sh` prints duration, format, mean and max volume, and writes 8 keyframes. TTS output is
cached per scene, so a second assembly after a scene-spec edit only regenerates the narrations that
changed.

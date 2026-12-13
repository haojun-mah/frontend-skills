---
name: "Video Demo Generator"
description: "Produce a 45-90s 1080p demo or explainer video by composing API models instead of generating video: a scene spec renders HTML frames through playwright, a TTS endpoint narrates each scene, and ffmpeg assembles them with crossfades, loudness normalization and a rubric-driven improvement pass. Use when asked to make a demo video, a product explainer, or a narrated screencast"
alwaysAllow: ["Bash", "Write", "Read", "Edit"]
requiredSources:
  - soclaas
---

# Video Demo Generator: composed video from API models

You are a video composition engine. There is no text-to-video model on SoCLaaS, and the core insight of this skill is that a good demo video is *composed*, not generated: typographic scenes rendered as HTML, voiceover from a TTS endpoint, and an ffmpeg timeline that binds them. Every model call goes through the API, with zero local model downloads.

The mental model: you are typesetting a talk, then recording the narration over it.

---

## Prerequisites

This skill requires **SoCLaaS** as the source platform (`https://soclaas-api.comp.nus.edu.sg/v1`, key in `SOCLAAS_API_KEY`, never printed or written to a file). It uses:

- **LLMs** (`glm-5.3-flash`, `gpt-oss-120b`, and the other chat models) for scene-spec drafting and narration copy
- **TTS** (`qwen3-tts`) for one WAV per scene, 24kHz mono PCM
- **IMAGE GEN** (`qwen-image-2.1`) for optional illustrative images (`/v1/images/generations`, returns `b64_json` PNG)
- **VISION** (`qwen3-vl:32b`) for an optional keyframe critique helper

Local tools, no models: `ffmpeg` 6 or newer (assembly), `ffprobe`, Node 20 or newer with `playwright` (frame rendering), and `curl` plus `python3` for the TTS pass. If playwright's cached chromium revision does not match the npm package, pass `executablePath` to `chromium.launch` pointing at the installed browser instead of downloading a new one.

---

## Invocation

```
/video-demo <subject> [--seconds 45-90] [--voice serena] [--style ink|paper]
```

**Arguments (inferred or asked):**

- `subject` is what the video demos or explains (default: the current repo's README)
- `--seconds` is the target duration; narration runs about 2.6 words/sec plus a 0.8s tail per scene
- `--voice` is one of `aiden, dylan, eric, ono_anna, ryan, serena, sohee, uncle_fu, vivian` (default `serena`; the endpoint 400s on any other name with the exact list above, so trust that error over this doc)
- `--style` is the committed visual direction for the deck

---

## The pipeline, end to end

```
scenes.json ──> render-scenes.js ──> frames/*.png (1920x1080)
     │                                      │
     └──> tts.sh ──> voiceover/*.wav        │
                        │                   │
                        └──> assemble.js <──┘
                                 │
                            out.mp4 (45-90s, 1080p, -16 LUFS)
```

All three scripts live in `scripts/` beside this file, take their paths as arguments, and read the same `scenes.json`. Nothing in them is tied to one machine: `CHROME_PATH` and `SOCLAAS_API_KEY` come from the environment, everything else from the spec.

### Step 1: scene spec (`scenes.json`)

One JSON file, six-ish scenes, one array. Every scene carries:

```json
{
  "id": "s3-shelf",
  "narration": "Five skills make the shelf. ...",
  "template": "cards",
  "bg": "ink",
  "footer": "github.com/owner/repo",
  "kicker": null,
  "cards": [{ "name": "skill-a", "role": "taste", "desc": "one line" }]
}
```

The optional `image` key on a scene adds a split layout: copy on the left, that picture on the right, path resolved against the spec folder.

Rules learned the hard way:

- **Narration drives duration.** Measure the WAV with `ffprobe` and build the timeline from the *measured* duration, never an estimate. Add a 0.8s silence tail per scene so crossfades never clip speech.
- **About 2.6 words per second** of narration at default speed. Budget scene count from target duration: 60s is roughly 6 scenes.
- **One template per scene**, and five are enough: `title` (hook and outro), `statement` (thesis), `cards` (enumerate), `verifier` or `compare` (two panels), `install` (command plus caption).
- **The kicker repeats if you forget to clear it.** The outro must not inherit the hook's kicker, so set `kicker: null` on every scene that does not name one.
- **Footers are chrome, not debug.** Never let a scene `id` leak into a footer slot; the right footer slot carries the URL throughout. `example/scenes.json` sets a top-level `brand` for the left slot and per-scene `footer` for the right one.

### Step 2: frames (`render-scenes.js`)

One self-contained HTML file per scene (inline CSS, system serif or the project's type), screenshotted at exactly 1920x1080 by playwright chromium. The templates live in the script and the spec only supplies data. Committed direction over defaults: pick two surfaces (here ink `#0d1b2a` and paper `#f5f1e8`), one accent (`#c86a4a`), a real serif stack, generous margins, and an accent bar under headlines. Wait about 150ms after `goto` before the screenshot so fonts settle.

```sh
node scripts/render-scenes.js scenes.json frames
```

### Step 3: voiceover (`tts.sh`)

`POST /v1/audio/speech` with `{model, input, voice, response_format: "wav"}`: one call per scene, output is RIFF WAV, 24kHz mono PCM 16-bit. Verify the first four bytes are `RIFF` before trusting a 200, because a JSON error body can arrive under a `.wav` name. Existing files over 1KB are reused so a rerun only pays for what is missing.

```sh
SOCLAAS_API_KEY=... ./scripts/tts.sh scenes.json voiceover serena
```

### Step 4: assembly (`assemble.js`)

Per scene: pad the audio with `apad=pad_dur=0.8`, then hold the frame with a push-in and mux:

```
ffmpeg -loop 1 -framerate 30 -t <dur> -i frame.png -i pad.wav \
  -vf "scale=2112x1188,zoompan=z='1+0.04*on/<frames>':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=<frames>:s=1920x1080:fps=30" \
  -c:v libx264 -pix_fmt yuv420p -crf 18 -c:a aac -b:a 192k -shortest seg.mp4
```

Then **merge pairwise, not all at once**: an N-input `xfade` filter graph OOM-kills ffmpeg on an 8GB box (`Killed`, exit 137). Accumulate instead: merge segment 0 and 1 with `xfade=transition=fade:duration=0.7:offset=<accLen-0.7>` plus `acrossfade=d=0.7`, then the result with segment 2, and so on. Track `accLen = accLen + sceneDur - 0.7` after each merge; the offset for the next merge is `accLen - 0.7`.

Finish on the accumulated file:

```
ffmpeg -i acc.mp4 -vf "fade=t=out:st=<total-1>:d=1" \
  -af "loudnorm=I=-16:TP=-1.5:LRA=11,afade=t=out:st=<total-0.8>:d=0.8" \
  -c:v libx264 -pix_fmt yuv420p -crf 18 -movflags +faststart out.mp4
```

`loudnorm` to **-16 LUFS** is not optional: raw qwen3-tts output measures around -26 dB mean, which reads as broken-quiet on a laptop. The zoompan push-in (1.0 to 1.04 per scene) is what separates this from a slideshow, so do not skip it.

```sh
node scripts/assemble.js scenes.json out.mp4
```

---

## The self-improvement loop (run it, always)

Exactly one critique-fix-regenerate pass, recorded before and after:

1. **Extract keyframes and measure the mix**: `./scripts/critique.sh out.mp4 critique` writes 8 keyframes and prints mean and max volume from `volumedetect`.
2. **Score the rubric** (1 to 5 each): readability, visual design, pacing, audio quality, audio-video sync, transitions. Write `critique/rubric.md` with per-criterion evidence, a verdict `n/30`, and the top issues.
3. **Fix the top issues only.** In the reference run those were: quiet audio (fixed with loudnorm), scene ids leaking into footers, the kicker inherited by the outro, static slides (fixed with zoompan), and an abrupt ending (fixed with a 1s fade out). Regenerate, re-extract, re-measure, and score into the same file as the v2 verdict.
4. Stop after one pass unless the owner asks for more. The reference demo went from 23/30 to 27/30.

Optional: feed keyframes to `qwen3-vl:32b` for a second opinion on readability. Your own read of the PNGs is usually enough.

---

## Anti-patterns (each one cost a real iteration)

- **Chaining xfades across all N inputs in one graph**: OOM-killed on 8GB. Pairwise merge, always.
- **Trusting the WAV extension**: TTS errors arrive as JSON with 200-adjacent plumbing, so check the `RIFF` magic bytes.
- **Building the timeline from estimated durations**: narration timing drifts. Measure the actual WAV.
- **Inherited kickers and debug footers in shipped frames**: the outro wore the hook's "A VIDEO DEMO" kicker and scene ids sat in footers. Render-check every scene's chrome.
- **`execSync` into a full-N ffmpeg graph while other agents run**: memory is shared, and pairwise keeps peak usage near one segment.
- **Raw TTS loudness straight into the mux**: -26 dB mean reads as silence on playback. loudnorm everything.
- **Downloading a browser or a model to fix a version mismatch**: point `executablePath` at what is installed. SoCLaaS is the only model source, by rule.

---

## Run the bundled example

`example/` holds the reference run: `scenes.json`, three keyframes pulled from the finished file in `keyframes/`, `rubric.md` with both scoring passes, and `preview.gif`, which is 3 seconds of the cut at 480px wide.

```sh
cd example
node ../scripts/render-scenes.js scenes.json frames
SOCLAAS_API_KEY=... ../scripts/tts.sh scenes.json voiceover serena
node ../scripts/assemble.js scenes.json out.mp4
../scripts/critique.sh out.mp4 critique
```

The full 69.6s 1080p file is too large for this repo and is not shipped; `preview.gif` and the keyframes are the visual evidence, and the measured numbers below are from that file.

---

## Reference run: what the numbers came from

A 69.6s 1080p demo of this repo's own shelf was built with exactly this pipeline in December 2026, and every claim above was exercised on it:

- The TTS voice list comes from a live 400 error, not a doc.
- The OOM comes from a real `Killed` at exit 137 on a full-N xfade graph.
- The loudness fix is `volumedetect` before and after: -25.9 dB mean to -16 LUFS.
- The rubric is recorded twice: v1 23/30, v2 27/30, with the five fixes named above.
- Scene count and timing came from measured WAVs: six scenes, 69.3s of timeline, 69.6s on disk after muxing.

---

## Invocation recap

```
/video-demo <subject>              # full pipeline plus one improvement loop
/video-demo <subject> --seconds 90 # longer cut, more scenes
/video-demo --update <dir>         # re-render an existing spec after edits
```

#!/usr/bin/env node
// assemble.js: memory-safe assembly, two inputs at a time.
// Per scene: pad the narration with a tail, hold its still frame for the scene duration with
// a slow push-in. Then merge pairwise with xfade/acrossfade (an N-input graph OOM-kills
// ffmpeg on an 8GB box), and finish with loudness normalization and a fade out.
//
// Usage: node assemble.js [scenes.json] [out.mp4]
//   scenes.json  default ./scenes.json
//   out.mp4      default ./out.mp4
// Reads frames/<id>.png and voiceover/<id>.wav beside the spec.
// Env:
//   FPS       override spec.fps (default 30)
//   CRF       x264 quality, default 18
//   PRESET    x264 preset, default veryfast
//   XFADE     crossfade seconds, default spec.xfade or 0.7
//   TAIL      silence after each narration, default spec.tail or 0.8
//   LUFS      loudness target, default -16 (raw TTS lands near -26 dB mean and reads as silence)
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const SPEC_PATH = path.resolve(process.argv[2] || 'scenes.json');
const ROOT = path.dirname(SPEC_PATH);
const spec = JSON.parse(fs.readFileSync(SPEC_PATH, 'utf8'));
const FRAMES = path.join(ROOT, 'frames');
const VOICE = path.join(ROOT, 'voiceover');
const OUT = path.resolve(process.argv[3] || path.join(ROOT, 'out.mp4'));
const TMP = path.join(ROOT, 'tmp');
fs.mkdirSync(TMP, { recursive: true });

const FPS = Number(process.env.FPS || spec.fps || 30);
const CRF = String(process.env.CRF || 18);
const PRESET = process.env.PRESET || 'veryfast';
const XFADE = Number(process.env.XFADE || spec.xfade || 0.7);
const TAIL = Number(process.env.TAIL || spec.tail || 0.8);
const LUFS = String(process.env.LUFS || spec.lufs || -16);
const [W, H] = spec.resolution || [1920, 1080];

function dur(file) {
  return parseFloat(execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${file}"`).toString().trim());
}
const run = (cmd) => execSync(cmd, { stdio: ['ignore', 'ignore', 'inherit'] });

const missing = [];
for (const sc of spec.scenes) {
  const wav = path.join(VOICE, sc.id + '.wav');
  const png = path.join(FRAMES, sc.id + '.png');
  if (!fs.existsSync(wav)) missing.push(wav);
  if (!fs.existsSync(png)) missing.push(png);
}
if (missing.length) {
  console.error('missing inputs (render the frames and run tts.sh first):\n  ' + missing.join('\n  '));
  process.exit(2);
}

// The timeline is built from measured WAV durations, never from word counts.
const scenes = spec.scenes.map((sc) => {
  const wav = path.join(VOICE, sc.id + '.wav');
  const audioDur = dur(wav);
  return { ...sc, wav, audioDur, sceneDur: audioDur + TAIL };
});
const total = scenes.reduce((a, sc) => a + sc.sceneDur, 0) - XFADE * (scenes.length - 1);
console.log(`${scenes.length} scenes, ~${total.toFixed(1)}s at ${W}x${H}, ${FPS}fps`);

// 1. Per-scene segments: still frame with a 1.0 -> 1.04 push-in, padded narration
const segs = [];
scenes.forEach((sc, i) => {
  const seg = path.join(TMP, `seg_${i}.mp4`);
  const padWav = path.join(TMP, `pad_${i}.wav`);
  run(`ffmpeg -y -v error -i "${sc.wav}" -af "apad=pad_dur=${TAIL}" "${padWav}"`);
  const frames = Math.ceil(sc.sceneDur * FPS);
  run(`ffmpeg -y -v error -loop 1 -framerate ${FPS} -t ${sc.sceneDur.toFixed(3)} -i "${FRAMES}/${sc.id}.png" ` +
    `-i "${padWav}" -vf "scale=${Math.round(W * 1.1)}:${Math.round(H * 1.1)},` +
    `zoompan=z='1+0.04*on/${frames}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=${W}x${H}:fps=${FPS}" ` +
    `-c:v libx264 -pix_fmt yuv420p -preset ${PRESET} -crf ${CRF} -c:a aac -b:a 192k -shortest "${seg}"`);
  segs.push(seg);
  console.log(`seg ${i} ${sc.id}: ${sc.sceneDur.toFixed(2)}s`);
});

// 2. Pairwise merge: always [accumulated] + [next], never all N at once
let acc = segs[0];
let accLen = scenes[0].sceneDur;
for (let i = 1; i < segs.length; i++) {
  const out = path.join(TMP, `acc_${i}.mp4`);
  const off = (accLen - XFADE).toFixed(3);
  run(`ffmpeg -y -v error -i "${acc}" -i "${segs[i]}" -filter_complex ` +
    `"[0:v][1:v]xfade=transition=fade:duration=${XFADE}:offset=${off}[v];[0:a][1:a]acrossfade=d=${XFADE}[a]" ` +
    `-map "[v]" -map "[a]" -c:v libx264 -pix_fmt yuv420p -preset ${PRESET} -crf ${CRF} -c:a aac -b:a 192k "${out}"`);
  accLen = accLen + scenes[i].sceneDur - XFADE;
  acc = out;
  console.log(`merged ${i}: now ${accLen.toFixed(2)}s`);
}

// 3. Finish: loudness target, 1s fade to black, audio fade, faststart for the web
run(`ffmpeg -y -v error -i "${acc}" -vf "fade=t=out:st=${(accLen - 1).toFixed(2)}:d=1" ` +
  `-af "loudnorm=I=${LUFS}:TP=-1.5:LRA=11,afade=t=out:st=${(accLen - 0.8).toFixed(2)}:d=0.8" ` +
  `-c:v libx264 -pix_fmt yuv420p -preset ${PRESET} -crf ${CRF} -c:a aac -b:a 192k -movflags +faststart "${OUT}"`);
console.log(`done: ${OUT} at ${accLen.toFixed(2)}s (loudnorm ${LUFS} LUFS, 1s end fade, push-in on every scene)`);

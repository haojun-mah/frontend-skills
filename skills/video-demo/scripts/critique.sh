#!/bin/bash
# critique.sh: the measurement half of the self-improvement loop.
# Extracts keyframes and measures loudness so the rubric can be scored from numbers, not memory.
# Usage: ./critique.sh <video.mp4> [outdir]
#   outdir  default ./critique
# Prints: duration, format, mean and max volume, plus the timestamps of the keyframes written.
set -euo pipefail
VIDEO="${1:?usage: critique.sh <video.mp4> [outdir]}"
OUT="${2:-critique}"
mkdir -p "$OUT/keyframes"

DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$VIDEO")
echo "duration: ${DUR}s"
ffprobe -v error -show_entries stream=width,height,r_frame_rate,codec_name -of default=nw=1 "$VIDEO"

echo "--- loudness (volumedetect) ---"
ffmpeg -hide_banner -nostats -i "$VIDEO" -af volumedetect -f null - 2>&1 | grep -E "mean_volume|max_volume" || true

echo "--- keyframes ---"
# 8 timestamps spread across the cut, plus the first and last second
i=0
for t in $(python3 - "$DUR" <<'EOF'
import sys
d = float(sys.argv[1])
print(' '.join(f'{d * f:.2f}' for f in [0.02, 0.14, 0.28, 0.42, 0.56, 0.70, 0.84, 0.97]))
EOF
); do
  ffmpeg -y -v error -ss "$t" -i "$VIDEO" -frames:v 1 "$OUT/keyframes/kf_${t}s.png"
  i=$((i + 1))
done
echo "wrote $i keyframes to $OUT/keyframes"
echo "score the rubric in $OUT/rubric.md: readability, visual design, pacing, audio quality, audio-video sync, transitions (1-5 each)"

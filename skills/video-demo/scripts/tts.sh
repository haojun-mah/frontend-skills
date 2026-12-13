#!/bin/bash
# tts.sh: one voiceover WAV per scene, via the SoCLaaS speech endpoint (qwen3-tts).
# Usage: ./tts.sh [scenes.json] [outdir] [voice]
#   scenes.json  default ./scenes.json
#   outdir       default ./voiceover
#   voice        default $VOICE, else serena
# Env:
#   SOCLAAS_API_KEY  required; read from the environment, never printed or written to a file
#   TTS_BASE_URL     default https://soclaas-api.comp.nus.edu.sg/v1
#   TTS_MODEL        default qwen3-tts
# Reuses any WAV already on disk bigger than 1KB, so a rerun only pays for what is missing.
set -euo pipefail
SPEC="${1:-scenes.json}"
OUT="${2:-voiceover}"
VOICE="${3:-${VOICE:-serena}}"
: "${SOCLAAS_API_KEY:?set SOCLAAS_API_KEY in the environment}"
BASE="${TTS_BASE_URL:-https://soclaas-api.comp.nus.edu.sg/v1}"
MODEL="${TTS_MODEL:-qwen3-tts}"
mkdir -p "$OUT"

SPEC="$SPEC" OUT="$OUT" VOICE="$VOICE" BASE="$BASE" MODEL="$MODEL" python3 - <<'EOF'
import json, os, subprocess, sys
spec, out, voice = os.environ['SPEC'], os.environ['OUT'], os.environ['VOICE']
base, model = os.environ['BASE'], os.environ['MODEL']
scenes = json.load(open(spec))['scenes']
key = os.environ['SOCLAAS_API_KEY']
for sc in scenes:
    dest = os.path.join(out, sc['id'] + '.wav')
    if os.path.exists(dest) and os.path.getsize(dest) > 1000:
        print('skip', sc['id']); continue
    body = json.dumps({'model': model, 'input': sc['narration'], 'voice': voice, 'response_format': 'wav'})
    p = subprocess.run(['curl', '-sL', '-o', dest, '-w', '%{http_code}',
        base.rstrip('/') + '/audio/speech',
        '-H', 'Authorization: Bearer ' + key, '-H', 'content-type: application/json',
        '-d', body], capture_output=True, text=True)
    code = p.stdout.strip()
    with open(dest, 'rb') as f:
        head = f.read(4)
    # A JSON error body can arrive under a .wav name, so check the magic bytes, not the extension.
    if code != '200' or head != b'RIFF':
        print('FAIL', sc['id'], code, open(dest, errors='replace').read()[:300]); sys.exit(1)
    print('tts ok', sc['id'])
EOF
echo "voiceover done -> $OUT"

#!/usr/bin/env bash
# Reproduces the Phase 3.5 link delta and part of the API drift protocol
# for a README. Run from the demo directory: ./audit.sh README.md
set -uo pipefail

readme="${1:-README.md}"

echo "== prose dashes"
if grep -n '—\|–' "$readme"; then
  echo "FAIL: em or en dash in prose"
else
  echo "ok: none"
fi

echo
echo "== relative links"
python3 - "$readme" <<'PY'
import re, subprocess, sys
text = open(sys.argv[1], encoding='utf-8').read()
seen = []
for match in re.finditer(r'\]\(([^)\s]+)\)', text):
    target = match.group(1)
    if target.startswith(('http://', 'https://', 'mailto:', '#')):
        continue
    path = target.split('#')[0].split('?')[0]
    ok = subprocess.run(['test', '-e', path]).returncode == 0
    seen.append((target, ok))
if not seen:
    print('no relative links')
for target, ok in seen:
    print(f"{'ok    ' if ok else 'BROKEN'} {target}")
PY

echo
echo "== own anchors"
python3 - "$readme" <<'PY'
import re, sys
def slug(heading):
    heading = re.sub(r'`', '', heading.strip().lower())
    heading = re.sub(r'[^\w\s-]', '', heading, flags=re.UNICODE)
    return re.sub(r'-+', '-', re.sub(r'\s+', '-', heading))

lines, fenced, prose = open(sys.argv[1], encoding='utf-8').read().split('\n'), False, []
for line in lines:
    if line.startswith('```'):
        fenced = not fenced
        continue
    if not fenced:
        prose.append(line)
text = '\n'.join(prose)
heads = {slug(m.group(2)) for m in re.finditer(r'^(#{1,6})\s+(.*)$', text, re.M)}
used = {m.group(1)[1:] for m in re.finditer(r'\]\((#[^)\s]+)\)', text)}
broken = sorted(a for a in used if a not in heads)
print(f'headings: {len(heads)}, anchors used: {len(used)}, broken: {broken or "none"}')
PY

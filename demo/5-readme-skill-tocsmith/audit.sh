#!/usr/bin/env bash
# The Phase 3.5 checks, run for real: prose dashes, every relative link resolved
# against the README's own directory, heading anchors in both this README and
# the files it links, the link delta against a previous README, and orphan
# candidates for anything the delta dropped.
#
#   ./audit.sh README.md
#   ./audit.sh README.md --against stale-README.md
#
# Exit 0 all clear, 1 a check failed, 2 bad usage. Safe to run as a commit hook.
set -uo pipefail

readme="${1:-README.md}"
[ $# -gt 0 ] && shift
previous=""
while [ $# -gt 0 ]; do
  case "$1" in
    --against)
      previous="${2:-}"
      [ -n "$previous" ] || { echo "audit: --against needs a file" >&2; exit 2; }
      shift 2
      ;;
    *)
      echo "audit: unknown argument $1" >&2
      exit 2
      ;;
  esac
done
[ -f "$readme" ] || { echo "audit: no such file $readme" >&2; exit 2; }
[ -z "$previous" ] || [ -f "$previous" ] || { echo "audit: no such file $previous" >&2; exit 2; }

exec python3 - "$readme" "$previous" <<'PY'
import os
import re
import subprocess
import sys

readme, previous = sys.argv[1], sys.argv[2]
base = os.path.dirname(os.path.abspath(readme))
failed = []


def read(path):
    with open(path, encoding="utf-8") as handle:
        return handle.read()


def prose_lines(text):
    """Lines outside fenced code blocks, since code keeps its own characters."""
    out, fenced = [], False
    for line in text.split("\n"):
        if line.lstrip().startswith("```"):
            fenced = not fenced
            continue
        if not fenced:
            out.append(line)
    return out


def slug(heading):
    heading = re.sub(r"`", "", heading.strip().lower())
    heading = re.sub(r"[^\w\s-]", "", heading, flags=re.UNICODE)
    return re.sub(r"-+", "-", re.sub(r"\s+", "-", heading))


def headings(path):
    """GitHub anchors both markdown headings and raw HTML h1 to h6 tags."""
    text = "\n".join(prose_lines(read(path)))
    found = {slug(m.group(2)) for m in re.finditer(r"^(#{1,6})\s+(.*)$", text, re.M)}
    found |= {slug(m.group(1)) for m in re.finditer(r"<h[1-6][^>]*>(.*?)</h[1-6]>", text, re.I | re.S)}
    return found


def targets(path):
    """Every link target in the prose, in order, duplicates kept once.

    Link-shaped text inside a fenced block is example output, not a link. The
    README prints a sample table of contents, and those entries must not count
    as anchors to resolve.
    """
    seen = []
    for match in re.finditer(r"\]\(([^)\s]+)\)", "\n".join(prose_lines(read(path)))):
        target = match.group(1)
        if target not in seen:
            seen.append(target)
    return seen


def is_external(target):
    return target.startswith(("http://", "https://", "mailto:", "tel:", "//"))


def split(target):
    path, _, fragment = target.partition("#")
    path = path.split("?")[0]
    return path, fragment


def other_references(path, skip):
    """Markdown files other than the README itself that mention this path."""
    hits = []
    for root, dirs, files in os.walk(base):
        dirs[:] = [d for d in dirs if d not in {".git", "node_modules"}]
        for name in files:
            if not name.endswith(".md"):
                continue
            full = os.path.join(root, name)
            if os.path.abspath(full) in skip:
                continue
            if path in read(full):
                hits.append(os.path.relpath(full, base))
    return hits


print("== prose dashes")
dashes = [(i, line) for i, line in enumerate(read(readme).split("\n"), 1) if ("\u2014" in line or "\u2013" in line)]
if dashes:
    for number, line in dashes:
        print(f"{readme}:{number}: {line.strip()[:100]}")
    print("FAIL: em or en dash in prose")
    failed.append("dashes")
else:
    print("ok: none")

print()
print("== relative links (resolved against the README's own directory)")
checked = 0
for target in targets(readme):
    if is_external(target):
        continue
    path, fragment = split(target)
    if not path:
        continue  # a pure #anchor, handled with the other anchors below
    absolute = os.path.normpath(os.path.join(base, path))
    kind = "dir" if os.path.isdir(absolute) else "file" if os.path.isfile(absolute) else None
    if kind is None:
        print(f"BROKEN {target}  (no such path: {os.path.relpath(absolute, base)})")
        failed.append(target)
        continue
    checked += 1
    note = ""
    if fragment and kind == "file" and absolute.endswith(".md"):
        if fragment in headings(absolute):
            note = f"  anchor ok: #{fragment}"
        else:
            note = f"  BROKEN anchor: #{fragment}"
            failed.append(target)
    print(f"ok     {target}{note}")
if not checked:
    print("no relative links")

print()
print("== heading anchors in this README")
heads = headings(readme)
used = sorted({m.group(1)[1:] for m in re.finditer(r"\]\((#[^)\s]+)\)", "\n".join(prose_lines(read(readme))))})
broken = [a for a in used if a not in heads]
for anchor in broken:
    print(f"BROKEN #{anchor}")
failed.extend(broken)
print(f"headings: {len(heads)}, anchors used: {len(used)}, broken: {', '.join(broken) if broken else 'none'}")

if previous:
    print()
    print(f"== link delta against {previous}")
    old, new = targets(previous), targets(readme)
    kept = [t for t in new if t in old]
    added = [t for t in new if t not in old]
    dropped = [t for t in old if t not in new]
    print(f"kept:    {len(kept)}")
    for target in kept:
        print(f"  = {target}")
    print(f"added:   {len(added)}")
    for target in added:
        print(f"  + {target}")
    print(f"dropped: {len(dropped)}")
    for target in dropped:
        print(f"  - {target}")

    print()
    print("== orphan candidates (dropped, and nothing else in the repo points at it)")
    orphans = 0
    skipped = {os.path.abspath(readme), os.path.abspath(previous)}
    for target in dropped:
        if is_external(target):
            continue
        path, _ = split(target)
        if not path:
            continue
        hits = other_references(path, skipped)
        if hits:
            print(f"ok     {target}  still referenced by {', '.join(hits)}")
        else:
            print(f"ORPHAN {target}  nothing else mentions it")
            orphans += 1
    if orphans:
        print(f"{orphans} orphan candidate(s): listed, not deleted. The maintainer decides.")
    else:
        print("no orphans")
else:
    print()
    print("== link delta")
    print("skipped: pass --against <old-README> to compare link sets and list orphan candidates")

print()
if failed:
    print(f"FAILED: {len(failed)} finding(s)")
    sys.exit(1)
print("PASSED")
PY

#!/usr/bin/env python3
"""Screenshot brand/og.html to brand/og.png (1280x640) with headless Chromium.

    python3 brand/make-og.py

Searches CHROME_PATH first, then the local Playwright and agent-browser
Chromium builds, then chromium/chromium-browser/google-chrome on PATH.
Exits non-zero with a clear message when no Chrome binary is found.

The card's own title reads "Six agent skills. Two verifiers."; the tagline
under it is the four-line pitch, and the strip at the bottom names the six skills.
"""
import glob
import os
import shutil
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
HTML = HERE / "og.html"
OUT = HERE / "og.png"
W, H = 1280, 640

CANDIDATES = (
    "~/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome",
    "~/.agent-browser/browsers/chrome-158.0.8127.107/chrome",
    "~/.agent-browser/browsers/*/chrome",
)


def find_chrome():
    env = os.environ.get("CHROME_PATH")
    if env:
        p = Path(env).expanduser()
        if p.is_file() and os.access(p, os.X_OK):
            return p
        sys.exit(f"make-og: CHROME_PATH={env} is not an executable file")
    for pattern in CANDIDATES:
        hits = [Path(h) for h in sorted(glob.glob(os.path.expanduser(pattern)))] if "*" in pattern else [
            p for p in [Path(pattern).expanduser()] if p.exists()]
        if hits:
            return hits[0]
    for name in ("chromium", "chromium-browser", "google-chrome", "google-chrome-stable"):
        found = shutil.which(name)
        if found:
            return Path(found)
    sys.exit(
        "make-og: no Chrome or Chromium binary found. Set CHROME_PATH to one, or install "
        "chromium / google-chrome. Searched: " + ", ".join(CANDIDATES) + ", then PATH."
    )


def main() -> int:
    chrome = find_chrome()
    if not HTML.exists():
        sys.exit(f"make-og: missing {HTML}")
    cmd = [
        str(chrome),
        "--headless=new",
        "--disable-gpu",
        "--no-sandbox",
        "--hide-scrollbars",
        "--force-device-scale-factor=1",
        "--window-size=%d,%d" % (W, H),
        "--virtual-time-budget=8000",
        "--screenshot=%s" % OUT,
        HTML.as_uri(),
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode != 0 or not OUT.exists():
        sys.stderr.write(proc.stderr[-2000:])
        sys.exit(f"make-og: headless Chrome failed to write {OUT}")
    print(f"wrote {OUT} ({W}x{H}) with {chrome}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

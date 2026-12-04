#!/usr/bin/env python3
"""Fail if a page of the built site carries a plain http:// URL.

The site is served over https only. Book synopses quote source URLs as text,
and generate_pages.py rewrites them (secure_urls): https for hosts that serve
it, scheme dropped for the others. This check enforces that on the build
output, so a new synopsis cannot reintroduce an http:// URL.

XML namespace identifiers (www.w3.org, www.sitemaps.org) are names, not
locations, and must stay http://; they are ignored.

Usage:  python3 scripts/check_no_http.py [root]
Exit 0 = clean, 1 = violations.
"""
import re
import sys
from pathlib import Path

ROOT = Path(sys.argv[1] if len(sys.argv) > 1 else ".").resolve()
HTTP_URL = re.compile(r"http://([A-Za-z0-9.\-]+)[^\s\"'<>]*", re.IGNORECASE)
NAMESPACE_HOSTS = {"www.w3.org", "www.sitemaps.org"}
SKIP_DIRS = {".git", "node_modules"}


def main():
    bad = []
    for path in sorted(ROOT.rglob("*.html")):
        if SKIP_DIRS.intersection(path.relative_to(ROOT).parts):
            continue
        for n, line in enumerate(path.read_text(encoding="utf-8", errors="replace").splitlines(), 1):
            for m in HTTP_URL.finditer(line):
                if m.group(1).lower() not in NAMESPACE_HOSTS:
                    bad.append(f"{path.relative_to(ROOT)}:{n}: {m.group(0)}")
    for b in bad:
        print(b)
    print(f"http:// URLs in pages: {len(bad)}")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())

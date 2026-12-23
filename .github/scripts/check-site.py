#!/usr/bin/env python3
"""Fail the build when a page points at a file that is not there, or shows raw Markdown image syntax.

The second case is what Obsidian's "Pasted image 2026….png" names cause: a space in the link
and the image never renders. Run after `hugo`, with the output folder as the only argument.
"""
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit

root = Path(sys.argv[1] if len(sys.argv) > 1 else "public")


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs, self.raw, self.depth = [], [], 0

    def handle_starttag(self, tag, attrs):
        if tag in ("code", "pre", "script", "style"):
            self.depth += 1
        for name, value in attrs:
            if name in ("src", "href") and value:
                self.refs.append(value)

    def handle_endtag(self, tag):
        if tag in ("code", "pre", "script", "style") and self.depth:
            self.depth -= 1

    def handle_data(self, data):
        if not self.depth and "![" in data and "](" in data:
            self.raw.append(data.strip()[:80])


def exists(ref, page):
    if not urlsplit(ref).path:
        return True  # #anchor on the page itself
    parts = urlsplit(urljoin(f"/{page}", ref))
    if parts.scheme or parts.netloc or not parts.path.startswith("/"):
        return True  # external, mailto: or #anchor: not ours to check
    target = root / unquote(parts.path).lstrip("/")
    return target.is_file() or (target / "index.html").is_file()


problems = []
for html in sorted(root.rglob("*.html")):
    page = Page()
    page.feed(html.read_text(encoding="utf-8"))
    rel = html.relative_to(root)
    problems += [f"{rel}: missing {r}" for r in page.refs if not exists(r, rel.as_posix())]
    problems += [f"{rel}: unrendered image syntax: {t}" for t in page.raw]

print("\n".join(problems) or "all local links and images resolve")
sys.exit(1 if problems else 0)

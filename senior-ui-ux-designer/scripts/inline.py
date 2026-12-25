#!/usr/bin/env python3
"""Pack a page into one self-contained HTML file.

    python3 scripts/inline.py site/index.html -o out.html

Local stylesheets, scripts, pictures, fonts and SVG files become part of the
page. Remote addresses are left alone and listed, so you can see what the page
still depends on. Use it for artifacts, for files opened from disk (browsers
block pixel effects on file:// pictures) and for sending a page as one file.
"""
import argparse, base64, mimetypes, re, sys
from pathlib import Path
from urllib.parse import unquote

mimetypes.add_type("font/woff2", ".woff2")
mimetypes.add_type("image/webp", ".webp")
mimetypes.add_type("image/avif", ".avif")
REMOTE = re.compile(r"^(?:[a-z][a-z0-9+.-]*:|//|#)", re.I)
missing, remote = [], []


def local(ref, base):
    ref = ref.strip()
    if not ref or REMOTE.match(ref):
        if re.match(r"^(https?:)?//", ref):
            remote.append(ref)
        return None
    p = (base / unquote(ref.split("?")[0].split("#")[0])).resolve()
    if not p.is_file():
        missing.append(ref)
        return None
    return p


def data(p):
    kind = mimetypes.guess_type(p.name)[0] or "application/octet-stream"
    return f"data:{kind};base64," + base64.b64encode(p.read_bytes()).decode()


def css(text, base):
    def sub(m):
        p = local(m.group(2), base)
        return f'url("{data(p)}")' if p else m.group(0)
    return re.sub(r"url\(\s*(['\"]?)(.*?)\1\s*\)", sub, text)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("page"); ap.add_argument("-o", "--out", required=True)
    a = ap.parse_args()
    page = Path(a.page).resolve(); base = page.parent
    h = page.read_text(encoding="utf-8")

    def link(m):
        tag = m.group(0)
        href = re.search(r'href=["\'](.*?)["\']', tag)
        if not href:
            return tag
        p = local(href.group(1), base)
        if not p:
            return tag
        if re.search(r'rel=["\']?stylesheet', tag):
            return "<style>\n" + css(p.read_text(encoding="utf-8"), p.parent) + "\n</style>"
        if "icon" in tag:
            return tag.replace(href.group(1), data(p))
        return tag

    def script(m):
        p = local(m.group(2), base)
        if not p:
            return m.group(0)
        attrs = (m.group(1) + m.group(3)).replace(" defer", "").replace(" async", "").strip()
        return f"<script{' ' + attrs if attrs else ''}>\n" + p.read_text(encoding="utf-8").replace("</script", "<\\/script") + "\n</script>"

    # scripts last, so their own text is never rewritten as if it were markup
    h = re.sub(r"<link\b[^>]*>", link, h)
    h = re.sub(r"(<style[^>]*>)(.*?)(</style>)", lambda m: m.group(1) + css(m.group(2), base) + m.group(3), h, flags=re.S)
    parts = re.split(r"(<script\b.*?</script>)", h, flags=re.S)

    def attrs(t):
        def one(m):
            p = local(m.group(3), base)
            return f"{m.group(1)}{m.group(2)}{data(p)}{m.group(2)}" if p else m.group(0)
        t = re.sub(r"(\s(?:src|poster|data-src)=)([\"'])(.*?)\2", one, t)
        t = re.sub(r"\ssrcset=([\"'])(?!data:).*?\1", "", t)
        return re.sub(r'(style=")(.*?)(")', lambda m: m.group(1) + css(m.group(2), base).replace('url("', "url('").replace('")', "')") + m.group(3) if "url(" in m.group(2) else m.group(0), t)

    # link and style are done, and scripts are odd-numbered parts
    for i, t in enumerate(parts):
        if i % 2 == 0:
            chunks = re.split(r"(<style.*?</style>)", t, flags=re.S)
            parts[i] = "".join(c if k % 2 else attrs(c) for k, c in enumerate(chunks))
        else:
            parts[i] = re.sub(r"<script\b([^>]*?)\ssrc=[\"'](.*?)[\"']([^>]*)>\s*</script>", script, t, flags=re.S)
    out = Path(a.out); out.write_text("".join(parts), encoding="utf-8")
    print(f"{out} ({out.stat().st_size / 1024:.0f} KB)")
    if remote:
        print("Still remote:", *sorted(set(remote)), sep="\n  ")
    if missing:
        print("NOT FOUND:", *sorted(set(missing)), sep="\n  "); sys.exit(1)


if __name__ == "__main__":
    main()

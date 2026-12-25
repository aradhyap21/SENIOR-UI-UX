#!/usr/bin/env python3
"""Write down the design a finished site uses, as the start of DESIGN.md.

    python3 scripts/design_md.py site/ > DESIGN.md

Reads the named values in the styles, then opens the page (needs Playwright) and
records the type, buttons, fields and corners as they are drawn. The reasons are
yours to add: the lines marked "write". Never replace a client's DESIGN.md unseen.
"""
import re, sys
from collections import Counter
from pathlib import Path

site = Path(sys.argv[1] if len(sys.argv) > 1 else "."); page = site if site.is_file() else site / "index.html"
if not page.is_file():
    sys.exit(f"no page at {page}")
css = "\n".join(f.read_text(encoding="utf-8") for f in sorted(page.parent.rglob("*.css")) if f.name not in ("studio.css", "fonts.css")) + "\n".join(re.findall(r"<style[^>]*>(.*?)</style>", page.read_text(encoding="utf-8"), re.S))
css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
blocks = re.findall(r":root\s*\{([^{}]*)\}", css); seen = {}
for block in blocks:  # the first value of a name is the light theme's
    for k, v in re.findall(r"(--[\w-]+):\s*([^;]+)", block):
        seen.setdefault(k, v)
tokens = list(seen.items())
colour = [(k, v) for k, v in tokens if re.match(r"#|rgb|hsl|oklch|color-mix", v.strip())]
typed = Counter(c.lower() for c in re.findall(r"#[0-9a-f]{6}\b|#[0-9a-f]{3}\b", re.sub(r":root[^{}]*\{[^{}]*\}", "", css), re.I))
print(f"# Design\n\n**Idea:** write\n**World:** write\n**Story:** write\n**First screen:** write\n**Signature:** write\n**Not this:** write\n**Dials:** write\n\n## Colours\n\n| Name | Value | Its one job |\n|---|---|---|")
for k, v in colour:
    print(f"| `{k}` | {v.strip()} | {len(re.findall(re.escape(k) + r'[,) ]', css))} uses; write |")
if typed:
    print("\nTyped in by hand, consider naming: " + ", ".join(f"{c} ({n})" for c, n in typed.most_common(8)))
JS = """() => { const g = (s, n) => { const e = [...document.querySelectorAll(s)].find(x => x.getClientRects().length); if (!e) return null; const c = getComputedStyle(e); return [n, c.fontFamily.split(',')[0].replace(/"/g, ''), Math.round(parseFloat(c.fontSize)) + ' px', c.fontWeight, (parseFloat(c.lineHeight) / parseFloat(c.fontSize) || 0).toFixed(2), c.letterSpacing === 'normal' ? '0' : (parseFloat(c.letterSpacing) / parseFloat(c.fontSize)).toFixed(3) + 'em']; };
 const b = (s, n) => { const e = [...document.querySelectorAll(s)].find(x => x.getClientRects().length); if (!e) return null; const c = getComputedStyle(e), r = e.getBoundingClientRect(); return [n, Math.round(r.height) + ' px high', 'corner ' + c.borderRadius, 'ground ' + c.backgroundColor, 'text ' + c.color, c.borderTopWidth === '0px' ? 'no border' : 'border ' + c.borderTopWidth, c.boxShadow === 'none' ? 'no shadow' : 'shadow']; };
 return { type: [g('h1', 'Headline'), g('h2', 'Section title'), g('h3', 'Small title'), g('main p', 'Text'), g('nav a', 'Menu'), g('button, .btn', 'Button')].filter(Boolean), parts: [b('.btn, main button, .button', 'Button'), b('input:not([type=radio]):not([type=checkbox])', 'Field'), b('article, .card', 'Card'), b('header', 'Header')].filter(Boolean) }; }"""
try:
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        b = None
        for opt in ({}, {"channel": "chrome"}, {"executable_path": "/usr/bin/google-chrome"}, {"executable_path": "/usr/bin/chromium"}):
            try:
                b = pw.chromium.launch(**opt); break
            except Exception:
                continue
        pg = b.new_page(viewport={"width": 1440, "height": 900}); pg.goto(page.resolve().as_uri()); pg.wait_for_timeout(900); r = pg.evaluate(JS); b.close()
    print("\n## Type (at 1440 px)\n\n| Role | Face | Size | Weight | Line height | Letter spacing |\n|---|---|---|---|---|---|"); [print("| " + " | ".join(x) + " |") for x in r["type"]]
    print("\n## Components (at rest)\n"); [print("- **" + x[0] + ":** " + ", ".join(x[1:]) + ". Hover, focus, pressed, disabled: write") for x in r["parts"]]
except Exception as e:
    print(f"\n## Type and components\n\nNot read, the page could not be opened here ({type(e).__name__}). Write them.")
other = [(k, v) for k, v in tokens if (k, v) not in colour]
if other:
    print("\n## Other named values\n"); [print(f"- `{k}`: {v.strip()}") for k, v in other]
print("\n## Movement\n\nThe one planned moment: write. What answers the visitor: write.\n\n## Do and don't\n\n- write\n\n## Pages that differ\n\n| Page | What is different | Why |\n|---|---|---|")

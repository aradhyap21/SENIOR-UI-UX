#!/usr/bin/env python3
"""Start a site, as one scrolling page or as several pages.

    python3 scripts/new_site.py site --name "Marine Works" --sections "Repairs,Yard,Contact"
    python3 scripts/new_site.py site --name "Marine Works" --pages "Repairs,Yard,Contact"
    ... --use "split-text,topography,hero-object"      add studio library items by name
    ... --design site-design                           start with the colours, type and fonts system.py made there
    python3 scripts/new_site.py site --sync             copy the header and footer of index.html to every page

--sections builds one scrolling page with a menu that glides to each part.
--pages builds Home plus one file for each name, with a shared header, footer and styles.
Everything in [[double brackets]] is for you to write; check.py fails while any is left.
"""
import argparse, html, re, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LIB = ROOT / "assets" / "studio"
FILE = {"text": "text", "animation": "motion", "component": "components", "micro": "micro", "3d": "scene3d", "background": "backgrounds"}


def catalogue():
    kind, out = None, {}
    for line in (LIB / "catalog.js").read_text(encoding="utf-8").splitlines():
        m = re.match(r"\s*C(?:\.(\w+)|\['(\w+)'\]) = \[", line)
        kind = (m.group(1) or m.group(2)) if m else kind
        if kind:
            for n in re.findall(r"(?:\[|bg\()'([a-z0-9]+(?:-[a-z0-9]+)*)', '[A-Z\d]", line):
                out[n] = kind
    out["grid-distortion"] = "animation"
    return out


DESIGNED = """/* {name}. Colours, sizes and timings come from tokens.css. */
:root {{ --pad: clamp(18px, 4vw, 56px); --head: 72px; }}
{rest}h1, h2, h3 {{ font-family: var(--display); line-height: var(--leading-title); }} h1 {{ font-size: var(--size-h1); letter-spacing: -.02em; }} h2 {{ font-size: var(--size-h2); }} h3 {{ font-size: var(--size-h3); }}
main p {{ max-width: 62ch; }}
.btn {{ display: inline-flex; align-items: center; min-height: max(44px, var(--row)); padding: 0 var(--space-4); border: 0; border-radius: var(--corner); background: var(--accent); color: var(--on-accent); font: inherit; font-weight: 600; text-decoration: none; cursor: pointer; transition: background var(--time-answer) var(--ease-in-place); }}
.btn:hover {{ background: var(--accent-hover); }} .btn:active {{ background: var(--accent-press); }}
"""


def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-") or "page"


HEAD = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="[[one sentence on this page]]">
<link rel="icon" href="icon.svg">
{css}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
{header}
<main id="main">
{main}
</main>
{footer}
{js}
</body>
</html>
"""
CSS = """/* {name}. Start in greyscale; choose colour and type last. */
:root {{ --paper: #fff; --ink: #161616; --accent: #161616; --line: #cfcfcf; --soft: #ededed; --radius: 0; --pad: clamp(18px, 4vw, 56px); --head: 72px; }}
* {{ box-sizing: border-box; }}
html {{ scroll-padding-top: calc(var(--head) + 12px); -webkit-text-size-adjust: 100%; }}
body {{ margin: 0; background: var(--paper); color: var(--ink); font: 400 18px/1.5 system-ui, sans-serif; }}
img, video {{ display: block; max-width: 100%; height: auto; }}
h1, h2, h3 {{ margin: 0; line-height: 1.02; text-wrap: balance; }}
:focus-visible {{ outline: 3px solid var(--accent); outline-offset: 3px; }}
[hidden] {{ display: none !important; }}
.skip {{ position: absolute; left: -999px; display: inline-flex; align-items: center; min-height: 44px; }} .skip:focus {{ left: 12px; top: 12px; z-index: 99; background: var(--ink); color: var(--paper); padding: 12px 16px; }}
.site-head {{ position: sticky; top: 0; z-index: 50; display: flex; align-items: center; justify-content: space-between; min-height: var(--head); padding: 0 var(--pad); background: var(--paper); view-transition-name: site-head; }}
.site-head a {{ color: inherit; text-decoration: none; display: inline-flex; align-items: center; min-height: 44px; }} .brand {{ font-weight: 700; }}
.site-nav {{ display: flex; gap: 28px; }} .site-nav a[aria-current] {{ text-decoration: underline; text-underline-offset: 6px; text-decoration-thickness: 2px; }}
.menu {{ display: none; min-height: 44px; padding: 0 4px; border: 0; background: none; font: inherit; color: inherit; cursor: pointer; }}
main > section {{ position: relative; padding: clamp(56px, 9vw, 130px) var(--pad); }}
.first {{ min-height: calc(100svh - var(--head)); display: grid; align-content: end; }} .first > * {{ position: relative; }}
.site-foot {{ padding: 48px var(--pad); border-top: 1px solid var(--line); }}
@media (max-width: 760px) {{
  .menu {{ display: block; }}
  .site-nav {{ position: fixed; inset: var(--head) 0 0; flex-direction: column; gap: 4px; padding: 20px var(--pad); background: var(--paper); visibility: hidden; transform: translateY(-12px); transition: transform .35s cubic-bezier(.2,.8,.2,1); }}
  .site-nav.is-open {{ visibility: visible; transform: none; }} .site-nav a {{ min-height: 56px; font-size: 28px; }}
}}
@media (prefers-reduced-motion: reduce) {{ .site-nav {{ transition: none; }} }}
"""
JS = """/* menu on phones, and the current part of a one-page site */
(function () {
  var b = document.querySelector('.menu'), n = document.querySelector('.site-nav');
  function set(v) { n.classList.toggle('is-open', v); b.setAttribute('aria-expanded', v); b.textContent = v ? 'Close' : 'Menu'; document.body.style.overflow = v ? 'hidden' : ''; }
  b.addEventListener('click', function () { set(b.getAttribute('aria-expanded') !== 'true'); });
  n.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && n.classList.contains('is-open')) { set(false); b.focus(); } });
  matchMedia('(min-width: 761px)').addEventListener('change', function () { set(false); });
  var L = [].filter.call(n.querySelectorAll('a'), function (a) { return a.getAttribute('href').charAt(0) === '#'; }); if (!L.length) return;
  function mark() { var on = null; L.forEach(function (a) { var t = document.getElementById(a.hash.slice(1)); if (t && t.getBoundingClientRect().top < innerHeight * .4) on = a; }); L.forEach(function (a) { if (a === on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); }
  addEventListener('scroll', mark, { passive: true }); mark();
})();
"""


def header(name, links, here):
    nav = "\n".join(f'    <a href="{h}"{" aria-current=" + chr(34) + "page" + chr(34) if h == here else ""}>{html.escape(t)}</a>' for t, h in links)
    home = "index.html" if any(h.endswith(".html") for _, h in links) else "#main"
    return f'<header class="site-head">\n  <a class="brand" href="{home}">{html.escape(name)}</a>\n  <button class="menu" type="button" aria-expanded="false" aria-controls="nav">Menu</button>\n  <nav class="site-nav" id="nav" aria-label="Main">\n{nav}\n  </nav>\n</header>'


def sync(site):
    src = (site / "index.html").read_text(encoding="utf-8")
    parts = {t: re.search(rf'<{t} class="site-(?:head|foot)".*?</{t}>', src, re.S) for t in ("header", "footer")}
    if not all(parts.values()):
        sys.exit("index.html needs <header class=\"site-head\"> and <footer class=\"site-foot\">")
    n = 0
    for p in sorted(site.glob("*.html")):
        if p.name == "index.html":
            continue
        s = p.read_text(encoding="utf-8")
        for t, m in parts.items():
            block = re.sub(r' aria-current="[^"]*"', "", m.group(0))
            block = re.sub(rf'(<nav\b.*?)(<a href="{re.escape(p.name)}")', r'\1\2 aria-current="page"', block, count=1, flags=re.S) if t == "header" else block
            s = re.sub(rf'<{t} class="site-(?:head|foot)".*?</{t}>', lambda _: block, s, count=1, flags=re.S)
        p.write_text(s, encoding="utf-8"); n += 1
    print(f"header and footer copied to {n} page(s)")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("site"); ap.add_argument("--name", default="[[name]]"); ap.add_argument("--sections"); ap.add_argument("--pages")
    ap.add_argument("--use", default=""); ap.add_argument("--sync", action="store_true"); ap.add_argument("--design", help="the folder system.py wrote")
    a = ap.parse_args(); site = Path(a.site)
    if a.sync:
        return sync(site)
    if bool(a.sections) == bool(a.pages):
        sys.exit("choose --sections (one scrolling page) or --pages (several pages)")
    if (site / "index.html").exists():
        sys.exit(f"{site}/index.html exists already; nothing was changed")
    design = Path(a.design) if a.design else None
    if design and not (design / "tokens.css").is_file():
        sys.exit(f"no tokens.css in {design}; run scripts/system.py first")
    cat, use = catalogue(), [u.strip() for u in a.use.split(",") if u.strip()]
    if unknown := [u for u in use if u not in cat]:
        sys.exit("not in the library: " + ", ".join(unknown) + " (names are in references/library.md)")
    files = ["core"] + [f for f in ("backgrounds", "text", "motion", "components", "micro", "scene3d") if f in {FILE[cat[u]] for u in use} or f == "components" and "micro" in {FILE[cat[u]] for u in use}] + ["smooth"]
    for d in ("css", "js", "images"):
        (site / d).mkdir(parents=True, exist_ok=True)
    for f in files:
        shutil.copy(LIB / f"{f}.js", site / "js")
    if "scene3d" in files:
        shutil.copy(LIB / "three-LICENSE.txt", site / "js")
    shutil.copy(LIB / "studio.css", site / "css")
    sheet, fill, extra = CSS.format(name=a.name), "#161616", ""
    if design:
        rest = sheet.split("\n", 2)[2].replace("font: 400 18px/1.5 system-ui, sans-serif", "font: var(--size-text)/var(--leading-text) var(--body)").replace("outline: 3px solid var(--accent)", "outline: 3px solid var(--focus)")
        sheet = DESIGNED.format(name=a.name, rest=rest); shutil.copy(design / "tokens.css", site / "css"); extra = '\n<link rel="stylesheet" href="css/tokens.css">'
        fill = re.search(r"--accent: (#\w+)", (design / "tokens.css").read_text(encoding="utf-8")).group(1)
        if (design / "fonts" / "fonts.css").is_file():
            shutil.copytree(design / "fonts", site / "fonts", dirs_exist_ok=True); extra += '\n<link rel="stylesheet" href="fonts/fonts.css">'
    (site / "css" / "site.css").write_text(sheet, encoding="utf-8")
    (site / "js" / "site.js").write_text(JS, encoding="utf-8")
    (site / "icon.svg").write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="%s"/></svg>\n' % fill, encoding="utf-8")
    css = '<link rel="stylesheet" href="css/studio.css">' + extra + '\n<link rel="stylesheet" href="css/site.css">'
    js = "\n".join(f'<script src="js/{f}.js" defer></script>' for f in files + ["site"])
    foot = '<footer class="site-foot">\n  <p>[[address, hours, phone]]</p>\n</footer>'
    first = '  <section class="first">\n    <h1>[[headline]]</h1>\n    <p>[[what it is and for whom]]</p>\n    <p><a class="btn" href="[[main action]]">[[main action]]</a></p>\n  </section>'
    if a.sections:
        parts = [s.strip() for s in a.sections.split(",") if s.strip()]
        links = [(s, "#" + slug(s)) for s in parts]
        body = "\n".join([first] + [f'  <section id="{slug(s)}">\n    <h2>{html.escape(s)}</h2>\n    <p>[[content]]</p>\n  </section>' for s in parts])
        (site / "index.html").write_text(HEAD.format(title=f"{a.name}: [[what it does]]", css=css, header=header(a.name, links, ""), main=body, footer=foot, js=js), encoding="utf-8")
        made = ["index.html"]
    else:
        parts = [s.strip() for s in a.pages.split(",") if s.strip() and s.strip().lower() != "home"]
        links, made = [(s, slug(s) + ".html") for s in parts], []
        for t, f in [("Home", "index.html")] + links:
            body = first if f == "index.html" else f'  <section>\n    <h1>[[headline for {html.escape(t)}]]</h1>\n    <p>[[content]]</p>\n  </section>'
            title = f"{a.name}: [[what it does]]" if f == "index.html" else f"{t}, {a.name}"
            (site / f).write_text(HEAD.format(title=title, css=css, header=header(a.name, links, f), main=body, footer=foot, js=js), encoding="utf-8"); made.append(f)
    print("made", ", ".join(made)); print("scripts:", ", ".join(files))


if __name__ == "__main__":
    main()

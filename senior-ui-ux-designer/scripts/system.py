#!/usr/bin/env python3
"""Turn a chosen look into checked values: colours for light and dark, type, space and speed.

    python3 scripts/system.py "Neel" --ground "#eef0f2" --ink "#14213d" --accent "#c8421f" \\
        --display "Rokkitt" --text "Hind" --bold 7 --move 4 --dense 3 --to site-design

Writes tokens.css, tokens.json (the W3C design tokens format, for Figma and app code) and
preview.html, which shows every part in every state in both themes.

--second   a second brand colour              --tailwind  also write theme.css for Tailwind 4
--bold     1 calm .. 10 loud: size of the headline against the text
--move     1 almost still .. 10 lively: speed, and how many moving things a screen may hold
--dense    1 airy .. 10 packed: space and row height
--sheet    fonts.css made by get_font.py, so the preview uses the chosen faces

It keeps the colours you give it. Everything it adds is moved until it can be read: 4.5 to 1
for text, 3 to 1 for the edge of a field, the focus ring and chart colours.
"""
import argparse, functools, html, json, math, re, shutil, sys
from pathlib import Path

# ---- colour, in OKLCH so that equal steps look equal
def rgb(h):
    h = h.strip().lstrip("#"); h = "".join(c * 2 for c in h) if len(h) == 3 else h
    if not re.fullmatch(r"[0-9a-fA-F]{6}", h):
        sys.exit(f"#{h} is not a colour. Write it like #c8421f")
    return [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]


hexa = lambda c: "#" + "".join(f"{round(min(1, max(0, v)) * 255):02x}" for v in c)
lin = lambda v: v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4
unlin = lambda v: 12.92 * v if v <= .0031308 else 1.055 * max(v, 0) ** (1 / 2.4) - .055


def oklch(h):
    r, g, b = map(lin, rgb(h))
    l, m, s = (v ** (1 / 3) for v in (.4122214708 * r + .5363325363 * g + .0514459929 * b, .2119034982 * r + .6806995451 * g + .1073969566 * b, .0883024619 * r + .2817188376 * g + .6299787005 * b))
    L, a, b = .2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s
    return L, math.hypot(a, b), math.degrees(math.atan2(b, a)) % 360


def raw(L, C, H):
    a, b = C * math.cos(math.radians(H)), C * math.sin(math.radians(H))
    l, m, s = (L + .3963377774 * a + .2158037573 * b) ** 3, (L - .1055613458 * a - .0638541728 * b) ** 3, (L - .0894841775 * a - 1.291485548 * b) ** 3
    return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s]


def make(L, C, H):
    """Nearest colour a screen can show: less colourful before a different lightness."""
    L = min(1, max(0, L))
    while C > 0 and any(v < -.0005 or v > 1.0005 for v in raw(L, C, H)):
        C -= .004
    return hexa([unlin(v) for v in raw(L, max(C, 0), H)])


def lum(h):
    return sum(k * lin(v) for k, v in zip((.2126, .7152, .0722), rgb(h)))


def ratio(a, b):
    a, b = lum(a), lum(b)
    return (max(a, b) + .05) / (min(a, b) + .05)


def fit(c, grounds, need):
    """Move only the lightness of c, away from the grounds, until it reads on all of them."""
    if all(ratio(c, g) >= need for g in grounds):
        return c
    L, C, H = oklch(c); step = -.01 if sum(map(lum, grounds)) / len(grounds) > .18 else .01
    while 0 <= L <= 1:
        L += step; t = make(L, C, H)
        if all(ratio(t, g) >= need for g in grounds):
            return t
    return "#000000" if step < 0 else "#ffffff"


def on(c, *first):
    """The text colour for a filled area: a brand neutral if it reads, else white or black."""
    for t in first + ("#ffffff", "#000000"):
        if ratio(t, c) >= 4.5:
            return t


SEE = {"ordinary": None, "protan": ((.152286, 1.052583, -.204868), (.114503, .786281, .099216), (-.003882, -.048116, 1.051998)), "deutan": ((.367322, .860646, -.227968), (.280085, .672501, .047413), (-.01182, .04294, .968881))}


@functools.lru_cache(maxsize=None)
def seen(h, how):
    c = [lin(v) for v in rgb(h)]
    if SEE[how]:
        c = [sum(k * v for k, v in zip(row, c)) for row in SEE[how]]
    L, C, H = oklch(hexa([unlin(min(1, max(0, v))) for v in c])); return L, C * math.cos(math.radians(H)), C * math.sin(math.radians(H))


def apart(a, b):
    return min(math.dist(seen(a, k), seen(b, k)) for k in SEE)


def series(light, dark, second, n=5):
    """Chart colours, chosen for both themes at once so a series keeps its hue. Starts at the accent, then adds
    whichever is easiest to tell from all the others, colour blindness included. Purple is left out."""
    flat = [[t["ground"], t["raised"], t["sunken"]] for t in (light, dark)]
    pool = [(make(a, C, H), make(b, C, H)) for H in list(range(0, 285, 20)) + [340] for C in (.09, .14) for a in (.36, .45, .54, .62) for b in (.62, .72, .84)]
    pool = [p for p in dict.fromkeys(pool) if all(ratio(c, g) >= 3 for c, gs in zip(p, flat) for g in gs)]
    gap = lambda p, q: min(apart(p[0], q[0]), apart(p[1], q[1]))
    out = [tuple(fit(t["accent"], g, 3) for t, g in zip((light, dark), flat))]
    if second:
        q = tuple(fit(t["second"], g, 3) for t, g in zip((light, dark), flat))
        if gap(out[0], q) >= .1:
            out.append(q)
    while len(out) < n:
        out.append(max(pool, key=lambda p: min(gap(p, o) for o in out)))
    for t, k in ((light, 0), (dark, 1)):
        t.update({f"chart-{i}": p[k] for i, p in enumerate(out, 1)})


def cream(h):
    L, C, H = oklch(h)
    return L > .92 and C > .012 and 50 < H < 110


# ---- the two themes
def theme(ground, ink, accent, second, dark, native):
    gl, gc, gh = oklch(ground); il, ic, ih = oklch(ink); up = 1 if dark else -1
    t = {"ground": ground}
    t["raised"] = make(gl + (.045 if dark else min(.03, 1 - gl)), gc * (1 if dark else .5), gh)
    t["sunken"] = make(gl - (.03 if dark else .035), gc, gh)
    flat = [t["ground"], t["raised"], t["sunken"]]
    t["ink"] = fit(ink, flat, 7)
    t["muted"] = fit(make(il + (gl - il) * .38, max(ic, gc) * .8, ih), flat, 4.6)
    t["line"] = make(gl + up * .11, gc, gh)
    t["edge"] = fit(make(gl + up * .3, max(gc, ic * .5), ih), flat, 3.1)
    if dark and not native:  # the same accent, lifted off a dark page
        L, C, H = oklch(accent); accent = fit(make(max(L, .64), C, H), flat, 3)
        second = second and fit(make(max(oklch(second)[0], .6), *oklch(second)[1:]), flat, 3)
    t["accent"] = accent; t["on-accent"] = on(accent, t["ground"], t["ink"])
    toward = -1 if lum(t["on-accent"]) > lum(accent) else 1
    L, C, H = oklch(accent); t["accent-hover"], t["accent-press"] = (fit(make(L + toward * d, C, H), [t["on-accent"]], 4.5) for d in (.05, .1))
    t["accent-text"] = fit(accent, flat, 4.6); t["accent-soft"] = make(gl + up * .06, min(C, .045), H); t["on-accent-soft"] = fit(accent, [t["accent-soft"]], 4.6)
    if second:
        t["second"] = second; t["on-second"] = on(second, t["ground"], t["ink"])
    t["focus"] = fit(ink, flat + [accent], 3) if all(ratio(fit(ink, flat + [accent], 3), g) >= 3 for g in flat + [accent]) else t["ink"]
    for k, h, c in (("good", 150, .12), ("warn", 75, .12), ("bad", 27, .18)):
        base = fit(make(.7 if dark else .5, c, h), flat, 4.6); t[k] = base; t["on-" + k] = on(base, t["ground"], t["ink"])
        t[k + "-soft"] = make(gl + up * .06, .04, h); t["on-" + k + "-soft"] = fit(base, [t[k + "-soft"]], 4.6)
    return t


PAIRS = [("ink", "ground", 7), ("ink", "raised", 7), ("ink", "sunken", 7), ("muted", "ground", 4.5), ("muted", "raised", 4.5), ("muted", "sunken", 4.5), ("accent-text", "ground", 4.5), ("accent-text", "raised", 4.5),
         ("on-accent", "accent", 4.5), ("on-accent", "accent-hover", 4.5), ("on-accent", "accent-press", 4.5), ("on-accent-soft", "accent-soft", 4.5), ("on-second", "second", 4.5), ("edge", "ground", 3), ("edge", "raised", 3), ("focus", "ground", 3),
         ("good", "ground", 4.5), ("warn", "ground", 4.5), ("bad", "ground", 4.5), ("on-bad", "bad", 4.5), ("on-good-soft", "good-soft", 4.5), ("on-warn-soft", "warn-soft", 4.5), ("on-bad-soft", "bad-soft", 4.5)] + [(f"chart-{i}", "ground", 3) for i in range(1, 6)]


def measure(t):
    return [(a, b, ratio(t[a], t[b]), n) for a, b, n in PAIRS if a in t and b in t]


# ---- type, space and speed from the three dials
def scales(bold, move, dense):
    k = 1.14 + bold * .032; base = 16 if dense > 6 else 17 if dense > 3 else 18; size = lambda n: round(base * k ** n, 1); top = min(base * k ** 5 * (1 + bold * .06), 190)
    phone = lambda px, share: f"clamp({min(px, max(base, px * share)):.0f}px, {px / 14.4:.2f}vw, {px:.0f}px)"
    unit = round(9.2 - dense * .52, 1); sp = lambda m: round(unit * m / 2) * 2
    return {"size": {"note": "13px" if dense > 6 else "14px", "text": f"{base}px", "lead": f"{size(1):.0f}px", "h3": f"{size(1.6):.0f}px", "h2": phone(size(3), .62), "h1": phone(top, .4)},
            "lead": {"text": "1.5" if dense > 6 else "1.6", "title": "1.08" if bold < 7 else "0.98"},
            "space": {"1": f"{max(4, sp(.5))}px", "2": f"{max(8, sp(1))}px", "3": f"{max(10, sp(1.6))}px", "4": f"{max(14, sp(2.6))}px", "5": f"{sp(4.4)}px", "6": f"{sp(8)}px", "7": f"{sp(14)}px"},
            "size-row": f"{max(44, round(62 - dense * 2.6))}px",
            "time": {"answer": f"{round(90 + move * 6)}ms", "change": f"{round(140 + move * 14)}ms", "arrive": f"{round(200 + move * 45)}ms"},
            "ease": {"in-place": "cubic-bezier(.3,0,.2,1)", "arrive": "cubic-bezier(.16,1,.3,1)", "leave": "cubic-bezier(.4,0,1,1)"}}


def css(light, dark, s, a):
    q = lambda f: '"%s", %s' % (f, "serif" if re.search(r"serif(?! sans)|garamond|caslon|bodoni|playfair|slab|rokkitt|arvo|gloock|imbue|yrsa|rozha|young", f, re.I) and not re.search("sans", f, re.I) else "system-ui, sans-serif")
    v = lambda t, pad: "\n".join(f"{pad}--{k}: {c};" for k, c in t.items())
    own = [f"  --display: {q(a.display)};", f"  --body: {q(a.text or a.display)};", f"  --corner: {a.corner}px;", f"  --row: {s['size-row']};"]
    own += [f"  --size-{k}: {x};" for k, x in s["size"].items()] + [f"  --leading-{k}: {x};" for k, x in s["lead"].items()] + [f"  --space-{k}: {x};" for k, x in s["space"].items()] + [f"  --time-{k}: {x};" for k, x in s["time"].items()] + [f"  --ease-{k}: {x};" for k, x in s["ease"].items()]
    own += ["  /* the names the site starter and the studio library use */", "  --paper: var(--ground);", "  --soft: var(--sunken);", "  --radius: var(--corner);"]
    return f"""/* {a.name}. Made by system.py: change the inputs and run it again rather than editing here.
   {a.again} */
:root {{
  color-scheme: light dark;
{v(light, '  ')}

{chr(10).join(own)}
}}
@media (prefers-color-scheme: dark) {{
  :root:not([data-theme="light"]) {{
{v(dark, '    ')}
  }}
}}
:root[data-theme="dark"] {{
  color-scheme: dark;
{v(dark, '  ')}
}}
:root[data-theme="light"] {{ color-scheme: light; }}
@media (prefers-reduced-motion: reduce) {{
  :root {{ --time-answer: 1ms; --time-change: 1ms; --time-arrive: 1ms; }}
}}
"""


def tokens(light, dark, s, a):
    col = lambda h: {"colorSpace": "srgb", "components": [round(v, 4) for v in rgb(h)], "hex": h}
    px = lambda v: {"value": float(re.match(r"[\d.]+", v).group(0)), "unit": "px"}
    big = lambda v: px(re.findall(r"[\d.]+px", v)[-1])
    return {"$description": f"{a.name}, made by system.py", "color": {"$type": "color", "light": {k: {"$value": col(c)} for k, c in light.items()}, "dark": {k: {"$value": col(c)} for k, c in dark.items()}},
            "font": {"$type": "fontFamily", "display": {"$value": a.display}, "body": {"$value": a.text or a.display}}, "size": {"$type": "dimension", **{k: {"$value": big(v)} for k, v in s["size"].items()}},
            "space": {"$type": "dimension", **{k: {"$value": px(v)} for k, v in s["space"].items()}, "row": {"$value": px(s["size-row"])}, "corner": {"$value": {"value": a.corner, "unit": "px"}}},
            "time": {"$type": "duration", **{k: {"$value": {"value": int(v[:-2]), "unit": "ms"}} for k, v in s["time"].items()}},
            "ease": {"$type": "cubicBezier", **{k: {"$value": [float(x) for x in v[13:-1].split(",")]} for k, v in s["ease"].items()}}}


def tailwind(light, a):
    return '/* Tailwind 4. Import after tokens.css. Classes: bg-ground, text-ink, bg-accent, border-edge ... */\n@import "tailwindcss";\n@import "./tokens.css";\n@theme inline {\n' + "\n".join(f"  --color-{k}: var(--{k});" for k in light) + "\n  --font-display: var(--display);\n  --font-body: var(--body);\n  --radius-corner: var(--corner);\n}\n"


CSS = """*{box-sizing:border-box;margin:0}body{font:var(--size-text)/var(--leading-text) var(--body);background:var(--ground);color:var(--ink)}
.bar{display:flex;gap:var(--space-4);align-items:center;justify-content:space-between;padding:var(--space-3) var(--space-5);border-bottom:1px solid var(--line);position:sticky;top:0;background:var(--ground);z-index:2}
main{padding:var(--space-6) var(--space-5);display:grid;gap:var(--space-7);max-width:1360px;margin:auto}
h1,h2,h3{font-family:var(--display);line-height:var(--leading-title);text-wrap:balance;font-weight:700}h1{font-size:var(--size-h1);letter-spacing:-.02em}h2{font-size:var(--size-h2);margin-bottom:var(--space-4)}h3{font-size:var(--size-h3)}
.lead{font-size:var(--size-lead);max-width:58ch;margin:var(--space-4) 0}.note{font-size:var(--size-note);color:var(--muted)}
button,input,select{font:inherit;min-height:var(--row);border-radius:var(--corner)}
.btn{background:var(--accent);color:var(--on-accent);border:0;padding:0 var(--space-4);font-weight:600;cursor:pointer;transition:background var(--time-answer) var(--ease-in-place)}.btn:hover,.btn.h{background:var(--accent-hover)}.btn:active,.btn.p{background:var(--accent-press)}
.btn.two{background:none;color:var(--ink);box-shadow:inset 0 0 0 1px var(--edge)}.btn.two:hover{background:var(--sunken)}.btn.del{background:var(--bad);color:var(--on-bad)}.btn[disabled]{background:var(--sunken);color:var(--muted);cursor:not-allowed}
:focus-visible,.foc{outline:3px solid var(--focus);outline-offset:3px}
.row{display:flex;flex-wrap:wrap;gap:var(--space-3);align-items:end}.f{display:grid;gap:var(--space-1);flex:1 1 210px}.f input{width:100%;border:1px solid var(--edge);background:var(--raised);color:var(--ink);padding:0 var(--space-3)}.f input.bad{border:2px solid var(--bad)}.f .err{color:var(--bad);font-size:var(--size-note)}
.sw{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:var(--space-3);padding:0;list-style:none}.sw i{display:block;height:64px;border-radius:var(--corner);box-shadow:inset 0 0 0 1px var(--line)}.sw b{display:block;font-weight:600}
.wrap{overflow-x:auto}table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}td,th{text-align:left;padding:0 var(--space-3) 0 0;height:var(--row);border-bottom:1px solid var(--line)}td.n,th.n{text-align:right}
.tag{padding:3px 10px;border-radius:var(--corner);font-size:var(--size-note);font-weight:600}.g{background:var(--good-soft);color:var(--on-good-soft)}.w{background:var(--warn-soft);color:var(--on-warn-soft)}.b{background:var(--bad-soft);color:var(--on-bad-soft)}
.ch{display:grid;gap:var(--space-2)}.ch div{display:grid;grid-template-columns:90px 1fr;align-items:center;gap:var(--space-3)}.ch i{display:block;height:24px;border-radius:2px}a{color:var(--accent-text);text-underline-offset:.2em}.sizes .row a{display:inline-flex;align-items:center;min-height:44px}.sizes>*{margin-bottom:var(--space-3)}
@media(max-width:640px){main,.bar{padding-inline:20px}}"""


def preview(light, dark, a, sheet):
    e = html.escape; keys = [k for k in light if not re.match(r"on-|chart|good|warn|bad", k)]
    sw = "".join(f'<li><i style="background:var(--{k})"></i><b>{k}</b><span class="note" data-k="{k}"></span></li>' for k in keys)
    ch = "".join(f'<div><span>Series {i}</span><i style="background:var(--chart-{i});width:{w}%"></i></div>' for i, w in enumerate((86, 64, 73, 41, 55), 1))
    return f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{e(a.name)}: colours, type and parts</title><meta name="description" content="Every part in every state, light and dark.">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8'%3E%3Cpath fill='{light['accent'].replace('#', '%23')}' d='M0 0h8v8H0z'/%3E%3C/svg%3E">{'<link rel="stylesheet" href="fonts/fonts.css">' if sheet else ''}<link rel="stylesheet" href="tokens.css"><style>{CSS}</style></head><body>
<div class="bar"><strong>{e(a.name)}</strong><button class="btn two" type="button" id="t">Dark theme</button></div><main>
<section class="sizes"><h1>{e(a.headline)}</h1><p class="lead">The first paragraph sits here, a little larger than the rest, and says who it is for.</p><div class="row" style="align-items:center"><button class="btn" type="button">{e(a.action)}</button><a href="#parts">See every part</a></div></section>
<section><h2>Colours</h2><ul class="sw">{sw}</ul></section>
<section id="parts"><h2>Buttons</h2><div class="row"><button class="btn" type="button">At rest</button><button class="btn h" type="button">Under the pointer</button><button class="btn p" type="button">Pressed</button><button class="btn foc" type="button">Reached by keyboard</button><button class="btn" type="button" disabled>Not available</button><button class="btn two" type="button">Second choice</button><button class="btn del" type="button">Delete</button></div></section>
<section><h2>Fields</h2><div class="row" style="align-items:start"><div class="f"><label for="a">Name</label><input id="a" autocomplete="name" value="Asha Pillai"></div><div class="f"><label for="b">Phone</label><input id="b" type="tel" autocomplete="tel" class="bad" value="98450" aria-invalid="true" aria-describedby="be"><span class="err" id="be">Five digits are missing. Indian mobile numbers have ten.</span></div><div class="f"><label for="c">Pin code</label><input id="c" inputmode="numeric" autocomplete="postal-code" aria-describedby="ch"><span class="note" id="ch">Six digits, on any letter you receive</span></div></div></section>
<section><h2>Table and status</h2><div class="wrap"><table><thead><tr><th>Order</th><th>Status</th><th class="n">Amount</th></tr></thead><tbody><tr><td>Wall plate</td><td><span class="tag g">Delivered</span></td><td class="n">₹2,400</td></tr><tr><td>Two bowls</td><td><span class="tag w">Waiting for payment</span></td><td class="n">₹1,150</td></tr><tr><td>Tile sample</td><td><span class="tag b">Returned</span></td><td class="n">₹90</td></tr></tbody></table></div></section>
<section><h2>Chart colours</h2><div class="ch">{ch}</div></section>
<section class="sizes"><h2>Type sizes</h2><h3>Small title</h3><p>Most of the page is set in this size, so judge it before anything else.</p><p class="note">Note, for dates and captions</p></section></main>
<script>var b=document.getElementById('t'),r=document.documentElement,d=matchMedia('(prefers-color-scheme: dark)').matches;function s(){{r.dataset.theme=d?'dark':'light';b.textContent=d?'Light theme':'Dark theme';document.querySelectorAll('[data-k]').forEach(function(e){{e.textContent=getComputedStyle(r).getPropertyValue('--'+e.dataset.k).trim()}})}}b.onclick=function(){{d=!d;s()}};s()</script></body></html>"""


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); p.add_argument("name")
    for k in ("ground", "ink", "accent"):
        p.add_argument("--" + k, required=True)
    p.add_argument("--second"); p.add_argument("--display", default="Public Sans"); p.add_argument("--text"); p.add_argument("--corner", type=int, default=4); p.add_argument("--headline", default="The headline, set at its full size"); p.add_argument("--action", default="Main action")
    for k, d in (("bold", 5), ("move", 4), ("dense", 4)):
        p.add_argument("--" + k, type=int, default=d, choices=range(1, 11), metavar="1-10")
    p.add_argument("--to", default="design"); p.add_argument("--tailwind", action="store_true"); p.add_argument("--sheet"); p.add_argument("--allow", default="")
    a = p.parse_args(); a.again = " ".join(f'--{k} "{getattr(a, k)}"' for k in ("ground", "ink", "accent", "second", "display", "text", "corner", "bold", "move", "dense") if getattr(a, k) is not None)
    g, i, c = (hexa(rgb(getattr(a, k))) for k in ("ground", "ink", "accent")); sec = a.second and hexa(rgb(a.second)); born = lum(g) < .18
    if ratio(i, g) < 4.5:
        sys.exit(f"The ink {i} on the ground {g} is only {ratio(i, g):.1f} to 1. Text needs 4.5. Pick a darker ink or a lighter ground.")
    if cream(g) and "cream" not in a.allow:
        sys.exit(f"{g} is a cream ground, which this skill avoids. Use a cooler or a stronger ground, or add --allow cream if the client chose it.")
    first = theme(g, i, c, sec, born, True); gl, gc, gh = oklch(g); il, ic, ih = oklch(i)
    other = theme(make(.975, min(gc, .008), gh), make(.24, min(max(gc, .02), .05), gh), c, sec, False, False) if born else theme(make(.185, min(max(ic, .012), .03), ih), make(.94, min(gc, .012), gh), c, sec, True, False)
    light, dark = (other, first) if born else (first, other); series(light, dark, sec); s = scales(a.bold, a.move, a.dense); to = Path(a.to); to.mkdir(parents=True, exist_ok=True)
    bad = 0
    for n, t in (("light", light), ("dark", dark)):
        rows = measure(t); fail = [r for r in rows if r[2] < r[3]]; bad += len(fail); low = min(rows, key=lambda r: r[2] / r[3])
        print(f"{n:5} {len(rows)} pairs measured, {len(fail)} too weak. Closest to its limit: {low[0]} on {low[1]}, {low[2]:.1f} to 1 (needs {low[3]})"); [print(f"      WEAK {x} on {y}: {r:.2f}, needs {m}") for x, y, r, m in fail]
        near = min(apart(t[f"chart-{x}"], t[f"chart-{y}"]) for x in range(1, 6) for y in range(1, x)); print(f"      chart colours stay {'apart' if near >= .08 else 'only just apart: add labels and patterns'} with the common kinds of colour blindness (closest pair {near:.2f})")
    if ratio(first["accent"], g) < 3:
        print(f"note  the accent is only {ratio(first['accent'], g):.1f} to 1 on the ground. A button in it needs its label to do the work; for links use accent-text.")
    sheet = False
    if a.sheet:
        src = Path(a.sheet).parent
        if src.resolve() != (to / "fonts").resolve():
            shutil.copytree(src, to / "fonts", dirs_exist_ok=True)
        sheet = True
    files = {"tokens.css": css(light, dark, s, a), "tokens.json": json.dumps(tokens(light, dark, s, a), indent=1, ensure_ascii=False), "preview.html": preview(light, dark, a, sheet)}
    if a.tailwind:
        files["theme.css"] = tailwind(light, a)
    for f, x in files.items():
        (to / f).write_text(x, encoding="utf-8")
    many = ("nothing moves except answers to the visitor", "one planned moment on the whole site", "one planned moment on a page, answers everywhere", "one moment a screen, at most two library items on a page")[min(3, (a.move - 1) // 3)]
    print(f"move {a.move}: {many}. dense {a.dense}: rows {s['size-row']}.\nWrote {', '.join(files)} in {to}. Open preview.html and look at both themes before building.")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())

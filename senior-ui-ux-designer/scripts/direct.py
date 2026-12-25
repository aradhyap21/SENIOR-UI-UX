#!/usr/bin/env python3
"""Deal three design directions that differ from each other and from the last ones.

    python3 scripts/direct.py "ceramics studio in Jaipur" --purpose decide --has photo,object \\
        --name "Neel" --headline "Blue pottery, painted in one yard" --action "Book a visit" --sheet directions.html

--purpose  decide, do, read or look (references/direction.md)
--has      what you truly have: photo, object, ui, prices, people, places, words
--sheet    draws the three first screens, desktop and phone, for the client to choose from
--image    a client picture to use in the sketches
--colors   the client's own colours: ground,ink,accent
--facts    how, old, day, kinds, proof, range, letter, new, two, route: which stories the facts allow
A list of what was dealt is kept in .design/history.json so the next site starts elsewhere.
"""
import argparse, base64, html, json, mimetypes, random, re, sys, time
from pathlib import Path

# name: (what it is, purposes, needs any of, sketch)
OPENINGS = {
    "poster": ("Headline across the full width, the picture rising behind its last line and cut by the lower edge", "decide look", "photo object"),
    "edge": ("One photograph to all four edges, the words in its emptiest corner", "decide look", "photo"),
    "counter": ("The action first: the picker or form itself, large, with the headline as its first line", "decide", ""),
    "tall": ("A tall picture off three edges, the words low on the other side", "decide look", "photo object people"),
    "object": ("One object larger than the screen, cropped on two sides, words tucked in the gap it leaves", "decide look", "object"),
    "index": ("A large list of names; each one shows its picture", "look decide", "photo people words"),
    "window": ("The product's own screen, wide, cut by the lower edge, one line above it", "decide", "ui"),
    "plan": ("The place drawn as a plan you can press: tables, rooms, stops", "decide", "places"),
    "pair": ("Two pictures of unequal width that say before and after, near and far", "decide look", "photo"),
    "statement": ("One sentence at the largest size that fits, on a full field of colour", "decide look read", ""),
    "ledger": ("The price list, timetable or menu is the first screen, set very large", "decide", "prices"),
    "cutout": ("The picture seen through one big letter or shape", "decide look", "photo"),
    "wall": ("Work at three different sizes on one grid, the name small among it", "look", "photo object"),
    "rail": ("Side menu, list, detail: the task already open", "do", ""),
    "topbar": ("Top bar with search, one wide working area, details slide in", "do", ""),
    "board": ("Columns by state, the thing that needs attention first", "do", ""),
    "contents": ("Contents down one side, the opening paragraph answering the question", "read", ""),
    "margin": ("A narrow column with notes and small pictures in a wide margin", "read look", ""),
}
STORIES = {
    "how": "How it is made: each step shows the thing in that state", "old": "Trouble, then relief: the same thing after",
    "day": "A day with it, hour by hour", "kinds": "Which are you? A question answered in the same view",
    "proof": "Claim, then proof near and far, then the doubt answered", "range": "The range in an order that argues, one item opened up",
    "letter": "A signed letter, then the practical part", "new": "What changed since the last one, with a number",
    "two": "Before and after, same angle and scale", "route": "A route: stops in order, with time between",
}
COLOURS = {
    "committed": "One strong colour holds a third to half of the page", "drenched": "The page is the colour",
    "several": "Three or four colours, each with one job", "restrained": "Neutrals from the material, one accent",
}
MIDDLES = ["one picture edge to edge", "one word across the page", "a single sentence with space around it", "a close-up three times nearer than anything else",
           "a table or price list at full width", "a band of the second colour with one large thing in it"]
CLOSES = ["the action in working form: picker, dates, sizes", "the first picture again, changed by the story", "address and hours at poster size",
          "the answer to the question the page opened with", "a receipt: what they get and what it costs"]
MOVES = ["the picture opens from its middle", "the headline rises line by line, once", "the object turns to face the visitor", "nothing moves on arrival; the turn has the movement",
         "the colour field slides off the picture", "the working control fills itself in as an example"]
# display, text, trades. The first four rows follow the client's table in type.md
FACES = [("Outfit", "Outfit", "app startup d2c"), ("Sora", "Figtree", "app startup fintech"), ("Plus Jakarta Sans", "Plus Jakarta Sans", "app startup shop"),
         ("EB Garamond", "Source Serif 4", "law accountant finance publisher"), ("Libre Caslon Text", "Libre Franklin", "law finance school publisher"),
         ("Bodoni Moda", "Albert Sans", "fashion jewellery perfume salon"), ("Imbue", "Hanken Grotesk", "fashion salon hotel perfume"), ("Playfair Display", "Mulish", "jewellery wedding salon"),
         ("Zilla Slab", "Zilla Slab", "construction garage hardware"), ("Roboto Slab", "Barlow", "construction car hardware"), ("Arvo", "Work Sans", "street food hardware"),
         ("JetBrains Mono", "Figtree", "ai developer saas"), ("IBM Plex Mono", "IBM Plex Sans", "ai developer data"), ("Space Mono", "Work Sans", "streetwear developer"),
         ("Petit Formal Script", "Alegreya Sans", "bakery wedding cafe"), ("Pacifico", "Nunito Sans", "cafe bakery handmade"), ("Caveat", "Mulish", "handmade school cafe"),
         ("Darker Grotesque", "Public Sans", "any shop studio"), ("Anybody", "Public Sans", "any sport music shop"), ("Big Shoulders Display", "Barlow", "sport music event garage"),
         ("Familjen Grotesk", "Familjen Grotesk", "any studio clinic"), ("Gloock", "Hanken Grotesk", "food hotel publisher any"), ("Rokkitt", "Hind", "food farm any"),
         ("League Gothic", "Archivo", "event sport cinema any"), ("Young Serif", "Figtree", "food farm children hotel"), ("Red Hat Display", "Red Hat Text", "clinic health any"),
         ("Unbounded", "Onest", "music app event"), ("Yrsa", "Hind", "indian food craft hotel"), ("Rozha One", "Mukta", "indian sweets wedding craft"), ("Baloo 2", "Mukta", "indian children food")]
RUTS = "cream, thin serif and terracotta; near-black with one neon; hairlines and tiny mono labels; loud flat colour with hard shadows; pale grey cards with a purple button"


def norm(s):
    return set(re.findall(r"[a-z0-9]+", s.lower().replace("jewelry", "jewellery").replace("coffee", "cafe").replace("restaurant", "food").replace("dental", "clinic").replace("doctor", "clinic")))


def pick(rng, names, old, taken):
    names = [n for n in names if n not in taken] or list(names)
    fresh = [n for n in names if n not in old] or names
    return rng.choice(fresh)


def deal(a):
    rng = random.Random(a.seed if a.seed is not None else time.time_ns()); hist = Path(".design/history.json")
    past = json.loads(hist.read_text()) if hist.is_file() else []
    old = {k: [p[k] for p in past[-6:]] for k in ("opening", "story", "colour", "middle", "close", "move", "face")}
    has, words = set(a.has.replace(" ", "").split(",")) - {""}, norm(a.subject)
    opens = [k for k, (_, p, need) in OPENINGS.items() if a.purpose in p.split() and (not need or has & set(need.split()))]
    stories = [s for s in a.facts.replace(" ", "").split(",") if s in STORIES] or (["how", "proof", "range"] if a.purpose != "do" else ["proof"])
    faces = [f"{d} with {t}" if d != t else d for d, t, w in FACES if words & set(w.split())]
    faces += [f"{d} with {t}" if d != t else d for d, t, w in FACES if "any" in w.split()] if len(faces) < 5 else []
    colours = {"do": ["restrained", "committed"], "read": ["restrained", "committed"]}.get(a.purpose, list(COLOURS))
    out = []
    for i in range(a.count):
        seen = {k: [d[k] for d in out] for k in old}
        first = pick(rng, opens, old["opening"], seen["opening"])
        fits = [c for c in colours if c != "restrained"] if first in ("statement", "cutout", "counter") else colours
        out.append({"opening": first, "story": pick(rng, stories, old["story"], seen["story"]),
                    "colour": pick(rng, fits, old["colour"], seen["colour"]), "middle": pick(rng, MIDDLES, old["middle"], seen["middle"]),
                    "close": pick(rng, CLOSES, old["close"], seen["close"]), "move": pick(rng, MOVES, old["move"], seen["move"]), "face": pick(rng, faces, old["face"], seen["face"])})
    hist.parent.mkdir(exist_ok=True); hist.write_text(json.dumps((past + [dict(d, subject=a.subject) for d in out])[-60:], indent=1))
    return out


def sketch(kind, t, pic, phone):
    """One first screen as boxes. Sizes are in cqw so it scales with its frame."""
    P = lambda x, y, w, h, extra="", label="": f'<div class="p {extra}" style="left:{x}%;top:{y}%;width:{w}%;height:{h}%">{pic or f"<span>{label}</span>"}</div>'
    H = lambda x, y, w, s, extra="": f'<b class="h {extra}" style="left:{x}%;top:{y}%;width:{w}%;font-size:{s}cqw">{t["headline"]}</b>'
    B = lambda x, y: f'<i class="b" style="left:{x}%;top:{y}%">{t["action"]}</i>'
    R = lambda x, y, w, n, s: '<div class="r" style="left:%s%%;top:%s%%;width:%s%%;font-size:%scqw">%s</div>' % (x, y, w, s, "".join(f"<u>{html.escape(r)}</u>" for r in (t["rows"] * 9)[:n]))
    F = lambda x, y, w, h, c="f": f'<div class="{c}" style="left:{x}%;top:{y}%;width:{w}%;height:{h}%"></div>'
    m = phone
    D = {
        "poster": P(8 if m else 38, 46, 84 if m else 46, 60, "", "the subject, cut by the edge") + H(5, 14, 92, 13 if m else 9.2) + B(5, 88),
        "edge": P(0, 0, 100, 100, "", "one photograph, edge to edge") + H(5, 62 if m else 58, 80 if m else 52, 9.5 if m else 5.4, "on" if pic else "") + B(5, 88),
        "counter": F(0, 0, 100, 100, "k") + H(5, 14, 88 if m else 62, 9.5 if m else 5.6, "on") + '<div class="w" style="left:5%%;top:%s%%;width:%s%%">%s</div>' % (46 if m else 52, 90 if m else 74, "".join(f"<em>{x}</em>" for x in ("What", "When", "How many"))) + B(5, 86),
        "tall": P(0 if m else 56, 0, 100 if m else 44, 52 if m else 100, "", "tall picture") + H(5, 58 if m else 52, 90 if m else 48, 9 if m else 5.4) + B(5, 88),
        "object": P(12 if m else 36, 34 if m else 20, 110 if m else 78, 48 if m else 104, "o", "the object, larger than the screen") + H(5, 9 if m else 13, 80 if m else 36, 9 if m else 4.8) + B(5, 88),
        "index": P(58 if not m else 52, 16, 37 if not m else 43, 62 if not m else 34, "", "picture of the chosen name") + R(5, 16 if not m else 52, 50 if not m else 90, 4, 4.9 if not m else 9) + (H(5, 16, 44, 6.4) if m else H(5, 77, 60, 2.5)) + B(5 if m else 78, 88),
        "window": H(5, 12, 90 if m else 60, 9 if m else 5) + '<div class="s" style="left:%s%%;top:%s%%;width:%s%%;height:90%%"><i></i><i class="on"></i><i></i><i></i></div>' % (5 if m else 12, 44 if m else 38, 110 if m else 82) + B(5 if m else 72, 34 if m else 20),
        "plan": "".join(F(x, y, w, h, c) for x, y, w, h, c in ([(6, 48, 24, 14, "f"), (36, 48, 24, 14, "a"), (66, 48, 28, 24, "f"), (6, 66, 54, 14, "f")] if m else [(46, 14, 14, 22, "f"), (64, 14, 14, 22, "a"), (82, 14, 13, 44, "f"), (46, 42, 32, 16, "f"), (46, 64, 22, 26, "f"), (72, 64, 23, 26, "f")])) + H(5, 12 if m else 16, 88 if m else 36, 9 if m else 4.8) + B(5, 88),
        "pair": P(0, 0 if not m else 12, 62 if not m else 64, 66 if not m else 36, "", "before") + P(62 if not m else 64, 0 if not m else 12, 38 if not m else 36, 66 if not m else 36, "d", "after") + H(5, 72 if not m else 54, 64 if not m else 90, 4.4 if not m else 9) + B(5 if m else 76, 88 if m else 78),
        "statement": F(0, 0, 100, 100, "k") + H(5, 14, 92, 13.5 if m else 10, "on") + B(5, 86),
        "ledger": H(5, 12, 88 if m else 44, 7 if m else 3.4) + R(5, 32 if m else 26, 90, 5 if m else 4, 7.4 if m else 6.4) + B(5, 88),
        "cutout": F(0, 0, 100, 100, "k") + f'<b class="x" style="font-size:{62 if m else 46}cqw;left:{8 if m else 44}%{t["clip"]}">{html.escape(t["name"][:1].upper())}</b>' + H(5, 66 if m else 56, 88 if m else 38, 8.6 if m else 4.4, "on") + B(5, 88),
        "wall": P(0, 0, 58, 64, "", "large") + P(60, 0, 40, 30, "d", "medium") + P(60, 32, 19, 32, "", "small") + P(81, 32, 19, 32, "d", "") + H(5, 72, 90 if m else 60, 8 if m else 3.6) + B(5 if m else 76, 88 if m else 76),
        "rail": F(0, 0, 0 if m else 16, 100, "k") + R(4 if m else 19, 16, 92 if m else 30, 7, 4.4 if m else 1.9) + ("" if m else F(52, 14, 45, 78)) + H(4 if m else 55, 8 if m else 18, 80 if m else 38, 5.6 if m else 2.6) + B(5 if m else 55, 88 if m else 80),
        "topbar": F(0, 0, 100, 8, "k") + H(4, 13, 80, 6 if m else 3) + F(4, 26, 92, 52) + R(7, 30, 86, 5, 4.4 if m else 1.9) + B(4, 86),
        "board": "".join(F(x, 24, w, 60, c) for x, w, c in ([(4, 70, "f"), (78, 40, "f")] if m else [(4, 22, "a"), (28, 22, "f"), (52, 22, "f"), (76, 22, "f")])) + H(4, 11, 80, 6 if m else 3) + B(4 if m else 78, 88),
        "contents": ("" if m else R(5, 18, 18, 6, 1.7)) + H(5 if m else 30, 16, 88 if m else 56, 8 if m else 4.2) + '<div class="l" style="left:%s%%;top:%s%%;width:%s%%">%s</div>' % (5 if m else 30, 44, 88 if m else 44, "<s></s>" * 7) + B(5 if m else 30, 88),
        "margin": H(5, 14, 88 if m else 40, 8 if m else 4) + '<div class="l" style="left:5%%;top:44%%;width:%s%%">%s</div>' % (88 if m else 40, "<s></s>" * 6) + ("" if m else P(66, 18, 28, 30, "", "note") + P(66, 54, 18, 22, "d", "note")) + B(5, 88),
    }
    return D[kind]


SHEET = """<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Three directions for {name}</title><meta name="description" content="Three first screens to choose from.">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M0 0h7v16H0zM9 0h7v7H9zM9 9h7v7H9z'/%3E%3C/svg%3E">
<style>
:root {{ --g: {ground}; --k: {ink}; --a: {accent}; --on: {on}; }} * {{ box-sizing: border-box; }}
body {{ margin: 0; padding: 32px clamp(16px, 4vw, 56px) 80px; background: #fff; color: #17191c; font: 400 18px/1.45 system-ui, sans-serif; }} h1 {{ font-size: clamp(30px, 4vw, 52px); line-height: 1.02; letter-spacing: -.02em; margin: 0 0 10px; }} p {{ margin: 0; max-width: 62ch; }}
section {{ margin-top: 64px; }} h2 {{ font-size: 28px; line-height: 1.1; margin: 0 0 18px; }} .two {{ display: grid; grid-template-columns: 1fr minmax(0, 24.4%); gap: 20px; align-items: start; }}
.f0 {{ position: relative; overflow: hidden; container-type: inline-size; background: var(--g); color: var(--k); outline: 1px solid #c9cdd2; aspect-ratio: 16/10; }} .f0.m {{ aspect-ratio: 9/19; }}
.f0 > * {{ position: absolute; }} .n {{ left: 5%; top: 4%; font-size: 1.7cqw; font-weight: 700; z-index: 5; }} .m .n {{ font-size: 4.6cqw; top: 3%; }} .n.on, .h.on {{ color: var(--on); }}
.p {{ background: #a9b0b7; overflow: hidden; display: grid; place-items: center; }} .p.d {{ background: #838b94; }} .p.o {{ border-radius: 48% 52% 44% 56%; }} .p img {{ width: 100%; height: 100%; object-fit: cover; }} .p span {{ font-size: 1.5cqw; color: #111; padding: 0 1cqw; }} .m .p span {{ font-size: 4cqw; padding: 0 3cqw; }}
.h {{ line-height: .98; letter-spacing: -.03em; font-weight: 800; z-index: 3; text-wrap: balance; }} .b {{ z-index: 4; font-style: normal; font-weight: 600; font-size: 1.6cqw; padding: .9cqw 1.6cqw; background: var(--a); color: #fff; white-space: nowrap; }} .m .b {{ font-size: 4.4cqw; padding: 2.6cqw 4cqw; }}
.k {{ background: var(--k); }} .f {{ background: color-mix(in srgb, var(--k) 12%, var(--g)); }} .a {{ background: var(--a); }} .r u {{ display: block; text-decoration: none; font-weight: 700; line-height: 1.32; letter-spacing: -.02em; }}
.w {{ display: flex; gap: 1cqw; }} .w em {{ flex: 1; font-style: normal; background: var(--g); padding: 1.6cqw; font-size: 1.8cqw; min-height: 9cqw; }} .m .w {{ flex-direction: column; gap: 2cqw; }} .m .w em {{ font-size: 4.6cqw; padding: 3cqw; min-height: 0; }}
.s {{ background: var(--k); padding: 3% 3% 0 22%; display: grid; gap: 4%; align-content: start; }} .s i {{ height: 5cqw; background: color-mix(in srgb, var(--g) 22%, var(--k)); }} .s .on {{ background: var(--a); }} .x {{ top: 50%; translate: 0 -52%; line-height: .8; font-weight: 900; color: #a9b0b7; }}
.l s {{ display: block; height: .9cqw; margin-bottom: 1.3cqw; background: color-mix(in srgb, var(--k) 30%, var(--g)); }} .l s:last-child {{ width: 60%; }} .m .l s {{ height: 2.4cqw; margin-bottom: 3cqw; }}
dl {{ display: grid; grid-template-columns: 9em 1fr; gap: 6px 16px; margin: 18px 0; }} dt {{ font-weight: 600; }} dd {{ margin: 0; }} button {{ min-height: 48px; padding: 0 20px; border: 0; background: #17191c; color: #fff; font: 600 17px system-ui, sans-serif; cursor: pointer; }} button:focus-visible {{ outline: 3px solid #1746d1; outline-offset: 3px; }}
@media (max-width: 700px) {{ .two {{ grid-template-columns: 1fr; }} .f0.m {{ width: 62%; }} dl {{ grid-template-columns: 1fr; gap: 0; }} dd {{ margin-bottom: 10px; }} }}
</style></head><body>
<h1>Three directions for {name}</h1><p>These are sketches of the first screen, on a computer and on a phone. Look at what comes first and how large it is. Colours and lettering come after you choose.</p>
{body}
<p id="say" role="status" style="margin-top:40px;font-weight:600"></p>
<script>document.addEventListener('click', function (e) {{ var b = e.target.closest('button'); if (!b) return; var t = 'I choose direction ' + b.dataset.d + ' for {jsname}.', s = document.getElementById('say'); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () {{ s.textContent = 'Copied. Paste it into the chat.'; }}, function () {{ s.textContent = t; }}); s.scrollIntoView({{ block: 'center' }}); }});</script>
</body></html>"""


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("subject"); ap.add_argument("--purpose", choices=["decide", "do", "read", "look"], default="decide"); ap.add_argument("--has", default="")
    ap.add_argument("--facts", default=""); ap.add_argument("--count", type=int, default=3); ap.add_argument("--seed", type=int)
    ap.add_argument("--name", default="the client"); ap.add_argument("--headline", default="The headline goes here"); ap.add_argument("--action", default="Main action")
    ap.add_argument("--rows", default="", help="names for lists, with commas"); ap.add_argument("--image"); ap.add_argument("--colors", default="#f1f2f3,#17191c,#b3261e"); ap.add_argument("--sheet")
    a = ap.parse_args(); D = deal(a)
    for i, d in enumerate(D, 1):
        print(f"\nDirection {i}: {d['opening']}\n  First screen  {OPENINGS[d['opening']][0]}\n  Story         {STORIES[d['story']]}\n  Colour        {COLOURS[d['colour']]}\n  Type          {d['face']}\n  Middle        {d['middle']}\n  Movement      {d['move']}\n  Close         {d['close']}")
    print(f"\nStay away from: {RUTS}.\nType is a starting point: set the client's name in it and look. Change anything the brief rules out.")
    try:
        from look import trade
        t = trade(a.subject)
        if t:
            print(f"Most {t['name'].lower()} sites already look like this, so leave it: {t['usual_look']}; {t['usual_colours']}; {t['usual_page']}. Common mistakes: {t['mistakes']}. (Wrong trade? scripts/look.py)")
    except Exception:
        pass
    if a.sheet:
        g, k, c = [x.strip() for x in a.colors.split(",")]; E = html.escape
        pic = ""
        if a.image:
            f = Path(a.image); pic = f'<img src="data:{mimetypes.guess_type(f.name)[0]};base64,{base64.b64encode(f.read_bytes()).decode()}" alt="" width="400" height="500">'
        clip = ";color:transparent;-webkit-background-clip:text;background-clip:text;background-size:cover;background-position:center;background-image:url(" + re.search(r"data:[^\"]+", pic).group(0) + ")" if pic else ""
        t = {"clip": clip, "name": a.name, "headline": E(a.headline), "action": E(a.action), "rows": [r.strip() for r in a.rows.split(",") if r.strip()] or ["First name on the list", "Second name", "Third name", "Fourth name"]}
        dark = {"counter", "statement", "cutout", "topbar", "rail"} | ({"edge"} if pic else set()); body = ""
        for i, d in enumerate(D, 1):
            n = lambda m: f'<span class="n{" on" if d["opening"] in dark and not (d["opening"] == "rail" and m) else ""}">{E(a.name)}</span>'
            fr = lambda m: f'<div class="f0{" m" if m else ""}" role="img" aria-label="{E(OPENINGS[d["opening"]][0])}, on a {"phone" if m else "computer"}">{n(m)}{sketch(d["opening"], t, pic, m)}</div>'
            rows = [("First screen", OPENINGS[d["opening"]][0]), ("Story", STORIES[d["story"]]), ("Colour", COLOURS[d["colour"]]), ("Lettering", d["face"]), ("Halfway down", d["middle"]), ("Movement", d["move"]), ("At the end", d["close"])]
            body += f'<section><h2>Direction {i}</h2><div class="two">{fr(0)}{fr(1)}</div><dl>{"".join(f"<dt>{x}</dt><dd>{E(y[:1].upper() + y[1:])}</dd>" for x, y in rows)}</dl><button type="button" data-d="{i}">Choose direction {i}</button></section>'
        Path(a.sheet).write_text(SHEET.format(name=E(a.name), jsname=re.sub(r"[^\w &-]", "", a.name), ground=g, ink=k, accent=c, on=g, body=body), encoding="utf-8"); print("Sheet:", a.sheet)


if __name__ == "__main__":
    main()

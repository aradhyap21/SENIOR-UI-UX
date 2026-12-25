#!/usr/bin/env python3
"""Check a finished page against the skill's ban list and screen rules.

    python3 scripts/check.py site/index.html [--shots out_folder] [--static]
    python3 scripts/check.py site/ --allow gradients,neon-text      every page of a site
    python3 scripts/check.py site/ --long                           also with every text a third longer

Reads the source for wording and code, then opens the page at phone and
desktop width (needs Playwright; without it only the source is checked).
Put data-allow on an element to exempt it on purpose. --allow names what the
client picked although the house rules ban it: gradients, dithering, glow, pulse,
fade, or the name of a studio library item.
FAIL = fix before delivery. LOOK = judge it yourself, the rule has exceptions.
Exit code 1 if anything failed.
"""
import argparse, re, sys
from html.parser import HTMLParser
from pathlib import Path

VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}
results, allowed, where = [], set(), [""]
BANS = {"No gradients": "gradients", "Dithering": "dithering", "Blurry glow": "glow", "Pulsing dots": "pulse", "Section fading on scroll": "fade"}


def say(level, rule, detail):
    if BANS.get(rule) in allowed:
        return
    detail = where[0] + detail
    if (level, rule, detail) not in results:
        results.append((level, rule, detail))


class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack, self.text, self.blocks, self.heads, self.buttons, self.css = [], [], [], [], [], []
        self.icons, self.raw_attrs, self.cur, self.links = set(), [], None, []

    def handle_starttag(self, tag, attrs):
        a = {k: v or "" for k, v in attrs}
        self.raw_attrs.append((tag, a))
        if tag == "link":
            self.links.append(a.get("href", ""))
        for v in (a.get("class", ""), a.get("href", "") if tag == "use" else ""):
            for name, rx in ICONS.items():
                if re.search(rx, v):
                    self.icons.add(name)
        for k in ("alt", "aria-label", "placeholder", "title"):
            if a.get(k):
                self.text.append(a[k])
        if a.get("style"):
            self.css.append("x{" + a["style"] + "}")
        if tag not in VOID:
            self.stack.append((tag, a))
        if tag in ("h1", "h2", "h3"):
            self.cur = {"tag": tag, "text": "", "em": ""}; self.heads.append(self.cur)
        if tag == "button" or (tag == "a" and re.search(r"\b(btn|button|cta)\b", a.get("class", ""))):
            self.buttons.append({"text": "", "svg": ""})
        if tag == "path" and self.inside("button", "a") and self.buttons:
            self.buttons[-1]["svg"] += a.get("d", "") + "|"

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID:
            self.handle_endtag(tag)

    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                del self.stack[i:]; break
        if tag in ("h1", "h2", "h3"):
            self.cur = None
        if tag in ("p", "li", "h1", "h2", "h3", "h4", "div", "section", "td", "button", "a", "br"):
            self.blocks.append("\n")

    def inside(self, *tags):
        return any(t in tags for t, _ in self.stack)

    def handle_data(self, d):
        if self.inside("style"):
            self.css.append(d); return
        if self.inside("script", "template", "noscript"):
            return
        self.text.append(d); self.blocks.append(d)
        if self.cur is not None:
            self.cur["text"] += d
            if self.inside("em", "i"):
                self.cur["em"] += d
        if self.buttons and any(t == "button" or t == "a" and re.search(r"\b(btn|button|cta)\b", a.get("class", "")) for t, a in self.stack):
            self.buttons[-1]["text"] += d


ICONS = {"Font Awesome": r"\bfa-|\bfas\b", "Material": r"material-(icons|symbols)", "Phosphor": r"\bph-|\bph\b", "Lucide": r"\blucide", "Bootstrap Icons": r"\bbi-", "Remix": r"\bri-", "Tabler": r"\bti-", "Heroicons": r"heroicon"}


def rgb(s):
    m = re.fullmatch(r"#([0-9a-f]{3}|[0-9a-f]{6})", s.strip(), re.I)
    if m:
        h = m.group(1); h = "".join(c * 2 for c in h) if len(h) == 3 else h
        return [int(h[i:i + 2], 16) for i in (0, 2, 4)]
    m = re.match(r"rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)", s)
    return [int(x) for x in m.groups()] if m else None


def cream(c):
    r, g, b = c
    return min(c) > 205 and r >= g > b and 8 <= r - b <= 50


def library():
    """Names in the studio library: kind, and whether the house rules ban the look."""
    f, kind, out = Path(__file__).resolve().parent.parent / "assets" / "studio" / "catalog.js", None, {}
    if not f.is_file():
        return out
    for line in f.read_text(encoding="utf-8").splitlines():
        m = re.match(r"\s*C(?:\.(\w+)|\['(\w+)'\]) = \[", line)
        kind = (m.group(1) or m.group(2)) if m else kind
        if not kind:
            continue
        for part in re.split(r"(?=bg\(')", line):
            for n in re.findall(r"(?:\[|bg\()'([a-z0-9]+(?:-[a-z0-9]+)*)', '[A-Z\d]", part):
                out[n] = (kind, bool(re.search(r"'ask[ \w]*'\s*[\])][\s,\])]*$", part)))
    return out


def used(html, js):
    lib = library()
    names = [n for a in re.findall(r'data-studio="([^"]+)"', html) for n in a.split()] + re.findall(r"Studio\.apply\([^,]+,\s*['\"]([\w-]+)", js)
    for n in dict.fromkeys(names):
        if lib and n not in lib and n != "crystal-ball":
            say("FAIL", "Library item", f"“{n}” is not in the studio library")
        elif lib.get(n, (0, 0))[1] and n not in allowed:
            say("FAIL", "Library item", f"“{n}” has a look the house rules ban; keep it only if the client picked it, then add --allow {n}")
    kinds = [lib[n][0] for n in names if n in lib]
    for k, most, why in (("background", 1, "one moving background a page is enough"), ("3d", 1, "each 3D scene costs a phone dearly"), ("text", 2, "text effects next to each other cancel out")):
        if kinds.count(k) > most:
            say("LOOK", "Too much motion", f"{kinds.count(k)} {k} items; {why}")
    if len(set(names)) > 7:
        say("LOOK", "Too much motion", f"{len(set(names))} library items on one page")


def links(site, pages):
    """Internal links, titles and menus across a site."""
    raw = {f.resolve(): f.read_text(encoding="utf-8") for f in pages}
    ids = {f: set(re.findall(r'\sid=["\']([^"\']+)', h)) for f, h in raw.items()}
    for f, h in raw.items():
        where[0] = f.name + ": " if len(pages) > 1 else ""
        for href in dict.fromkeys(re.findall(r'<a\b[^>]*?\shref=["\']([^"\']*)', h)):
            if re.match(r"[a-z][a-z0-9+.-]*:|//", href, re.I) or "[[" in href:
                continue
            path, _, frag = href.partition("#"); path = path.split("?")[0]
            t = f if not path else (f.parent / path).resolve(); t = t / "index.html" if t.is_dir() else t
            if not href or href == "#":
                say("FAIL", "Dead link", "a link goes nowhere")
            elif not t.exists():
                say("FAIL", "Dead link", f"{href} does not exist")
            elif frag and t in ids and frag not in ids[t]:
                say("FAIL", "Dead link", f"{href} has no such part")
    where[0] = ""
    if len(pages) < 2:
        return
    titles, navs = {}, {}
    for f, h in raw.items():
        t = re.search(r"<title>(.*?)</title>", h, re.S); titles.setdefault(t.group(1).strip() if t else "", []).append(f.name)
        n = re.search(r"<header.*?</header>", h, re.S)
        if n:
            navs.setdefault(re.sub(r'\s?aria-current="[^"]*"|\s+', "", n.group(0)), []).append(f.name)
            if f.name != "index.html" and f'href="{f.name}"' in n.group(0) and "aria-current" not in n.group(0):
                say("FAIL", "Current page", f"{f.name} is not marked in its own menu")
        else:
            say("LOOK", "Same menu everywhere", f"{f.name} has no header")
    for t, fs in titles.items():
        if len(fs) > 1:
            say("FAIL", "Page titles", f"{', '.join(fs)} share the title “{t[:50]}”")
    if len(navs) > 1:
        say("FAIL", "Same menu everywhere", "headers differ: " + " / ".join(v[0] for v in navs.values()) + "; run new_site.py --sync")


LIBRARY = re.compile(r"\s*/\* (?:studio\.css|(?:core|text|motion|components|micro|backgrounds|smooth)\.js|Built from scene3d)")


def source(path):
    html = re.sub(r"data:[\w/+.-]+;base64,[A-Za-z0-9+/=]+", "data:,", path.read_text(encoding="utf-8"))  # packed files are not wording
    # the studio library's own code holds every look; only what the page uses is judged
    html = re.sub(r"(<(style|script)[^>]*>)(.*?)(</\2>)", lambda m: m.group(1) + m.group(4) if LIBRARY.match(m.group(3)) else m.group(0), html, flags=re.S)
    p = Page(); p.feed(html)
    css, js = "\n".join(p.css), "\n".join(re.findall(r"<script[^>]*>(.*?)</script>", html, re.S))
    for href in p.links:
        f = path.parent / href.split("?")[0]
        if href.endswith(".css") and not re.match(r"https?:|//", href) and f.is_file():
            sheet = f.read_text(encoding="utf-8")
            css += "\n@media (prefers-reduced-motion: reduce) {}" if LIBRARY.match(sheet) else "\n" + sheet
    for src in re.findall(r'<script[^>]*\ssrc=["\']([^"\']+)', html):
        f = path.parent / src.split("?")[0]
        if not re.match(r"https?:|//", src) and f.is_file():
            code = f.read_text(encoding="utf-8")
            js += "" if LIBRARY.match(code) else "\n" + code
    gaps = re.findall(r"\[\[(.*?)\]\]", re.sub(r"<script.*?</script>", "", html, flags=re.S))
    if gaps:
        say("FAIL", "Unwritten copy", "still in brackets: " + ", ".join(dict.fromkeys(gaps))[:160])
    used(html, js)
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    text = " ".join(p.text); blocks = "".join(p.blocks)

    # 1 arrows
    arrows = [b["text"].strip() for b in p.buttons if re.search(r"[→➔➜➝↗›»⟶]", b["text"]) or re.search(r"l5 5-5 5|m12 5 7 7-7 7|M5 12h14|arrow", b["svg"], re.I)]
    if len(arrows) > 1:
        kinds = len(set(arrows))
        say("FAIL" if kinds > 1 else "LOOK", "Arrow on every button", f"{len(arrows)} buttons carry an arrow; keep it for the main action: {', '.join(sorted(set(a[:24] for a in arrows)))}")
    # 2 dots
    dots = re.findall(r".{0,18}\s[·•∙・⋅]\s.{0,18}", blocks)
    if dots:
        say("FAIL", "Little dots between words", f"{len(dots)} found, first: “{dots[0].strip()}”")
    # 5 italic word
    for h in p.heads:
        t, e = h["text"].strip(), h["em"].strip()
        if h["tag"] in ("h1", "h2") and e and e != t:
            say("FAIL", "One italic word in headline", f"“{e}” in “{t[:50]}”")
    # 6 sparkles
    if re.search(r"[✨✦✧⟡❇]", html) or re.search(r"(lucide|ph|fa|icon)[-\w]*spark|#spark|auto_awesome", html, re.I):
        say("FAIL", "Sparkle icons", "a sparkle character or icon is in the page")
    # 8, 16 words
    for w in ("quiet", "quietly", "real", "really"):
        hits = re.findall(rf".{{0,24}}\b{w}\b.{{0,24}}", text, re.I)
        if hits:
            level = "LOOK" if re.search(rf"\breal estate\b", " ".join(hits), re.I) else "FAIL"
            say(level, f"The word “{w}”", f"“{' '.join(hits[0].split())}”")
    # writing.md: phrasing that fits any business
    LAZY = r"seamless(?:ly)?|effortless(?:ly)?|elevat(?:e|ed|es|ing)|unlock(?:s|ing)?|unleash(?:es)?|empower(?:s|ing)?|supercharg(?:e|ed|es)|cutting-edge|state-of-the-art|world-class|best-in-class|next-level|game-chang(?:er|ing)|revolutionary|transformative|holistic|robust|bespoke|curated|nestled|unparalleled|reimagin(?:e|ed|ing)|delve|tapestry|testament to"
    PRAISE = r"honest(?:ly)?|thoughtful(?:ly)?|genuine(?:ly)?|truly|simply|carefully|intentional(?:ly)?|passionate(?:ly)?"
    STOCK = r"whether you(?:'|’)re|say goodbye to|look no further|ready to (?:transform|elevate|get started)|at your fingertips|one-stop shop|in today(?:'|’)s (?:fast|digital|busy)|trusted by (?:teams|thousands|millions|leading)|join thousands|in just a few clicks|(?:it(?:'|’)s )?not just an? [^.,]{2,40}[,.;] ?it(?:'|’)s|everything you need|made simple|the future of|imagine a world|where \w+ meets \w+"
    find = lambda rx: list(dict.fromkeys(m.group(0).lower() for m in re.finditer(rf"\b(?:{rx})", text, re.I)))
    lazy, praise, stock = find(LAZY + r")\b(?:"), find(PRAISE + r")\b(?:"), find(STOCK)
    if stock:
        say("FAIL", "Stock phrases", "; ".join(stock[:5]))
    if lazy:
        say("FAIL" if len(lazy) > 2 else "LOOK", "Empty words", ", ".join(lazy[:7]) + ": say the fact instead, unless it is literally true for the trade")
    if len(praise) > 1:
        say("LOOK", "Praising ourselves", ", ".join(praise[:6]) + ": show it with a fact")
    halves = [h["text"].strip() for h in p.heads if re.fullmatch(r"\s*[^.!?]{3,32}\.\s+[^.!?]{3,32}\.?\s*", h["text"])]
    if len(halves) > 1:
        say("LOOK", "Headings in two halves", "; ".join(halves[:3]))
    contrast = re.findall(r"\brather than\b|\binstead of\b|,\s+not\s+(?:an?\s+|the\s+)?\w+[.\n]", blocks, re.I)
    if len(contrast) > 3:
        say("LOOK", "Contrast phrases", f"{len(contrast)} of “X, not Y”, “rather than” or “instead of”; two on a page is plenty")
    denial = re.findall(r"\bno [\w-]+(?: [\w-]+)?, no [\w-]+", text, re.I)
    if denial:
        say("LOOK", "Denials in a row", "; ".join(denial[:2]))
    # commands a visitor sees
    generic = [b["text"].strip() for b in p.buttons if re.fullmatch(r"\s*(submit|click here|learn more|read more|ok|get started|discover more)\s*", b["text"], re.I)]
    if generic:
        say("LOOK", "Vague button", ", ".join(sorted(set(generic))) + ": name what happens next")
    # 9 numbered sections
    nums = [m for m in re.findall(r"(?m)^\s*(0\d)\s*(?:[./)—-]|$)", blocks)]
    if len(nums) >= 2:
        say("FAIL", "Numbered sections", "found " + ", ".join(nums[:5]))
    # 12 font
    if re.search(r"Instrument[ +-]?Serif", html + css, re.I):
        say("FAIL", "Instrument Serif", "choose another serif from references/type.md")
    # 10, 11 glow and pulse
    if re.search(r"@keyframes\s+(pulse|ping|blink)", css) or "animate-ping" in html or "animate-pulse" in html:
        say("LOOK", "Pulsing dots", "a pulse animation exists; status dots should sit still")
    big = [m for m in re.findall(r"(?<!-)\bfilter:\s*[^;}]*blur\((\d+)px", css) if int(m) >= 40]
    if big or re.search(r"blur-(3xl|2xl)", html):
        say("FAIL", "Blurry glow", "a large decorative blur is used")
    # gradients
    g = re.findall(r"(?:linear|radial|conic)-gradient", css) + re.findall(r"\bbg-gradient-to-\w+", html) + re.findall(r"<(?:linear|radial)Gradient", html)
    if g:
        say("FAIL", "No gradients", f"{len(g)} in the styles")
    glow = [m.strip() for m in re.findall(r"box-shadow:\s*([^;}]+)", css) if re.search(r"(?:^|,)\s*0(?:px)?\s+0(?:px)?\s+(?:1[2-9]|[2-9]\d|\d{3})px", m) and "inset" not in m]
    if glow:
        say("FAIL", "Blurry glow", "a shadow with no offset is a glow: " + glow[0][:60])
    hard = [m.strip() for m in re.findall(r"box-shadow:\s*([^;}]+)", css) if re.search(r"(?:^|,)\s*-?[3-9]\d?px\s+-?[3-9]\d?px\s+0(?:px)?\s", m + " ")]
    if hard:
        say("LOOK", "Hard offset shadow", hard[0][:60] + ": only when the whole look is built on it")
    if re.search(r"box-shadow:[^;}]*inset\s+-?[2-9]px\s+0(?:px)?\s+0(?:px)?\s", css):
        say("FAIL", "Coloured left border", "drawn with an inset shadow")
    tight = [float(v) for v in re.findall(r"letter-spacing:\s*(-0?\.\d+)em", css) if float(v) < -.05]
    if tight:
        say("LOOK", "Letter spacing", f"{min(tight)}em is tighter than letters can take; -0.04em is the floor")
    # 13 coloured left border
    for m in re.findall(r"border-(?:left|inline-start)(?:-width)?:\s*([^;}]+)", css):
        w = re.search(r"(\d+)px", m)
        if w and 2 <= int(w.group(1)) <= 12:
            say("FAIL", "Coloured left border", m.strip())
    if re.search(r"\bborder-l-[248]\b", html):
        say("FAIL", "Coloured left border", "border-l utility")
    # 19 fade on scroll
    if re.search(r"(reveal|fade|in-?view|aos|scroll)[^{}]*\{[^}]*opacity:\s*0(?![.\d])", css, re.I) or "data-aos=\"fade" in html:
        say("FAIL", "Section fading on scroll", "use the mask reveal in interactions.css, which never hides content with opacity")
    # 20 dither
    if re.search(r"dither|bayer", html + css, re.I):
        say("FAIL", "Dithering", "remove it")
    # 18 two-word sentences
    flat = re.sub(r"[ \t]+", " ", blocks)
    shorts = re.findall(r"(?:(?<=[.!?] )|(?<=\n)|^)([A-Z][\w’']+ [\w’']+[.!])(?=\s|$)", flat)
    if shorts:
        say("FAIL" if len(shorts) > 1 else "LOOK", "Two-word sentences", ", ".join(shorts[:5]))
    # 17 figures
    stats = re.findall(r"\b\d[\d,.]*\s?(?:%|\+|x\b|k\b|M\b|million|lakh|crore|customers|clients|users|reviews|projects|years)", flat, re.I)
    if stats:
        say("LOOK", "Made-up stats", "confirm each with the client or a source: " + ", ".join(sorted(set(s.strip() for s in stats)))[:200])
    if re.search(r"lorem ipsum|john doe|jane doe|acme\b|example\.com|\+?1?[ -]?555[ -]", text, re.I):
        say("FAIL", "Placeholder names", "placeholder text is still in the page")
    if re.search(r"—", text):
        say("LOOK", "Long dashes", f"{text.count('—')} in the copy; a full stop or comma usually reads better")
    # dates
    iso = re.findall(r"\b\d{4}-\d\d-\d\d\b|\b\d\d?/\d\d?/\d{2,4}\b", flat)
    if iso:
        say("FAIL", "Human dates", "write " + iso[0] + " the way a person says it")
    # icons
    if len(p.icons) > 1:
        say("FAIL", "One icon set", " and ".join(sorted(p.icons)))
    if re.search("[\U0001F300-\U0001FAFF]", text):
        say("FAIL", "One icon set", "emoji are used as icons")
    # basics
    tags = [t for t, _ in p.raw_attrs]
    if tags.count("h1") != 1:
        say("FAIL", "One h1", f"{tags.count('h1')} found")
    if not any(t == "meta" and a.get("name") == "description" and a.get("content") for t, a in p.raw_attrs):
        say("LOOK", "Page description", "no meta description; search results and shared links use it")
    levels = [int(t[1]) for t, _ in p.raw_attrs if re.fullmatch(r"h[1-6]", t)]
    if any(b - a > 1 for a, b in zip(levels, levels[1:])):
        say("LOOK", "Heading order", "a level is skipped: " + " ".join(f"h{n}" for n in levels[:12]))
    if any(t == "meta" and a.get("name") == "viewport" and re.search(r"user-scalable\s*=\s*no|maximum-scale\s*=\s*1(?!\d)", a.get("content", "")) for t, a in p.raw_attrs):
        say("FAIL", "Zoom is blocked", "remove user-scalable=no and maximum-scale from the viewport tag")
    if re.search(r"outline:\s*(?:none|0)\b", css) and ":focus-visible" not in css:
        say("FAIL", "Visible focus", "the outline is removed and nothing replaces it")
    if re.search(r"onpaste\s*=\s*[\"'][^\"']*(?:return false|preventDefault)|addEventListener\(\s*[\"']paste[\"'][^;]{0,80}preventDefault\(\)\s*\)", html + js):
        say("FAIL", "Pasting is blocked", "people paste passwords and codes; let them")
    lazyform = []
    for t, a in p.raw_attrs:
        what = " ".join(str(a.get(k) or "") for k in ("name", "id", "placeholder")).lower()
        if t == "input" and a.get("type", "text") in ("text", "") and re.search(r"\be-?mail|phone|mobile", what):
            lazyform.append(f"{a.get('name') or a.get('id')} should be type={'email' if 'mail' in what else 'tel'}")
        elif t == "input" and a.get("type", "text") in ("text", "email", "tel", "password") and re.search(r"\be-?mail|phone|mobile|\bname\b|address|pin ?code|postcode|password", what) and not a.get("autocomplete"):
            lazyform.append(f"{a.get('name') or a.get('id')} has no autocomplete")
    if lazyform:
        say("LOOK", "Easy forms", "; ".join(lazyform[:4]))
    if re.search(r"(?<!min-)(?<!max-)height:\s*100vh", css) and "dvh" not in css:
        say("LOOK", "Phone height", "100vh hides behind the phone's address bar; add 100dvh or svh after it")
    if any(t == "img" and "alt" not in a for t, a in p.raw_attrs):
        say("FAIL", "Picture descriptions", "an img has no alt")
    if not any(t == "link" and "icon" in a.get("rel", "") for t, a in p.raw_attrs):
        say("FAIL", "App icon", "no icon linked")
    if not any(t == "html" and a.get("lang") for t, a in p.raw_attrs):
        say("FAIL", "Page language", "html has no lang")
    if re.search(r"animation|transition|requestAnimationFrame", css + js) and "prefers-reduced-motion" not in css + js:
        say("FAIL", "Reduced motion", "motion has no prefers-reduced-motion rule")
    if re.search(r"text-overflow:\s*ellipsis|\btruncate\b", css + html):
        say("LOOK", "Names wrap", "something is cut with an ellipsis; people’s names and product names should wrap")


PROBE = r"""() => {
  const out = {}, vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const q = s => [...document.querySelectorAll(s)].filter(vis), W = innerWidth;
  const name = e => (e.innerText || e.getAttribute('aria-label') || e.className || e.tagName).toString().trim().replace(/\s+/g, ' ').slice(0, 40);
  const allow = e => e.closest('[data-allow]');
  out.overflow = document.documentElement.scrollWidth - W;
  out.wide = out.overflow > 0 ? q('body *').filter(e => e.getBoundingClientRect().right > W + 1 && getComputedStyle(e).position !== 'fixed').slice(0, 4).map(name) : [];
  const lines = e => { const r = document.createRange(); r.selectNodeContents(e); const t = [...r.getClientRects()].filter(x => x.width > 2).map(x => Math.round(x.bottom)); let n = 0, last = -1e9; t.sort((a, b) => a - b).forEach(y => { if (y - last > parseFloat(getComputedStyle(e).fontSize) * .5) n++; last = y; }); return n; };
  out.titles = q('h2, h3').map(e => [name(e), lines(e), e.tagName, e.querySelectorAll('br').length]).filter(x => x[1] > 1 + x[3]);
  out.h1 = q('h1').map(e => [name(e), lines(e)]);
  out.small = q('a, button, input, select, textarea, summary, label').filter(e => {
    if (e.tagName === 'LABEL' && !e.querySelector('input')) return false;
    if (e.tagName === 'INPUT' && /radio|checkbox|hidden/.test(e.type)) return false;
    const r = e.getBoundingClientRect(); if (r.right < 0) return false; if (e.parentElement.closest('a, button, label') || e.closest('[aria-hidden=true]')) return false; if (e.tagName === 'A' && getComputedStyle(e).display === 'inline' && e.closest('p, li, dd, figcaption, footer')) return false;
    return r.height < 44 && r.width > 4; }).slice(0, 8).map(e => name(e) + ' ' + Math.round(e.getBoundingClientRect().height) + 'px');
  out.zoom = q('input, select, textarea').filter(e => !/radio|checkbox|range|color/.test(e.type) && parseFloat(getComputedStyle(e).fontSize) < 16).map(name);
  out.centre = q('h1, h2, h3, p, li').filter(e => getComputedStyle(e).textAlign === 'center' && !allow(e) && (e.innerText || '').trim().length > 12).map(name);
  const bgs = q('body, main, section, header, footer, body > div').map(e => getComputedStyle(e).backgroundColor);
  out.bgs = [...new Set(bgs)];
  const cards = q('article, li, div, a, figure').filter(e => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return !allow(e) && r.width > 140 && r.width < W * .6 && r.height > 110 && (parseFloat(s.borderTopWidth) > 0 && parseFloat(s.borderLeftWidth) > 0 || s.boxShadow !== 'none'); });
  out.cardStyles = [...new Set(cards.map(e => { const s = getComputedStyle(e); return s.borderRadius + ' / ' + (s.boxShadow === 'none' ? 'no shadow' : 'shadow') + ' / ' + s.borderTopWidth; }))];
  out.cardCount = cards.length;
  out.radii = [...new Set(q('button, .btn, input, article, figure, img').map(e => getComputedStyle(e).borderRadius))];
  out.trio = q('ul, div, section').filter(g => g.children.length === 3 && [...g.children].every(c => { const r = c.getBoundingClientRect(), i = c.querySelector('svg, i[class], img'), h = c.querySelector('h3, h4, strong, b'); return h && i && i.getBoundingClientRect().width < 90 && Math.abs(r.top - g.children[0].getBoundingClientRect().top) < 4 && r.width > 100; })).length;
  const h1 = document.querySelector('h1');
  if (h1) { const t = h1.getBoundingClientRect().top; out.pill = q('span, div, p, a').filter(e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return !e.closest('header, nav') && r.bottom <= t + 4 && t - r.bottom < 90 && r.height < 48 && r.width < 420 && parseFloat(s.borderTopLeftRadius) >= r.height / 2 - 1 && (e.innerText || '').trim(); }).map(name); }
  out.eyebrows = q('p, span, div').filter(e => { const n = e.nextElementSibling, s = getComputedStyle(e); return n && /^H[1-3]$/.test(n.tagName) && (e.innerText || '').trim().length < 40 && parseFloat(s.fontSize) <= 15; }).map(name);
  out.crops = q('ul, ol, div, section').filter(g => { const k = [...g.children], im = k.map(c => c.matches('img') ? c : c.querySelector('img')).filter(Boolean); if (k.length < 3 || im.length !== k.length || allow(g)) return false; const a = im.map(i => { const r = i.getBoundingClientRect(); return r.width / r.height; }); return Math.max(...a) / Math.min(...a) > 1.04; }).map(name);
  out.nolabel = [...document.querySelectorAll('input, select, textarea')].filter(e => vis(e) && !/hidden|submit|button/.test(e.type) && !e.labels?.length && !e.getAttribute('aria-label') && !e.getAttribute('aria-labelledby') && !e.title).map(e => e.name || e.id || e.type).slice(0, 5);
  out.noname = q('a, button').filter(e => !(e.innerText || '').trim() && !e.getAttribute('aria-label') && !e.getAttribute('aria-labelledby') && !e.title && !e.querySelector('img[alt]:not([alt=""]), svg title, [aria-label]')).map(e => (e.className || e.tagName).toString().slice(0, 30)).slice(0, 5);
  out.long = q('p, li, dd').filter(e => { const s = getComputedStyle(e), t = (e.innerText || '').trim(); if (t.length < 130 || e.children.length > 6) return false; const c = document.createElement('canvas').getContext('2d'); c.font = s.fontWeight + ' ' + s.fontSize + ' ' + s.fontFamily; return e.clientWidth / (c.measureText(t).width / t.length) > 88; }).map(name).slice(0, 4);
  out.tiny = q('p, a, li, span, label, small, td, th, dd, dt, button, figcaption').filter(e => parseFloat(getComputedStyle(e).fontSize) < 12 && !e.closest('[aria-hidden=true], [role=img]') && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())).map(e => name(e) + ' ' + parseFloat(getComputedStyle(e).fontSize) + 'px').slice(0, 5);
  out.stats = q('ul, ol, dl, div, section').filter(g => g.children.length >= 3 && g.children.length <= 5 && !allow(g) && [...g.children].every(c => { const t = (c.innerText || '').trim(), f = c.querySelector('*'); return t.length < 60 && /^[₹$€£]?\d[\d.,]*\s?(%|\+|x|k|m)*\s*\n/i.test(t) && f && parseFloat(getComputedStyle(f).fontSize) >= 26; })).map(name).slice(0, 2);
  const split = [...document.querySelectorAll('main > section, main > div > section, body > section')].filter(vis).map(s => { const m = [...s.querySelectorAll('img, video, canvas, figure')].filter(i => { const r = i.getBoundingClientRect(); return r.width > W * .28 && r.width < W * .66 && r.height > 180; }), t = [...s.querySelectorAll('h2, h3')].find(vis); if (m.length !== 1 && !(m.length === 2 && m[0].contains(m[1])) || !t) return 0; const a = m[0].getBoundingClientRect(), b = t.getBoundingClientRect(); return Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top) && (b.right <= a.left + 4 || a.right <= b.left + 4) ? 1 : 0; });
  let run = 0; out.splits = 0; split.forEach(v => { run = v ? run + 1 : 0; out.splits = Math.max(out.splits, run); }); out.sections = split.length;
  out.shift = [...document.images].filter(i => vis(i) && !(i.getAttribute('width') && i.getAttribute('height')) && getComputedStyle(i).aspectRatio.startsWith('auto') && getComputedStyle(i).position !== 'absolute' && !/%|px/.test(i.style.height) && !i.closest('[data-studio]')).map(i => (i.getAttribute('src') || '').slice(-40)).slice(0, 5);
  out.eager = [...document.images].filter(i => i.loading !== 'lazy' && i.getBoundingClientRect().top + scrollY > innerHeight * 1.6 && !/^data:/.test(i.getAttribute('src') || '')).length;
  out.broken = [...document.images].filter(i => i.complete && !i.naturalWidth && i.getAttribute('src')).map(i => i.getAttribute('src').slice(0, 60));
  const lum = c => { const a = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * a[0] + .7152 * a[1] + .0722 * a[2]; };
  const parse = s => { const m = s.match(/[\d.]+/g); return m ? m.map(Number) : [0, 0, 0, 0]; };
  out.contrast = q('p, a, li, h1, h2, h3, h4, span, button, label, dt, dd, figcaption, small').filter(e => !e.closest('.hop, .u-rubber-segment, .k-pill, [aria-hidden=true]') && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())).map(e => {
    const s = getComputedStyle(e), f = parse(s.color); let n = e, bg = null;
    while (n && n !== document) { const c = getComputedStyle(n), b = parse(c.backgroundColor); if (c.backgroundImage !== 'none' || c.position === 'absolute' && !(b[3] === undefined || b[3] > .98)) return null; if (b[3] === undefined || b[3] > .98) { bg = b; break; } n = n.parentElement; }
    if (f[3] !== undefined && f[3] < 1) return null; bg = bg || [255, 255, 255];
    const a = lum(f), b = lum(bg), r = (Math.max(a, b) + .05) / (Math.min(a, b) + .05), px = parseFloat(s.fontSize), big = px >= 24 || px >= 18.7 && +s.fontWeight >= 700;
    return r < (big ? 3 : 4.5) ? name(e) + ' ' + r.toFixed(1) + ':1' : null; }).filter(Boolean).slice(0, 6);
  return out;
}"""


OVER = r"""() => {
  const pics = [...document.querySelectorAll('img, canvas, video, picture')].filter(e => e.offsetWidth > 60);
  const seen = p => { let { left, right, top, bottom } = p.getBoundingClientRect(); for (let a = p.parentElement; a && a !== document.body; a = a.parentElement) if (getComputedStyle(a).overflow !== 'visible') { const b = a.getBoundingClientRect(); left = Math.max(left, b.left); right = Math.min(right, b.right); top = Math.max(top, b.top); bottom = Math.min(bottom, b.bottom); } return { left, right, top, bottom }; };
  let n = 0; const out = [];
  document.querySelectorAll('h1, h2, h3, p, a, span, li, button, figcaption').forEach(e => {
    if (e.closest('[data-allow], [aria-hidden=true]') || ![...e.childNodes].some(c => c.nodeType === 3 && c.data.trim())) return;
    const range = document.createRange(); range.selectNodeContents(e); const r = range.getBoundingClientRect();
    if (r.width < 10 || !pics.some(p => { const b = seen(p); return !p.contains(e) && Math.min(b.right, r.right) - Math.max(b.left, r.left) > 8 && Math.min(b.bottom, r.bottom) - Math.max(b.top, r.top) > 8; })) return;
    const s = getComputedStyle(e); e.setAttribute('data-over', ++n);
    if (!(e.innerText || '').trim()) return;
    out.push({ n, text: (e.innerText || '').trim().slice(0, 30), color: s.color, big: parseFloat(s.fontSize) >= 24 });
  });
  return out; }"""


def over_pictures(pg, label):
    """Text on a photo: hide the text, look at the pixels behind it, compare."""
    try:
        from PIL import Image
    except ImportError:
        say("LOOK", "Text over pictures", "not measured (Pillow missing); check it by eye"); return
    import io
    W = pg.viewport_size
    lum = lambda c: sum(k * (v / 12.92 if v <= .03928 else ((v + .055) / 1.055) ** 2.4) for k, v in zip((.2126, .7152, .0722), (x / 255 for x in c)))
    for t in pg.evaluate(OVER)[:14]:
        el = pg.locator(f'[data-over="{t["n"]}"]')
        try:
            el.evaluate("e => e.scrollIntoView({ block: 'center', behavior: 'instant' })"); pg.wait_for_timeout(120)
            if el.evaluate("""e => { const r = e.getBoundingClientRect(); return [.05, .5, .95].some(k => { let n = document.elementFromPoint(r.x + r.width / 2, r.y + r.height * k);
                while (n && n !== document.body) { if (!n.contains(e) && /sticky|fixed/.test(getComputedStyle(n).position)) return true; n = n.parentElement; } return false; }); }"""):
                continue  # passing under a sticky panel, not set on a picture
            b = el.bounding_box(); el.evaluate("e => { e.style.setProperty('color', 'transparent', 'important'); e.style.transition = 'none'; }")
            x, y = max(0, b["x"]), max(0, b["y"]); w, h = min(b["x"] + b["width"], W["width"]) - x, min(b["y"] + b["height"], W["height"]) - y
            if w < 4 or h < 4:
                continue
            im = Image.open(io.BytesIO(pg.screenshot(clip={"x": x, "y": y, "width": w, "height": h}))).convert("RGB").resize((40, 20))
        except Exception:
            continue
        finally:
            el.evaluate("e => e.style.removeProperty('color')")
        f = lum(rgb(t["color"]) or [0, 0, 0]); need = 3 if t["big"] else 4.5
        raw = im.tobytes(); px = [raw[i:i + 3] for i in range(0, len(raw), 3)]; bad = sum((max(f, g) + .05) / (min(f, g) + .05) < need for g in map(lum, px)) / len(px)
        if bad > .08:
            say("FAIL" if bad > .3 else "LOOK", "Text over pictures", f"“{t['text']}” is hard to read over {bad:.0%} of its area on {label}")


stretch = [False]


def long_text(pg, label):
    """Every short text a third longer, the way German or a long name would be."""
    n = pg.evaluate("""() => { let n = 0; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), l = [];
      while (w.nextNode()) l.push(w.currentNode);
      l.forEach(t => { const s = t.data.trim(), p = t.parentElement; if (s.length < 3 || !/[a-z]/i.test(s) || !p || p.closest('script, style, [aria-hidden=true], svg, [data-studio]') || !p.getClientRects().length) return; const x = s.split(' '); t.data = t.data.replace(/\\s*$/, '') + ' ' + x.slice(-Math.max(1, Math.ceil(x.length / 3))).join(' ') + ' '; n++; }); return n; }""")
    pg.wait_for_timeout(500)
    bad = pg.evaluate("""() => { const W = innerWidth, vis = e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden', nm = e => (e.innerText || '').trim().slice(0, 36); const cut = [...document.querySelectorAll('a, button, h1, h2, h3, p, li, label, td, th, dt, dd, figcaption')].filter(e => vis(e) && !e.closest('[aria-hidden=true], [data-studio], .skip') && e.scrollWidth > e.clientWidth + 3 && getComputedStyle(e).overflowX !== 'visible').map(nm);
      return { over: document.documentElement.scrollWidth - W, cut: [...new Set(cut)].slice(0, 4) }; }""")
    if bad["over"] > 0:
        say("FAIL", f"Longer text ({label})", f"with words a third longer the page is {bad['over']} px too wide")
    if bad["cut"]:
        say("LOOK", f"Longer text ({label})", "cut off when longer: " + "; ".join(bad["cut"]))


def weigh(files):
    from urllib.parse import unquote, urlparse
    sizes = {}
    for u in set(files):
        if u.startswith("file:"):
            f = Path(unquote(urlparse(u).path))
            if f.is_file():
                sizes[f] = f.stat().st_size
    pics = [(s, f) for f, s in sizes.items() if f.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif")]
    fonts = [f for f in sizes if f.suffix in (".woff2", ".woff", ".ttf", ".otf")]
    for s, f in sorted(pics, reverse=True)[:3]:
        if s > 350 * 1024:
            say("FAIL" if s > 900 * 1024 else "LOOK", "Heavy picture", f"{f.name} is {s // 1024} KB; aim for under 350")
    total = sum(sizes.values())
    if total > 3000 * 1024:
        say("LOOK", "Heavy page", f"{total / 1048576:.1f} MB before compression")
    if len(fonts) > 6:
        say("LOOK", "Heavy page", f"{len(fonts)} font files; four is usually enough")


TURNED = """() => { const H = innerHeight; let n = 0; document.querySelectorAll('body *').forEach(e => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); if (/fixed|sticky/.test(s.position) && s.visibility !== 'hidden' && s.pointerEvents !== 'none' && r.width > innerWidth * .6 && r.height < H * .9 && r.bottom > 0 && r.top < H && (r.top <= 2 || r.bottom >= H - 2)) n += r.height; });
  return { over: document.documentElement.scrollWidth - innerWidth, bars: n / H }; }"""


def extra(b, path, shots):
    """The phone turned sideways, and the dark theme when the page has one."""
    ctx = b.new_context(viewport={"width": 844, "height": 390}, has_touch=True); pg = ctx.new_page(); pg.goto(path.resolve().as_uri()); pg.wait_for_timeout(700)
    pg.evaluate("scrollTo(0, 900)"); pg.wait_for_timeout(500); r = pg.evaluate(TURNED)
    if r["over"] > 0:
        say("FAIL", "Sideways scroll (phone turned)", f"{r['over']} px")
    if r["bars"] > .36:
        say("LOOK", "Phone turned", f"fixed bars take {r['bars']:.0%} of the height")
    dark = pg.evaluate("() => { const f = rs => [...rs].some(r => /prefers-color-scheme:\\s*dark/.test(r.conditionText || '') || r.cssRules && f(r.cssRules)); return [...document.styleSheets].some(s => { try { return f(s.cssRules); } catch (e) { return false; } }); }"); ctx.close()
    if not dark:
        return
    for label, w, h in (("phone", 390, 844), ("desktop", 1440, 900)):
        ctx = b.new_context(viewport={"width": w, "height": h}, color_scheme="dark"); pg = ctx.new_page(); pg.goto(path.resolve().as_uri()); pg.wait_for_timeout(700); y, end = 0, pg.evaluate("document.documentElement.scrollHeight")
        while y < end:
            pg.evaluate(f"scrollTo(0,{y})"); pg.wait_for_timeout(180); y += int(h * .7)
        pg.wait_for_timeout(900); r = pg.evaluate(PROBE)
        if r["contrast"]:
            say("FAIL", f"Contrast (dark theme, {label})", "; ".join(r["contrast"]))
        over_pictures(pg, "the dark theme")
        if shots:
            pg.evaluate("scrollTo(0,0)"); pg.wait_for_timeout(400); pg.screenshot(path=str(shots / f"{label}-dark.png"), full_page=True)
        ctx.close()


def browser(path, shots):
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        print("Playwright is not installed: layout was not checked. pip install playwright, or look at the page yourself at 390 and 1440 px.\n"); return
    with sync_playwright() as pw:
        b, gl = None, ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--allow-file-access-from-files"]
        for opt in ({}, {"channel": "chrome"}, {"executable_path": "/usr/bin/google-chrome"}, {"executable_path": "/usr/bin/chromium"}):
            try:
                b = pw.chromium.launch(args=gl, **opt); break
            except Exception:
                continue
        if not b:
            print("No browser found: layout was not checked.\n"); return
        for label, w, h, mobile in (("phone", 390, 844, True), ("desktop", 1440, 900, False)):
            ctx = b.new_context(viewport={"width": w, "height": h}, is_mobile=mobile, has_touch=mobile)
            pg = ctx.new_page(); errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)[:140]))
            files = []; pg.on("response", lambda r: files.append(r.url) if not r.url.startswith("data:") else None)
            pg.goto(path.resolve().as_uri()); pg.wait_for_timeout(900)
            if shots:
                shots.mkdir(parents=True, exist_ok=True); pg.screenshot(path=str(shots / f"{label}-top.png"))
            first = pg.evaluate("""() => { const see = e => { if (!e) return null; const r = e.getBoundingClientRect(); return r.height && r.top < innerHeight - 8 && r.bottom > 0 && r.top >= 0; };
              const h = document.querySelector('h1'), a = [...document.querySelectorAll('main a[class*=btn], main a[class*=button], main button, main input, main select, .btn, .button, .cta')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.top + scrollY < innerHeight * 2.2; });
              return { h1: see(h), action: a.length ? a.some(see) : null }; }""")
            if first["h1"] is False:
                say("LOOK", f"First screen ({label})", "the headline is not on it")
            if first["action"] is False:
                say("LOOK", f"First screen ({label})", "the main action is below it")
            # walk down the page so everything that waits for scroll has run
            y, end = 0, pg.evaluate("document.documentElement.scrollHeight")
            while y < end:
                pg.evaluate(f"scrollTo(0,{y})"); pg.wait_for_timeout(260); y += int(h * .6)
            pg.wait_for_timeout(2400)
            r = pg.evaluate(PROBE)
            over_pictures(pg, label)
            if mobile:
                pg.set_viewport_size({"width": 320, "height": 640}); pg.wait_for_timeout(350); wide = pg.evaluate("document.documentElement.scrollWidth - innerWidth")
                if wide > 0:
                    say("FAIL", "Sideways scroll (320 px)", f"{wide} px too wide on the smallest phones")
                pg.set_viewport_size({"width": 390, "height": h})
            if stretch[0]:
                long_text(pg, label)
            if not mobile:
                weigh(files)
            pg.evaluate("scrollTo(0,0)"); pg.wait_for_timeout(700)
            if shots:
                pg.screenshot(path=str(shots / f"{label}-full.png"), full_page=True)
            for e in errs:
                say("FAIL", "Script error", e)
            for key, level, rule, tip in (("nolabel", "FAIL", "Field labels", "no label a screen reader can read"), ("noname", "FAIL", "Control names", "nothing says what it does"), ("long", "LOOK", "Line length", "over about 88 characters a line"), ("tiny", "LOOK", "Small text", "under 12 px"), ("stats", "LOOK", "Row of figures", "put each true figure in the sentence it proves"), ("shift", "LOOK", "Page jumps while loading", "pictures without width and height")):
                if r[key]:
                    say(level, rule, tip + ": " + "; ".join(r[key]))
            if not mobile and r["splits"] > 2:
                say("FAIL", "Same layout repeated", f"{r['splits']} sections in a row with words on one side and a picture on the other")
            if not mobile and r["eager"] > 3:
                say("LOOK", "Loading", f"{r['eager']} pictures far down the page load at once; add loading=\"lazy\"")
            if r["overflow"] > 0:
                say("FAIL", f"Sideways scroll ({label})", f"{r['overflow']} px: " + "; ".join(r["wide"]))
            for t in r["titles"]:
                say("FAIL" if label == "desktop" else "LOOK", "One-line titles", f"“{t[0]}” takes {t[1]} lines on {label}")
            for t in r["h1"]:
                if t[1] > 3:
                    say("LOOK", "One-line titles", f"headline takes {t[1]} lines on {label}")
            if mobile and r["small"]:
                say("FAIL", "Touch size (44 px)", "; ".join(r["small"]))
            if mobile and r["zoom"]:
                say("FAIL", "Keyboard safe", "text boxes under 16 px make iPhones zoom in: " + "; ".join(r["zoom"]))
            if len(r["centre"]) > 0:
                say("FAIL" if len(r["centre"]) > 2 else "LOOK", "Left-aligned text", "centred: " + "; ".join(r["centre"][:4]))
            for c in r["bgs"]:
                v = rgb(c)
                if v and "rgba(0, 0, 0, 0)" not in c and cream(v):
                    say("FAIL", "Cream background", c)
            if len(r["cardStyles"]) > 1:
                say("LOOK", "One card style", " vs ".join(r["cardStyles"][:4]))
            if r["cardCount"] > 9:
                say("LOOK", "Everything in a card", f"{r['cardCount']} boxed elements on {label}")
            if r["trio"]:
                say("FAIL", "Three icon cards in a row", f"{r['trio']} group(s)")
            if r.get("pill"):
                say("FAIL", "Pill above the headline", "; ".join(r["pill"][:2]))
            if len(r["eyebrows"]) > 1:
                say("FAIL", "Overused eyebrows", "; ".join(r["eyebrows"][:5]))
            if r["crops"]:
                say("LOOK", "Same crop", f"pictures in one set have different shapes: “{r['crops'][0]}”")
            for i in r["broken"]:
                say("FAIL", "Broken picture", i)
            if r["contrast"]:
                say("FAIL", "Contrast", "; ".join(r["contrast"]))
            ctx.close()
        extra(b, path, shots)
        b.close()


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("page", nargs="+", help="a page, several pages, or a site folder"); ap.add_argument("--shots"); ap.add_argument("--static", action="store_true")
    ap.add_argument("--long", action="store_true", help="also test with every text a third longer")
    ap.add_argument("--allow", default="", help="looks the client picked, by name, with commas")
    a = ap.parse_args(); allowed.update(x.strip().lower() for x in a.allow.split(",") if x.strip())
    stretch[0] = a.long
    pages = [f for p in map(Path, a.page) for f in (sorted(p.glob("*.html")) if p.is_dir() else [p])]
    if not pages or not all(f.is_file() for f in pages):
        sys.exit("no page found at " + ", ".join(a.page))
    for path in pages:
        where[0] = path.name + ": " if len(pages) > 1 else ""
        source(path)
        if not a.static:
            shots = Path(a.shots) if a.shots else None
            browser(path, shots / path.stem if shots and len(pages) > 1 else shots)
    links(pages[0].parent, pages)
    order = {"FAIL": 0, "LOOK": 1}
    for lv, rule, detail in sorted(results, key=lambda r: order[r[0]]):
        print(f"{lv}  {rule}: {detail}")
    fails = sum(r[0] == "FAIL" for r in results)
    print(f"\n{fails} to fix, {len(results) - fails} to look at")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()

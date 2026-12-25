#!/usr/bin/env python3
"""Look something up in the design tables. No network, no installs.

    python3 scripts/look.py "dental clinic" --brief              what matters in this trade, and the look everyone has
    python3 scripts/look.py "sales by month"  --in charts        which chart, and what to use instead
    python3 scripts/look.py "error after submit" --in rules      do and don't, with code
    python3 scripts/look.py "long list slow" --in flutter        advice for one framework
    python3 scripts/look.py "devanagari serif" --in fonts --script devanagari
    python3 scripts/look.py --list                               the tables and frameworks

Tables: trades, looks, pairs, pages, charts, rules, icons, moves, fonts, and one per framework.
Lines marked CLASH hold something this skill bans; use them only when the client picked that look.
Nothing found means nothing found: say so and decide from the brief, don't stretch a weak match.
"""
import argparse, csv, json, math, re, signal, sys
from pathlib import Path

if hasattr(signal, "SIGPIPE"):
    signal.signal(signal.SIGPIPE, signal.SIG_DFL)
DATA = Path(__file__).resolve().parent.parent / "data"
TABLES = ["trades", "looks", "pairs", "pages", "charts", "rules", "icons", "moves", "fonts"]
NICK = {"tailwind": "html-tailwind", "html": "html-tailwind", "next": "nextjs", "nuxt": "nuxtjs", "three": "threejs", "3d": "threejs", "compose": "jetpack-compose", "android": "jetpack-compose",
        "ios": "swiftui", "swift": "swiftui", "rn": "react-native", "qt": "pyside6-qss", "windows": "winui", "uwp": "winui"}
# everyday and Indian trade words, in the words the tables use
SAME = {"dhaba": "restaurant", "chai": "cafe", "dentist": "dental", "doctor": "medical clinic", "hospital": "medical clinic", "chemist": "pharmacy", "vet": "veterinary", "lawyer": "legal", "advocate": "legal", "law": "legal",
        "architect": "architecture", "mechanic": "automotive car", "garage": "automotive car", "resort": "hotel hospitality", "ngo": "charity non-profit", "temple": "religious", "mosque": "religious", "gurdwara": "religious",
        "school": "education", "college": "university", "clothes": "fashion", "coffee": "cafe", "gym": "fitness", "photographer": "photography", "photos": "photography", "florist": "flower", "stylist": "salon", "software": "saas", "bookshop": "book e-commerce", "bookstore": "book e-commerce",
        "colour": "color", "colours": "color", "grey": "gray", "popup": "modal", "menu": "navigation", "month": "time trend", "monthly": "time trend", "year": "time trend", "daily": "time trend",
        "share": "part whole percentage", "slow": "performance", "hindi": "devanagari", "marathi": "devanagari", "urdu": "arabic", "punjabi": "gurmukhi"}
# words that name no trade on their own; they count only when nothing better is there
PALE = set("shop store studio service clinic firm institute agency platform centre center house brand".split())
STOP = set("a an and app at by for from how i in is it my of on or our show the to use website site page with what which business company small new online".split())
CLASH = {"gradients": r"gradient|aurora|mesh", "blurry glow": r"\bglow|\bneon\b", "frosted glass": r"glassmorph|frosted|liquid glass", "cream ground": r"\bcream|\bbeige|\bivory|warm white",
         "purple": r"\bpurple|\bviolet|\bindigo", "pulsing": r"\bpuls(e|ing)", "fading on scroll": r"fade[- ]?(in|up)|reveal on scroll", "pills": r"\bpill", "Instrument Serif": r"instrument serif", "dithering": r"dither"}


def words(s):
    out = []
    for w in re.findall(r"[a-z0-9+#]+|[^\W\d_a-z]+", str(s).lower()):
        if w in STOP:
            continue
        for v in [w] + SAME.get(w, SAME.get(w.rstrip("s"), "")).replace("-", " ").split():
            if not v: continue
            v = re.sub(r"(?<=[a-z]{3})(ies)$", "y", v); v = re.sub(r"(?<=[a-z]{3})(ings?|ed|es|s)$", "", v); out.append(re.sub(r"(?<=[a-z]{3})e$", "", v))
    return out


def table(name):
    f = DATA / f"{name}.csv"
    if not f.is_file():
        f = DATA / "stacks" / f"{NICK.get(name, name)}.csv"
    if not f.is_file():
        sys.exit(f"no table called {name}. Tables: {', '.join(TABLES + stacks())}")
    with open(f, newline="", encoding="utf-8") as h:
        return list(csv.DictReader(h))


def stacks():
    return sorted(p.stem for p in (DATA / "stacks").glob("*.csv"))


def rank(rows, q):
    """BM25. The name counts four times, the search words twice, everything else once."""
    ask = list(dict.fromkeys(words(q))); pale = {w for p in PALE for w in words(p)}; heavy = lambda w: .25 if w in pale and any(x not in pale for x in ask) else 1
    if not ask or not rows:
        return []
    docs = [words(" ".join([r["name"]] * 4 + [r.get("words", "")] * 2 + [v for k, v in r.items() if k not in ("name", "words", "good", "bad", "code", "values", "link", "version")])) for r in rows]
    n, avg = len(docs), sum(map(len, docs)) / len(docs) or 1
    seen = {w: sum(w in set(d) for d in docs) for w in ask}; out = []
    for r, d in zip(rows, docs):
        s = sum(heavy(w) * math.log(1 + (n - seen[w] + .5) / (seen[w] + .5)) * d.count(w) * 2.5 / (d.count(w) + 1.5 * (.25 + .75 * len(d) / avg)) for w in ask if seen[w])
        own = [w for w in ask if heavy(w) == 1 and w in set(words(r["name"] + " " + r.get("words", "")))]
        if s > 0:
            out.append((s, len(own), r))
    out.sort(key=lambda x: (-x[0], x[2]["name"]))
    return out


def clash(r):
    t = " ".join(str(v) for k, v in r.items() if k not in ("mistakes", "dont", "bad", "not_for", "not_when")).lower()
    return [k for k, p in CLASH.items() if re.search(p, t)]


def find(name, q, n=3, script=None):
    rows = table(name)
    if script:
        rows = [r for r in rows if script.lower() in r.get("scripts", "").split()]
    got = rank(rows, q)
    if not got and script and not words(q):
        got = [(1, 1, r) for r in sorted(rows, key=lambda r: int(r["rank"] or 9999))]
    top = got[0][0] if got else 0
    # a match in the body text alone is not a match; the best rows must hold a word in their name or search words
    return [r for s, own, r in got if s >= top * .45 and (own or name in ("rules",) or name in stacks() or NICK.get(name))][:n]


def trade(q):
    if not [w for w in words(q) if w not in {x for p in PALE for x in words(p)}]:
        return None
    got = find("trades", q, 1)
    return got[0] if got else None


def brief(q):
    t = trade(q)
    if not t:
        return print(f"No trade in the table matches \"{q}\". Work from the brief and the competitors' own pages, and say that you did.")
    print(f"TRADE  {t['name']}   (nearest match for \"{q}\")" + "".join(f"\n       also close: {x['name']}" for x in find("trades", q, 3)[1:]) + "\n")
    print(f"What matters here:   {t['needs']}\nCommon mistakes:     {t['mistakes']}")
    print(f"\nWhat everyone in this trade already has. This is the look to leave, not the one to copy:\n  look     {t['usual_look']}\n  colours  {t['usual_colours']} ({t['ground']} ground, {t['primary']} main, {t['accent']} accent)\n  type     {t['usual_type']}\n  page     {t['usual_page']}")
    if t["usual_dashboard"] and not re.match(r"n/?a|none|-$", t["usual_dashboard"], re.I):
        print(f"  figures  {t['usual_dashboard']}")
    if t["rtl"] and t["rtl"] != "full":
        print(f"\nRight-to-left languages: {t['rtl']}. Check mirrored layout by hand.")
    c = clash(t)
    print(f"\nBanned here anyway: {', '.join(c)}." if c else "")
    print("Next: scripts/direct.py deals three ways to leave that look, scripts/system.py turns the chosen colours and type into checked values.")


LABEL = {"needs": "what matters", "dont": "don't", "not_for": "not for", "not_when": "not when", "access": "accessibility", "instead": "always offer", "others": "or", "amount": "how much data",
         "usual_look": "usual look", "usual_colours": "usual colours", "usual_page": "usual page", "good": "code", "bad": "not this"}
HIDE = {"words", "ink", "on_primary", "second", "on_accent", "soft", "muted", "line", "note", "version", "from", "kind", "rtl", "usual_dashboard", "usual_type", "values", "css", "checks"}


def show(r, name, full):
    print(f"\n{r['name']}" + (f"  [{r['weight']}]" if r.get("weight") else ""))
    for k, v in r.items():
        if not v or k in ("name", "weight") or (not full and k in (HIDE - {"kind", "words"} if name == "fonts" else HIDE)):
            continue
        print(f"  {LABEL.get(k, k.replace('_', ' '))}: {v if full or len(v) < 420 else v[:400].rsplit(' ', 1)[0] + ' ... (--full)'}")
    c = clash(r) if name in ("looks", "trades", "moves", "pages", "pairs") else []
    if c:
        print(f"  CLASH: {', '.join(c)}. Only if the client picked it.")


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("q", nargs="?", default=""); a.add_argument("--in", dest="where"); a.add_argument("--brief", action="store_true"); a.add_argument("-n", type=int, default=3)
    a.add_argument("--full", action="store_true"); a.add_argument("--json", action="store_true"); a.add_argument("--script", help="fonts that hold this writing system"); a.add_argument("--list", action="store_true")
    a = a.parse_args()
    if a.list:
        for t in TABLES:
            print(f"{t:8} {len(table(t)):5} rows")
        return print("frameworks: " + ", ".join(stacks()))
    if not a.q and not a.script:
        sys.exit("say what to look up, or use --list")
    if a.brief:
        return brief(a.q)
    where = a.where or ("fonts" if a.script else None)
    hit = False
    for t in ([where] if where else ["trades", "looks", "charts", "rules"]):
        got = find(t, a.q, a.n if where else 2, a.script)
        if a.json:
            print(json.dumps({"table": t, "rows": got}, ensure_ascii=False)); hit = True; continue
        if got:
            hit = True; print(f"\n== {t} ==" if not where else "", end=""); [show(r, t, a.full) for r in got]
    if not hit:
        print(f"Nothing in {where or 'the tables'} matches \"{a.q}\". Try other words; if there is still nothing, decide from the brief and say so.")


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Fetch open-licence fonts as local files, ready to self-host or inline.

    python3 scripts/get_font.py --to site/fonts "darker-grotesque:800" "public-sans:400,600,400i"

Names are Fontsource package names (Google Fonts names in lower case with
hyphens). Writes the .woff2 files, the licence and fonts.css. Needs npm.
Add --subset latin-ext, devanagari, cyrillic ... for other scripts.
"""
import argparse, shutil, subprocess, sys, tarfile, tempfile
from pathlib import Path

ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument("fonts", nargs="+"); ap.add_argument("--to", required=True)
ap.add_argument("--subset", action="append", default=[])
a = ap.parse_args()
to = Path(a.to); to.mkdir(parents=True, exist_ok=True)
subsets = ["latin"] + [s for s in a.subset if s != "latin"]
faces, bad = [], []
for spec in a.fonts:
    name, _, weights = spec.partition(":")
    with tempfile.TemporaryDirectory() as t:
        run = subprocess.run(["npm", "pack", f"@fontsource/{name}", "--silent"], cwd=t, capture_output=True, text=True)
        tgz = next(Path(t).glob("*.tgz"), None)
        if run.returncode or not tgz:
            bad.append(f"{name}: not on Fontsource ({run.stderr.strip()[:120]})"); continue
        with tarfile.open(tgz) as z:
            z.extractall(t, filter="data")
        pkg = Path(t) / "package"
        lic = next(pkg.glob("LICENSE*"), None)
        if lic:
            shutil.copy(lic, to / f"{name}-LICENSE.txt")
        family = " ".join(w.upper() if w in ("eb", "ibm", "dm", "pt") else w.capitalize() for w in name.split("-"))
        for w in (weights or "400").split(","):
            style = "italic" if w.endswith("i") else "normal"; w = w.rstrip("i")
            for sub in subsets:
                f = pkg / "files" / f"{name}-{sub}-{w}-{style}.woff2"
                if not f.exists():
                    bad.append(f"{name} {w} {style} ({sub}): no such file"); continue
                shutil.copy(f, to / f.name)
                css = (pkg / f"{sub}-{w}{'-italic' if style == 'italic' else ''}.css")
                rng = ""
                if len(subsets) > 1:
                    full = (pkg / f"{w}{'-italic' if style == 'italic' else ''}.css").read_text()
                    for block in full.split("@font-face"):
                        if f.name in block and "unicode-range" in block:
                            rng = " unicode-range:" + block.split("unicode-range:")[1].split(";")[0] + ";"
                faces.append(f'@font-face {{ font-family: "{family}"; font-style: {style}; font-weight: {w}; font-display: swap; src: url("{f.name}") format("woff2");{rng} }}')
(to / "fonts.css").write_text("\n".join(faces) + "\n")
print(f"{len(faces)} faces written to {to}/fonts.css")
if bad:
    print("Problems:", *bad, sep="\n  "); sys.exit(1)

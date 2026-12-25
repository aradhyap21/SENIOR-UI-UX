# From a chosen look to checked values

Use this once the client has chosen a direction. It turns three colours and two typefaces into everything the site needs, for light and dark, and measures it. Do it before building: colours typed in by hand halfway through a job are how two reds and five greys get into a site.

## 1. Look the trade up

```bash
python3 scripts/look.py "dental clinic" --brief
```

It says what matters to customers in that trade, the mistakes such sites make, and **the look every business in it already has**. Read that last part as the rut from `direction.md`: the look to leave. If the brief names a mistake you were about to make, change the plan. If no trade matches, it says so; work from the competitors' pages and don't stretch a near miss.

## 2. Set the three dials

| Dial | 1 to 3 | 4 to 6 | 7 to 10 |
|---|---|---|---|
| **bold** | Headline about four times the text. Law, health, tools | Five to seven times. Most sites | Eight times and more. Posters, events, one-product pages |
| **move** | Nothing moves but answers to the visitor | One planned moment on the site | One moment on every page or screen, library items welcome |
| **dense** | One idea a screen. Hotels, luxury, portfolios | Shops, services, clinics | Tables and dashboards: 13 to 16 px text, 44 px rows |

Read them from the brief and say them in one line: "bold 7, move 3, dense 2". When the client says "calmer" or "more in it", move a dial by two and run the script again instead of adjusting twenty values. The effects a client ticked always count, whatever `move` says.

| Subject | bold | move | dense |
|---|---|---|---|
| Clinic, law, accounts | 3 to 5 | 2 | 4 |
| Cafe, bakery, craft | 6 to 8 | 4 | 3 |
| Fashion, music, events | 8 to 10 | 7 | 2 to 4 |
| Shop with a large range | 4 | 3 | 6 |
| Dashboard, admin, tools | 2 | 2 | 8 |

## 3. Make the values

```bash
python3 scripts/system.py "Neel" --ground "#eef0f2" --ink "#14213d" --accent "#c8421f" --second "#1f6f78" \
  --display Rokkitt --text Hind --sheet fonts/fonts.css --bold 7 --move 4 --dense 3 --to site-design
```

- It never changes the colours you give it in the theme you gave them for. It works out the rest: surfaces, muted text, field edges, hover and pressed, success, warning and error, five chart colours, and the other theme.
- `accent` is for filled areas. `accent-text` is the same colour, darkened or lightened until it can be read as words and links. Mixing them up is the usual cause of links nobody can read.
- `preview.html` shows every part in every state in both themes. **Open it and look** before you build. Show it to the client if colour is still being decided.
- `python3 scripts/new_site.py site --design site-design ...` starts a site with these values, fonts and a matching button, and the studio library picks up the same colours. For a site that exists, link `tokens.css` and replace the typed-in values. For other tools, `tokens.json` is in the W3C design tokens format, for Figma and app code. `--tailwind` adds `theme.css`.
- It stops at cream grounds and at ink too pale to read. `--allow cream` if the client chose it.

In the page, use the names (`var(--accent)`), never the values. Name by job, not by colour: `accent`, not `orange`.

**Dark theme.** Only build one if the client wants it or people will use the thing at night. It is a second design, not the first one inverted: pictures may need another crop or less brightness, and shadows stop working, so height shows as a lighter surface. `check.py` measures the dark theme too when a page has one.

## 4. One page that differs

Write the rules for the whole site in `DESIGN.md`. When one page needs something else (a checkout with no menu, a denser price list), add it under "Pages that differ" with the reason. Read that part before building a page. If three pages differ the same way, it is a rule, so move it up.

## 5. Other scripts and directions

- **Hindi, Marathi, Tamil, Bengali and others.** Find faces with `python3 scripts/look.py "serif" --in fonts --script devanagari` and fetch them with `get_font.py --subset devanagari`. Marks sit above and below the letters, so line height is at least 1.3 in headlines and 1.7 in text. No letter-spacing, no capitals (these scripts have none, so emphasis needs weight, size or colour). Allow 20 to 40% more width than English. Set the matra and conjunct-heavy words of the actual copy before choosing a face.
- **Two languages on one page.** Mark each with `lang`. Match them by the height of the letters, not the pixel size: Devanagari usually needs to be 5 to 10% larger. Write the switch in its own language: "हिन्दी", not "Hindi".
- **Urdu, Arabic, Hebrew.** `dir="rtl"`, and spacing written as `margin-inline-start`, never left and right. Mirror arrows, progress, sliders and back buttons. Don't mirror logos, phone numbers, clocks, charts of time unless local habit does, or media controls. Urdu readers expect Nastaliq for headlines: Noto Nastaliq Urdu, with line height near 2.
- **Money and numbers.** ₹1,25,000 with Indian grouping: `new Intl.NumberFormat('en-IN')`. Check the face has ₹.

## 6. Looking up the rest

| Need | Command |
|---|---|
| Which chart | `look.py "sales by month" --in charts` |
| Do and don't for one situation | `look.py "error after submit" --in rules` |
| Advice for the client's framework | `look.py "long list slow" --in flutter` (list with `--list`) |
| A named style: what it takes, what it costs | `look.py "neubrutalism" --in looks --full` |
| More font pairs, or any Google font | `look.py "elegant serif" --in pairs`, `--in fonts` |
| Orders of sections others use | `look.py "event" --in pages` |
| Movement written for GSAP, if the project already has it | `look.py "stagger" --in moves` |

The tables come from another open project (see `CREDITS.md`) and hold common practice, checked by its authors in August 2026. Three rules when using them:

1. **This skill's own rules win.** The tables like gradients, frosted cards, testimonial carousels, "trust blue", Poppins and Inter. Rows marked CLASH hold a look from `avoid.md`.
2. **The client's framework version wins.** The advice names the version it was written for. Check the project's own version and the linked page before relying on an API.
3. **Nothing found is an answer.** Say so and decide from the brief.

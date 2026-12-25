# What to avoid

These twenty mark a page as machine-made, because they are what comes out when nobody decided. `scripts/check.py` looks for most of them; the rest need your eye.

| # | Avoid | Do instead |
|---|---|---|
| 1 | An arrow on every button | One arrow, on the main link that goes somewhere |
| 2 | Little dots between words | A comma, a line break, a column |
| 3 | Small label above every heading (eyebrow) | Let the heading say it. One per site at most |
| 4 | Cream backgrounds | White, black, a true grey, or a full colour taken from the subject |
| 5 | One italic word in a headline | The whole headline in one style; stress through words or size |
| 6 | Sparkle icons | A picture of what it does, or the word |
| 7 | Everything in a card | Space, alignment and size. Cards only for things people pick up, compare or move |
| 8 | The word "quiet" in copy | Say what is meant: "no ads", "runs at 19 dB" |
| 9 | Numbered sections (01, 02, 03) | Numbers only for steps done in order |
| 10 | Pulsing green dots | Words: "Open until 10 pm" |
| 11 | Blurry glow behind the first screen | A picture, a flat colour, or nothing |
| 12 | Instrument Serif | `type.md` |
| 13 | Coloured left borders | Indent, larger text, or a tinted block |
| 14 | Three icon cards in a row | One strong example shown properly, a table, or uneven pairs |
| 15 | Pill above the headline | Put the news in the headline or drop it |
| 16 | The word "real" in copy | Name the thing: "photos by guests" |
| 17 | Made-up stats | True figures with a source, or no figures |
| 18 | Two-word sentences. "No fluff." | A whole sentence with a fact in it |
| 19 | Sections fading in on scroll | Content is there from the start. A mask reveal on one or two pictures |
| 20 | Dithering | A clean picture |

The bans on "quiet" and "real" apply to the words on the page, including picture descriptions. Quoted reviews, names and "real estate" are fine.

The same habits in other clothes count too: a dark page with one neon accent, purple on white, a fake dashboard floating at an angle, a logo strip of companies that aren't clients, "Trusted by", four equal tiles of figures, headings like "Everything you need". If you reach for one, go back to the research and ask what this business would show.

## Where the brief pulls two ways

| Looks like a conflict | How to do both |
|---|---|
| Scroll reveal is wanted; sections fading on scroll are not | Open a mask over a picture. Nothing changes opacity, and text never waits |
| Arrow relay is wanted; arrows everywhere are not | It goes on one main action per screen |
| Loading shimmer is wanted; gradients are not | A flat translucent band moves across |
| Acidwave is wanted; gradients are not | Bands with hard edges |
| Frosted glass is wanted; blurry glow is not | Frost sits over a picture to help text; a glow is a coloured blur behind nothing |
| Summa Italic is wanted; one italic word is not | The whole headline is italic |
| Dust overlay is wanted; dithering is not | Dust is scattered specks and hairs that move; dithering is a fixed dot pattern replacing shades |
| Count-up numbers are wanted; made-up stats are not | Count only figures the client confirmed |
| Tissue paper and scrapbook are wanted; cream is not | White or coloured paper |
| Monospace suits AI and developer brands in the type table; monospace as costume is out | Use it as the display face if the client's table or the client says so, and set running text in a sans |
| About eight sections are wanted; taking things away is too | Eight questions answered, each with little on it. If only five have true answers, five |
| Lift and tilt is wanted; hover must not move the thing under the pointer | The link stays put and its inside tilts, which is how `interactions.css` should be used: `.tilt` on a child of the link |
| Names must wrap; titles take one line | People's and products' names wrap; section titles are yours to rewrite |

## More habits from the same family

A gradient or a photo inside text to make it special. Glass and blur as decoration. A glow round a device or a card. Cards inside cards. Small charts and progress rings that measure nothing. Monospace to look technical when nothing is code or data. Tiny spaced capitals. A pop-up for something that could happen on the page. Light or dark chosen by trade instead of by where people will be looking at it. Symbols with a hateful or military past used as ornament: never, whatever the brief.

`direction.md` lists the whole-page looks that count as used up, and `writing.md` the sentences.

## When the client picks a banned look

The studio library contains looks from this list, because clients ask for them by name: dithering, neon and glow, gradient backgrounds, pill menus, light following the mouse, words that sharpen on scroll. They are marked "Ask" in `library.md`.

- Never choose one yourself, and never slip one in because the page feels empty.
- If the client picked it in the picker or named it, use it once, in one place, and build the rest of the page plainly around it.
- Everything else on this page still holds. Picking neon text does not bring back sparkles, eyebrows or purple on white.
- Pass the name to the checker (`--allow neon-text,gradients`), so it still reports anything you didn't mean.

If the client asks for something on this list after seeing it, it's their site: say once why you'd avoid it, then do it well.

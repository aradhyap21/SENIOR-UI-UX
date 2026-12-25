# Name, icon, posts and print

A site often comes with small extra jobs: a logo, an app icon, a cover picture. Do them in the same design, from the same `tokens.css`. If the client has a logo, use it as it is.

## A logo

Ask what exists, where it will be seen smallest (a phone tab, an invoice stamp, a van) and whether the name alone would do. For most small businesses a well-set name beats a symbol.

1. Set the name in five or six faces that suit the trade. Look at the letters it has: a double o, a tall l, a descender. The idea is usually in there.
2. Offer three that differ in idea, not in font: the name set and adjusted, initials or one letter with a twist, a drawn mark from the business's own world. Show each at 16 px, in black only, reversed, and on the thing it will really live on.
3. Black and white first. Colour later. It must survive a photocopy.
4. Draw it as SVG with few points, and turn type into outlines so it doesn't need the font. Check the font's licence allows logos (the SIL Open Font License does).
5. Check it doesn't resemble a known mark, above all in the same trade. Say that you can't do a trademark search and that a lawyer or the registry can.

What wears out: swooshes, a globe, a leaf for anything natural, a tooth for a dentist, a roof for a builder, hexagons for technology, letters in a rounded purple square.

**Files to give:** full logo, small version, symbol alone; each in colour, black and white, as SVG and PNG.
**How to use it, on one page:** clear space (the height of one letter), smallest size, which version on which ground, and that it is never stretched, tilted, outlined, shadowed or recoloured.

Never redraw another company's logo, for the client or in a mock-up. Use the owner's own file and rules, for payment marks and app store badges too.

## Icons for apps and tabs

One shape, two flat colours, readable at 16 px. Draw it on a 1024 px square with square corners; the systems round them.

| File | Size |
|---|---|
| Browser tab | SVG, plus 32 px |
| Phone home screen from the web | 180 px, no transparency |
| Installed web app | 192 and 512 px, and one "maskable" with the subject inside the middle 80% |
| Apple stores | 1024 px, no transparency |
| Google Play | 512 px, and an adaptive icon in two layers with the subject inside the middle 66 of 108 dp |

A set of icons for the site: take one family first (Phosphor, Lucide). Draw your own only for what the family lacks, on its grid, with its line weight and corners.

## Posts, covers and banners

Sizes change often and other people's lists go out of date. These were current in December 2026. **Check the network's own help page before the final export.**

| Where | Pixels | Keep words inside |
|---|---|---|
| Feed post, most networks | 1080 x 1350 | Instagram's profile grid shows 3:4, so leave the edges plain |
| Square post | 1080 x 1080 | The middle 80% |
| Story, reel, short | 1080 x 1920 | Clear of the top and bottom fifth, where names and buttons sit |
| Link picture (Open Graph) | 1200 x 630 | The middle; chat apps crop to a square |
| X header | 1500 x 500 | 60 px clear at top and bottom, and clear of the profile picture |
| YouTube channel banner | 2560 x 1440 | A small middle band: 1235 x 338 at 2048 x 1152 |
| YouTube thumbnail | 1280 x 720 or larger, 16:9 | Clear of the bottom right corner, where the length sits |
| Pinterest | 1000 x 1500 | The middle 80% |

- One message, one picture, one action. If it needs a second sentence, that goes in the caption.
- Read it at the size of a thumb before finishing it.
- For several sizes, compose the tall and the wide one separately. Don't shrink one into the other.
- Build it as a page at the exact size with the site's `tokens.css` and photograph it with Playwright at `device_scale_factor=1`, so words stay editable. Send the PNGs and the page.
- Every page of a site needs its link picture (`og:image`). It is the first thing people see when the address is sent on WhatsApp.

## Print

Ask the printer for their sheet first; their numbers win.

- 3 mm bleed on each side, words 5 mm inside the cut, 300 dots per inch at final size (150 for something seen from across a road).
- Business card 90 x 55 mm in India (85 x 55 in Europe, 3.5 x 2 inches in the US). Name, what they do, one way to reach them. Text no smaller than 7 pt.
- Letters 25 mm high can be read from about 6 to 8 metres. A shop sign needs the trade more than the slogan.
- Menus and price lists: the smallest text is 9 pt and people read it in dim light.
- Screen colours look duller in ink. Ask for a proof, and agree on a Pantone or a paint number for signs.

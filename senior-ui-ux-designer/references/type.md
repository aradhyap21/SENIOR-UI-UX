# Type

One display face, one text face. Two families, two or three weights. The display face carries the character; the text face stays out of the way.

## Choose by trade

Names in brackets are Fontsource names for `scripts/get_font.py`. All are under the SIL Open Font License, so they can be used commercially and self-hosted.

| Style | For | Free faces |
|---|---|---|
| Geometric sans | D2C, apps, startups | Outfit (`outfit`), Sora (`sora`), Plus Jakarta Sans (`plus-jakarta-sans`) |
| Classic serif | Law firms, chartered accountants, finance, publishing | EB Garamond (`eb-garamond`), Source Serif 4 (`source-serif-4`), Libre Caslon Text (`libre-caslon-text`) |
| Didone | Fashion, jewellery, perfume, salons | Bodoni Moda (`bodoni-moda`), Playfair Display (`playfair-display`), Imbue (`imbue`) |
| Slab serif | Construction, automotive, hardware, street food | Zilla Slab (`zilla-slab`), Roboto Slab (`roboto-slab`), Bitter (`bitter`), Arvo (`arvo`) |
| Monospace | AI tools, developer brands, SaaS, minimal streetwear | JetBrains Mono (`jetbrains-mono`), IBM Plex Mono (`ibm-plex-mono`), Space Mono (`space-mono`) |
| Script | Bakeries, weddings, cafés, handmade | Petit Formal Script (`petit-formal-script`), Parisienne (`parisienne`), Pacifico (`pacifico`), Caveat (`caveat`) |

A business can cross the table when the brand does: a jeweller who works like an engineer might want the monospace. Say why.

## The eight named faces

Only Darker Grotesque is free. The others are commercial. Ask whether the client has a licence before building with one, never take a font from a "free download" site, and use the stand-in until the licence is sorted, telling the client it is a stand-in. Licences and prices change, so confirm at the source.

| Face | What it is | Where it is licensed | Free stand-in |
|---|---|---|---|
| The Henston Light | Flared serif, after Albertus and Optima | My Creative Land; Adobe Fonts | Marcellus (`marcellus`) |
| Summa Italic | Narrow display italic with a calligraphic hand | Delve Fonts | Bona Nova italic (`bona-nova:400i`) |
| Norman Regular | Condensed, high-contrast fashion serif | Resistenza, on MyFonts | Imbue (`imbue`) |
| BC Novatica Medium | Neutral sans with simplified letters | Briefcase Type; Adobe Fonts | Albert Sans (`albert-sans:500`) |
| Beaufort Pro Medium | Sharp, small-serifed roman | Shinntype; Adobe Fonts | Spectral (`spectral:500`) |
| Bennet Display Extra Condensed Light | Tight wedge-serif headline face | Lipton Letter Design; Adobe Fonts | Libre Caslon Condensed (`libre-caslon-condensed`) |
| Trust 3A Light | One of nine linked families running from sans to serif. Look at the specimen before pairing | MCKL. Trial files are for testing only | Gilda Display (`gilda-display`) |
| Darker Grotesque Extra Bold | Tight, small-looking grotesque with a lot of punch | Free (OFL) | itself (`darker-grotesque:800`) |

Adobe Fonts are loaded from the site owner's own Adobe web project. They can't be downloaded and self-hosted, and an artifact or offline file can't load them, so previews use the stand-in.

Summa Italic is a headline face: set the whole headline in it. One slanted word inside an upright headline is on the avoid list.

## Setting it

- **Size.** Make the jump between headline and text large, five times or more on desktop. `clamp()` for headlines; text at 16 to 19 px.
- **Tightness.** Big type needs less space: line height 0.85 to 1.05, letter spacing −0.01 to −0.04em. Scripts and italics are never letter-spaced.
- **Descenders.** With tight lines, check that g, p and y don't touch the next line or the picture.
- **Measure.** 45 to 70 characters a line for reading.
- **Scripts** only for the name or a few words, over 40 px, never in capitals.
- **Monospace** for headlines, labels and data; set long text in a sans.
- **Numbers** in tables and prices: `font-variant-numeric: tabular-nums`.
- **Languages.** Check the font has the letters the client needs, including ₹ and Devanagari or other Indian scripts. `look.py --script devanagari` lists faces that do, and `system.md` says how to set them.
- Darker Grotesque looks small for its size. Set it about 20% larger than you would another sans.

## Type running off the page

Only with the client's yes. Crop a word people can still read from what is left, crop on one side, keep the full text in the HTML, and put `overflow: clip` on the section so the page doesn't scroll sideways. Set the size separately for phone and desktop: a word that loses half a letter on a laptop can lose half the word on a phone. Never crop a price, button or instruction, and never a name that appears nowhere else on the screen.

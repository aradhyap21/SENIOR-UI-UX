# Screen rules and design rules

## The 18 screen rules

| # | Rule | What it means in practice |
|---|---|---|
| 1 | Left-align text | Headlines, text, lists and forms share one left edge. Centre only a very short line alone on a screen, such as an empty state |
| 2 | One icon set | One family, one weight, one size step. Phosphor or Lucide are free. No emoji as icons. Leave icons out where the word is enough |
| 3 | Actual names and pictures | See "Names and pictures" below |
| 4 | Colour comes last | Design in black, white and grey, then add one accent. Colour is never the only sign of something |
| 5 | One-line titles | Section and screen titles fit one line at desktop size. Rewrite the title before shrinking it. A headline may break on purpose, where the sense breaks |
| 6 | Short labels | One to three words, starting with the verb: "Book a table", "Add to basket". The label names the result; the next screen uses the same word |
| 7 | Fewer lines | Remove dividers and borders first, then use space to separate. Keep lines for tables |
| 8 | Equal spacing | One scale (4, 8, 16, 24, 40, 64, 96, 160). Same gap for the same relationship. Space inside a group is smaller than space around it |
| 9 | Names wrap | People, dishes, products and places wrap onto a second line. Never cut with dots. Test with the longest name you can think of |
| 10 | No gradients | Flat colour. This covers buttons, text, shadows used as glows, and loading states |
| 11 | One card style | One corner, one border or shadow, one padding. Nested corners get smaller inward. Most content needs no card |
| 12 | Same crop | Pictures in a set share a shape, a horizon and a subject size. Use `aspect-ratio` with `object-fit: cover`, and set `object-position` for each |
| 13 | Status bar | Phone screens leave room for the time, battery and home bar: `env(safe-area-inset-*)`, `viewport-fit=cover`, and a `theme-color` that matches the top of the page. On desktop apps, respect the title bar and window buttons |
| 14 | Keyboard safe | The field being typed in and its button stay visible above the keyboard: `100dvh`, `scroll-margin`, right `inputmode` and `autocomplete`, text at least 16 px |
| 15 | Group settings | Settings sit in named groups of related rows, most used first, dangerous ones alone at the bottom. Each row shows its present value |
| 16 | Human dates | "Tomorrow at 4 pm", "Sat 3 Jan", "5 minutes ago". Exact date on demand. State the time zone when people are apart |
| 17 | Pressed states | Everything that can be pressed has rest, hover, pressed, focus, disabled, and loading if it waits |
| 18 | Own app icon | An icon drawn for this product: one shape, two flat colours, readable at 16 px. Include favicon, 180 px touch icon and 512 px for app stores. Never a letter on a purple square |

For websites, 13 to 15 still apply to the phone layout, sign-up and account pages. For desktop apps, add keyboard shortcuts, a sensible minimum window size, and rows that can be closer together (32 px) because people use a mouse.

### Names and pictures

In this order:

1. What the client sent.
2. What they can send: ask at the end, listing exactly what is missing.
3. Openly licensed pictures from the web, if they have none. Unsplash and Pexels (their own free licences), Openverse and Wikimedia Commons (check each picture), museum open-access collections (The Met, Rijksmuseum, Getty, Smithsonian). Open the picture's own page and read its licence. "Found on Google" is not a licence. Avoid pictures with visible brands or recognisable private people in a commercial setting.

If the workspace can't reach picture sites, say so and offer: the client sends some, or you use a marked frame saying what belongs there ("Your shopfront, taken from across the street, wide").

Some photo sites refuse automated browsers; leave those alone. Wikimedia Commons works and its data feed is quick to read: `commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrsearch=WORDS&prop=imageinfo&iiprop=size|extmetadata&iiextmetadatafilter=LicenseShortName|Artist`. A subject with a clear outline can be cut out and set straight onto flat colour, which lifts an ordinary kitchen snapshot. Say in the credit that you changed it.

Log each picture in `CREDITS.md`: file, title, author, source address, licence. Show the credit on the page where the licence asks for it.

Look for pictures with one clear subject, empty space for type, and the same light. Five from one photographer beat five better ones that clash.

## The 11 design rules

1. **Take something away.** When a screen feels weak, remove before adding. Try it without the box, the icon, the second button.
2. **Make the important message impossible to miss.** One message per screen, biggest, first, with nothing beside it competing.
3. **Contrast with intent.** Choose one contrast to push hard (size, weight, colour or space) and keep the rest calm. If all four shout, nothing stands out.
4. **Colour for the audience.** Start from their world: the product, the place, the materials, what competitors overuse. Not "blue means trust".
5. **Group what belongs together,** and let the grouping say something: before and after, the dish and its farm, the price and what it covers.
6. **Decide what deserves attention first.** Write the order down: first, second, third. Then make the sizes agree with it.
7. **Make text and pictures interact.** Type behind the subject, type wrapping its outline (`shape-outside`), type aligned to a line in the photo, a picture seen through letters. At least once per site. Text on a photo has to be readable at every screen size, and photos crop differently on phones, so `check.py` measures it. If it fails, move the type or change its colour; don't add a dark haze.
8. **Let type run off the page,** if the client agreed (`type.md`).
9. **Give one element room to breathe.** One thing per page gets far more empty space than seems reasonable.
10. **Play with scale.** One thing much larger than expected, one much smaller. Avoid everything being medium.
11. **Break the grid.** Set a grid, keep to it, then break it once where you want people to stop.

## Three build slips to watch

- Changing `--accent` on a section also changes that section's own `background: var(--accent)`. Give the section a fixed colour, or change the variable on a child.
- A rule like `.hero p` reaches into components placed inside the hero. Scope page rules to direct children.
- Never repeat the same "heading on the left, content on the right" split in more than two sections. Put a heading across the full width, or let a table or list run edge to edge.

## Usability floor

Text contrast 4.5:1 (3:1 at 24 px and over). Touch targets 44 px. Visible keyboard focus. Picture descriptions. No sideways scroll at 390 px. The main action reachable by thumb. Errors say how to fix them. Empty and loading states designed, not left over.

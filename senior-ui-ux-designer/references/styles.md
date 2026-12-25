# Style treatments

A treatment is a point of view for the whole site, so one is enough. Pair it with plain type and plain layout, and let it appear in two or three places rather than on every section. If the subject doesn't suggest one, use none, or only negative space.

Three of these names have no settled meaning (spring blooms, acidwave, tissue paper), so what follows is this skill's reading. If the client has a reference picture, theirs wins.

Code: `assets/styles.css` and `assets/styles.js`.

| Treatment | What it looks like | Suits | Watch for |
|---|---|---|---|
| **Tissue paper** `Styles.tissue(el, {sheets:[{color, box:[left,top,width,height], turn}]})` | Thin, crumpled, coloured sheets that darken where they overlap | Gifts, bakeries, fashion packaging, children | Keep text on one sheet or clear of them. Two to four sheets |
| **Frosted glass** `.frost`, `.frost-dark` | A clear, blurred panel over a photo | Travel, hotels, cars, media players | Only over a picture. One panel per screen. Text must pass contrast against the busiest part |
| **Motion blur** `Styles.whip(el, {from, axis})` | Things arrive with a smear along their path | Delivery, sport, transport | Fast moves only, under a second |
| **Negative space** `.cutout`, `.type-window` | The empty part forms the shape: a cup in a wall of colour, a photo seen through a letter | Anyone with one strong idea | One shape, simple outline, big. The meaning should click within a second |
| **Spring blooms** `Styles.bloom(svg, {flowers:[...]})` | Large flat flowers that open petal by petal | Florists, skincare, weddings, seasonal campaigns | Oversize and cropped by the frame beats small and scattered. For a photographic version, use macro flower photos with type behind the petals |
| **Elemental folk** `Styles.folk(svg, {repeat, colors})` | Mirrored plants, birds and borders in flat colour | Food, craft, textiles, regional brands | Folk art belongs to people. Use the client's own region's tradition, name it, and use their artwork if they have it. The built-in motif is generic and is a starting point |
| **Scrapbook** `.scrap`, `.tape`, `Styles.tear(el, {sides, depth})` | Taped prints, torn edges, notes | Travel, weddings, schools, small makers | Their own photos only. Angles under 4 degrees. Text stays level |
| **Acidwave** `Styles.acid(canvas, {colors, bands, zoom})` | Liquid bands with hard edges, loud colour, warped type | Music, clubs, streetwear, energy drinks | One panel, never behind text without a solid block. Slow it right down |
| **Hand drawn** `Styles.rough()` with `.rough`, `.sketch-box` | Wobbly edges, pencil marks, notes in the margin | Cafés, teachers, children, personal sites | Draw things that explain (an arrow to the door, a circle round the price), not decoration. Don't run `.rough` on small text |

## Combining with effects

An effect and a treatment should come from the same world: dust with scrapbook, Minimax with hand drawn, Pixel Sorter with acidwave, HotSpots with frosted glass. If they argue, keep the one the client chose.

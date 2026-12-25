# The studio library

207 items, each called by name. This file is written by `scripts/make_catalog.js`. Don't read it all: search it for the name, the trade or the look (`grep -i "food" references/library.md`).

Every item needs `core.js` and `studio.css`, plus the file named under its heading. "Ask" marks a look that `avoid.md` bans by default: use it only when the client picked it, and pass its name to `check.py --allow`.

```html
<h1 data-studio="split-flap" data-opts='{"phrases":["Pune","Goa"]}'>Pune</h1>
<div class="hero" data-studio="topography" data-opts='{"colors":["#ffffff","#1746d1","#e4572e","#101418"]}'>...</div>
```

`Studio.apply(element, name, options)` does the same from a script and returns a control with `stop()`. Controls send a `change` event with the new value in `event.detail`.

## Text (32)

File: text.js. Put them on the element that holds the words; the words stay in the HTML.

| Name | What it does | Suits | Options | Ask |
|---|---|---|---|---|
| `neon-text` | Letters lit like a glass tube, with one that flickers | Bars, music, night events | `color` | Ask |
| `tech-text` | Letters near the pointer turn into measured outlines | Engineering, developer tools | `radius` |  |
| `depth-text` | Letters stand out as solid blocks that lean away from the pointer | Sport, posters, games |  |  |
| `echo-text` | Outlined copies trail behind the line, then close up | Music, fashion, launches | `copies` |  |
| `fold-text` | Words unfold like paper flaps | Print studios, invitations |  |  |
| `masked-heading` | A picture or moving colour shows through the letters | Travel, food, fashion |  |  |
| `particle-text` | The line is built from dots that scatter from the pointer | Science, data, technology |  |  |
| `split-flap` | A departure board that flips to each new word | Travel, events, timetables | `phrases` |  |
| `stroke-text` | The outline draws itself, then fills | Signatures, luxury, crafts |  |  |
| `text-loop` | Words travel along any path you draw | Section breaks, badges | `path` |  |
| `curved-loop` | A curved band of words you can drag | Food, kids, festivals | `curve` |  |
| `scroll-velocity` | Rows of words that speed up as you scroll | Fashion, sport, agencies |  |  |
| `shuffle` | Letters roll into place through other letters | Editorial, games |  |  |
| `scrambled-text` | Letters scramble under the pointer and settle back | Security, technology | `radius` |  |
| `decrypted-text` | A line decodes from left to right | Security, fintech, film |  |  |
| `text-cursor` | A short word follows the pointer as a trail | Portfolios, campaigns | `text` |  |
| `fuzzy-text` | The line shimmers like a badly tuned screen | Error pages, horror, music |  |  |
| `glitch-text` | Coloured slices jump out of line | Games, film, music | `colors` |  |
| `scroll-float` | Letters rise and stretch into place as you scroll | Long pages, storytelling |  |  |
| `scroll-reveal` | Words sharpen one by one with the scroll | A mission statement |  | Ask |
| `circular-text` | Words set in a turning ring | Badges, stamps, coffee |  |  |
| `rotating-text` | One word in the line changes through a list | Services, products | `phrases` |  |
| `falling-text` | Words drop and pile up, and you can throw them | Toys, playful 404 pages | `delay` |  |
| `ascii-text` | The line is drawn with keyboard characters | Developer tools, retro | `color`, `cell` |  |
| `text-pressure` | Letters get wider and heavier near the pointer | Type foundries, fashion | `radius` |  |
| `variable-proximity` | Weight changes letter by letter with distance | Editorial, portfolios | `radius` |  |
| `true-focus` | A frame moves word to word and blurs the rest | Cameras, a three-word promise |  |  |
| `count-up` | A number counts up to its value | One true figure from the client | `to`, `duration` |  |
| `shiny-text` | A sheen passes across the line | Luxury, automotive | `color` |  |
| `blur-text` | Words sharpen into place on arrival | Beauty, wellness |  |  |
| `split-text` | Letters rise from behind a line, one after another | Any headline |  |  |
| `warp-text` | The line bends like liquid under the pointer | Music, art, drinks |  |  |

## Animations (18)

File: motion.js.

| Name | What it does | Suits | Options | Ask |
|---|---|---|---|---|
| `neon-logo` | A logo traced in lit glass | Bars, music, night events | `color`, `core` | Ask |
| `electric-logo` | Current crackles along the logo outline | Energy, games, audio | `color`, `core` | Ask |
| `dither-veil` | A picture under a two-colour dither that clears near the pointer | Technology, retro, music | `ink`, `paper`, `fade`, `idle` | Ask |
| `halftone-reveal` | Print dots that turn into the full picture near the pointer | Print, press, comics | `ink`, `paper`, `fade`, `idle` |  |
| `ripple-distortion` | The picture ripples like water | Spas, drinks, travel |  |  |
| `grid-distortion` | The picture bends on a square grid | Architecture, technology |  |  |
| `elastic-mesh` | A logo that stretches like soft rubber under the pointer | Toys, sportswear, sweets | `color`, `core` |  |
| `glow-cursor` | A soft light follows the pointer | Dark product pages | `color` | Ask |
| `ghost-cursor` | A smoky trail follows the pointer | Film, perfume, music | `color` |  |
| `image-trail` | Pictures drop behind the pointer as it moves | Portfolios, fashion | `images`, `gap` |  |
| `pixel-swap` | One picture turns into another in blocks | Before and after, products | `color`, `cells`, `duration`, `auto` |  |
| `pixel-transition` | A card flips to its second side through pixels | Cards with a back side | `color`, `cells`, `duration`, `auto` |  |
| `scroll-expand` | A small picture grows to fill the screen as you scroll | Travel, property, film | `length` |  |
| `orbit-images` | Pictures circle a centre point | Product ranges, teams | `speed`, `tilt` |  |
| `gradual-blur` | The edge of a panel blurs away in steps | Long lists, sticky bars | `side`, `size` |  |
| `electric-border` | A live current runs around a box | Games, one highlighted plan | `color` | Ask |
| `sticker-peel` | A sticker whose corner lifts and that you can drag | Kids, food, streetwear | `back`, `rotate` |  |
| `noise` | Moving film grain over a panel | Film, photography | `opacity`, `blend` |  |

## Components (34)

File: components.js.

| Name | What it does | Suits | Options | Ask |
|---|---|---|---|---|
| `liquid-drag` | A row of pictures that stretch like liquid when dragged | Fashion, drinks | `auto` |  |
| `holo-card` | A trading card with foil that shifts as it tilts | Memberships, games, tickets | `max` |  |
| `circular-carousel` | Pictures on a turning ring | Product ranges | `auto` |  |
| `flex-carousel` | A row whose edges bend and blur away | Portfolios, galleries | `auto` |  |
| `accordion-gallery` | Narrow strips that open one at a time | Rooms, projects, menus | `open` |  |
| `depth-carousel` | Pictures stacked back into the distance | Film, albums, property | `auto` |  |
| `drift-wall` | A leaning wall of pictures that keeps moving | Agencies, archives | `columns`, `speed` |  |
| `morph-slider` | One picture melts into the next | Hotels, fashion, food | `duration`, `auto` |  |
| `option-wheel` | A wheel of choices to spin or drag | Dates, sizes, countries | `start` |  |
| `specular-button` | A button whose edge catches a moving light | One main action, dark pages |  |  |
| `curved-input` | An email field set on a curve | Newsletters, playful brands | `label`, `placeholder`, `button` |  |
| `line-sidebar` | Side links whose lines grow near the pointer | Guides, long articles |  |  |
| `reflective-card` | A brushed metal card that reflects as it tilts | Banking, watches, cars | `max` |  |
| `bubble-menu` | A menu that opens as floating pills | Kids, food, portfolios | `open` |  |
| `card-nav` | A top bar that opens into cards of links | Shops, larger sites | `open` |  |
| `pill-nav` | Pill links that fill from below | Campaigns, small sites |  | Ask |
| `glass-surface` | A pane that bends what is behind it | Players, floating controls |  |  |
| `scroll-stack` | Cards pin and pile up as you scroll | Process steps, case studies | `top` |  |
| `magic-bento` | A tile grid lit by the pointer | Dark product pages | `color` | Ask |
| `card-swap` | Cards that move to the back of the pile in turn | Features, reviews | `hold` |  |
| `profile-card` | A person card that tilts with a soft foil | Teams, speakers, creators | `max` |  |
| `chroma-grid` | Grey pictures that gain colour near the pointer | Teams, archives |  |  |
| `animated-list` | List rows spring in and can be stepped with arrow keys | Orders, menus, results |  |  |
| `glass-icons` | Icons on glass tiles over tilted colour | App pages, services | `colors` |  |
| `counter` | Digits roll to a new number | Prices, baskets, stock | `value`, `prefix`, `locale`, `suffix` |  |
| `flowing-menu` | Rows that fill with a running strip on hover | Portfolios, menus |  |  |
| `pixel-card` | A card that fills with twinkling pixels | Games, technology | `gap`, `colors`, `on` |  |
| `tilted-card` | A picture card that leans towards the pointer | Albums, books, products | `max` |  |
| `bounce-cards` | A fan of photos that bounces open | Travel, events | `spread` |  |
| `decay-card` | A picture that breaks up under the pointer | Film, art, music |  |  |
| `elastic-slider` | A slider whose track stretches past its end | Volume, budget, size | `min`, `max`, `value`, `label`, `unit` |  |
| `dock` | Icons that grow near the pointer | App pages, tools | `zoom` |  |
| `masonry` | Pictures of any height packed in columns | Photography, archives | `gap`, `width` |  |
| `stack` | A pile of photos to flick away | Reviews, dating, recipes |  |  |

## 3D scenes (11)

File: scene3d.js, built on Three.js. Read `building.md` first.

| Name | What it does | Suits | Options | Ask |
|---|---|---|---|---|
| `hero-object` | One solid shape in metal, gloss, matte or glass that turns and can follow the scroll | A single centrepiece | `shape`, `material`, `color`, `spin`, `scroll`, `tilt`, `distance`, `rim` |  |
| `text-3d` | A word with solid sides that turns | Launches, sport, games | `color`, `depth`, `layers` |  |
| `model-viewer` | Turn a product round. Loads .glb files | Shops, furniture, shoes | `src`, `color`, `spin`, `angle`, `label` |  |
| `fluid-glass` | A glass drop that bends the words or picture behind it | Perfume, drinks, technology | `word`, `color`, `ink`, `paper` |  |
| `crystallized-ball` | A glass ball with light swirling inside | Music, events, AI tools | `color`, `count` |  |
| `lanyard` | A badge on a strap that swings and can be pulled | Conferences, portfolios | `name`, `role`, `color`, `ink`, `strap` |  |
| `circular-gallery` | Pictures bent along a wide arc | Exhibitions, travel |  |  |
| `infinite-spiral` | Pictures climbing a spiral without end | Archives, record labels |  |  |
| `dome-gallery` | Pictures on the inside of a dome | Photography, museums |  |  |
| `infinite-menu` | Choices on a ball that you spin | Portfolios, collections |  |  |
| `flying-posters` | Posters that twist past as you scroll | Cinemas, gigs, print | `scroll` |  |

## Micro-interactions (47)

File: components.js and micro.js.

| Name | What it does | Suits | Options | Ask |
|---|---|---|---|---|
| `activity-ribbon` | A small chart that reads out each point under the pointer | Dashboards |  |  |
| `agent-gate` | Asks before an assistant acts, with how long the yes lasts | AI tools | `request`, `scopes` |  |
| `agent-relay` | A pulse passes the job along a line to the chosen helper | AI tools | `agents`, `source` |  |
| `chapter-rail` | A progress bar split into named chapters | Video, audio, courses | `chapters` |  |
| `context-meter` | Shows what is using up a limited space | AI tools, storage | `parts`, `total` |  |
| `focus-lens` | A magnifier over a picture | Products, maps, art | `zoom` |  |
| `fold-send` | The button folds into a paper plane when it is sent | Contact forms | `text`, `request` |  |
| `ghost-complete` | Suggested words in grey, taken with Tab | Editors, chat | `label`, `drafts`, `value` |  |
| `key-reveal` | A hidden key that uncovers itself, with copy | Developer tools | `value` |  |
| `mention-deck` | Type @ to pick a person or file | Chat, comments | `people`, `value` |  |
| `pin-cluster` | A numbered map pin that spreads into places | Maps, store finders | `places`, `open` |  |
| `rewrite-diff` | Suggested edits to accept or reject one at a time | Editors, AI tools | `parts` |  |
| `signal-orb` | A ball that listens, thinks and speaks | Voice assistants | `state`, `colors` |  |
| `source-stack` | Stacked source marks that open into a list | AI answers, articles | `sources` |  |
| `time-wheel` | Hour and minute wheels that snap | Booking | `value` |  |
| `trim-range` | Two handles that trim a clip | Audio, video | `seconds` |  |
| `shredder` | A deleted row goes through the shredder | Lists, files | `rows` |  |
| `paper-crumple` | A picture that crumples while pressed | Bins, notes, print | `show` |  |
| `flip-card` | A card that turns over, by click or drag | Study cards, menus | `label` |  |
| `tear-ticket` | Pull the stub to tear it off | Events, vouchers | `title`, `line`, `stub` |  |
| `bell-toggle` | A bell that rings when switched on | Alerts, restock notices | `on`, `labels` |  |
| `branched-menu` | A drawn branch leads to the open link | Documentation, side menus | `items`, `title` |  |
| `call-chip` | A chip that fills while a task runs, with its time | AI and developer tools | `name`, `ms` |  |
| `code-slots` | Boxes for a one-time code | Sign-in, payment | `length`, `label`, `value` |  |
| `comet-dial` | A dial with a bright head and fading tail | Heating, audio | `value`, `label`, `unit` |  |
| `dodge-field` | A button that slips away from the pointer a few times | Jokes and 404 pages only | `times` |  |
| `folder-float` | A folder whose notes float out | Downloads, press kits | `notes`, `title`, `open` |  |
| `fuse-button` | A short time to undo, shown as a burning line | Archive, delete, send | `text`, `done`, `ms` |  |
| `glide-select` | A select list with a highlight that glides | Filters, forms | `options`, `value`, `open` |  |
| `hold-button` | Hold until it fills to confirm | Delete, pay | `text`, `seconds`, `done` |  |
| `jelly-radio` | Choices that nudge each other like jelly | Sizes, levels | `options`, `name`, `value`, `label` |  |
| `lattice-loader` | A small grid that ripples with the elapsed time | Waiting states | `text` |  |
| `peek-rating` | Stars that rise in a wave | Reviews | `label`, `value` |  |
| `prompt-bar` | A message box that grows and takes files | Chat, AI tools | `placeholder` |  |
| `refine-frame` | A picture that sharpens through named stages | Image tools, slow loads | `stages`, `step` |  |
| `rubber-segment` | A segmented control whose thumb stretches | Views, date ranges | `options`, `value` |  |
| `scrub-field` | Drag a number left or right to change it | Editors, calculators | `label`, `unit`, `min`, `max`, `value` |  |
| `slide-commit` | Slide to confirm | Payment, booking | `text`, `request`, `done` |  |
| `sling-button` | Pull back and let go to send | Games, fun campaigns | `text` |  |
| `slosh-gauge` | A tank whose liquid slops as you change it | Water, fuel, budget | `value`, `color`, `label` |  |
| `spring-check` | A tick that springs in and strikes the line | Lists, forms | `items`, `checked` |  |
| `status-mark` | One mark that goes from waiting to working to done | Orders, uploads | `labels`, `manual` |  |
| `swipe-toast` | A message you can flick away | Saved, added, sent | `ms`, `text` |  |
| `thought-line` | A list of steps that folds into one line when finished | AI tools, imports | `steps`, `step`, `fold` |  |
| `voice-pill` | A record button that opens into moving bars | Voice notes | `on`, `level` |  |
| `wake-slider` | A slider that leaves a wake behind it | Audio, brightness | `value`, `color`, `label` |  |
| `warm-tooltip` | The first tip waits, the next ones glide straight in | Toolbars | `delay` |  |

## Backgrounds (65)

File: backgrounds.js. All take `colors` (ground first, then three more), `speed` and `quality` (0.3 to 1). On a light ground, light effects turn into ink by themselves. `grid-distortion` is under Animations.

| Name | What it does | Suits | Ask |
|---|---|---|---|
| `particle-rays` | Specks drifting in beams of light | Events, music | Ask |
| `heatwave` | Rings of heat spreading from below | Food, energy | Ask |
| `line-spiral` | Lit lines wound into a spiral | Technology, music | Ask |
| `neon-glyphs` | Rows of glyphs on a floor and ceiling | Games, developers |  |
| `holo-mosaic` | Small tiles that flash like foil | Beauty, events |  |
| `gradient-ascii` | Drifting clouds drawn in characters | Developer tools |  |
| `flux-lines` | Fine lines curling round a field | Science, data |  |
| `pattern-waves` | Print dots swelling in waves | Print, press |  |
| `micro-slats` | Thin slats that turn and catch light | Architecture, property |  |
| `shape-waves` | Circles, squares and triangles in waves | Kids, education |  |
| `aero-shards` | Glass shards on a curve | Automotive, sport |  |
| `ghost-fibers` | Pale fibres crossing slowly | Textiles, wellness |  |
| `crt-warp` | An old curved screen with scan lines | Retro, games |  |
| `acid-squares` | Bulging squares that roll | Clubs, streetwear |  |
| `gradient-waves` | Dunes of colour to a horizon | Travel, music | Ask |
| `light-tunnel` | Streaks rushing out of a centre | Games, launches |  |
| `molten-metal` | Hot metal folding over itself | Foundries, whisky |  |
| `scanner` | A line sweeping over a dotted surface | Security, health tech |  |
| `sliced-waves` | A wave cut into bars | Audio |  |
| `topography` | Moving map contours | Outdoors, surveying |  |
| `web-threads` | Threads meeting at knots | Networks |  |
| `ferrofluid` | Black liquid rising in spikes | Audio, cars |  |
| `lightfall` | Light raining round a globe | Technology, night | Ask |
| `side-rays` | Beams from one corner | Theatre, products | Ask |
| `dot-field` | Dots that swell in diagonal bands | Any trade |  |
| `plasma-wave` | Two bright currents crossing | Energy, audio | Ask |
| `line-waves` | Rows of fine waves | Any trade |  |
| `radar` | A sweeping radar | Logistics, security |  |
| `soft-aurora` | Soft curtains of light | Wellness, sleep | Ask |
| `shape-grid` | Squares that light up now and then | Technology |  |
| `magic-rings` | Thin rings growing from a point | Audio, wireless |  |
| `pixel-snow` | Square snow | Winter campaigns |  |
| `antigravity` | Dashes that swirl round the pointer | Technology |  |
| `light-pillar` | One tall column of light | Launches | Ask |
| `floating-lines` | Fine lines that sway | Any trade |  |
| `grid-scan` | A room of grid lines with a moving scan | Architecture, security |  |
| `color-bends` | Broad bands of folding colour | Fashion, music | Ask |
| `liquid-ether` | Ink moving through water | Art, perfume |  |
| `pixel-blast` | Clouds drawn in blocks | Games | Ask |
| `prismatic-burst` | Split light from a centre | Launches | Ask |
| `gradient-blinds` | Colour seen through blinds | Interiors, film |  |
| `prism` | A prism splitting a beam | Science, optics |  |
| `plasma` | Slow folding colour | Music | Ask |
| `faulty-terminal` | A failing green screen | Developers, games |  |
| `light-rays` | Rays falling from above | Theatre, diving | Ask |
| `galaxy` | A turning galaxy | Space, education |  |
| `dark-veil` | Dim colour behind a veil | Film, perfume | Ask |
| `ripple-grid` | A grid with ripples running through | Technology |  |
| `beams` | Slanted beams that slide | Technology, cars | Ask |
| `dot-grid` | Dots that push away from the pointer | Any trade |  |
| `silk` | Folds of cloth | Fashion, beds |  |
| `lightning` | A bolt with cloud light | Energy, storms |  |
| `dither` | Waves drawn in dither dots | Retro, developers | Ask |
| `threads` | Loose threads that move with the pointer | Textiles, sound |  |
| `balatro` | Painted swirl in flat steps | Games, cards |  |
| `particles` | Points drifting in depth | Science, space |  |
| `liquid-chrome` | Folding metal | Music, fashion |  |
| `aurora` | Northern lights | Travel, sleep | Ask |
| `iridescence` | Soap film colours | Beauty, optics | Ask |
| `waves` | Lines that bend away from the pointer | Water, sound |  |
| `magnet-lines` | Needles that point at the pointer | Engineering |  |
| `hyperspeed` | A night road at speed | Cars, delivery |  |
| `strands` | Lit strands inside a glass ball | Science, AI tools |  |
| `laser-flow` | A laser hitting the floor | Industry, launches | Ask |
| `grid-motion` | Slanted rows of tiles that slide | Portfolios, catalogues |  |

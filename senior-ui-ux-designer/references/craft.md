# Craft: finishing it properly

Read this just before building. A good idea with rough edges reads as cheap; these are the edges, with numbers you can check.

## Type
- Body 16 to 19 px, 45 to 75 characters a line. Wider lines need more line height. Light text on dark needs slightly more line height and weight.
- Three sizes do most of the work. Make neighbours clearly different: the largest thing at least six times the smallest.
- Letter spacing: 0 for text, -0.01 to -0.02em from 32 to 64 px, -0.02 to -0.04em above. Never tighter.
- `text-wrap: balance` on headings, `pretty` on paragraphs. Break by hand only between phrases, and check the break at every width.
- Pull a big T, A or quotation mark a few pixels past the margin so its stem lines up with the text below.
- Load the weights you use. No fake bold or italic (`font-synthesis: none` on headings). Figures in columns: `tabular-nums lining-nums`.

## Space
- Tight inside a group, generous between groups, more above a heading than below it. If every gap is the same, nothing belongs together.
- A caption, unit or source sits 12 to 32 px from its picture, closer than the next heading.
- Empty space should be held by content on three sides. Space left over beside a small box is a hole.
- Use `gap` between siblings, and let components respond to their container, not only to the screen.

## Surfaces
- One light, one direction. A shadow has an offset and a soft edge, in black at low strength. No coloured shadows, no glow, no hard offset blocks.
- A box has a border or a shadow, not both. Inner corner = outer corner minus the gap between them.
- Never a card inside a card. Mark a selected or important row with a tint or a full outline, never a stripe down one side.
- Finish what browsers leave plain, in the site's colours: text selection, caret, focus ring, scrollbar in panels, underline offset, autofill.

## Pictures
- One picture carries the page: edge to edge, or at least 60% of its section, cut by the frame on two sides or more. A rounded box at a third of the width is a thumbnail.
- Name the subject in three words, then set `object-position` so it sits on a third and nothing of it is cut. Never leave the default centre unexamined.
- Words go where the picture has least detail. If there is no such place, crop again or move the words beside it. No dark film over the whole photo.
- Phones get their own crop with `<picture>`: 3 to 4 or 4 to 5.
- Pictures in one set share one light and one grade. If one still looks foreign, make it the smallest or drop it.
- Next to the whole thing, show a detail three to four times closer.
- Photographs or drawings, one language for the page. A drawing never stands in for a missing photograph of something that exists.
- Stock never pretends to be the client's staff, room or work.

## Product screens and devices
- Build the screen in HTML with the product's own nouns: navigation, a title, five to eight believable rows, one row selected and its detail shown. One row done, one next, the rest open.
- Few words: about 45 on a phone screen, 110 in a window, nothing under 12 px as shown.
- One accent, used for what matters. Status colours only where they mean something. One plain UI typeface.
- Show it large: 85 to 100% of its column, or cut by the section's edge. Thin frame or none. Nothing floating round the device.
- Say once, small, that the contents are sample data.

## Charts
Name each line at its end in its own colour and delete the legend. One series in the accent and heavier, the others grey. Mark the point the sentence is about. Put the finding above it as a headline. Labels 12 px or more, about six of them. Check that shares add up and say what they are shares of.

## Movement
| How long | For |
|---|---|
| 100 to 150 ms | Answering a press |
| 150 to 300 ms | A change of state |
| 300 to 500 ms | Panels, layout, page changes |
| 500 to 900 ms | The one planned entrance |

- One planned moment per page, tied to the turn in the story. Everything else answers the visitor.
- About a third of the sections move at all. The same entrance on every block is a template.
- Start fast, settle slowly: `cubic-bezier(.16, 1, .3, 1)`. Leave faster than you arrive. No bounce unless the brand is playful.
- Everything that arrives together is in within a quarter of a second of the first.
- **Hover never moves the thing under the pointer.** Move something inside it, or it slides away at the edge and flickers. Hover never pushes its neighbours.
- Content is visible before any script runs. A script that fails must not leave a blank page.
- Loops stop off screen. Anything moving for more than five seconds has a pause button.
- Reduced motion means the result straight away, with colour and state changes kept.
- Look at the halfway frame and play it backwards. If either looks wrong, the movement is wrong.

## Controls
Every control has: rest, hover, focus, pressed, disabled, loading, error, and selected where it applies. Use the standard control before inventing one. A menu inside a clipped box gets cut off: use `popover`, `<dialog>` or `position: fixed`. Try the task inline before reaching for a pop-up.

Custom drag controls: the page can still be scrolled across them, a second finger doesn't take over, and leaving the window mid-drag doesn't leave them stuck.

Choosing something visual (a colour, a finish) shows the difference on the option itself, keeps the result in view on a phone, and carries the choice into the form.

## Strong enough for daily use
Try each of these on the finished page, or say you didn't:

- A name of 60 letters, a one-letter name, an emoji, an accent, Devanagari
- 0 items, 1 item, 1,000 items; a price of ₹9 and of ₹12,40,000
- Text a third longer (`check.py --long`), browser zoom at 200%, 320 px wide
- Slow connection, no connection, a failed request, the button pressed ten times
- Reload halfway through a form, then the back button
- Keyboard only. Then one finger only

Use `margin-inline`, `padding-inline` and `inset-inline` if the site will ever be in Urdu or Arabic. Format numbers and dates with `Intl` and the right locale.

## Speed
A page under 1.5 MB, no picture over 350 KB, two type families and four font files. Every picture has its width and height; those below the first screen load lazily. At most one 3D scene and four WebGL canvases at a time. The library in `assets/studio/` counts too: load only the files you use.

## Accessibility
Contrast 4.5 to 1 for text, 3 to 1 for large text, icons and field borders. One h1, headings in order. Every field has a label, every control a name. Skip link first. Focus always visible and never under the header. Colour is never the only sign. Changes that happen by themselves are announced (`role="status"`).

# One page or several, smooth scrolling and 3D

## One scrolling page or several pages

Ask the client. If they leave it to you:

| One scrolling page | Several pages |
|---|---|
| One product, one event, one person, a launch | A shop, a clinic, a school, a firm with several services |
| Everything a visitor needs fits in five to eight sections | Visitors arrive from search looking for one part of it |
| The order of the story matters | Pages are read on their own and shared on their own |

Say which you took and why. Going from one page to several later is easy, because each section already has a heading and an address.

```bash
python3 scripts/new_site.py site --name "Marine Works" --sections "Repairs,Yard,Contact" --use "topography"
python3 scripts/new_site.py site --name "Marine Works" --pages "Repairs,Yard,Contact" --use "accordion-gallery" --design site-design
```

It writes the pages in greyscale with a shared header, a phone menu, a footer, the styles and only the library files you name. Everything in `[[brackets]]` is yours to write.

**On one scrolling page:** give every section a menu link and an id, mark the current part in the menu, and make each section its own layout. The main action stays reachable from every point, in the header or a bottom bar.

**On several pages:** change the header or footer in `index.html`, then run `new_site.py site --sync`. Each page has its own title, its own headline and one main action, and its first screen is not a copy of the home page's. Phones and desktops get the same pages. Pages slide into each other through `@view-transition` in `studio.css`; browsers without it just open the page. `check.py site/` tests every page, the links between them and whether the menus match.

To publish as an artifact, send every file of a several-page site with its relative path. A one-page site can go as one packed file.

## Smooth scrolling

`smooth.js` eases the mouse wheel and the jumps to `#sections`. It moves the page's own scroll position, so find-in-page, the keyboard, sticky parts and screen readers keep working. Trackpads and phones are left alone because their scrolling is smooth already, and reduced motion switches it off.

| Markup | Does |
|---|---|
| nothing | Easing is on as soon as the file loads. `<html data-no-smooth>` turns it off |
| `data-parallax="0.15"` | The picture drifts against the scroll. Stay between -0.25 and 0.25, and give the picture spare height |
| `data-pin="2"` | The first child stays on screen for two more screens while `--p` runs from 0 to 1; use `--p` in your CSS |
| `<body data-progress>` | A reading line at the top, for long articles |
| `data-native-scroll` | Leaves a scrolling panel inside the page alone |

Rules that keep it pleasant: never take over the scroll to jump whole sections, never make someone scroll more than two extra screens to pass a pinned part, and never hide text until it is scrolled to. In a React or Vue project, Lenis (MIT licence) does the same job.

## 3D with Three.js

Use 3D when turning the thing tells the buyer something a photo can't: a product, a mechanism, a space, a badge. One scene per page. If a photo would say it as well, use the photo.

**Look before you build.** Find two or three live sites in this trade, or the next one over, that use 3D, and the closest example on threejs.org/examples. Note what the camera does, how the object is lit, how the scroll drives it and how long it takes to load. Take the idea and the technique; build your own scene. Never copy a site's model, textures or code.

**Where models come from,** in this order:

1. The client's own CAD or product scan, exported as `.glb`.
2. Built from code: lathed, extruded and rounded shapes make cups, bottles, boxes, coins and signs. This is the lightest choice and nobody else has it.
3. Open models. Poly Haven and Kenney release theirs as CC0. The Smithsonian marks the ones that are CC0 on each item. Khronos glTF sample assets and Sketchfab have a licence for each model, so read it. Record source, author and licence in `CREDITS.md`, as for photos.

**Start from the library:** `hero-object`, `model-viewer`, `text-3d`, `fluid-glass`, `crystallized-ball`, `lanyard` and the five picture galleries. For your own scene, `window.THREE` is there once `scene3d.js` has loaded. Change `scene3d.src.js` and run `scripts/build_3d.sh` to add one for good.

```html
<div id="cup" data-studio="model-viewer" data-opts='{"src":"cup.glb","spin":false}' aria-label="The cup in 3D. Arrow keys turn it."></div>
<script>
  addEventListener('DOMContentLoaded', function () {
    var cup = document.getElementById('cup').__studio;           // turn(radians), tip(radians), color('#hex')
    addEventListener('scroll', function () { cup.turn(scrollY / innerHeight * 2); }, { passive: true });
  });
</script>
```

A layout that works on a product page: the scene is sticky on one side for the first four or five screens, the words pass on the other side, and each stop turns the object to what the words are about. On a phone the scene sits in the top half and the words pass below it.

**Make it look solid.** Metal and glass need something to reflect, so light them with a room of soft boxes, not one lamp. Put a soft contact shadow under anything that stands. Match the ground to the page so no box shows around the scene. Move slowly, and ease the movement.

**Keep it fast.** `scene3d.js` is about 825 KB before compression, and 210 KB after, so load it only on pages that use it. Keep a model under 2 MB and 100,000 triangles, pictures inside it at 1024 px, and pixel ratio at 1.75 at most. The library pauses a scene when it is off screen and frees its memory on `stop()`.

**Always leave a way in without it.** The page must make sense if the scene never appears: the words are HTML, and a picture stands behind the canvas where the shape matters. With reduced motion the library draws one still view. Anything you can turn by dragging also turns with the arrow keys.

## The library: how much is enough

Backgrounds marked up with `data-studio` use the site's own colours when it has the `tokens.css` that `system.py` makes, and start again in the new colours when the theme changes. Give `colors` in `data-opts` to override that; then choose a second set for the dark theme yourself.

`references/library.md` lists every item by name. Pick for the subject, not for the list:

- One moving background, one 3D scene and at most two text effects on a page.
- Three to five micro-interactions, counting those in `interactions.md`.
- One moving thing in view at a time where people read.
- Text on a moving background needs a plain patch or a dark enough ground. Check it at the worst moment, not the best.
- Show real states only: "Sent", "Done" and progress come from the server, never from a timer. The built-in timers in `micro.js` are for demonstration; pass `request` or call the control yourself.
- `dodge-field` is a joke. Never put it on a button someone needs, such as cancel or decline.

**Where the code comes from.** The names follow popular effect collections, React Bits among them. All the code here was written for this skill. React Bits' own licence (MIT with the Commons Clause) allows its components inside a finished site but not passing them on as a library, so don't paste its source into this skill. In a React project the client can install it themselves under that licence.

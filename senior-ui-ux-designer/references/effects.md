# The ten effects

These are After Effects names. Each has a browser version in `assets/effects.js` that keeps the character of the plug-in. They are recreations: if the client is producing video, they need the plug-in itself.

| Name | Key | What you see | Suits | Avoid on |
|---|---|---|---|---|
| CC Ball Action | `ball-action` | The picture assembles from hundreds of balls | Toys, sport, drinks, events | Faces, legal and medical |
| Pixel Sorter | `pixel-sorter` | The subject streaks in sorted lines, then settles | Music, fashion, tech, galleries | Food, text in pictures |
| S_HotSpots | `hotspots` | Only the brightest areas show, then the rest arrives | Jewellery, cars, night scenes, lighting | Flat, evenly lit pictures |
| Mosaic | `mosaic` | Big blocks sharpen into the picture | Games, software, reveals, launches | Pages with many pictures |
| Stretch Wipe | `stretch-wipe` | The edge of the picture is pulled across the frame | Fashion, sport, case studies, galleries | Small thumbnails |
| S_Shake | `shake` | A short camera shake that dies away | A wrong password, an impact, a drop | Anything being read |
| Dust Overlay | `dust` | Film dust and hairs, all the time | Heritage, film, craft, vinyl | Clinics, food close-ups |
| Minimax | `minimax` | Dark shapes swell and shrink into detail; type goes from fat to sharp | Headlines, ink, tattoo, posters | Very large pictures on phones |
| One Framer | `one-framer` | Six treated frames in half a second | Streetwear, trailers, project switches | Finance, health, older audiences |
| Trapcode Particular | `particular` | Particles stream in and form the subject, or drift like weather | Launches, perfume, science, one word or logo | Long headlines |
| None | | The picture simply appears | Most sites where people come to do a task | |

One Framer is an editing style made with many effects, not a single plug-in, so its frames can be redesigned to suit the brand.

## Use

```html
<img src="ring.jpg" alt="Emerald ring on black stone" data-fx="hotspots" data-fx-on="view">
<h1 data-fx="minimax" data-fx-on="load">Ink that lasts</h1>
<img src="hall.jpg" alt="..." data-fx="particular" data-fx-opts='{"mode":"drift","color":"#ffe9b0","count":60}'>
```

`data-fx-on`: `load` for the first screen, `view` when scrolled to, `hover`, `click`, or `manual` with `Effects.apply(el, name, {on:'manual'}).play()`. Changing the picture and calling `play()` again makes a transition between slides.

| Effect | Options (all have `duration` in ms) |
|---|---|
| ball-action | `cols`, `scatter` 0 to 1, `ground` colour behind |
| pixel-sorter | `direction` vertical or horizontal, `invert` |
| hotspots | `ground`, `tint`; on hover, `share` of the picture that stays lit |
| mosaic | `blocks` across at the start, `steps` |
| stretch-wipe | `direction` right, left, up, down |
| shake | `amount` px, `style` normal, twitchy, jumpy |
| dust | `amount`, `opacity`, `color`, `blend`: `screen` for dark pictures, `multiply` with a dark `color` for light ones |
| minimax | `radius`, `op` erode (dark grows) or dilate (light, or type, grows) |
| one-framer | `hold` ms per frame, `tint` |
| particular | `count`, `size`, `ground`; `mode: "drift"` with `color`, `wind`, `speed` |

## Fit it to the design

- Match `ground` and `tint` to the page, so the first frame already belongs to it.
- On a first screen, keep the effect under 1.5 seconds and never let the headline or main button wait for it.
- The page must make its point with the effect turned off. It is the entrance, not the content.
- Test on a phone-sized screen. Drop `cols` or `count` before dropping the effect.
- Ball Action, Pixel Sorter, HotSpots and Particular read the picture's pixels. Pictures must be inlined or come from the same site; otherwise the library skips the effect and shows the plain picture.
- Particular on a headline draws the letters itself. Check the last frame lines up with the text.
- In React or another framework, call `Effects.apply` after the picture mounts and `.stop()` when it leaves.

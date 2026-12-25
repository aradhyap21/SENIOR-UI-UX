# Apps, forms and charts

For mobile apps, desktop apps and anything people work in. The 18 screen rules still hold; this adds what each platform expects.

## What to get right first

Work down this list. A fault higher up matters more than anything below it.

1. **Everyone can use it.** Contrast, names for screen readers, keyboard, large text.
2. **Touch works.** Size, spacing, an answer to every press.
3. **It is quick.** Pictures sized, nothing jumping while it loads.
4. **It fits the subject and the platform.**
5. **The layout holds** on small, large and turned screens.
6. **People can find their way** and get back.
7. **Forms and errors** help people finish.
8. **Type and colour.**
9. **Movement.**
10. **Charts.**

## Each platform's habits

| | iPhone and iPad | Android | Windows and Mac |
|---|---|---|---|
| Smallest target | 44 by 44 pt | 48 by 48 dp, 8 dp apart | 32 px rows with a mouse; 44 px if it may be touched |
| Main menu | Tab bar, up to five, always with words | Navigation bar with three to five; rail on tablets | Sidebar, plus the menu bar on a Mac |
| Going back | Swipe from the left edge, title of the last screen | System back gesture, everywhere, including closing sheets | Escape closes; window keeps its place and size |
| Main action | Top right, or a full-width button low down | Floating button for making something new, or a full-width button | Toolbar, with a shortcut shown in its tooltip |
| Choosing | Sheet from below, menu from the button, wheel for dates | Bottom sheet, menu, date dialog | Menu, popover, dialog |
| Text size | Follows Dynamic Type, up to the accessibility sizes | sp units, up to 200% | Follows system scaling |
| Edges | Clear of the notch, island and home bar | Drawn edge to edge, contents inset from the bars | Title bar stays draggable |
| Style | Follow the system for bars, sheets and switches; put the brand in content, colour and one signature part | Same, with Material's roles | Same, with Fluent on Windows |

A web page dressed as an app needs only the first, second and last columns' manners, not a copied iPhone bar.

## Touch and gestures

- Answer every press within a tenth of a second, without moving anything around it.
- A swipe or long press is a shortcut. The same action also exists as a visible button.
- Leave the edges to the system. Never put a sideways carousel where a back swipe starts.
- Dragging needs a small distance before it begins, and another way: up and down buttons, or a menu with "Move to".
- Vibrate for a result (paid, failed, snapped into place), not for ordinary taps.
- After deleting, offer Undo for a few seconds. Ask first only when it can't be undone.

## Large text and turned phones

Try the largest text size. Rows grow, labels wrap under their icon, buttons stack. Nothing is cut. Then turn the phone: a fixed header and a fixed footer together shouldn't take more than a third of the height. `check.py` tests the turned phone.

## Forms

- A label above every field, always visible. A hint under it when the format isn't obvious. Never only a placeholder.
- Right keyboard and autofill: `type="tel" autocomplete="tel"`, `type="email"`, `inputmode="numeric" autocomplete="one-time-code"`. Never block pasting, least of all for passwords and codes.
- Don't complain while someone is still typing for the first time. Check when they leave the field. Once a field shows an error, clear it the moment the entry is right.
- On sending: keep everything they typed, put each message under its field, and if there are several, list them at the top as links and move the focus there.
- Say what is wrong and how to mend it: "Five digits are missing. Indian mobile numbers have ten."
- Mark what is optional when most is required, and the other way round.
- Don't ask twice for what they already gave. "Delivery address same as billing" is ticked for them.
- A long form saves itself. Steps show how many are left, and going back loses nothing.
- Enter must not send while someone is composing Hindi, Chinese or Japanese on their keyboard: check `event.isComposing`.
- A button that waits says so ("Booking...") and can't be pressed twice.

## Finding the way

- Five main places at most. The rest under "More" or search. The current place is marked by more than colour.
- The same place looks the same wherever you come from, and has its own address so it can be shared.
- Coming back returns to the same scroll position, filters and half-typed text.
- Don't mix a tab bar, a side drawer and top tabs at one level.
- Signing out and deleting an account sit apart from everything else.

## Waiting, nothing, and going wrong

| Wait | Show |
|---|---|
| Under a third of a second | Nothing |
| Up to a second | The pressed button shows it is working |
| Longer | The shape of what is coming, in flat grey |
| Over ten seconds | How far along it is, and a way to stop or leave |

An empty screen says what will be here and has the button that makes the first one. No connection: show what was saved, say when it was saved, and send later.

## Charts

Ask first whether it should be a chart. One number is a sentence. Three or four numbers are a small table. `python3 scripts/look.py "what the data shows" --in charts` picks the form and says when not to use it.

| Question | Chart |
|---|---|
| How did it change? | Line. Bars if there are only a few periods |
| Which is biggest? | Bars lying down, sorted, names on the left |
| What share? | One stacked bar. A ring only for two to four parts |
| Are we on target? | A bar with a mark for the target, not a dial |
| How spread out? | Dots or a box plot, with a line saying how to read it |
| Two things related? | Scatter, with the odd ones named |
| Where? | A map only if place explains it. Otherwise sorted bars |

- The title says the finding: "Bills doubled in May", not "Monthly bills".
- Write names at the ends of lines instead of a legend. One colour for what matters and grey for the rest usually beats five colours. For more series use `--chart-1` to `--chart-5`, which are chosen to stay apart for colour-blind readers, and add a second difference: line style, shape or a label.
- Bars start at zero. Lines may not, if you say so.
- Few gridlines, rounded axis numbers, units once, figures in line (`tabular-nums`).
- Every chart has its numbers as a table, one press away, and a sentence that says what it shows for people who can't see it.
- Points answer to touch and keyboard as well as the mouse, with targets larger than the dot.
- Design it with no data, one point, a gap, and an enormous value.
- Nothing decorative: no tiny charts that measure nothing, no 3D bars, no progress rings for things without an end.

## Before handing over an app

- [ ] Small phone, large phone, tablet, turned sideways
- [ ] Largest text size, and reduced motion
- [ ] Light and dark looked at separately, if both exist
- [ ] Every control named for screen readers, in the order it is seen
- [ ] Nothing important under the notch, the home bar or the keyboard
- [ ] Every swipe and drag has a button that does the same
- [ ] No connection, slow connection, nothing yet, a hundred of everything
- [ ] App icon drawn, not a letter on a square

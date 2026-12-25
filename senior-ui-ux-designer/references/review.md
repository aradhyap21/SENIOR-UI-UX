# Reviewing a design

Two reviews that don't mix. The first is judgement; do it before you run any tool, or the tool's list becomes your opinion. The second is measurement.

## Part 1: Critique

Look at it as a visitor: phone first, then desktop. Do the main task yourself. Then write, in this order:

**1. Could this belong to someone else?** Cover the logo. Say plainly whether the page was made for this business, and what makes it so or not.

**2. Score it.** 0 is missing, 1 poor, 2 partly there, 3 good, 4 excellent. Most live sites land between 20 and 32 out of 40, so be sparing with fours. Mark a row "doesn't apply" rather than forcing it, and give the total out of what applied.

| | The question |
|---|---|
| Feedback | Do I always know what is happening and where I am? |
| Plain language | Are the words and the order the customer's own? |
| Way out | Can I undo, go back, cancel, clear? |
| Consistency | Does the same thing look and act the same everywhere? |
| Prevention | Is it hard to make a mistake? |
| In sight | Can I see my options, or must I remember them? |
| Speed for regulars | Shortcuts, defaults, repeat last order? |
| Focus | Does everything on the screen earn its place? |
| Recovery | Do errors say what to do, and keep my work? |
| Help | Is help there at the moment I need it? |

**3. How hard is it to think here?** Count the misses. Two or three need attention; four or more are urgent.

One focus a screen. Groups of four or fewer. Related things together. Clear first, second, third. One decision at a time. Four or fewer choices at once. Nothing to remember from the last screen. Detail only when asked for.

**4. Walk through as two or three of these people,** doing the main task:

| Person | Gives up when |
|---|---|
| In a hurry, knows such sites well | There is a tour, no shortcut, one item at a time |
| First time, unsure | Icons have no words, terms aren't explained, the next step isn't plain |
| Uses a screen reader or only the keyboard | Focus vanishes, fields have no names, colour is the only sign |
| Tries odd things | Long names break it, reload loses the form, an empty page says nothing |
| One thumb, on a bus, poor signal | The button is at the top, the form asks too much, nothing is saved |

Add one or two from the client's own customers if you know them. Don't invent facts about them.

**5. Findings,** each with where it is, what is wrong, what it does to the visitor, and the fix. Never bundle two.

- **P0** stops the task. Fix now
- **P1** makes it hard, or shuts someone out. Fix before launch
- **P2** annoys, but there is a way round
- **P3** polish. Keep these few, or they bury the rest

**6. What works.** Two or three things to keep, so the next round doesn't lose them.

**7. One to three questions** whose answers would change the design. Then stop and let the client choose what to fix.

## Part 2: Audit

Run `python3 scripts/check.py site/ --long --shots shots/`, open what it reports, and throw out its false alarms. Then score five things from 0 to 4 for a total out of 20:

| | Looks at |
|---|---|
| Access | Contrast, keyboard, focus, labels, headings, reduced motion |
| Speed | Weight, picture sizes, layout jumping, long scripts, animation dropping frames |
| Consistency | Colours and sizes from named values, or typed in by hand |
| Every screen | 320 px to wide, touch size, drags with a finger, text a third longer |
| Made for this | Repeated template parts, invented content, structure any business could use |

18 or more is excellent, 14 to 17 good, 10 to 13 needs work, below 10 needs a serious rethink. Report what you couldn't test, and how you tested the rest: a phone-sized window in Chrome is not an iPhone.

## Reviewing your own work

You can't see your own page fresh, so change how you look. Read the screenshots, not the code. Look at a quarter size, then at double size on one part. Compare your weakest section with the best competitor's, side by side, and fix that one. If someone left after one screen, what would they describe an hour later? If the answer is a mood, go back to `direction.md`.

Two rounds of fixes, then show the client. When every check passes, the page is sound; it isn't yet good. Spend what time is left on the idea.

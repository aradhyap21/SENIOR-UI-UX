# Working on something that already exists

People ask for these in ordinary words: "it feels flat", "too much going on", "is it ready?". Find the row, do that, and leave everything else alone.

**Refining or redesigning?** Refining keeps the look, the words, the behaviour and anything not mentioned. Redesigning keeps the facts, the content and what it does, and replaces the look: go through `direction.md` again. Never mix them into a polish of a look the client wants gone. If it isn't clear which they mean, ask once.

**Always:** look at the page first, at phone and desktop size. Say the biggest problem before the small ones. Touch only what was named. Ask before changing a fact. Run `check.py` after.

Each word below also works as the first word of a request: "bolder: the pricing section", or `/senior-ui-ux-designer bolder the pricing section`. **help** lists them all, one plain line each.

## Start something

| Command | When they say | Do |
|---|---|---|
| **new** | "make me a website" | All of `SKILL.md`, from the questions on |
| **directions** | "show me some ideas" | `SKILL.md`, steps 1 to 3. Stop once the sheet is shown |
| **compare** | "what do others do?" | `research.md`. Report, build nothing |
| **effects** | "what animations are there?" | Share the two pickers. Build nothing yet |
| **system** | "set up our colours and type" | `system.md`, and show the preview |
| **brand** | "a logo", "a banner" | `brand.md` |
| **ask** | "which chart?", "which font?" | Look it up with `scripts/look.py` and answer |

## Look and judge

| Command | When they say | Do |
|---|---|---|
| **critique** | "what do you think?", "review this" | `review.md`, part 1. Judge first, tools second. Change nothing |
| **audit** | "check it", "is it accessible, fast?" | `review.md`, part 2. Facts with places. Change nothing |

## Change how strong it is

| Command | When they say | Do | Don't |
|---|---|---|---|
| **bolder** | "bland", "boring", "flat" | Find what the rest of the page does that this part doesn't, and bring it up to that. Make one decisive move with what the site already owns, then calm everything around it. Cover the words: does the bare layout still say what matters? | Add effects, colours or fonts. If everything got louder, it got flatter |
| **quieter** | "too loud", "aggressive" | Keep the one thing that should stand out. Lower saturation, weight, movement and the jumps between sizes. Remove decoration | Turn it into grey text on white. Restraint still needs a point of view |
| **distill** | "cluttered", "confusing" | Name the one goal. Cut, merge or tuck away what doesn't serve it. One main action, two others at most, the rest in a menu. Say what you removed | Remove something people need to decide |
| **overdrive** | "wow me", "something nobody has" | Offer two or three different ideas with their cost and wait for a choice. In a tool the wow is speed and feel: a list of 100,000 rows that never stutters, a panel that grows out of its button | Start building before they choose |

## Improve one thing

| Command | When they say | Do |
|---|---|---|
| **theme** | "add a dark mode", "our colours are a mess" | `system.md`: make the values from the colours they already use, swap them in by name, look at both themes |
| **chart** | "nobody reads this graph" | "Charts" in `apps.md`. Write the finding first, then choose the form |
| **typeset** | "the type feels off" | Name the roles, make neighbouring sizes clearly different, fix line length, breaks and spacing. Keep the faces unless they asked for new ones |
| **layout** | "cramped", "messy" | Blur your eyes: what is first, second, third? Regroup by meaning, then set a rhythm of tight and wide |
| **colorize** | "dull", "needs colour" | Give every colour a job. Let the strongest own a whole region. Never the only signal |
| **animate** | "make it move" | Find where movement explains something. One planned moment, the rest answers |
| **delight** | "more personality" | One moment that earns it: finishing, waiting, an empty page, recovering from an error. It must still be nice the hundredth time |
| **clarify** | "people don't understand" | Rewrite with `writing.md`: labels, errors, empty screens, one word for one thing |
| **onboard** | "new users leave" | Find the first moment the product proves itself and remove what stands before it. Example content, a start button in every empty screen, skippable tours, asked once |

## Make it hold up

| Command | When they say | Do |
|---|---|---|
| **adapt** | "make it work on phones" | Rethink, don't shrink. Same content, new order. Thumb reach, no hover needed, own picture crops. Test drags by dragging |
| **harden** | "ready for users?" | The list under "Strong enough for daily use" in `craft.md` |
| **optimize** | "slow" | Measure, fix the largest thing, measure again |
| **polish** | "finish it" | In this order: broken things, missing states, flow, alignment and spacing, then details. Don't perfect one corner. If the idea itself is wrong, say so |

## Set up and keep

| Command | Do |
|---|---|
| **shape** | Plan the screens in words and boxes, with the states of each, before any code |
| **init** | Fill in `assets/templates/BRIEF.md` with the client: who, what they do, proof, words they use, what must not change |
| **document** | `python3 scripts/design_md.py site/ > DESIGN.md`, then add the reasons. Show the client before replacing one they have |
| **extract** | Turn things built three times into one component, and repeated values into named ones. Leave single uses alone |
| **variants** | Three versions of one named part, each a different idea, not three sizes of one. Show them side by side on one page and let the client choose |

Several at once: distill before bolder, layout before typeset, everything before polish.

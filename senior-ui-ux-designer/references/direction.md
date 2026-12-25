# Choosing a direction

Most machine-made pages go wrong before the first line of code: the designer takes the look the category always has. This step stops that. It comes after research and before building.

## 1. What is the visitor here to do?

Decide this for the page, not for the company. A tool's landing page and its settings screen need different things.

| The visitor came to | Pages | The design should |
|---|---|---|
| **Decide** | Landing page, shop, pricing, booking | Be bold and specific. Show the offer, one proof only this business has, and the action in working form (the date picker itself, not a button that leads to one) |
| **Do a job** | App, dashboard, settings, checkout | Disappear. Standard navigation and controls, one type family, fixed type sizes, colour used for action, selection and state. Character lives in one signature detail |
| **Read** | Guide, article, help, documentation | Frame the text strongly and leave the column calm: 60 to 75 characters a line, clear place in the contents, next step at the end |
| **Look** | Portfolio, gallery, showcase | Put the work first and keep the menus out of its way. One decision a screen: which piece to open |

Fail tests: a decide page fails when it could belong to a rival. A do page fails when someone who knows such tools has to stop and work out a control.

## 2. Name the rut, then leave it

Write two lines: the page this trade always ships, and its predictable opposite. Both are out. `python3 scripts/look.py "the trade" --brief` tells you the first one.

These looks turn up whatever the subject, so treat them as already used. Any of them is fine when the client asks for it.

- Cream ground, thin high-contrast serif, terracotta accent
- Near-black ground, one neon accent, glowing edges
- Hairlines, italic serif headline, tiny spaced mono labels
- Flat loud colour, black boxes, hard offset shadows, heavy condensed capitals
- Pale blue-grey, rounded cards, one purple or blue button

Warm subjects (books, families, food) are where cream slips back in. Those worlds are full of strong colour: book cloth, sweet wrappers, enamel tins, school uniforms.

## 3. Look for the idea in the customers' world

List seven things this audience knows by heart: a sign system, a kind of ticket, packaging, a uniform, a map, a ritual, a place. For each write one line on how it looks (ground, colours, lettering, the one mark you would recognise) and one on why it fits what is sold. They should come from at least three different families. If four of the seven are the same kind of object, you stopped at the obvious one. Ask what this business looked like before the web.

Take the discipline of the thing, not a costume of it. A train timetable gives column rhythm and big numerals; it does not mean a fake paper ticket with a torn edge. On a do page the world lends type, colour, density and one signature detail, never the layout or the controls.

## 4. Deal the layout, don't pick it

Left to choose, you will choose what you chose last time. Let the script deal three, then judge them:

```bash
python3 scripts/direct.py "ceramics studio in Jaipur" --purpose decide --has photo,object \
  --name "Neel" --headline "Blue pottery, thrown and painted in one yard" --action "Book a studio visit" --sheet directions.html
```

It prints three directions that differ in opening, story, colour, type, middle and ending, avoids what it dealt before (it keeps a list in `.design/history.json`), and draws the three first screens, on desktop and phone, with the client's own words.

**Show the client the sheet and let them choose before you write site code.** Pack it with `inline.py` if it uses pictures. If they are away, take the first one that passes these checks, and say so:

- Does it have the material it needs? A photograph-led opening without a good photograph is out.
- Could a rival use it unchanged? Then change the opening.
- Does the offer and the action read in three seconds?

Skip the deal when the client has already described the look, when you are adding to a site that has a look, or for a small fix. A clear brief always wins over anything dealt.

## 5. Colour and light

Choose how much colour before which colour, then let `system.md` turn the choice into measured values:

| Amount | What it means | Good for |
|---|---|---|
| Restrained | Neutrals and one accent | Do and read pages |
| Committed | One strong colour holds a third to half of the page | Most decide pages |
| Several | Three or four colours, each with one job | Ranges, children, events |
| Drenched | The page is the colour | One product, one message |

Colour works in fields that own whole regions, not in dots sprinkled over grey. Give each colour one job and keep it. On a coloured ground, make secondary text from that colour or the text colour, never from grey.

Light or dark comes from the scene, so write it: "a cook checking stock at 6 am in a bright kitchen" is light; "someone choosing a film in bed" is dark. If the client wants both, compose both; don't flip one into the other.

## 6. Type

Start from the client's table in `type.md`. Within a row, don't take the first name by habit. Look at the actual letters of the client's name in two or three faces and choose the one where that word looks best. If a face is there because "tech means mono" or "books mean serif", find a second reason or another face.

## 7. Write it down

Before building, save this in `DESIGN.md` (start from `assets/templates/DESIGN.md`), six short lines:

- **Idea:** the one thing this page owns, and the habit it refuses.
- **World:** ground, colours, lettering and the mark you would know with the words removed.
- **Story:** what the visitor understands, then believes, then does.
- **First screen:** what is where, how large, and where the action sits.
- **Signature:** the one detail or movement people will describe to a friend.
- **Not this:** the look you are avoiding.

If a line reads like a mood ("warm and modern"), it isn't decided yet. Keep these notes out of the page's code.

Then build what you wrote, at full strength. The timid version of a good idea is the usual way it fails.

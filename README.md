# Senior UI/UX designer

A skill for Claude that works like a senior UI/UX designer. It asks what you need, studies your competitors, offers three design directions, then builds the one you choose as a website, mobile app or desktop app.

## What it does

- **Asks first.** One scrolling page or several, which effects to use (or none), and whether large type may run off the page.
- **Researches.** Compares three to five competitors and uses what it finds.
- **Offers three directions** with sketches of the first screen, before any site is built.
- **Builds** the pages with smooth scrolling and, if you want it, 3D.
- **Avoids the machine-made look.** Twenty common habits are banned unless you ask for one, such as gradients, three icon cards in a row and made-up figures.
- **Improves designs you already have.** Say "make it bolder", "too busy", "check it" or "add a dark mode".
- **Makes design systems** with light and dark themes, and helps with logos, app icons, charts and social banners.

## What is inside

| Folder | Holds |
|---|---|
| `commands/` | The `/designer:` commands |
| `senior-ui-ux-designer/SKILL.md` | The steps Claude follows |
| `senior-ui-ux-designer/references/` | Guides on layout, type, colour, motion, writing, apps and brand |
| `senior-ui-ux-designer/assets/` | 10 After Effects-style effects and a library of 207 text effects, animations, components, 3D scenes, micro-interactions and backgrounds |
| `senior-ui-ux-designer/data/` | Lookup tables: 208 trades, 80 styles, 25 chart types, 217 rules, 1,934 Google fonts and 22 frameworks |
| `senior-ui-ux-designer/scripts/` | Tools that start a site, make colours, look things up and check the finished page |

To see the effects, clone the repository and open `senior-ui-ux-designer/assets/gallery/library.html` in a browser.

## Install

**Claude Code.** Type these two lines in a session:

```
/plugin marketplace add aradhyap21/SENIOR-UI-UX
/plugin install designer@aradhyap21
```

Or run them in your terminal:

```bash
claude plugin marketplace add aradhyap21/SENIOR-UI-UX
claude plugin install designer@aradhyap21
```

To get a newer version later:

```bash
claude plugin marketplace update aradhyap21
claude plugin update designer@aradhyap21
```

**Claude app.** Zip the `senior-ui-ux-designer` folder and upload it as a skill, if your plan and organization allow it.

## Commands

You can just ask in your own words. The commands are shortcuts, and you can add what to work on after each one:

```
/designer:new a website for my bakery in Pune
/designer:critique index.html
/designer:bolder the pricing section
/designer:system Neel, brand colour #c8421f
/designer:help
```

**Start something**

| Command | What it does |
|---|---|
| `/designer:new` | Design and build a new website, app or desktop app |
| `/designer:directions` | Show three different design directions to choose from |
| `/designer:compare` | Compare competitors on UX, design, pricing and more |
| `/designer:effects` | Pick effects, 3D and animations from the visual pickers |
| `/designer:system` | Make a design system with light and dark themes |
| `/designer:brand` | Make a logo, app icon, social banner or print piece |
| `/designer:ask` | Look up trades, fonts, charts, UX rules or framework advice |

**Get an opinion**

| Command | What it does |
|---|---|
| `/designer:critique` | Give an honest design review with scores |
| `/designer:audit` | Check accessibility, speed and quality with facts |

**Change how strong it is**

| Command | What it does |
|---|---|
| `/designer:bolder` | Make a bland design stronger |
| `/designer:quieter` | Calm down a design that is too loud |
| `/designer:distill` | Simplify a cluttered page |
| `/designer:overdrive` | Get two or three ambitious ideas, then build the one you pick |

**Improve one thing**

| Command | What it does |
|---|---|
| `/designer:typeset` | Fix fonts, sizes, spacing and line length |
| `/designer:layout` | Fix spacing, grouping and visual order |
| `/designer:colorize` | Add colour with a purpose |
| `/designer:theme` | Add a dark mode or tidy up messy colours |
| `/designer:animate` | Add movement where it helps |
| `/designer:chart` | Choose or fix a chart |
| `/designer:delight` | Add one moment of personality |
| `/designer:clarify` | Rewrite confusing labels, errors and text |
| `/designer:onboard` | Improve the first use of a product |

**Get it ready**

| Command | What it does |
|---|---|
| `/designer:adapt` | Make it work well on phones and other sizes |
| `/designer:harden` | Get it ready for daily use: errors, empty states, long text |
| `/designer:optimize` | Make it load and run faster |
| `/designer:polish` | Do the final pass before launch |

**Plan and keep**

| Command | What it does |
|---|---|
| `/designer:shape` | Plan the screens before any code |
| `/designer:init` | Write the client brief for a project |
| `/designer:document` | Write down the design a finished site uses |
| `/designer:extract` | Turn repeated parts into reusable ones |
| `/designer:variants` | Make three different versions of one part |

**In the Claude app**, or if you copied only the skill folder, there are no `/designer:` commands. Use the same words in a sentence: "Use the senior UI/UX designer skill. Bolder: the pricing section."

The scripts need Python 3. Checking pages in a browser also needs Playwright and Chrome, and downloading fonts needs npm.

## Credits

The skill includes Three.js and lookup tables from UI/UX Pro Max (both MIT), and open-licence fonts. It also builds on ideas from Impeccable and Taste Skill. Everything is listed in [CREDITS.md](senior-ui-ux-designer/CREDITS.md), and those parts keep their own licences.

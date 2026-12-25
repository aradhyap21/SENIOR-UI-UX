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
| `senior-ui-ux-designer/SKILL.md` | The steps Claude follows |
| `senior-ui-ux-designer/references/` | Guides on layout, type, colour, motion, writing, apps and brand |
| `senior-ui-ux-designer/assets/` | 10 After Effects-style effects and a library of 207 text effects, animations, components, 3D scenes, micro-interactions and backgrounds |
| `senior-ui-ux-designer/data/` | Lookup tables: 208 trades, 80 styles, 25 chart types, 217 rules, 1,934 Google fonts and 22 frameworks |
| `senior-ui-ux-designer/scripts/` | Tools that start a site, make colours, look things up and check the finished page |

To see the effects, clone the repository and open `senior-ui-ux-designer/assets/gallery/library.html` in a browser.

## Install

**Claude Code**

```bash
git clone https://github.com/aradhyap21/SENIOR-UI-UX.git
mkdir -p ~/.claude/skills
cp -r SENIOR-UI-UX/senior-ui-ux-designer ~/.claude/skills/
```

**Claude app:** zip the `senior-ui-ux-designer` folder and upload it as a skill, if your plan and organization allow it.

## Try it

- "Design a website for my bakery in Pune."
- "Make a design system for my salon, light and dark."
- "This page feels bland. Make the pricing section bolder."
- "Which chart should I use for appointments per week?"

The scripts need Python 3. Checking pages in a browser also needs Playwright and Chrome, and downloading fonts needs npm.

## Credits

The skill includes Three.js and lookup tables from UI/UX Pro Max (both MIT), and open-licence fonts. It also builds on ideas from Impeccable and Taste Skill. Everything is listed in [CREDITS.md](senior-ui-ux-designer/CREDITS.md), and those parts keep their own licences.

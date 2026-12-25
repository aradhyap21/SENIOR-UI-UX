# Micro-interactions and details

Three to five on a page is usually right. An interaction earns its place when it answers a question the visitor has: can I press this, did it work, what is chosen, what changed. Repeating one everywhere turns it into noise, and it is the fastest way to make a page look generated.

Code is in `assets/interactions.css` and `.js`; the comments show the markup.

## The eleven

| Name | What it does | Put it on | Leave it off |
|---|---|---|---|
| Arrow relay | Arrow leaves one side as its twin arrives on the other | The one main button or link that goes to another page | Every other button. One arrow per screen |
| Letter roll | Letters roll up one after another | Short menu words in a site with some swagger | Labels over 14 letters, forms |
| Square fill | A small square grows to fill the button | The second button beside a solid one | A page that already has arrow relay beside it |
| Tracing line | A line draws itself round a box | The one plan, room or product you recommend | Every box in a grid |
| Lift and tilt | An object lifts and leans toward the mouse | Things that are objects: books, records, cards, boxes | Text panels, tables |
| Brackets | Square brackets close in on a word | Menus in technical or editorial sites | Beside pen underline |
| To sent | Button goes from Send to Sending to Sent with a tick | Every form. It is the same as "Send to sent" | Never show Sent before the server has answered |
| Selection hop | The marker hops to the chosen option | Sizes, times, dates, quantities | Page navigation (use sliding tabs) |
| Plus to cross | The plus turns into a cross | Questions that open, add and remove | Menus with a hamburger icon |
| Pen underline | A pen stroke draws under a word | Links in handmade, editorial, personal sites | More than one kind of link |
| Cursor ring | A thin ring trails the mouse and grows over links | Portfolios, galleries, fashion | Shops, forms, dashboards, touch screens |

## The details

| Name | What it does | Notes |
|---|---|---|
| Button squeeze | Buttons shrink slightly while pressed | On every button. This is the pressed state |
| Loading shimmer | A flat band crosses grey placeholders | Only if loading takes over about 300 ms. Placeholders match the final layout |
| Basket fly | The product picture arcs into the basket | Shops. The basket count must change as well |
| Sticky book bar | Price and button stay at the bottom once the main button is off screen | Booking and product pages, phones above all. Leave room so it never covers content |
| Instant form tick | A tick draws as soon as a field is right | Complain only after the person leaves the field, and say how to fix it |
| Sliding tabs | The line slides to the chosen tab | Two to five views of the same thing |
| Count up numbers | A number counts to its value once | True figures only, with a source. The final number is in the HTML |
| Scroll reveal | A mask opens over a picture or heading | One or two per page. Nothing fades, and text is never hidden waiting for scroll |
| Send to sent | See "To sent" | |

## Pairings that work

| Site | Use |
|---|---|
| Restaurant, café, bakery | Pen underline, selection hop on times, sticky book bar, send to sent |
| Shop | Basket fly, selection hop on sizes, sticky book bar, instant form tick |
| Software | Sliding tabs, plus to cross, brackets, instant form tick |
| Law, accounting | Plus to cross, instant form tick, send to sent. Nothing else |
| Portfolio, fashion | Cursor ring, letter roll, scroll reveal |

All of these work from the keyboard as well as the mouse, and none depends on hover to show something a phone visitor needs.

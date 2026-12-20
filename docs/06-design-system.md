# Brand Book: Design System

This is the look of the app itself: Clients, New client, the panels around the brand book, Download, Pro. It is not the look of the brand book pages. Those come from the templates and the client's own colours and fonts.

**The idea in one line:** a quiet grey room with white cards and one near-black rail, so the client's colours are the loudest thing on screen.

We borrow the feel of the references, never a brand. No logos, names, exact colours, the dot-matrix numbers or the glowing gradients are copied.

**The references, by number:**
1. The timesheet dashboard (lime ring, black icon rail)
2. The athletic score phone card
3. The health data screen (grey list, yellow "Go Pro")
4. The dark stats grid
5. The workflow overview (dark rail, "1H 4H 24H" pills)
6. The savings app (orange round-ups)
7. The live feed with notifications

## 1. Colours

| Token | Value | Use | Why, from the references |
|---|---|---|---|
| `--canvas` | `#EDEDEA` | The page behind everything | 1, 3 and 5 sit on a soft grey, which makes the white cards lift without shadows. |
| `--surface` | `#FFFFFF` | Cards, panels, inputs | 1, 2 and 5 put every group of content on a white card. |
| `--surface-sunken` | `#F5F5F3` | A panel inside a card, table rows, empty drop zones | 1 nests light grey panels ("Worked Today") inside the white card. |
| `--ink` | `#18181B` | Headings, body text, the rail, primary buttons | 1, 5 and 7 use one near-black for the rail and the text, so the whole app has two values: grey and black. |
| `--ink-muted` | `#65656B` | Labels, hints, secondary text | 1 and 5 grey out labels ("Projects", "% Within SLA") and keep numbers black. Passes 4.5:1 on white and on the canvas. |
| `--ink-on-dark` | `#FFFFFF` / `#A1A1A6` | Text and idle icons on the rail | 5's rail icons are grey until chosen, then white. |
| `--line` | `#E2E2DF` | Hairlines between rows, input borders | 1's table rows and 2's grid use thin lines, not boxes. |
| `--accent` | `#D4F25C` | Pro badge, "Pay," the chosen item in the rail, "Saved" tick | 1's lime ring and 3's yellow "Go Pro" pill: one bright colour, used rarely, always with black text on it (14:1). |
| `--success` | `#1E7F43` | "Saved," "You're on Pro" | 5's green progress bar. |
| `--error` | `#C93A3A` | "We need the logo as an SVG file," failed payment | 7's red notification badge. |
| `--warning` | `#B25A12` | The watermark note on free downloads | 6's orange and 7's orange retry, darkened so it reads as text on white. |

**Rules**
- The accent is never a background for a whole card or screen. It marks one thing per screen at most.
- Never use the accent, success or error colours inside the brand book preview. That area shows only the client's colours.
- Every pair above has been checked: text is 4.5:1 or more on the surface it sits on.

## 2. Fonts

All three are free to bundle (SIL Open Font License) and ship with the app as files, never loaded from Google.

| Role | Font | Weights | Why, from the references |
|---|---|---|---|
| Headings and big numbers | **Geist** | 500, 600 | 2's "87," 5's "96%" and 1's "Activity" are a tight, plain grotesk, set large with closed-up spacing. Geist has that shape and sharp numbers. |
| Body, buttons, inputs | **Inter** | 400, 500 | 1's table and 7's feed are small, even and easy to scan. Inter is built for small sizes on screens and has tabular figures for prices in naira. |
| Small labels only | **Geist Mono** | 500 | 2's "ATHLETIC SCORE" and 6's "NEXT DEPOSIT" are tiny spaced capitals in a mono. We use it only for labels like "PAGE 03" and "PRO." |

These are the app's fonts only. The fonts a designer picks for a client live in the templates.

## 3. Type sizes

Laptop first. On a phone (under 768 px wide) the three largest sizes step down.

| Name | Font | Size / line height | Spacing | Phone | Used for |
|---|---|---|---|---|---|
| Display | Geist 500 | 56 / 60 | -0.03em | 40 / 44 | The line on Home, the naira price on Pro |
| Title | Geist 500 | 32 / 38 | -0.02em | 26 / 32 | Screen titles: "Clients," "Choose template" |
| Heading | Geist 600 | 20 / 26 | -0.01em | 18 / 24 | Card titles, panel titles ("Colours") |
| Body | Inter 400 | 15 / 22 | 0 | same | Everything else |
| Body strong | Inter 500 | 15 / 22 | 0 | same | Buttons, names in lists |
| Small | Inter 400 | 13 / 18 | 0 | same | Hints, file names, "Saved" |
| Label | Geist Mono 500 | 11 / 14 | +0.08em, capitals | same | "PRO," "PAGE 03," colour codes |

**Why:** 1, 2 and 5 pair one very large heading or number with small, quiet text. A big jump between sizes, not many sizes, is what makes them feel calm.

## 4. Spacing

A 4 px step. Use only these: **4, 8, 12, 16, 24, 32, 48, 64.**

- Inside a card: 24. Inside a small card or panel: 16.
- Between cards: 16. Between sections of a screen: 48.
- Between a label and its input: 8. Between form fields: 16.
- The rail is 72 wide, with its icons 8 apart.
- Screen edges: 32 on a laptop, 16 on a phone.

**Why:** 1 and 5 have generous padding inside cards but tight gaps between them, so cards read as one set. 4's grid shows the same tight gap.

## 5. Corners

| Token | Value | Used for | Why |
|---|---|---|---|
| `--radius-lg` | 24 | Cards, the app frame, modals | 1, 2 and 5 round their cards a lot; nothing in the references has a sharp corner. |
| `--radius-md` | 16 | Panels inside cards, template thumbnails, the logo drop zone | 1's inner panels are a step less round than the card holding them. |
| `--radius-sm` | 10 | Colour swatches, small menus | 4's small tiles keep a gentle corner at small sizes. |
| `--radius-pill` | 999 | Buttons, inputs, chips, tabs, badges | 1's search, 3's "Try it," 5's "1H" tabs and 6's price chip are all pills. |

**Rule:** an inner corner is always smaller than the corner around it.

**Depth:** no shadows on cards. White on grey does the work, as in 1, 3 and 5. Only menus and modals get one soft shadow: `0 8px 24px rgba(24, 24, 27, 0.08)`.

## 6. Buttons

All buttons are pills, 44 px tall (36 px for the small size), with 20 px on each side and Inter 500 at 15 px. Icons are Lucide at 18 px, 8 px from the text.

| Kind | Look | Used for | Why |
|---|---|---|---|
| Primary | `--ink` fill, white text | The one thing on each screen: "Create," "Download," "New client" | 5 and 7 make black the colour of action. One black button per screen. |
| Secondary | White fill, 1 px `--line` border, `--ink` text | "Add a page," "Logo assets," "Log in" | 4's "View all countries" is an outlined pill next to quieter text. |
| Quiet | No fill, `--ink` text, `--surface-sunken` on hover | "Cancel," "Back," links in panels | 5's unchosen "4H 24H 72H" tabs are plain text until chosen. |
| Pro | `--accent` fill, `--ink` text | "Pay," "Go Pro" only | 3's yellow "Go Pro." Bright means money, so it appears nowhere else. |
| Icon | 40 px circle; white on the canvas, or `#2A2A2E` on the rail | The rail, close, more | 1's round icons on the black rail. |

**States**
- Hover: primary lightens to `#2A2A2E`; secondary border turns `--ink`.
- Pressed: scale to 0.98 for 100 ms.
- Focus: a 2 px `--ink` ring, 2 px away from the button. Always visible from the keyboard.
- Loading: the text stays and a Lucide `loader-2` spins in place of the icon, so the button keeps its width. "Getting your files ready…"
- Disabled: 40% opacity, no hover.

## 7. The brand book screen

**Changed on 17 December:** the brand book works like a website, after Vessa's guidelines (layout only, nothing copied). The book is the page; the app stays out of its way. This replaces direction A, "Docked panel" (16 December), which kept the book in a box inside the app.

**Changed again on 17 December:** the light contents column on the left is gone. It was too close to Vessa's own navigation, and you asked for our own.

**Changed on 19 December:** chapters and a side menu, after two brand portals you shared (how they work, not their look). The full-screen index is gone.

- **Chapters:** the book's sections fall into chapters by kind: Introduction, Logo, Colour, Typography, Graphics and motion, Imagery, Voice, Applications and Downloads. A new section joins the end of its own chapter.
- **The side menu (laptop, 1024 and wider):** a column 272 wide on `--canvas`, beside the book, which stays in place while the book scrolls. From the top: "←" for Clients, the client's logo on a small white tile, the name in the heading font and "Brand guidelines" under it, and a button to hide the menu. Then a round search field (the "/" key goes to it). Then the chapters, each a row with a 28 px picture drawn in the client's colours, logo or font, the name, and how many parts it has in `--font-label`. The chapter being read is a white card; its parts are listed under it, along a 1 px `--line`, with a 2 px `--ink` mark beside the part in view. Other chapters open with a click and stay open. At the foot: Customise with Preview and Share as icons, Download PDF across in `--ink`, then "Made with Brand Book" and the month.
- **Hidden menu:** the book takes the whole width and a white pill floats at the bottom centre: show the menu, the chapter's picture, "Client / Chapter", previous and next part, then Preview, Customise, Share and Download as icons.
- **Motion:** a chapter's parts open in 0.3 s; the menu hides in 0.28 s; the book glides to a chapter or part. All ease out, nothing bounces, and all of it is off for people who turn motion off.
- **Chapter openers (on unless switched off in Customise, Style):** a banner at the start of each chapter: its number, its name very large and one line, on the brand's colours in turn, in the book's own fonts. On screen only; the PDF is unchanged.
- **Tablet and phone, under 1024:** the slim top bar stays, with the part being read as a button that opens the same menu as a sheet from the left, with × to close.
- **Customise:** a white drawer, 380 wide, slides in from the right under the bar. On wide screens (1280 and up) the page moves over to make room. Style and Sections tabs; desktop, tablet and phone preview sizes. Style: look, colours, fonts (pairing cards, then "Your own fonts": a row each for headings and body, `--surface-sunken`, ringed in `--ink` when changed, with Change opening a search over Google Fonts with kind filters, each name in its own face, and "Upload a font file"). Sections: "Shuffle layouts" (a secondary button), the section list, then the library.
- **Tablet, under 1024:** the top bar: Customise and Share show only their icons; Download keeps its words.
- **Phone, under 768:** the client's name hides, all three tools are icons only, and the drawer fills the screen.

**Why:** the brand book is what the designer sells, so it gets the whole window, and the client sees the same page the designer does. The app's own look stays quiet: a light menu beside the book that folds away when you want the whole page.

## 8. Tokens to copy into the app

```css
:root {
  --canvas: #EDEDEA;
  --surface: #FFFFFF;
  --surface-sunken: #F5F5F3;
  --ink: #18181B;
  --ink-muted: #65656B;
  --ink-on-dark: #FFFFFF;
  --ink-on-dark-muted: #A1A1A6;
  --line: #E2E2DF;
  --accent: #D4F25C;
  --success: #1E7F43;
  --error: #C93A3A;
  --warning: #B25A12;

  --font-heading: "Geist", system-ui, sans-serif;
  --font-body: "Inter", system-ui, sans-serif;
  --font-label: "Geist Mono", ui-monospace, monospace;

  --space-1: 4px;  --space-2: 8px;  --space-3: 12px; --space-4: 16px;
  --space-6: 24px; --space-8: 32px; --space-12: 48px; --space-16: 64px;

  --radius-sm: 10px; --radius-md: 16px; --radius-lg: 24px; --radius-pill: 999px;
  --shadow-float: 0 8px 24px rgba(24, 24, 27, 0.08);
}
```

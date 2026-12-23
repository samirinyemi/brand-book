# Brand Book: The website's look

> **Not in use.** This was the first version of the landing page. On 23 December the second version was picked instead: docs/08-website-second-version.md decides the look now. This file is kept as a record. The first version's code is in git, at commit 9369bcb.

This is the look of the landing page, the page a visitor sees before signing in. It is not the app's own screens (docs/06-design-system.md) or the brand book pages (the templates).

**The look in one line:** a white page, big dark words, thin lines, and lime only where we want a click.

**The idea in one line:** the page reads like a brand book. The logo goes in on the first page, and the visitor turns the pages it became.

**The direction:** B, "The page reads like a book", picked on 23 December from three. A was the logo becoming the book, and C was the whole book on one sheet.

We borrow the feel of the pictures, never a brand: no logos, words, pictures, exact colours or whole layouts are copied. The pictures are in "Image references./landing", which stays out of git.

## 1. What the pictures taught us

Sizes are measured from the pictures and worked out for a 1440 px wide window, so they are close, not exact.

| Picture | What we saw | What we take | What we leave |
|---|---|---|---|
| **Attio** | White page. Headline about 65 px, `#141618`. Grey line under it. Buttons 37 px tall. Nav line `#E9E9E9`. The product starts inside the first screen. | A lot of white around few words, and the real product in view at once. | The blue glow, the fake window frame, two buttons side by side. |
| **Exa** | One blue everywhere (`#0E17E4`). Headline about 60 px. Tabs sit on top of a panel that works. | Tabs that let a visitor try the product before signing up. | The full-colour background, the serif headline, the 3D floor. |
| **Standards** | Grey page (`#F0F0F0`). Headline about 53 px, on the left. One red full stop (`#FF2E00`). Black stage under it. | Words on the left, and one small, strict use of colour. | The coloured full stop: that is their signature. |
| **Base** | White page. A list of sections on the left, the content on the right, and one thin dark line (`#111111`) between parts. | The list beside the page, and the thin dark line that starts a new part. | The blue square, the butterfly made of bars. |
| **Dropbox** | Pale lines show the grid, and flat blocks of colour sit exactly on it. | Lines that show how the page is built. | The coloured blocks and their colours. |
| **Jitter** | White page (93% of the picture). Headline about 81 px, lines almost touching. One purple button (`#B594FF`) with dark words, 60 px tall. | The biggest words of all six, and one bright button with dark words. | The purple, the row of customer logos: we have no customers to show yet. |

**What all six share:** one headline, one or two colours at most, thin lines instead of boxes, and nothing else fighting for attention.

## 2. Colours

| Token | Value | Use | Why |
|---|---|---|---|
| `--site-page` | `#FFFFFF` | The whole page | Attio, Base, Dropbox and Jitter are white. The app is grey, so the website feels lighter than the tool. |
| `--site-stage` | `#F5F5F3` | Only behind brand book pages | White pages need something to sit on. |
| `--ink` | `#18181B` | Words, the thin dark lines, the small button in the bar | The same near-black as the app. 17.7:1 on white. |
| `--ink-muted` | `#65656B` | Second lines, notes | 5.8:1 on white, 5.3:1 on the stage. |
| `--line` | `#E2E2DF` | Thin lines inside a part | Attio, Jitter and Dropbox. |
| `--accent` | `#D4F25C` | The big "Start free" button | Jitter's one bright button. Dark words on it are 14:1. |
| `--accent-hover` | `#C6E64A` | That button under the pointer | |

**Rules**
- Lime appears twice on the whole page: "Start free" at the top and "Start free" at the end. Never two on one screen.
- The "Pro" label has a thin dark outline, not lime: it sits close to the last "Start free", and lime there would make two on one screen.
- Lime is never used for words, lines or backgrounds: it is too pale to read on white (1.3:1).
- All other colour on the page comes from the clients' brand books.
- In the app, lime still means Pro and Pay (docs/06). On the website it only means "Start free".

## 3. Fonts and sizes

The same fonts as the app, already bundled, so going from the website to the app feels like one product.

| Name | Font | Laptop (1280 and up) | Small laptop (1024) | Tablet (768) | Phone | Used for |
|---|---|---|---|---|---|---|
| Headline | Geist 600, -0.04em | 96 / 92 | 80 / 78 | 60 / 60 | 44 / 44 | The promise, once |
| Section | Geist 600, -0.03em | 48 / 50 | 44 / 46 | 40 / 42 | 32 / 35 | The first line of each part |
| Price | Inter 500, -0.03em | 72 / 72 | 64 / 64 | 64 / 64 | 48 / 48 | ₦0 and ₦15,000 |
| Lead | Inter 400 | 20 / 30 | 20 / 30 | 18 / 28 | 17 / 26 | The line under a big line |
| Body | Inter 400, 500 | 16 / 24 | same | same | 16 / 24 | Everything else |
| Code | Geist Mono 500 | 13 / 18 | same | same | same | Colour codes, page numbers, file names |

**Rules**
- The headline is on two lines on a laptop and tablet: "Your client's brand book," then "done in minutes." At 96 px the longer line is 1,057 px wide, so it fits a 1280 screen. On a phone it takes three lines.
- On phones narrower than 375 px, the headline shrinks with the screen, so no word is cut.
- Prices are in Inter, because Geist has no ₦ sign.
- Each part has its name and page numbers in plain words on the left, like a book's margin. No small capital labels. Geist Mono is only for facts.
- Words are on the left, as in Standards and Base. Never centred.

## 4. Space and lines

- **Grid:** 12 columns, 24 between them, up to 1216 wide. Page edges: 32 on a laptop and tablet, 16 on a phone.
- **Between parts:** 144 on a laptop, 112 on a tablet, 80 on a phone. **Inside a part:** 24, 32 or 48. Big space between ideas and small space inside one is what makes the page calm.
- **Dark thin line** (1 px, `--ink`): starts each new part, from edge to edge of the grid. It comes from Base.
- **Pale thin line** (1 px, `--line`): between rows inside a part.
- No cards, no shadows, no gradients. Lines and space do the work.

## 5. Corners and buttons

**Rule:** buttons are round, everything else is straight. Brand book pages have square corners, like paper.

| Button | Look | Where |
|---|---|---|
| Big "Start free" | Lime pill, dark words, 56 tall, Inter 500 at 17, arrow icon | Top and end |
| Small "Start free" | Dark pill, white words, 40 tall | The bar, always in reach |
| "Log in" | Plain dark words, 44 to tap | The bar, the end, the footer |
| "Back", "Turn the page" | Plain words, 44 to tap. "Back" is grey on the first page. | Under the open book |

- Under the pointer: lime turns `--accent-hover`, dark turns `#2A2A2E`, plain words get a line under them.
- Pressed: 0.98 in size for 100 ms. Keyboard: a 2 px dark ring, 2 px away.
- "Start free" is always those two words.

## 6. What moves, and why

Three things move. Everything else stays still.

| What | How | Why |
|---|---|---|
| **1. The book opens.** Once, when the page opens. | The cover slides out from behind the logo page. 0.9 seconds. The words and buttons are there from the start. | It shows what we do faster than words can: the logo becomes a book. |
| **2. Turning the page.** | The next two pages fade in over 200 ms. The book never turns by itself. | The visitor is reading a real brand book, at their own pace. |
| **3. Buttons.** | The small press and colour change above, 100 to 150 ms. | It tells the finger it worked. |

**Nothing else:** no parts fading in on scroll, no loops, no moving backgrounds, no numbers counting up. A calm page has to hold still. For people who ask their device for less motion, everything is in place at once and pages change without sliding.

## 7. The page

1. **Bar.** "Brand Book" on the left, "Log in" and the small "Start free" on the right. White, with a pale line under it. It stays at the top.
2. **The promise.** The headline, then the lime "Start free" and "Free for your first client. No card." Nothing beside it: a contents list was tried and taken out, so the headline has the whole width.
3. **The open book.** Under them, on the stage: the logo as uploaded, and the cover it became. The line under it says the client is made up. "Turn the page" goes through all 11 pages, two at a time.
4. **Five chapters.** The logo (2–3), the rules (4–5), the colours (6–7), the type (8–9) and in use (10–11). Each has one big line, one sentence and its two real pages. Some sit side by side as a spread, and some have one page large and the other small, so the page has a rhythm.
5. **How it works.** Three numbered steps, then the same client's cover in Studio, Index and Marquee. This answers "it will look like a template".
6. **What it costs.** ₦0 and ₦15,000, large, in two rows with thin lines. "Paid once, for one year. It doesn't renew by itself."
7. **Your turn.** "Your client said yes to the logo. Send the brand book today." and the lime "Start free". Then a thin line and a one-line footer.

**One client all the way through:** Lagoon Swim Co., a client we made up, in the Index template, because Index prints big page numbers that match the chapters.

**What stays from the draft:** the promise, "Start free", "Log in", the real pages drawn by the templates, the price from src/lib/plan.ts, and #/start and #/log-in.

**Free and Pro, said truthfully:** only Pro downloads logo files, as SVG in the Figma download. On free, the logo versions can be seen, not downloaded.

**On a phone:** one column, in the same order. Two pages side by side become one above the other. Nothing is hidden, and the page never slides sideways.

## 8. How we know it is right

- Someone who sees only the first screen can say what Brand Book does.
- Cover the logo and the pages: what is left is black, white, grey and one lime button.
- Put it beside the six pictures: it belongs with them, and nobody could say which one it copies.
- Every brand book page is real, and every button goes where it says.
- Nothing is cut off at 1280 × 800, 1024 × 768, 768 × 1024 and 375 × 812.
- All words are 4.5:1 or better, everything works from the keyboard, and it is calm with less motion turned on.

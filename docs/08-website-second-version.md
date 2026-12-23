# The website, second version

This is the main landing page, picked on 23 December over the first version (docs/07-website.md). It was built on the `website-second-version` branch and now lives on `stage-4`. This file decides the landing page's look and motion.

## The idea

A brand book takes its look from the client's logo, so the website does too. Pick one of three logos and the book, the background pattern, the buttons and the lines all change to that client.

## What comes from vessa.design, and what is ours

| Borrowed feel | Ours |
|---|---|
| A pale page with one strong field of colour around the real product | The field is printed with the client's own mark: leaves, beans or waves |
| Thin lines that frame the page | Solid lines with ticks, like a logo's construction drawing |
| Large, tight, plain headings | Our own words, on the left |
| Small working examples in cells | Real brand book pages, drawn by the templates |
| Smooth scrolling | Scrolling turns the book's 11 pages |

No Vessa words, pictures, colours or code are used.

## The page's order

1. Headline and Start free
2. The book: pick a logo, scroll to turn the pages, or pick a page by name
3. The problem, in a few lines
4. How it works, in three steps
5. Change one thing: colour, fonts, logo versions, extra pages
6. Same logo, three books
7. Price
8. Questions
9. Start free, in Brand Book's own near-black and lime

## What moves, and why

- **Pages turn as you scroll:** shows the whole book without leaving the page.
- **Colour spreads from the logo you pick:** shows that everything follows the logo.
- **The problem lights up as you read:** keeps the reading pace.
- **Demos open once as they arrive:** colours come out of the logo, files come out of the book.

GSAP does the motion (ScrollTrigger and SplitText) and Lenis does the smooth scrolling. With "reduce motion" on, nothing pins, turns or slides, and the page names open pages at once.

## Rules

- The website's code loads only for visitors who aren't signed in.
- Website styles start with `ws-` and never reach inside a brand book page (`.bb-page`).
- Brand book pages are real, and the clients are made up (src/lib/samples.ts).

## Where it is

- src/screens/Landing.tsx: the page and its words
- src/website/: the field, the book, the demos and the scrolling
- src/styles/landing.css: the look

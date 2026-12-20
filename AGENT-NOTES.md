# Morning notes: brand-os, the night of 17 December

Everything is on the `brand-os` branch in `Claude code/brand-book-os`, at **http://localhost:5174**. Nothing is pushed and nothing is live; brand-book-nine.vercel.app hasn't changed. Your own client in that browser wasn't touched; I tested on a separate copy (check.localhost:5174).

## What's new tonight

1. **Our own navigation.** The contents column (too close to Vessa's) is gone, so the book runs the full width. A slim top bar shows the client, the section you're reading and a reading-progress line. Click the section name for a full-screen index: one card per section, each with a small preview in the client's colours and fonts.
2. **Motion section.** The client's own SVG logo animates from its shapes: Draw in, Rise or Build. Four motion styles of our own (Gentle, Crisp, Bouncy, Measured) set the curves and timings, and they copy as CSS. The logo stays still for people who turn motion off.
3. **Preview sizes.** Customise shows the book at desktop, tablet or phone width.
4. **Your own fonts.** Under the pairings in Customise → Style:
   - Replace the heading or body font with any Google Fonts family: search a built-in list of popular ones (each shown in its own face), or type any name.
   - Or upload a WOFF2, WOFF, TTF or OTF file, up to 1 MB.
   - A name Google doesn't have gets a plain message. The PDF waits for every font.
5. **A clean Geist and Inter pairing** in both looks, in place of Switzer.
6. **More layouts.** Introduction: Cover, Centred, Logo first. Typography: In use. Applications: Card first, Posts first, Wall. Principles: Numbers. Tone of voice: Table. New section: Pull quote.
7. **Shuffle layouts.** Customise → Sections gives every section a fresh layout in one click, with neighbours never sharing one.
8. **The PDF follows the book.** Pages come in your section order. Sections you add (Statement, Principles, Tone of voice, Motion, your own) are now in the PDF, drawn in the same look; hidden sections drop out. The Index look's printed contents list the real pages.
9. **brand.json and llms.txt.** The Assets section's brand data now holds:
   - colour roles, codes, usage shares and readable text colours
   - fonts with their source, and the type sizes
   - logo rules: clear space, smallest size and the wrong ways
   - the motion curves, voice, principles and sections

   The same brand also downloads in plain words as llms.txt, for an AI to follow.

10. **Six more sections**, so a book now runs to 18 pages or more. A new book starts with them, and they're also in the library:
    - **Contrast:** every colour on every other, with its grade, or only the safe pairs.
    - **Grid and spacing:** the 12 columns over a page and the spacing scale, or three page layouts.
    - **Icons:** a set drawn in one line style, in a grid or on the main colour.
    - **Graphic elements:** a logo pattern, a close crop and colour bands.
    - **Stationery:** a letterhead, an envelope and a compliments slip. Click the address to change it.
    - **Digital:** a website, an email signature and profile pictures. Click the headline to change it.

11. **Moving and resizing on the page.** In Customise, click any words you can type into (titles, intro lines, statements, principles, voice and so on), or the main logo on the opening and Logo sections. A frame appears with a grip to drag, a corner to resize, − and + buttons, and Put back. Moves hold at every screen size and on the PDF pages drawn from the web book. When a section has something moved, the PDF prints that section from the web book instead of the look's own A4 pages, so the move shows.

12. **Brand site download.** Assets has a new row, Brand site (HTML): the whole guide as one web page file, about 1 MB, with its fonts inside and working downloads for the logo, CSS, brand data and AI summary. Colour codes copy on click. A designer can email it or put it on any host, and the client reads it in a browser. It's view only. The animated logo shows still in it. This stands in for the share link until accounts exist.

13. **Share link, without accounts.** The Share button now makes a link with the whole brand packed into it (after the "#", which browsers never send to a server). It opens the book view only: no Customise, no Share, nothing typeable, just reading and downloads, and it never touches the reader's own saved work. For the China test brand the link is about 1,400 characters. Logos and colours from a link are checked again on the way in. Fonts uploaded as files don't travel in a link. A link only shows the brand as it was when made; a hosted link that stays up to date still needs accounts. "See it as your client will" opens it, which is also the client preview.

14. **Draft the words (AI), switched off until you turn it on.** Type a few sentences about the brand, press Draft the words, and the AI writes the statement, three principles, the tone of voice, the type samples, the website headline and the line under every section. Statement, Principles and Voice are added if the book doesn't have them. Every drafted section shows "Drafted, check it" with Looks right in its bar, and Undo the draft puts the whole book back. Here at localhost it says plainly that AI isn't switched on.

15. **Move any block, not just words and the logo.** In Customise, click a colour tile, a contrast card, a mock-up or any other block, and the same frame appears: drag, resize, or put back. A moved block shows in the PDF (that section prints from the web book), in the share link and in the brand site. One limit: blocks are counted in order, so if you add a colour after moving a tile, the move can land on the next tile. Put it back if that happens.
16. **Preview as client.** The Preview button in the top bar shows the book exactly as your client will see it from a share link: no Customise, Share or back button, nothing editable. "Back to editing" returns you.

17. **Tall sections run onto more PDF pages instead of shrinking.** When a section prints from the web book (because something in it was moved), it used to be squeezed onto one A4 page, which made a long section's text tiny. Now a section a little too tall is squeezed slightly; a much taller one continues over up to 8 pages. Breaks only fall where nothing is cut in half, and never just under a sub-heading. Some pages end with white space as a result. Checked in a headless Chrome: Colour and Typography each ran to 4 clean pages, and the whole PDF was 9 pages, 1.7 MB.

18. **Option-click moves any single thing.** In Customise, hold Option (Alt) and click any element (a label, a swatch, a line inside a card, a picture) to move or resize just that, with the same frame. It's saved by where it sits in the layout and comes back after a reload, in the PDF, the share link and the brand site.
19. **Live share links, built and off until storage is connected.** Share → "Make a live link" gives a link that stays the same and follows your edits: each change reaches it about 1.5 seconds later, and a reader's open tab checks for the latest when they come back to it and every minute. "Take the link down" ends it for everyone. Without accounts, a secret key kept in your browser is what lets you update or take down the link; the server keeps only its hash. Tested: 14 checks on the server function against stand-in storage (make, read, update, wrong or missing key refused, too big refused, take down), and the whole flow in a headless Chrome with a stand-in server. Here at localhost the panel says live links aren't switched on yet.

20. **Customise slides in and the site shrinks.** Like your portfolio's menu, but the website doesn't move off to the left: it shrinks into a rounded card beside the dark panel, so you still see all of it. The panel's top is redesigned: the client's name, the device switch, a round close button, then two big numbered tabs, 01 Style and 02 Sections.
21. **Moves now push the layout (auto layout).** Making something bigger takes real room, and moving it down pushes everything under it. Tested on Motion: a bigger, lower title pushed the next block down from 352 to 673 px.
22. **Shuffle one section.** Each section's bar has its own Shuffle, next to the layouts. Shuffle layouts in the panel still does the whole book.
23. **Uploads.** Add your own pictures, GIFs and videos, each with a title, a note and a link to where it lives. New sections: **Showcase** (mock-ups, heroes, versions: grid, feature, stack, moodboard, row) and **Photography** (moodboard, feature, rules). **Digital** takes your own website designs in a browser frame, with the rest as "More screens". **Graphic elements** takes your own patterns. **Motion** takes motion files, and shows four "In use" loops (carousel, reveal, switch, message) that use your pictures. Uploads stay in this browser; a live link sends them too.
24. **Grid is just the grid.** No website mock-up. Adjust sets columns (4, 6, 8, 12), margin and gutter. Layouts: Columns, Modular, Spacing.
25. **Pattern you can adjust.** Size, angle, strength, spacing, background and logo colour for the logo pattern; size and background for the close crop; angle and count for the bands.
26. **More layouts per section,** so books don't all look alike: Colour (Swatches, Bands), Logo (On colours), Typography (Characters), Wrong ways (Do and don't, Large).
27. **Business card back** is a very light grey now, so it reads on the white page.
28. **Assets, grouped like a proper brand kit.** A big Download everything (ZIP) at the top, then five groups: **Logo files** (full colour, one colour dark, one colour light, and a 2000 px PNG), **Typefaces** (each font with Get it on Google Fonts, or your uploaded file), **Colours** (CSS, Swatches for Adobe as an .ase file, brand data), **Imagery** (each upload with its pixel size and file size) and **The guide** (PDF, brand site, AI summary). The ZIP has folders for logo, colours and pictures. Checked: the dark logo is recoloured, the PNG is 2000 px wide, the .ase file reads back with the exact colour codes, and the ZIP lists every file.
29. **PDF packs better.** Sections printed from the web book are laid out at laptop width and scaled onto A4, so a page holds what a screen does. The full 20-section test book went from 38 pages to 27, in 5 seconds.

30. **Two new sections from the "still lacks" list.** **Logo family**: the logo as an app icon, a favicon at 64, 32 and 16 px, a profile picture, and lockups with the name (across, stacked, and reversed on the main colour). A wide wordmark that already spells the name stands alone. Layouts: Sizes then lockups, Lockups first, Sizes only. **Brand foundations**: mission, vision, three values, audience, tagline and a boilerplate paragraph, all typed on the page. Layouts: Stacked, Mission on colour, List. What you type goes into brand.json and the AI summary. Both are in the section library (Logo and Words). Checked in both looks at 1440, 1280, 1024, 768 and 375, and in the PDF (one page each).

## Checks I ran

- Type check and build pass after every change.
- 1440, 1280, 1024, 768 and 375 wide: nothing runs off the screen. The index jumps to the right section, and the Customise drawer sits under the top bar.
- Every new layout in both looks, by eye at 1440, and checked for overflow at 768 and 375.
- A wide white wordmark (the Swivel logo with its name) across 14 sections and every logo layout: nothing spills, and it sits on dark wherever it would vanish.
- Fonts: Playfair Display from search, "Anybody" typed in, an uploaded file, and a made-up name. All work, and they survive a reload.
- The PDF:
  - With Google fonts, I pulled the typography page out of the file and checked the fonts by eye.
  - A 12-section book gives 16 pages in both looks, and the new 14-section starting book gives 18. I checked them all on a contact sheet.

- Every one of the 20 sections on a phone (375 × 812), by eye on one contact sheet, and for overflow at 1440, 1024, 768 and 375.
- The panel at 1440, 1024 and 375; the pattern Adjust panel open at 1440.
- The 27-page PDF of the 20-section book, by eye on a contact sheet.
- Assets, Showcase and Photography in both looks at 1440, 1280, 1024 and 375: nothing runs off the screen, checked by eye on contact sheets.
- Every Assets download in both looks, clicked in the test browser: 3 logo SVGs, the PNG, CSS, ASE, JSON, a picture and the ZIP all come out, and the font button opens its Google Fonts page.

## What I couldn't check

- In the PDF, the tallest sections (Contrast, Grid and spacing, Stationery, Digital) are shrunk to fit one A4 page. They read, but they're small. Giving them their own print pages would be the next step.

- The saved PDF in a real PDF reader. The test browser doesn't save downloads, so I read the pages out of the file instead.
- Safari and real phones.
- The first PDF download in a background tab is slow, because the browser pauses drawing there. In the front it takes about 2 to 4 seconds.

## What needs you

1. **Look at it**, especially the new navigation and index, which replace the contents column you didn't like.
2. **Switzer: settled, nothing for you to do.** I read its licence (ITF Free Font License 2.0). It forbids putting the files in a public repository and offering the font as "a selectable font for third-party users" in a SaaS or template editor, which is what Brand Book does. So Geist and Inter stay.
3. **AI start: built, switched off.** "Draft the words" (Customise > Sections) sends a few sentences to `api/draft`, which uses Claude through Vercel's AI Gateway (no key needed on Vercel). It stays off until `AI_DRAFT_ENABLED=1` is set on Vercel. Left for you: approve the Vercel project, set a monthly spending limit, then switch it on. I tested everything except the live model call, which only works on Vercel.
4. **Live links:** after the Vercel project exists, create a private Blob store and connect it to the project (Storage → Blob, access Private). Nothing else to set: the function finds the store by itself.
5. **Going live:** a new Vercel project for `brand-os` and a push. I didn't do either, as they publish a new site.
6. **Privacy:** Google fonts load from Google, which sees the visitor's address. That's normal for Google Fonts, but worth a line in a privacy note.

---

# Agent notes: template 2

Branch `agent/template-2`, 16 December. Nothing is merged into `main`, so the live app has not changed.

**Preview link:** https://brand-book-git-agent-template-2-samirinyemi.vercel.app. It updates with every push to this branch. Vercel may ask you to sign in, because previews are private to your account.

## What I did

- **Template 2, "Index"**, in one file: [src/templates/index-manual.tsx](src/templates/index-manual.tsx). Like Studio, it is its own tokens plus the same list of 11 pages. Every page reads the tokens and the client's colours, never fixed values.
- **Its look**, a Swiss-style manual, so it sits apart from Studio's soft, rounded pages:
  - square corners and heavy 2 px rules
  - a running index down the left of every page: a big page number, the title, a short intro, and the four sections with the current one marked
  - colours shown as full-width bands, and contrast set out as a table
  - the cover split into a block of the main colour and a contents list
- **Fonts:** four bold grotesque pairings, all bundled with the app:
  - Space Grotesk with IBM Plex Sans (the default)
  - Syne with Manrope
  - Archivo with Inter
  - Bricolage Grotesque with Inter: the same pairing as in Studio, so it carries over when you switch
- **The switch:** a Studio / Index control at the top of the controls panel, on every screen size. Switching keeps the page you're on. It keeps the font pairing when the other template has it; otherwise it starts on that template's first pairing.
- **Template 1 is unchanged.** `src/templates/studio.tsx` is the same as on `main`. Outside the new file I only changed:
  - `src/templates/index.ts`, which adds Index to the list
  - `src/fonts.ts`, which adds the new fonts
  - the panel in `src/screens/BrandBook.tsx` and `src/styles/screens.css`, for the switch
- **Commits:** one per page, each pushed: 12 in all. The last one fixes the two problems listed under "Fixes the checks turned up".

## Checks I ran (stage 1, on template 2)

1. **Type check and build:** both pass.
2. **A new client:** I typed a name and uploaded an SVG logo (the white Swivel wordmark, with the long name "Swivel Motion Studios International"). The book opened with that logo and name.
3. **Colours suggested from the logo:** its two blues, #0033CC and #0099FF.
4. **Changing a colour:**
   - I changed the main colour to a pale yellow, #F5E6A3, and it appeared on all 11 pages.
   - A script found no text on the yellow in a hard-to-read colour: it all switched to Dark.
   - The big page numbers also switch to Dark when the main colour is too pale.
5. **Changing the font pairing:**
   - In Syne with Manrope, every one of the 11 pages used only those two fonts.
   - I measured that Syne really drew and was not a fallback font.
6. **PDF:**
   - I downloaded it in Syne, with the yellow and the long name: 11 A4 pages, 3.8 MB, about 3 seconds.
   - I looked at the pages taken out of the file, and they match the screen in the same fonts.
7. **Nothing cut off:**
   - A script checked every page for text running outside the page or being cut off.
   - I ran it in all four pairings, on two clients: your China client (icon logo, two colours), and the Swivel client with the long name and five colours.
   - The final run found nothing.
8. **Screen sizes:** the switch fits at 1440 × 900, 1024 × 768, 768 × 1024 and 375 × 812, with no sideways scrolling.

**Your data:** your China client was backed up before testing and put back exactly as it was: Studio, Fraunces.

### Fixes the checks turned up

- **Long one-word titles:** "Construction" broke in the middle of the word in the narrow index column. Titles are now a little smaller, and a long single word shrinks to fit.
- **The 5% block:** on Colour in use, its "The rest" label was cut off. Narrow blocks now set their label on its side.
- **Long client names:** the 96 px Display sample on Type sizes was cut off. It now shows the name if it is short, otherwise its first word.
- **Small logos:** I made the logo larger on the clear space page, the business card and the social posts. Icon-only logos looked tiny there.

## What you must check on Friday

1. **Look at it with your own eye.** Open the preview, make a client with a real logo, click **Index**, and go through all 11 pages. The build plan says you judge each template by eye before it ships. My checks prove the pages fit and read; they can't tell you whether they're good enough to send a client.
2. **Studio still looks the same** with one of your clients, as a quick spot-check.
3. **Download a PDF in Chrome and Safari** and open it in a PDF reader. The browser I worked in doesn't save files to disk, so I checked the PDF's contents inside the page instead.
4. **Decide whether new clients should choose a template.** New clients still start in Studio, and you switch to Index on the brand book screen. The plan's flow has a "Choose template" step, which is a stage 2 job.
5. **The names:** "Index" for the template, and the four pairings. Rename anything you like. The name is in one line near the bottom of the template file.
6. **Merge when you're happy.** Open a pull request from `agent/template-2` into `main`. Merging puts Index on the live app.

## 17 December: open a page, layouts drawn in the brand

- **What changed:** in Customise, clicking a section opens it as a page in the panel, with every layout it can take drawn small in the client's brand to pick from (like Vessa's layout cards, but drawn live with the client's own colours and logo, not fixed icons). The add-a-section gallery shows each kind drawn the same way. Colour gained four layouts: Tints and shades, Circles, Pairings and Gradients (nine in all).
- **Checked:** type check and build pass. On the test client (not yours): clicking a page opens its panel at 1440, 768 and 375; picking each new colour layout changes the page; no sideways overflow at 375 or 1024 in Studio or Index; the PDF still makes 28 pages.
- **Not checked:** Safari, a real phone, opening the PDF in a PDF reader.
- **Still to do:** more layouts for the other sections (only Colour has many); the Logo, Type and Applications sections are next.

## 17 December, afternoon: picking a section, logo kit, tokens, four sections

- **Checked (test client, not yours):** type check and build pass. Opening Customise picks the section in view, outlines it in lime with an "Editing" tag, and the panel shows its layouts as pictures; clicking another section moves the frame. The logo kit ZIP has 47 files with the right sizes (4000 × 5556 PNG, 180 × 180 touch icon, 1200 × 630 preview, a 3-image .ico); one PNG on Primary at 1024 and one SVG on a colour came out right. The four new sections draw in Studio and Index at 1440 and 375 and print in the PDF (32 pages, about 7 seconds). No sideways overflow at 1280, 1024, 768 or 375 apart from the contrast table that scrolls sideways on phones by design.
- **Not checked:** Safari, a real phone, opening the files in Figma, Illustrator or a PDF reader.

## 17 December, evening: Email and Slides

- **Checked (test client):** type check and build pass. Both sections draw in Studio and Index at 1440 and 375 with nothing off the side. The PowerPoint has four slides, set in Geist and Inter, with the logo; macOS Quick Look opened all four correctly (in a fallback serif, as Geist and Inter aren't installed on this Mac). Copy signature put HTML with the logo inside and plain text on the clipboard. The newsletter header came out 1200 × 400 in the brand fonts; the signature ZIP holds the page and the logo. The PDF prints both sections without their buttons (34 pages).
- **Not checked:** pasting the signature into real Gmail, Outlook or Apple Mail; opening the deck in PowerPoint, Keynote or Google Slides themselves.

## 17 December, evening: covers, picture backgrounds and 51 more layouts

- **Built:**
  - 13 new covers, and a picture or film behind any cover (Background, then Over the picture: shade, logo colour, keep in view).
  - 19 logo, colour and type layouts.
  - 14 layouts for Wrong ways, Statement, Principles, Tone of voice, Photography and Showcase.
  - In all, 132 layouts across the sections, up from 81.
- **Research:** two research agents read about a dozen published guideline sites. A summary, with what is built and what is not yet, is in docs/08-layout-research.md.
- **Checked (test client):**
  - The type check and build pass.
  - Every new cover is shown in Index over a test photo and in Studio without one, at 1440 wide. All 16 fit at 375 wide.
  - Every new section layout is shown at 1440 and checked at 375. Nothing runs off the side, except the cut-out row, which scrolls on purpose.
  - The PDF builds (35 pages), and a pictured cover prints full-page.
- **Not checked:** a real video as a cover background (only a still photo was tested), Safari, a real phone.

## 18 December: Applications and Social layouts

- **Built:**
  - Applications: Catalogue, Mosaic, On colour, Line-up, Spec sheet and Mock-ups first (src/components/layouts-apps.tsx), drawn with each look's own card, post and story. Catalogue, Mosaic and Mock-ups first show the designer's own mock-ups (Mock-ups in the section's tools).
  - Social: Profile grid, In the app (phones), Two posters, Stories, Carousel and Split posts.
  - 144 layouts in all.
- **Fixed on the way:** a nested grid cell took its column start from the grid around it, which pushed the Photography "In threes" layout and the new feed notes out of place in Index. Cells now set their start.
- **Checked (test client):**
  - The type check and build pass.
  - Every new layout looked at in both looks at 1440 and 375 wide. Nothing runs off the side, apart from the line-up and carousel rows, which scroll on purpose.
  - Two test mock-ups show in Catalogue, Mosaic and Mock-ups first.
  - The PDF builds (35 pages), with Social printed in the phones layout.
- **Not checked:** Safari, a real phone. The Applications PDF pages stay the look's own A4 pages, whichever layout is picked on screen, as with Colour.

## 19 December: Motion and Graphic elements layouts

- **Built:**
  - Motion: Logo loops, Curves first, Frames, Do and don't, Spec sheet and Films first. In these the logo animation (Draw in, Rise, Build) is a setting in the section's tools. The logo can now be shown in one colour on a brand colour, and can loop.
  - Graphic elements: Swatches, Three sizes, Dividers, In use, Full bleed and Yours first.
  - 156 layouts in all.
- **Checked (test client):** type check and build pass. Every new layout looked at in both looks at 1440 and 375 wide; nothing runs off the side. The PDF builds (33 pages); Frames and Swatches print as on screen.
- **Not checked:** Safari, a real phone, a real film in Films first. Animations stop for people who ask their computer for less motion, but I checked that only by reading the code.


## 19 December: chapters and the side menu

From the two brand portals you shared (their working, not their look):
- **Chapters:** sections fall into nine chapters by kind (src/lib/chapters.ts). A new section joins the end of its chapter. A section moved away from its chapter shows as a second run of that chapter in the menu, so the menu always follows the book's real order.
- **Side menu** (src/components/side-menu.tsx): brand at the top, search with "/", chapters with a picture and a count that open to their parts and stay open, the part in view marked, tools at the foot. Hides to a bottom pill with previous and next; the choice is kept in the browser.
- **Under 1024:** the top bar's button opens the same menu as a sheet from the left. The full-screen index is gone.
- **Chapter openers:** on for every book (your choice, 20 December); a switch in Customise, Style turns them off. On screen only; the PDF is the same 33 pages on the test copy.

To check: the menu and the chapter openers on your own client.

# Brand Book

**In one line:** a designer creates a client, uploads the logo, picks a template, and downloads a brand book and logo assets in under 15 minutes.

**Who it is for:** solo freelance brand designers, one to three years in. Studios and founders come later.

**What is in (Now):** create a client; three templates; upload a logo and type the business name; change the colours, typography and font pairing; the brand book with Add a page; the logo assets; PDF and PNG downloads with a small "Made with Brand Book" on free; sign-up and saved clients; Pro, paid in naira, with clean downloads, the Figma download (SVG files that open in Figma) and more than one client. Free gets one client.

**What is out:** the pitch deck and social posts (Next), password reset (after launch), AI-drafted words, PNG or JPG logos, more templates. Don't build these unless asked.

**When it works:** a stranger opens the live link with a real logo and, without help, downloads a brand book they would send a client, in under 15 minutes.

**Stage we are on:** stage 1 is done and live (16 December). Stage 2 (Friday 18 December) is next: sign-up and saved clients, Add a page, logo assets, PNG downloads and the "Made with Brand Book" mark. The stages are in docs/05-build-plan.md.

**Where it lives:** the code is at github.com/samirinyemi/brand-book (public), and the app is live at brand-book-nine.vercel.app. Every push to `main` deploys to Vercel on its own. The Brand OS work is on the `brand-os` branch, live at brand-book-os.vercel.app (its own Vercel project, brand-book-os): every push to `brand-os` deploys there, and brand-book-nine stays as it is.

## What the app has now

- **New client:** a business name and an SVG logo. Any other file is turned away with a plain message. Empty space around the logo is trimmed.
- **Colours from the logo:** bright colours come first, then greys and black. The designer can rename, change, add (up to five) or remove colours. Light and Dark are the two text colours.
- **Fonts:** pairings to pick from in each template, all bundled with the app, including a clean Geist and Inter pairing in both. Under them, "Your own fonts": replace the heading or body font with any Google Fonts family (search a built-in list of popular ones, or type any name) or an uploaded font file.
- **Template 1, "Studio" (src/templates/studio.tsx):** 11 pages: cover, logo, construction, clear space, wrong ways, colours, colour in use, typography, type sizes, business card and social posts.
- **The brand book screen:** works like a website (since 17 December). The book is the page, runs the full width and scrolls with the window. A slim bar at the top holds the client, the section being read (which opens a full-screen index of every section, with a small preview of each), a line that fills as you read, and Customise, Share and Download PDF. A new book starts with 14 sections: Introduction, Logo, Wrong ways, Colour, Contrast, Typography, Icons, Grid and spacing, Graphic elements, Motion, Applications, Stationery, Digital and Assets (18 A4 pages in the PDF).
- **Customise:** a dark panel slides in from the right and the whole website shrinks beside it as a rounded card, so every part stays in view (on screens 1024 and wider, Desktop preview; tablet and phone previews sit beside it at real size; below 1024 it lies over the page). The panel has two big tabs, 01 Style and 02 Sections. Style tab: the look (Studio or Index), colours and fonts. Sections tab: add sections from a library of 18 kinds, grouped as Words, Logo, Foundations, Applications and Blank (new on 18 December: Contrast, Grid and spacing, Icons, Graphic elements, Stationery, Digital), hide, rename, reorder or remove them. On the page, each section shows its name, a layout choice (two or three per section, such as Mosaic, Proportions and Sheet for Colour), move and hide buttons, and "Add a section here" between sections. Titles and words can be typed into right on the page. Click any of those words, or the main logo on the opening and Logo sections, to put a frame round it: drag its grip to move it, drag its corner or use − and + to resize it, and Put back to undo. Moves are kept as a share of the book's width, so they hold at every screen size and on the PDF pages drawn from the web book (a section with something moved prints from the web book instead of the look's own A4 pages, so the move shows). Desktop, tablet and phone previews.
- **Motion section:** the client's own SVG logo is animated from its shapes (draw in, rise, or build), with four motion styles (Gentle, Crisp, Bouncy, Measured) whose curves and timings copy as CSS. It stays still for people who turn motion off.
- **Assets:** colour codes copy on click; the Assets section downloads the PDF, the logo, the colours as CSS, the brand as data (brand.json: colour roles and usage, fonts and sizes, logo rules, motion, voice, sections) and the same brand in plain words for AI (llms.txt).
- **Logo family and Brand foundations** (library sections, 18 December): Logo family shows the logo as an app icon, favicon at 64, 32 and 16 px, profile picture, and lockups with the name (across, stacked, reversed); a wide wordmark stands alone. Brand foundations holds mission, vision, three values, audience, tagline and boilerplate, all typed on the page, and they go into brand.json and llms.txt.
- **Auto layout moves:** a resize takes real room and a move down pushes what follows, so the layout around a moved thing responds (zoom plus margin, kept as a share of the book's width).
- **Section bar:** each section's bar has its layouts (a drop-down when there are more than three), Shuffle for that section alone, and where it has them Adjust (grid columns, margin and gutter; pattern size, angle, strength, spacing and colours) and an upload list.
- **Uploads:** pictures, GIFs and videos (images up to 12 MB, shrunk to 2400 px WebP; video up to 20 MB) with a title, a note and a link to where each lives. Kept in this browser (IndexedDB); a live link uploads them too (up to 4 MB each). Showcase (grid, feature, stack, moodboard, row) and Photography (moodboard, feature, rules) are sections for them; Digital takes your own website designs in a browser frame; Graphic elements takes your own patterns; Motion takes motion files and shows "In use" loops (carousel, reveal, switch, message) with the brand's pictures.
- **Pick a section (17 December):** while Customise is open, every section shows a faint lime frame on hover; click one and it gets a strong lime frame, a light wash and an "Editing 06 Colour" tag that stays at the top as you scroll (with move, hide and done). The side panel then shows that page: every layout it can take drawn small in the client's colours, fonts and logo (click one, or Shuffle), its content controls (Adjust, uploads) laid open, and Move, Hide and Remove. Opening Customise picks the section you are reading. Layouts are no longer picked from a bar on the page. "Add a section" shows each kind drawn small in the brand too.
- **Logo kit (17 December):** from the one SVG, Assets offers "Make a logo file" (pick a background, a logo colour, SVG, PNG or JPG, a width from 256 to 4000 pixels and the room round it, with a live preview) and a Logo kit ZIP of 47 files: each colourway as SVG and as PNG at 512, 1024 and 2000 (full colour at 4000 too), on each brand colour as SVG, PNG and JPG, favicon.ico (16, 32, 48), favicon PNGs and SVG, Apple touch icon, 192 and 512 app icons, a 1024 store icon, a web manifest with a README, and social pictures (profile 400 and 1080, link preview 1200 × 630, cover 1500 × 500). Download everything now carries the whole kit.
- **Design tokens (17 December):** Assets also gives the colours, fonts and type sizes as W3C design tokens (JSON, for Figma Variables import, Tokens Studio and code) and as a Tailwind CSS 4 @theme block.
- **Covers and layouts (17 December, evening):** 16 cover layouts (src/components/covers.tsx). Every cover can sit over an uploaded picture or film, with its shade, logo colour and focus in the section's tools. A cover other than the look's own prints as it looks, one A4 page tall. Layouts per section now total 132; the new logo, colour and type ones are in src/components/layouts-more.tsx. The research behind them, and the patterns not built yet, are in docs/08-layout-research.md.
- **Email and Slides (17 December):** two Applications sections with words typed on the page. Email: a signature (Copy signature puts it on the clipboard as rich text with the logo inside, for Gmail, Outlook and Apple Mail; Signature files is a ZIP with the HTML, its logo PNG and how to install it) and a newsletter header PNG (600 × 200 at twice the size, in the brand fonts). Slides: title, section, content and closing slides, downloaded as a real PowerPoint file (pptxgenjs, loaded only when asked) that opens in PowerPoint, Keynote and Google Slides, set in the pairing's fonts. Assets has a Templates group with all three, and Download everything includes them. Buttons that only work on screen are left off the PDF (class wb-no-print).
- **Four more sections (17 December):** Colour for data (chart colours made from the palette: categories, low to high, diverging, each checked against the page, with sample bar, line and heat charts), Social templates (announcement, quote, story and carousel cover with words you type), Packaging and signage (drawn from the logo, plus your own mock-ups) and People and history (who to ask, and what changed when). All in both looks and in the PDF.
- **Colour has nine layouts:** Mosaic, Proportions, Sheet, Stack, Swatches, Tints and shades (nine steps from tint to shade, each code copies), Circles (sized by share), Pairings (colour pairs that read, with contrast) and Gradients (blends of brand colours only, CSS copies). The PDF's colour page keeps its own print design whichever is picked.
- **More layouts:** Colour (Swatches, Bands), Logo (On colours), Typography (Characters), Wrong ways (Do and don't, Large). Grid and spacing shows only the grid (Columns, Modular, Spacing). The business card back is a very light grey so it reads on white.
- **Assets, grouped:** Download everything (one ZIP) on top, then Logo files (full colour SVG, one colour dark and light SVGs, a 2000 px PNG), Typefaces (each font with a Google Fonts link, or the uploaded file), Colours (CSS, Adobe ASE swatches, brand.json), Imagery (every upload with its pixel size and file size) and The guide (PDF, brand site, llms.txt).
- **Moving blocks:** in Customise, any block on the page (a colour tile, a card, a mock-up, a column), not only words and the logo, can be clicked, dragged, resized and put back. Blocks are named by their place in the section's layout, so a different layout starts with its blocks in place.
- **PDF from the web book:** a section printed from the web book is laid out at laptop width (1440) and scaled onto A4, shrinking a little more when that saves a page; it is squeezed only a little; a taller one runs onto more A4 pages, breaking only where no block is cut and never just under a sub-heading.
- **Preview as client:** the top bar's Preview shows the book exactly as a share link does, with one pill to get back to editing.
- **Live link:** Share can also make a link that follows the designer's edits (`#live=<id>`). `api/share` keeps each brand as one file in a private Vercel Blob store; a secret edit key, kept only in the designer's browser (its hash on the server), is the only way to change or take down a link until accounts exist. Off until a Blob store is connected to the Vercel project. Readers' browsers check the logo and colours again before drawing.
- **Draft the words (AI):** Customise > Sections sends a few sentences to `api/draft` (Claude through Vercel's AI Gateway, no key in the code). It is off until `AI_DRAFT_ENABLED=1` is set on Vercel. Drafted sections are marked until the designer says they look right, and the draft can be undone in one click.
- **Share link:** Share makes a link with the whole brand packed after the "#" (never sent to a server). It opens the book view only, with downloads, and never touches the reader's own saved work. Logos and colours from a link are cleaned again on the way in.
- **Brand site:** Assets also downloads the whole guide as one web page file (fonts and files inside, view only), to send to a client or put on any host. It is the stand-in for the share link until accounts exist.
- **PDF download:** "Download PDF" saves A4 landscape pages, made in the browser, following the book: the look's own print pages for the sections it has them for (cover, logo, construction, clear space, wrong ways, colours, colour in use, typography, type sizes, business card, social posts), in the book's order, and every other section (statement, principles, tone of voice, motion, your own sections) drawn on an A4 page in the same look, shrunk to fit if needed. Hidden sections stay out.
- **Saving:** one client, kept in this browser only (localStorage) until sign-up comes in stage 2. No watermark yet.

## Rules for how it is built

- React, Vite and TypeScript, live on Vercel.
- Laptop first: design for a laptop screen, and it must still open on a phone.
- Supabase for data and sign-in: email and password, with "Confirm email" off. The app sends no email.
- Payments are started and checked on the server, never trusted from the browser.
- Secret keys go only into Vercel's settings, never into the code.
- **Templates:** each template is a design system (colour, font and spacing tokens, for print and for the web) plus a list of web sections and a list of A4 pages, in one file. Every page and ready-made layout reads the tokens, never fixed values. A layout added to a template takes on its look, and a page added later takes its place and page number from the list.
- **Logos are SVG only.** Turn away any other file with a plain message.
- **Colours:** read the SVG's fill colours. Suggest them as the client's colours, and let the designer change any of them. If text on a colour would be hard to read, switch it to the light or dark colour.
- Bundle every font the templates offer with the app, so the PDF never falls back to another font. A designer's own fonts (any Google Fonts family, or an uploaded WOFF2, WOFF, TTF or OTF file up to 1 MB) are loaded before the PDF starts, and the PDF waits for them. The templates offer only fonts whose licence allows a public repository and letting users pick them (SIL OFL and the like): not Switzer or other Fontshare "Closed Source" fonts.
- Lucide icons everywhere. Hide every scroll bar.
- **Screen sizes:** the brand book works like a website: the book is the page and scrolls with the window, the contents stay in view (a column on laptops, a row of chips on smaller screens), and the controls open in a drawer over the page. The layouts for each size are in docs/06-design-system.md, section 7.
- **Brand book pages** follow the fable-editorial-design skill: a 12-column grid, a small section label above each title, and items sized by importance.
- **PDF:** the book on screen is a web page; the PDF is laid out separately from the same content, as the template's A4 pages. It is made in the browser: each page is captured at 300 dpi onto A4 landscape, in the bundled fonts, and the PDF code loads only when someone downloads.
- **Light logos:** a logo that is mostly white is shown on a dark background wherever it would vanish on a light one.
- **Public repository:** the "Image references." folder holds other designers' work. It stays out of git and is never pushed.
- **The app's own look** follows docs/06-design-system.md: its colours, fonts, type sizes, spacing, corners, buttons and the brand book screen's layout. It is not the look of the brand book pages, which come from the templates.

## Before you say it is done

1. Run the type check and the build. Both must pass.
2. Open the page in the browser at laptop size and run that stage's "Done when" checks from docs/05-build-plan.md.
3. Open it at small laptop (1280 × 800), landscape tablet (1024 × 768), portrait tablet (768 × 1024) and phone (375 × 812): every screen opens, nothing is cut off or runs off the side, and the contents stay in view.
4. If you touched a download, open the file and check that the fonts and colours match the screen.
5. Say which checks you ran, and which you could not.

## The full documents

- docs/01-problem.md: the problem and our guesses
- docs/02-prd.md: requirements
- docs/03-mvp.md: Now, Next, Later
- docs/04-flows-and-screens.md and docs/04-screen-map.svg: flows, screens, states and words
- docs/05-build-plan.md: the four stages and their checks
- docs/08-layout-research.md: how published brand guidelines lay out each section, what is built and what is not yet
- docs/06-design-system.md: the app's own colours, fonts, sizes, spacing, corners, buttons and the brand book screen's layout

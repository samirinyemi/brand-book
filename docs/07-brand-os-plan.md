# Brand Book as software: research and plan

16 December 2026, with Vessa added on 17 December, and the web-page decision, motion and sections added later on 17 December. This is research and a plan only. Nothing in it is built yet.

## What you asked for

1. **The left menu does something.** Today it has New client and Brand book. You are already on Brand book, so the menu does nothing useful.
2. **The book scrolls like software.** You scroll down through every page, instead of clicking thumbnails one at a time. The left menu lists the sections (Logo, Colour, Type and so on), and a section can hold several pages.
3. **Bigger templates.** About 30 pages each, more for some and fewer for others, based on what good brand books include.
4. **Edit anything on the page.** Click words to change them, swap images, and move things around.
5. **Fonts.** Upload your own fonts, and search and use any Google Font.
6. **Share with a client.** A link the client can open to view the book and download it. You want this last.
7. **Brand as software.** The brand lives as a product of its own, a "brand operating system", and not just a PDF. It focuses on visuals for now.
8. **Research first.** What other tools do, and what we can add.

## What the research found

### Brand guidelines have moved from PDFs to live websites

The tools designers already use all publish the brand as a website that stays up to date:

- **Standards** (standards.site): no-code brand guideline websites. You can upload brand typefaces and set type styles. Sharing is by link, with access by email domain, and public sites need no account. It can turn an old PDF into a live site. Pro is $40 a month.
- **Corebook**: a "brand portal" for in-house teams and outside partners. Its Figma plugin brings frames into the guidelines and creates Figma colour and text styles from them. Fonts can be uploaded or picked from Google Fonts.
- **Brandpad**: minimal and design-led, with client-ready guidelines. It is popular with studios and freelancers, at about $42 to $50 a month.
- **Frontify**: the heavyweight for large companies. It has approvals, version control and live guidelines.
- **Brandy and Bravemar**: one link holds the logos, colours, fonts and guidelines.

**What this means for us:** these tools are for agencies and in-house teams, and they cost $40 a month or more in dollars. None of them builds the book for you from a logo in 15 minutes, and none is priced in naira for a solo freelancer. That gap is ours.

### Vessa (vessa.design): the closest to what you described

Vessa is a small, newer tool (it says 1,740+ designers have signed up). It already does much of the "brand as software" idea, for freelancers. I read its homepage and walked through one of its published guidelines, [VANTA](https://vessa.design/brand/vanta).

**What it does:**
- **One scrolling page per brand,** at vessa.design/brand/name. A fixed side menu lists nine numbered sections: Introduction, Logo, Color, Typography, Motion, Voice and tone, Moodboard, Applications, Assets. The current section is marked as you scroll. This is the layout you described.
- **Live, never re-sent.** Edit the page and the client's link updates. You can add a password, and search engines are kept out.
- **Click to copy.** Click any colour and its hex goes to the clipboard.
- **Motion is its headline feature.** Each move (Enter, Move) plays on the page with its easing curve. A developer copies the ease and duration as CSS or GSAP. Vessa says no rival has this.
- **An Assets section:**
  - every logo version as an SVG, with its file size and dimensions
  - links to the font files or the foundry
  - the colours as Adobe swatches (ASE), design-token JSON and CSS variables
  - approved photos
  - "Download everything"
- **AI writes the first draft.** Give it a website or a few sentences, and it reads the colours, fonts and logo from the site, then fills every section.
- **It works with AI tools.** Vessa is an MCP server, so Claude, Cursor and others can build a guideline: create sections, fill them, upload assets and publish. Every published guideline also ships a `brand.json` that any AI agent can read without logging in.
- **Fonts:** upload the weights you've licensed, or pick from Google Fonts and Fontshare. The licence is yours to sort out.
- **No layout work.** "The layout is already done and you fill in fields." There is no spread to build and nothing to export.
- **Pricing is one payment per brand, never a subscription:**
  - €19.50 for your own brand
  - €74.50 + VAT for a client brand, which removes Vessa's name from the page
  - €590 to have them build it for you, three a month
  - It showed "50% off for your region" automatically when I visited, and building is free until you publish.
- **What it leaves out:** no custom domains, and no print-ready PDF book. It is built around the page, and says rivals are built around the download.

**What this means for us:**
- Vessa owns "the live link with motion and MCP" for freelancers, and it's cheap. If Brand Book just copies it, we come second.
- **Where we're different, and should stay different:**
  1. **The book is designed for you from the logo in minutes.** Vessa gives you fields to fill. We give you finished pages: construction, wrong ways, colour in use, mockups of the business card and social posts.
  2. **A real PDF and PNG book** to send or print. Many clients, especially in Nigeria, still expect a file.
  3. **Naira pricing and local payment.**
  4. **Templates with a look of their own,** so books don't all look the same. Vessa's two examples look different from each other, but every Vessa guideline uses the same page structure.
- **What to borrow,** because it's cheap to build and clearly right:
  - click to copy colour values
  - an Assets section with logo SVGs plus colour files (ASE, token JSON, CSS)
  - a password on the share link
  - a `brand.json` on every shared book
  - moving the share link earlier in the order, since that's what clients use day to day
- **What to think hard about before copying:**
  - **Motion as a full system.** A logo animation page is enough for us to start with.
  - **AI-drafted words.** The MVP keeps this out on purpose, so a book doesn't look "AI-made".
  - **Building an MCP server.** It makes more sense after the share link.

### "Brand intelligence" means the brand is readable by machines

- **Adobe Brand Intelligence** (launched 20 April 2026, inside GenStudio): it learns a company's brand standards from what gets approved and rejected. AI agents can read it, and Adobe is adding it to Photoshop, Illustrator, InDesign and Firefly. It is built for large companies, Xfinity among them.
- **Frontify and Aprimo** now offer MCP servers, which let AI tools read the guidelines, the usage rules and the approved assets directly. One agency's 2026 ranking puts "AI-ready" guidelines first: Standards, then Frontify.
- **Canva Brand Assist** checks a design against the brand kit as you work, and flags colours, fonts and logos that are off-brand.

**What this means for us:** the brand book becomes the brand's data: its colours, fonts, logo versions, sizes and rules. The PDF is one way to show that data. A live link, a Figma file, code tokens and a brand check are other ways. That is the "brand operating system" idea, at a size a freelancer can afford.

### What a full brand book includes

Most guides agree on these sections:

- logo, colour (HEX, RGB, CMYK, Pantone, with contrast rules) and typography
- imagery, icons and graphic elements
- applications: social posts, slides, emails, the website, print
- **motion**: the section most books leave out. Discord, Dropbox and Cash App are named as examples that include it.

Voice and tone are optional for a visual book.

### Editing

- **Puck**, an open-source visual editor for React (MIT licence, about 12,900 stars on GitHub), lets people drag ready-made blocks onto a page and saves the page as JSON. It suits us, because our templates are already blocks that read tokens.
- A free canvas like Figma or Canva, where anything moves anywhere, is a much bigger build. It also lets designers break the grid, which is what keeps the pages from looking like a template.

### Fonts

- **Google Fonts:** its Developer API returns every family in one list, which can be sorted by popularity or trending. It needs a key, and the key must stay on the server. It has no keyword search, so we fetch the list once, keep a copy, and search it ourselves. Google Fonts are open licence, so using them in a PDF is fine.
- **Uploaded fonts:** the licence is the designer's responsibility. Desktop licences often allow a font in a PDF but not on a website. A client share link displays the font on the web, so the uploader must tick "I have the right to use this font on the web."
- **Our PDF is a picture of each page,** so the font file itself never goes into the PDF. That is the safest case for licences.

## The idea: one brand, many views

```
            THE BRAND (the data)
  logo versions · colours · fonts · sizes · rules · pages
                     │
   ┌──────────┬──────┴─────┬───────────┬──────────────┐
   │          │            │           │              │
 Editor    PDF / PNG    Client link  Figma & code   Brand check
(you edit) (download)  (view, later) (later)        (later)
```

The designer edits the brand once, and every view updates. This keeps the product on its one-line promise, logo to a book you'd send in 15 minutes, while making it something the client keeps using afterwards.

## How each request changes the app

### 1. The left menu becomes the book's contents

Decided on 17 December, after looking at Vessa's VANTA and Pythia guidelines:

- **The tools (changed 17 December):** no side bar. The book is the page, like a website. The app shrinks to one floating pill (Customise, Share, Download PDF), and Customise opens the controls in a drawer over the page.
- **The contents:** a light column next to it lists the book's sections, numbered (01 Introduction, 02 Logo…), with a small line beside the one you're reading and "6 sections" under the list. Clicking a section scrolls to it.
- **Clients** is a link at the top of the contents column.

### 2. The book is a web page, and the PDF is laid out separately

**Decided on 17 December:** on screen, the book is a continuous web page, like Vessa's. The PDF is laid out from the same content onto A4 landscape pages.

- **Web view:** one long page that fits the window. Each section opens with a thin rule ("China · Logo" on the left, "02 / 06" on the right), a very large title and one or two short lines under it.
- **The opening:** a full-width section in the client's main colour (or a photo, later), with the logo, a headline and a row of facts (founded, category, version).
- **Colours:** shown as a mosaic, and clicking a colour copies its code.
- **Applications:** a grid of mock-ups (business card, post, story, and more later).
- **The end:** an Assets list, with a Download button for each logo file, a link for each font, and the PDF.
- **The panel** of colours and fonts stays on the right while you edit. The thumbnail row goes away.
- **On a phone:** the contents fold into a "Contents" button, and the web page stacks into one column.
- **The PDF:** the 11 A4 pages we already have become the print layout. Nothing is lost: the work so far becomes the PDF, and phase 1 adds the web layout.
- **What this costs:** each template now has two layouts for each section, one for the web and one for A4 print. Both read the same tokens and the same content, so an edit shows in both.
- **Rules in CLAUDE.md that change in phase 1:**
  - "PDF: each page is captured…" stays for the PDF. A new line says the book on screen is a web page, and the PDF is laid out separately from the same content.
  - "On laptops and tablets the page stays in view" becomes: the web book scrolls, and the controls panel and contents stay in view.

### 2a. Motion and media

How Pythia does it: its logo animation is not a GIF or a video. The page takes the logo's own SVG and animates it in code: it draws each outline, then fills it in. Its motion cards (Enter, Move, Glide, Push, Pan) are small shapes moving with an easing curve, each with "Copy the ease".

Our logos are already SVG, so we can do this for every client, with no extra work for the designer:

- **Automatic logo animation:** draw on and fill, fade and scale in, or a mark that builds piece by piece. The designer picks one and sets the speed.
- **Motion cards:** a few ready-made moves in the client's colours, with the easing and duration to copy as CSS.
- **Your own motion files:** upload a GIF, MP4, WebM or Lottie file for a logo animation, a product clip or a moodboard tile.
- **Logos stay SVG only.** Motion and photo files are allowed only in the Motion, Imagery, Moodboard and Applications sections.
- **In the PDF:** motion shows as one still frame, with a line saying it moves on the live link. Uploaded video is never put inside the PDF.
- **Size limits:** uploads are kept in cloud storage (phase 3), with a size limit per file, for example 20 MB.

### 2b. Sections you can add, remove and reorder

Every Vessa guideline we looked at has the same nine sections in the same order. Ours can be different for each client:

- **A section library:** Introduction, Logo, Colour, Typography, Motion, Imagery and moodboard, Voice and tone, Applications, Assets, and more later.
- **Templates set the defaults.** Each template chooses which sections it starts with and draws every section in its own look.
- **The designer can add, remove and reorder sections** for each client. The contents, the page numbers ("02 / 06") and the PDF follow.
- **Pages inside a section** can also be added or removed, as in section 3 below. A small brand can ship with six sections, and a big one with twelve.

### 3. About 30 pages per template

This page list fits both templates. Each template draws the pages in its own look:

| Section | Pages |
|---|---|
| Opening (3) | Cover · Contents · About the brand (story, mission, values) |
| Logo (9) | Primary logo · Logo versions (full, icon, wordmark) · Construction · Clear space · Minimum sizes · Colour versions · On photos and backgrounds · Wrong ways · Favicon and app icon |
| Colour (5) | Palette · Primary colour in detail · Tints and shades · Proportions · Accessible pairings |
| Type (5) | Typefaces · Hierarchy · Type sizes · Type in use · Wrong ways |
| Imagery and graphics (4) | Photography style · Icons · Graphic elements and patterns · Layout grid |
| Motion (1) | Logo animation (how the logo enters and leaves) |
| Applications (6) | Business card · Letterhead and email signature · Social posts · Social stories and avatar · Website hero · Signage or packaging |
| Close (1) | Contact and downloads |

That makes 34 pages. **Add a page** (already planned for stage 2) lets the designer add or remove any of them, so a small brand can ship 15.

**New pages need photos.** The imagery and application pages need pictures. The rule "logos are SVG only" stays, but photos for those pages can be JPG or PNG. Until the designer adds their own, the pages show tasteful empty frames.

### 4. Edit anything

Done in three steps, each useful on its own:

1. **Click to edit (step A).** Click any words and type. Click any image or logo spot to swap it. Every page gets "Reset to template". Edits are saved per client.
2. **Blocks (step B).** A page becomes a list of blocks on the 12-column grid: title, text, colour tile, logo, image, stat, do and don't. You can add, delete and reorder blocks, and change how many columns a block spans. Every block still reads the template's tokens, so edits keep the look.
3. **Move freely (step C).** Drag and resize blocks, snapping to the grid and the spacing tokens. A small "Off grid" switch per block lets a designer break the grid on purpose.

**The big change behind this:** today each page is fixed code. For editing, each page becomes data, a saved description of its blocks, and the template draws it. The templates then define three things: the tokens, the block styles and a starting set of pages. This is the same "tokens plus a list of pages" rule in CLAUDE.md, taken one step further.

### 5. Fonts

- **Google Fonts search:** the font panel gets a search box over all Google Fonts, with filters (serif, sans, display, mono) and the popular ones first. Picking a family loads it and lets you set the heading and body fonts yourself, beyond the ready-made pairings.
- **Upload a font:** OTF, TTF or WOFF2, with a licence tick box. It is kept with the client's account, so it needs sign-up and cloud storage first.
- **The PDF waits** until every font on every page has loaded before it captures, as it does now.
- **A rule to change:** CLAUDE.md says "Bundle every font with the app". It would become: "Every font in a book is fully loaded before it is shown or downloaded. We bundle the template fonts, fetch Google Fonts, and store uploaded fonts with the client."

### 6. Share with a client (last)

- A "Share" button makes a private link. The client sees the scrolling book, can't edit, and can download the PDF and logo files.
- You can turn the link off at any time.
- It needs accounts and cloud saving (stage 2), and a small server page that shows only that one book.
- **Later:** client comments on a page, and approvals.

### 7. Brand intelligence, at a freelancer's size (after sharing)

In order of value:

1. **Export the brand as data.** Colour and type tokens for code (CSS and the W3C design-token JSON), Figma variables, and the logo pack. This builds on the Figma download already planned for Pro.
2. **Brand check.** The client uploads a post or flyer and gets "these two colours and this font are off-brand". It is visual only, like Canva Brand Assist.
3. **A brand page AI tools can read.** The client's AI tools, or ours later, can read the brand rules from the share link, as Frontify does with MCP. This is where AI-drafted words could finally fit.

## What Vessa's editor taught us (17 December)

Seen in your own Vessa brand ("swivel 123456"), in its editor and preview. Nothing was changed there.

**How Vessa's editor works**
- **Layout:** the editor sits on the left, with five tabs (Sections, Brand, Library, Settings, History). The live page is on the right, with desktop, tablet and phone sizes and a full-screen button. A bar at the bottom suggests the next step ("Pick your typeface", "2 of 6 steps done").
- **Sections are fixed:** nine of them (Intro, Logo, Color, Typography, Motion, Moodboard, Voice, Applications, Assets). You can hide, rename and reorder them. You can't add a new one, use one twice, or make your own; "More sections" only shows the hidden ones from those nine.
- **Each section is a form:** a lead line, then lists of items you can reorder, duplicate or delete. Each section also offers two to four layouts; Color has Mosaic, Proportions and Sheet.
- **Clicking the page** outlines that section and opens its form on the left. Nothing on the page can be typed into or dragged.
- **AI drafts first:** each section says "Drafted by AI, not yet reviewed" until you press "Looks right". History keeps saved versions.
- **Motion:** a "personality" picked from four presets (Drift, Punch, Elastic, Editorial) or custom easing, then demo tiles (Enter, Move, Glide…) and real-use demos (Toggle, Modal, Toast…).
- **On tablet and phone** the contents column becomes a "Sections" button in a top bar.
- **The colour mosaic:** a 12-column grid with fixed-height rows, and a set arrangement for each number of colours. With four colours: the first two take half the width each, one row tall; the third takes 4 columns and the fourth 8, both two rows tall. Every count gets its own balanced arrangement, so any palette looks designed.

**What Brand Book does instead (and better)**
- **Keep our Customise layer (your choice):** the book stays a website first. Customise opens editing over the page, instead of an editor that is always beside it.
- **Sections you can add:** a library of section types, each drawn in the template's look. Any type can be added, more than once, plus a blank section to build yourself. Each template starts with its own set, and you can hide, rename and reorder them, as in Vessa.
- **A layout choice for every section:** two to four layouts each, all in the template's look. Colour gets Mosaic, Proportions and Sheet.
- **A colour mosaic for 1 to 8 colours:** one arrangement per count, with the main colour largest. Both templates draw it in their own style.
- **Edit on the page:** in Customise, click a title or a line to type into it right there, and click a tile to open its controls. Vessa sends you to a form; we let you edit where you look.
- **Preview sizes in Customise:** desktop, tablet and phone, to check the website before sharing it.
- **Later, with accounts:** history and versions, the share link, AI drafts with a "Looks right" check.

**Suggested next build:** the colour mosaic with its layout choice. It's small, you can see it at once, and it sets up the "layout choice per section" pattern that every other section reuses. Then the section library (add, hide, reorder), then editing on the page.

## Built on 17 December (brand-os branch)

- The colour mosaic for 1 to 8 colours, with Mosaic, Proportions and Sheet layouts.
- The section library: Statement, Principles, Tone of voice, Wrong ways, Motion and a blank section, plus the six we had. Add between any two sections, hide, rename, reorder and remove.
- A layout choice on every main section, and typing titles and words right on the page.
- Desktop, tablet and phone previews in Customise.
- The Motion section: the logo animated from its own SVG (draw in, rise, build) and four motion styles of our own with copyable curves.
- Our own navigation: a slim top bar and a full-screen index with a preview of each section, instead of a contents column like Vessa's.
- A clean Geist and Inter font pairing, in place of Switzer (whose licence rules it out for Brand Book).
- Your own fonts: any Google Fonts family (search or type a name) or an uploaded font file, for headings or body.
- More layouts: Introduction (Cover, Centred, Logo first), Typography (In use), Applications (Card first, Posts first, Wall), Principles (Numbers), Tone of voice (Table), New section (Pull quote), and Shuffle layouts.
- The PDF follows the book: section order, added sections drawn on A4, hidden ones left out.
- brand.json grown toward a full brand file, plus llms.txt.
- Six more sections, in both looks and in print: Contrast (matrix or safe pairs), Grid and spacing (columns or three layouts), Icons (grid or on colour), Graphic elements (logo pattern, close crop, colour bands), Stationery (letterhead, envelope, compliments slip) and Digital (website, email signature, profile picture). New books start with 14 sections, which print as 18 A4 pages.
- Moving and resizing on the page (first part of phase 7): in Customise, any editable words and the main logo can be dragged, resized and put back. A section with something moved prints from the web book, so the PDF shows the move. Free placement of every element is still to come.
- Brand site download (a first step of phase 4): Assets saves the guide as one self-contained web page, view only, with the logo, CSS, brand.json and llms.txt downloads inside. The hosted share link with its own address still needs accounts.

## Looks, not templates

You said picking a template makes the product feel templated. The fix is already half built: each section has its own layouts, and the book is made of sections you choose.

- **What changes:** "Template" becomes **Look** in Customise (done). A look only sets the type, rules, corners and spacing. The page structure comes from the sections and layouts the designer picks.
- **Next:** more layouts per section (aim for four to six each), so two books in the same look still come out different. And a "Shuffle layouts" button that picks a fresh, balanced set in one click.
- **Later:** a third and fourth look, and a choice of look per section for designers who want to mix.

## How Vessa uses AI, and what we would do

From Vessa's public pages and changelog. Not confirmed: which AI model they use, usage limits, and the exact MCP tool names.

**Vessa**
- **AI start:** you give it your website or a few sentences. With a link, it reads the live site for colours, fonts and the logo, pulls big images into the moodboard and writes a short brief. Then it drafts each section in turn (Intro, Colour, Type, Motion, Voice, Applications), with Generate and Refine.
- **Review:** AI drafts are marked as unconfirmed until you accept them, and publishing lists the ones you haven't checked. A saved version is kept before every AI change.
- **Motion is not AI:** you pick one of four motion styles.
- **MCP server:** your own AI (Claude, Cursor) can list your brands, read one, read a website's colours and fonts, create a guideline, edit every section, swap the logo, reorder and publish. It can't buy, delete or change a published address. The open editor updates live when the AI edits.
- **Machine-readable brand:** every published guide has a brand.json (colours with roles and usage, fonts and sizes, logo versions and clear space, motion curves, voice) and an llms.txt summary, readable without an account.
- **Underneath:** most likely a language model filling a fixed set of fields per section. The scan and the sentences both feed the same fields.

**Brand Book, in three steps**
1. **AI start (needs accounts and a server):** "Tell us about the brand", by website or a few sentences. We already read the logo's colours and shape; the AI adds the words (intro, statement, principles, voice) and **also picks sections and layouts**, which Vessa's can't. Every drafted section shows a small "Drafted, check it" mark on the page with **Looks right** and **Rewrite** buttons, right where you read it. A saved version before every AI change. The AI key stays on the server, never in the browser.
2. **brand.json and llms.txt (can start now):** our Assets section already downloads the brand as data. Grow it to cover colours with roles and usage, fonts and type sizes, logo versions and clear space, motion curves, voice and sections. With the share link, publish both at the client's link.
3. **MCP server (after the share link):** the same actions the editor uses (read a brand, edit a section, change colours and fonts, add or reorder sections, choose a layout), so a designer's own AI can work on a book. Sign-in per designer, nothing destructive, and the open book updates live.

**Decided on 17 December (so only approvals are left):**
- **Provider:** Vercel AI Gateway, calling a Claude model (Sonnet 5.5 for drafting). On Vercel the app signs in to the gateway on its own (OIDC), so **there is no key to create, paste or keep**, and nothing secret is ever in the code.
- **Where it runs:** one Vercel Function, `api/draft`, next to the app. It takes the brand's name, colours, fonts and the designer's few sentences (or a website address) and returns the words for each section plus a suggested set of sections and layouts, as JSON the book already understands (`section.text` fields and `book` order).
- **In the book:** a "Draft the words" button in Customise. Drafted sections get a small "Drafted, check it" mark with Looks right and Rewrite, on the page. The book is copied before every AI change, so Undo always works.
- **Also built that night:** every block on the page (tiles, cards, mock-ups, columns) can now be moved and resized in Customise, not just words and the logo; and a Preview button shows the book as the client sees it.
- **Live share links, without accounts (built that night, off until a Blob store is connected):** `api/share.ts` keeps one brand per link in a private Vercel Blob store; a secret edit key held in the designer's browser (hash on the server) guards updates and take-downs. When accounts arrive, the key moves into the account and the links keep working.
- **Built, and off until switched on (17 December, night):** `api/draft.ts` (the server function), `src/lib/draft-schema.ts` (what the AI gets and must return, shared by both sides), `src/lib/draft-apply.ts` and the "Draft the words" box at the top of Customise > Sections. The function answers "off" until `AI_DRAFT_ENABLED=1` is set in the Vercel project's settings, so nothing can spend money before your limit is in place. Everything except the live model call was tested with a sample reply: words land in all 16 sections, Statement, Principles and Voice are added when missing, each drafted section shows "Drafted, check it" with Looks right, and Undo the draft puts the whole book back. Reading a website instead of sentences is left out for now: fetching any address someone types, from our server, needs its own safety work.

**Needs you, and only this:**
1. **Approve the new Vercel project for `brand-os`** (it is a new public site). Then set `AI_DRAFT_ENABLED=1` in its settings, and the AI works with no key.
2. **A monthly spending limit** for the AI Gateway on your Vercel team, in your currency of choice. It is your money, so the number is yours.
3. **Who may use it:** signed-in designers only (needs accounts, stage 2), or, until then, a per-visitor limit with Vercel's firewall. I'd pick signed-in only.

## What a full brand system still lacks (18 December)

Built tonight: Showcase and Photography, uploads, more layouts, per-section shuffle, grid and pattern adjust. Still missing, roughly in order of how often a client asks for them:

- ~~**Logo family**~~: built on 18 December (app icon, favicon sizes, profile picture, lockups). Separate mark and wordmark files still need uploads of their own.
- ~~**Brand foundations**~~: built on 18 December (mission, vision, values, audience, tagline, boilerplate).
- ~~**Colour for data**~~: built on 17 December (categorical, sequential and diverging palettes from the brand, checked, with sample charts). Was: a chart palette (categorical, sequential) built from the brand colours, with contrast checked.
- **Templates in use** (social posts built on 17 December; email, slides and Word still to do): social templates (post, story, cover), email signature and newsletter header, slides, letterhead in Word.
- **Physical** (a first Packaging and signage section built on 17 December, drawn plus uploads): packaging, signage, merchandise and uniforms, each a section that takes uploads.
- ~~**Moodboard canvas**~~: dropped on 17 December. Brand Book makes a brand's digital assets easy to get; it is not another design tool.
- **More motion in use:** accordion, tabs, modal and page transition, beside the four loops we have.
- ~~**Assets, grouped**~~: built on 18 December (logo files, typefaces with Google Fonts links, CSS, ASE and JSON colours, imagery with sizes, Download everything).
- **Sound:** a sonic logo or a short sound, for brands that have one.
- ~~**People and history**~~: built on 17 December. Was: who owns the brand and how to reach them, and a changelog of what changed and when.

## Switzer

Decided on 17 December: **Brand Book doesn't use Switzer.** Switzer is a "Closed Source" Fontshare font under the ITF Free Font License (version 2.0, 17 August 2026). Its terms rule out what we'd need:
- **No public repository:** the font files may not be made available through "publicly accessible servers" or a repository, and ours is public.
- **No font for users to pick:** section 02 forbids making the font "available as a selectable font for third-party users" in a SaaS platform, design tool or template editor, which is exactly what a look's fonts are in Brand Book.
- **No changes:** no subsetting or format conversion without ITF's written consent.

It would be fine on a designer's own website, but not inside our product. Geist for headings and Inter for reading stay: both are under the open SIL licence, bundled, and close in feel. Any Fontshare font a designer has a licence for can still be uploaded to their own book under "Your own fonts", which is their use, not ours.

## Where this collides with the current plan

- **Stage 2 is due Friday 18 December:** sign-up, saved clients, Add a page, logo assets, PNG downloads and the watermark. Several new steps need parts of it (uploads need cloud storage, sharing needs accounts), so stage 2 can't just be dropped.
- **docs/03-mvp.md puts "Clicking on a page to edit any words" in Next.** This plan moves it to the front.
- **docs/03-mvp.md lists "Layout for phones" as Next.** The scrolling book still has to open on a phone, per CLAUDE.md.
- **Template 2** is waiting on the `agent/template-2` branch. Phase 1 would build on it, so it should be merged first (once you've looked at it).

## Suggested order

Each phase can go live on its own and is checked like the stages: type check, build, four screen sizes, and the PDF showing the same content, fonts and colours as the web book.

| Phase | What | Size | Done when |
|---|---|---|---|
| 0 | Look at template 2 and merge it | S | Both templates are on the live app |
| 1 | **The web book:** the book as the page (website, not app), the floating tools with a Customise drawer, the numbered contents, and the book as a web page from the current content, for both templates. The current A4 pages become the PDF | M–L | Scrolling moves the contents marker, clicking scrolls to the section, colours copy on click, it works at all four screen sizes, and the PDF is unchanged |
| 2 | **Pages become data, and click to edit** words and images (step A) | M–L | Edits show on the page and in the PDF, survive a reload, and "Reset to template" works |
| 3 | **Stage 2 core:** sign-up, saved clients in Supabase, file storage | M | Log out, log in on another browser, and the client and its edits are there |
| 4 | **The live link** for clients, with an Assets section | M | See the details below this table |
| 5 | **About 30 pages per template**, built from blocks, plus **adding, removing and reordering sections and pages** | L | Each template has the section and page list above, in web and print layouts, every page reads tokens, and nothing is cut off with a long name and five colours |
| 5a | **Motion and media:** automatic logo animation from the SVG, motion cards, and uploads of GIF, MP4, WebM and Lottie | M | The logo animates on the web book and the live link, an uploaded video plays, and the PDF shows a still frame |
| 6 | **Fonts:** Google Fonts search and font upload | M | A font searched or uploaded shows on every page, in the PDF and on the live link |
| 7 | **Blocks and moving things** (steps B and C) | L | Add, reorder, resize and drag blocks, with snapping and undo |
| 8 | **Brand intelligence:** Figma export, then brand check | M–L | A test post gets an accurate off-brand report |

**Phase 4 in detail.** The live link includes:
- the scrolling book, which can't be edited, plus the PDF download
- an Assets section: logo SVGs, colour files (ASE, token JSON, CSS) and the fonts or links to them
- click to copy colour values
- an optional password
- a `brand.json` file for AI tools
- a way to turn the link off

It's done when a link opened in a private window shows the book exactly like the editor, the password works, every asset downloads, and turning the link off stops it.

The watermark, PNG downloads, logo assets and Pro in naira still need a place. The logo assets now come with the live link in phase 4. The rest fit right after phase 5, because payment only makes sense once the book is worth paying for. A free book's live link could carry the small "Made with Brand Book" mark, the same way the free PDF does.

**Why this order:**
- Phase 1 fixes the two things you noticed first, the dead menu and the clicking, and turns the book into the web page you chose. It's bigger than it was, because each template now needs a web layout. The A4 pages we already have become the PDF, so none of the earlier work is wasted.
- Phase 2 comes before the 30 pages, because building 60 new pages as fixed code and then converting them all to editable data would mean doing the work twice.
- Accounts (phase 3) come before uploads and the live link. Uploaded fonts and photos are too big to keep in the browser, and a link needs the book saved online.
- The live link (phase 4) moved up. It's one of the three things we compete on, and the scrolling book from phase 1 is already most of it.

## Decisions for you

1. **The order.** Does phase 1 replace Friday's stage 2, or does stage 2 ship first as planned?
2. **Editing depth.** Is step A (edit words and images) enough for launch, with steps B and C later? Or is moving things a must-have now?
3. **Pages per template.** Is the 34-page list right? What would you cut or add?
4. **Photos.** Should the empty imagery frames ship as placeholders, or should we offer stock photos? Stock adds cost and licensing.
5. **Against Vessa. Decided on 17 December:** we compete on all three together: **the designed book, the PDF and the live link.** The book is designed for you from the logo, you download it as a PDF to send or print, and it lives at a link that stays up to date. Vessa has the link but not the designed book or the PDF. Brandpad, Corebook and Standards have neither the automatic design nor naira pricing. Full motion, as Vessa does it, stays out for now; a logo animation page is enough.
6. **Pricing.** Vessa charges once per brand, and that's a strong pitch to freelancers. Should Pro stay a subscription in naira, or should a one-time price per client also be tested?
7. **The name.** "Brand Book" fits the PDF. If this grows into a live brand that a client keeps using, the name may need to grow too. There's no need to decide now.
8. **Web page or A4 pages on screen. Decided on 17 December:** the book on screen is a web page, like Vessa's, and the PDF is laid out separately from the same content (section 2).
9. **Motion. Done on 17 December:** the logo animation and motion styles are built. Uploaded GIF, MP4, WebM and Lottie files still wait for accounts and storage (phase 5a).
10. **Switzer:** settled. Its licence rules it out for Brand Book, so Geist and Inter stay (see "Switzer").
11. **AI:** which provider, and what monthly limit per account (see "How Vessa uses AI").

## Prompts for each phase

One prompt per phase, ready to paste into a new session. Each one says what to read, what to build, what not to touch and when to stop. Change the wording if your decisions above change the plan.

**Phase 0: merge template 2**
> Read CLAUDE.md and AGENT-NOTES.md. Open the `agent/template-2` preview and walk me through the 11 Index pages one by one. After I say yes, open a pull request into main, merge it, and check that the live app shows the Studio / Index switch. Don't change either template.

**Phase 1: the web book**
> Read CLAUDE.md, docs/06-design-system.md and sections 1 and 2 of docs/07-brand-os-plan.md. Turn the brand book on screen into one continuous web page, like the mock-up: the book filling the window and scrolling like a website, one floating bar of tools with a Customise drawer, a light numbered contents column with a marker on the section I'm reading, and each section opening with the rule, a big title and a short line. Build it from the content we already have, in both templates' looks, with click-to-copy colours and an Assets list at the end. Keep the 11 A4 pages as the PDF layout, unchanged. Update the two CLAUDE.md rules named in section 2. Stop after the Introduction and Logo sections so I can check the look, then finish the rest and tell me what to check at all four screen sizes.

**Phase 2: pages become data, click to edit**
> Read CLAUDE.md and section 4 of docs/07-brand-os-plan.md. Change each page from fixed code into saved data that the template draws, without changing how any page looks. Then add step A: click any words on a page to type over them, click an image or logo spot to swap it, and "Reset to template" on each page. Edits save per client and show in the PDF. Do it for both templates. Stop after the first three pages so I can check the editing feels right, then finish the rest.

**Phase 3: accounts and saved clients**
> Read CLAUDE.md and stage 2 in docs/05-build-plan.md. Add sign-up and log-in with Supabase (email and password, "Confirm email" off), save clients and their page edits in the database, and keep uploaded files in Supabase storage. Move the browser-only client into the account on first log-in. Keys go only into Vercel's settings. Done when I log out, log in on another browser, and my client and its edits are there.

**Phase 4: the live link**
> Read section 6 and the phase 4 details in docs/07-brand-os-plan.md. Add a Share button that makes a private link to a read-only version of the scrolling book, with the PDF download, an Assets section (logo SVGs, colours as ASE, token JSON and CSS, fonts or links to them), click-to-copy colours, an optional password, a brand.json file, and a way to turn the link off. Check it in a private window against the editor.

**Phase 5: about 30 pages per template**
> Read section 3 of docs/07-brand-os-plan.md and use the fable-editorial-design skill. Build the 34-page list for Studio, then for Index, as data pages made from blocks that read the template's tokens. Pages that need photos show empty frames until I add my own (JPG or PNG allowed for photos, logos stay SVG only). Add a page lets me add or remove any page. Save and push after each section. Done when nothing is cut off with a long name and five colours, in every font pairing.

**Phase 5a: motion and media**
> Read sections 2a and 2b of docs/07-brand-os-plan.md. Add a Motion section: the client's SVG logo animates on its own (draw and fill, fade and scale, or build piece by piece, with a speed setting), plus motion cards with easing and duration to copy as CSS. Allow GIF, MP4, WebM and Lottie uploads in the Motion, Imagery, Moodboard and Applications sections only; logos stay SVG only. In the PDF, motion shows as one still frame with a note. Done when the logo animates on the web book and the live link, an uploaded video plays, and the PDF shows the still.

**Phase 6: fonts**
> Read section 5 of docs/07-brand-os-plan.md. Add a Google Fonts search to the font panel (keep the API key on the server, cache the list, filter by serif, sans, display and mono, popular first) and let me set heading and body fonts myself. Add font upload (OTF, TTF, WOFF2) with a "I have the right to use this font on the web" tick box, stored with the client. Update the font rule in CLAUDE.md. Done when a searched and an uploaded font show on every page, in the PDF and on the live link.

**Phase 7: blocks and moving things**
> Read section 4 of docs/07-brand-os-plan.md. Add steps B and C: add, delete, reorder and resize blocks on the 12-column grid, then drag them, snapping to the grid and the spacing tokens, with an "Off grid" switch per block and undo. Edits must still read the template's tokens. Stop after blocks (step B) so I can check it before dragging (step C).

**Phase 8: brand intelligence**
> Read section 7 of docs/07-brand-os-plan.md. First export the brand as data: CSS variables, W3C design-token JSON and a Figma-ready file. Then add a brand check: upload a post or flyer and list the colours, fonts and logo uses that are off-brand. Visual only. Done when a test post gets an accurate report.

## Sources

- [Vessa homepage](https://vessa.design) and [the VANTA guideline built with it](https://vessa.design/brand/vanta), read on 17 December 2026
- [Pythia, another guideline built with Vessa](https://vessa.design/brand/pythia), read on 17 December 2026 for its logo animation and motion section

- [Adobe introduces Brand Intelligence (Adobe newsroom)](https://news.adobe.com/news/2026/04/adobe-introduces-brand-intelligence)
- [Adobe expands AI assistant into creative workflows (SiliconANGLE)](https://siliconangle.com/2026/11/10/adobe-expands-ai-assistant-into-creative-workflows/)
- [AI-ready brand guidelines software: the 2026 rankings (Matchstic)](https://learn.matchstic.com/ai-ready-brand-guidelines-software-the-2026-rankings)
- [Brand management software guide (Frontify)](https://www.frontify.com/en/guide/brand-management-software)
- [Standards features](https://standards.site/features/) and [pricing](https://standards.site/pricing/)
- [Corebook Figma plugin](https://www.corebook.io/whats-new/figma-plugin-import-brand-guidelines-designs) and [getting started](https://www.corebook.io/brand-stories/getting-started-with-corebook-build-your-first-brand-portal-in-a-few-clicks)
- [Frontify alternatives (Picflow)](https://picflow.com/blog/frontify-alternatives) and [best brand guidelines software (Brandy)](https://brandyhq.com/blog/best-brand-guidelines-software/)
- [Canva Brand Assist](https://www.canva.com/help/using-brand-assist/) and [Brand Controls](https://www.canva.com/help/brand-control/)
- [Google Fonts Developer API](https://developers.google.com/fonts/docs/developer_api)
- [Desktop font licences (Fontspring)](https://blog.fontspring.com/2014/04/all-about-licenses-desktop-licenses/) and [font licensing FAQ (Adobe)](https://helpx.adobe.com/fonts/using/font-licensing.html)
- [Puck visual editor (GitHub)](https://www.github.com/measuredco/puck)
- [Brand guide contents (Adobe)](https://www.adobe.com/creativecloud/business/teams/resources/how-to/brand-guide.html) and [brand guidelines examples, including motion (Vidico)](https://vidico.com/news/brand-guidelines-examples/)
- [W3C Design Tokens Community Group](https://www.designtokens.org/press-kit/)

## Built on 17 December, afternoon

- **Picking a section:** a clear lime frame and an "Editing" tag on the section open in Customise; its layouts are picked from pictures in the side panel, not a bar on the page.
- **Logo kit:** every colourway, size and format from the one SVG, favicons and app icons, social pictures, and a "Make a logo file" picker in Assets.
- **Design tokens:** W3C JSON (Figma Variables, Tokens Studio, code) and a Tailwind CSS 4 theme. This is the first part of phase 8's "export the brand as data".
- **Sections:** Colour for data, Social templates, Packaging and signage, People and history.

**Still to build (not accounts or Pro):** email signature and newsletter header, slides and Word templates; more motion in use (accordion, tabs, modal, page transitions); a sound section (needs audio uploads); separate mark and wordmark uploads; the brand check (phase 8, needs a server and AI); the hosted share link with a password (needs a Blob store you approve).

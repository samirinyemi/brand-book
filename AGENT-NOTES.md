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

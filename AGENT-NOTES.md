# Agent notes: template 3

Branch `agent/template-3`, 18 December. Nothing is merged into `main`, so the live app has not changed. (The notes for template 2 are in this file's history on `main`.)

**Preview link:** https://brand-book-git-agent-template-3-samirinyemi.vercel.app. It updates with every push to this branch. Vercel may ask you to sign in, because previews are private to your account.

## What I did

- **Template 3, "Marquee"**, in one file: [src/templates/marquee.tsx](src/templates/marquee.tsx). Like Studio and Index, it is its own tokens plus the same list of 11 pages: cover, logo, construction, clear space, wrong ways, colour, colour in use, typography, type sizes, business card and social posts. Every page reads the tokens and the client's colours, never fixed values.
- **Its look**, unlike both others:
  - Every page is set on the brand's own Dark colour, not on Light.
  - Section tabs run down the right edge like a ring binder. The tab for the section you're in is in the main colour, and the cover's tabs show where each section starts.
  - The type is tall and loud, and big titles shrink to fit their space, so long names and wide fonts never spill.
  - Colour is shown in circles. On the colour page, the size of each circle follows how important the colour is.
  - How much of a layout each colour covers is shown as a ring.
  - The cover, card and posts use a big circle of the main colour as a motif.
  - Labels and buttons are pill-shaped, and panels are well rounded.
- **Small text uses an accent:** the first brand colour that reads as text on Dark, or Light if none does. A full-colour logo sits on a Light panel, so a dark logo never vanishes on the Dark page; a light logo sits straight on the Dark.
- **Fonts:** four new pairings, all bundled with the app:
  - Big Shoulders Display with Public Sans (the default)
  - Bodoni Moda with Karla
  - Unbounded with Work Sans
  - Cormorant Garamond with Public Sans
- **Add a page** has its three layouts in Marquee's look: Letterhead, Email signature, and Logo on colour (the logo on a circle of each colour).
- **Choose template** shows Marquee as a third card with the client's own logo, name and colours. Adding it to the template list was enough; the panel's template switch also gained a third button.
- **A /preview page** for checking templates without a login ([src/screens/Preview.tsx](src/screens/Preview.tsx)):
  - It opens a made-up bakery client, "Marrow & Finch Bakery", and runs the real New client, Choose template, brand book and Download screens.
  - It saves nothing, and it never touches Supabase or the client saved in your browser.
  - It exists only in `npm run dev`: the build leaves it out, and I checked the built files to make sure.
- **Templates 1 and 2 are unchanged.** `studio.tsx` and `index-manual.tsx` are the same as on `main`. Outside the new file I only changed:
  - `src/templates/index.ts`, which adds Marquee to the list
  - `src/fonts.ts`, which adds the new fonts, and `src/font-packages.d.ts`, because Big Shoulders' package names its files differently from the others
  - `src/App.tsx`, which adds the dev-only /preview page
- **Commits:** one per page, each pushed, plus the fixes listed below: 16 in all.

## Checks I ran (stage 1, on template 3, at /preview)

1. **Type check and build:** both pass.
2. **A new client:** through New client, I typed the long name "Swivel Motion Studios International" and uploaded your white Swivel wordmark (a light logo). Choose template showed Marquee with that logo, name and colours, and "Use Marquee" opened the book in Marquee.
3. **Colours suggested from the logo:** its two blues, #0033CC and #0099FF.
4. **Changing a colour:** I changed Primary to a pale yellow, #F5E6A3. It reached every page. A script checked all text against what it sits on and found nothing hard to read: text on the yellow switched to Dark.
5. **Changing the font pairing:** in each of the four pairings, every page used only that pairing's two fonts (plus Arial on the email signature page, on purpose). I also checked that the fonts really draw and are not stand-ins.
6. **PDF:**
   - I downloaded it in Bodoni Moda with Karla: 14 A4 landscape pages (11 plus the three added layouts), 5.2 MB, about 3 seconds.
   - I took the page images out of the file and looked at them. They match the screen, and "Made with Brand Book" is on every page, covering nothing.
7. **Nothing cut off:**
   - A script checked every page for text running off the page, out of its box, or cut short. That includes text inside the scaled business card and posts.
   - I first planted a line that was too long, to prove the script catches one.
   - The final run was clean in all four pairings, with the long name, the light logo, five colours and all three added layouts.
8. **Screen sizes:** at 1280 × 800, 1024 × 768, 768 × 1024 and 375 × 812:
   - the three-way template switch fits with no button cut off
   - nothing scrolls sideways
   - on all but the phone, the page and its thumbnails stay in view
   - Choose template shows three cards side by side at laptop size, and one per row on a phone

### Fixes the checks turned up

- **Wide fonts:** in Unbounded, the lead colour's name was cut off in its circle, and so was the Headline sample on the type sizes page. Big names now shrink to fit, and the sample is shorter.
- **Long web addresses:** with a long client name, the web address ran under the circle on the card's front, and the email was cut off on its back. The circle moved to the top corner, and the details now sit one per line.
- **The square post:** the headline's last line and the web address ran under the circle. Both now stay clear of it.
- **Five colours:** the small circles cut off "Secondary". Names in small circles now shrink to fit.
- **Construction:** for a wide logo, the circle that holds the logo was cut off at the top and bottom. The logo is now sized so the whole circle fits.

## What you must check on Saturday

1. **Look at it with your own eye.** Open the preview link, sign in, make a client with a real logo, choose Marquee, and go through all 11 pages. The build plan says you judge each template by eye before it ships. My checks prove the pages fit and read; they can't tell you whether they're good enough to send a client.
2. **Do you want a dark book?** A dark book is the biggest choice here. It looks strong on screen, but printing it uses a lot of ink. If you'd rather have a light third template, say so.
3. **Try a dark-coloured logo with a dark main colour,** like navy on near-black. The circle of the main colour then gets a thin outline so it still shows, and small text switches to the next brand colour, or Light. I tested this only with the bakery's dark green.
4. **Download a PDF in Chrome and Safari** and open it in a PDF reader. The browser I worked in doesn't save files to disk, so I checked the PDF's contents inside the page instead. I didn't try the PNG download for Marquee; it uses the same page capture as the PDF.
5. **The names:** "Marquee" for the template, and the four pairings. Rename anything you like: the name is near the bottom of the template file.
6. **/preview:** run `npm run dev` and open http://localhost:5173/preview to see Marquee with the made-up client and no login. It's for checking templates; say if you'd rather it went.
7. **Merge when you're happy.** Open a pull request from `agent/template-3` into `main`. Merging puts Marquee on the live app.

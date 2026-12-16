# Brand Book

**In one line:** a designer creates a client, uploads the logo, picks a template, and downloads a brand book and logo assets in under 15 minutes.

**Who it is for:** solo freelance brand designers, one to three years in. Studios and founders come later.

**What is in (Now):** create a client; three templates; upload a logo and type the business name; change the colours, typography and font pairing; the brand book with Add a page; the logo assets; PDF and PNG downloads with a small "Made with Brand Book" on free; sign-up and saved clients; Pro, paid in naira, with clean downloads, the Figma download (SVG files that open in Figma) and more than one client. Free gets one client.

**What is out:** the pitch deck and social posts (Next), password reset (after launch), AI-drafted words, PNG or JPG logos, more templates. Don't build these unless asked.

**When it works:** a stranger opens the live link with a real logo and, without help, downloads a brand book they would send a client, in under 15 minutes.

**Stage we are on:** planning is done; stage 1 (Wednesday 16 December) is next. The stages are in docs/05-build-plan.md.

## Rules for how it is built

- React, Vite and TypeScript, live on Vercel.
- Laptop first: design for a laptop screen, and it must still open on a phone.
- Supabase for data and sign-in: email and password, with "Confirm email" off. The app sends no email.
- Payments are started and checked on the server, never trusted from the browser.
- Secret keys go only into Vercel's settings, never into the code.
- **Templates:** each template is a design system (colour, font and spacing tokens) plus a list of pages, in one file. Every page and ready-made layout reads the tokens, never fixed values. A layout added to a template takes on its look, and a page added later takes its place and page number from the list.
- **Logos are SVG only.** Turn away any other file with a plain message.
- **Colours:** read the SVG's fill colours. Suggest them as the client's colours, and let the designer change any of them. If text on a colour would be hard to read, switch it to the light or dark colour.
- Bundle every font with the app, so the PDF never falls back to another font.
- Lucide icons everywhere. Hide every scroll bar.
- **The app's own look** follows docs/06-design-system.md: its colours, fonts, type sizes, spacing, corners, buttons and the brand book screen's layout. It is not the look of the brand book pages, which come from the templates.

## Before you say it is done

1. Run the type check and the build. Both must pass.
2. Open the page in the browser at laptop size and run that stage's "Done when" checks from docs/05-build-plan.md.
3. Open it at phone size: every screen opens and nothing is cut off.
4. If you touched a download, open the file and check that the fonts and colours match the screen.
5. Say which checks you ran, and which you could not.

## The full documents

- docs/01-problem.md: the problem and our guesses
- docs/02-prd.md: requirements
- docs/03-mvp.md: Now, Next, Later
- docs/04-flows-and-screens.md and docs/04-screen-map.svg: flows, screens, states and words
- docs/05-build-plan.md: the four stages and their checks
- docs/06-design-system.md: the app's own colours, fonts, sizes, spacing, corners, buttons and the brand book screen's layout

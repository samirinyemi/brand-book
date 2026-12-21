# Brand Book

**In one line:** a designer creates a client, uploads the logo, picks a template, and downloads a brand book and logo assets in under 15 minutes.

**Who it is for:** solo freelance brand designers, one to three years in. Studios and founders come later.

**What is in (Now):** create a client; three templates; upload a logo and type the business name; change the colours, typography and font pairing; the brand book with Add a page; the logo assets; PDF and PNG downloads with a small "Made with Brand Book" on free; sign-up and saved clients; Pro, paid in naira, with clean downloads, the Figma download (SVG files that open in Figma) and more than one client. Free gets one client.

**What is out:** the pitch deck and social posts (Next), password reset (after launch), AI-drafted words, PNG or JPG logos, more templates. Don't build these unless asked.

**When it works:** a stranger opens the live link with a real logo and, without help, downloads a brand book they would send a client, in under 15 minutes.

**Stage we are on:** stages 1 and 2 are done and live (16 and 18 December). Stage 3 (Saturday 19 December) is next: Pro, paid in naira, started and checked on the server, with clean downloads, the Figma download and more than one client; free keeps one client. The stages are in docs/05-build-plan.md.

**Where it lives:** the code is at github.com/samirinyemi/brand-book (public), and the app is live at brand-book-nine.vercel.app. Every push to `main` deploys to Vercel on its own.

## What the app has now

- **Sign-in and data are in Supabase:** sign up and log in with an email and a password, with no email to confirm. Each designer's clients are saved to their account, and each person sees only their own (row level security). The client from stage 1, kept in a browser, moves into the first account that signs in there.
- **Clients:** every saved client with its logo and name, and "New client".
- **New client:** a business name and an SVG logo. Any other file is turned away with a plain message. Empty space around the logo is trimmed.
- **Choose template:** opens after New client and shows every ready template with the client's own logo, name and colours. "Back" keeps the name and logo.
- **Colours from the logo:** bright colours come first, then greys and black. The designer can rename, change, add (up to five) or remove colours. Light and Dark are the two text colours.
- **Fonts:** four pairings per template, all bundled with the app.
- **Two templates, each 11 pages:** "Studio" (src/templates/studio.tsx) and "Index" (src/templates/index-manual.tsx): cover, logo, construction, clear space, wrong ways, colours, colour in use, typography, type sizes, business card and social posts. A switch in the panel moves between them.
- **Add a page:** Letterhead, Email signature and Logo on colour, in each template's look. Added pages can be removed.
- **Logo assets:** full colour, black, white and icon versions of the logo. No logo downloads yet.
- **The brand book screen:** direction A, docked panel, with a layout for each screen size. It saves to the account a moment after each change and shows "Saved".
- **Download:** a PDF, or a .zip with a PNG of every page, made in the browser. Every page of a free download has a small "Made with Brand Book". Everyone is on free until Pro comes in stage 3.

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
- **Screen sizes:** on laptops and tablets the brand book screen fits the window, and the page stays in view while the colour and font controls scroll. The layouts for each size are in docs/06-design-system.md, section 7.
- **Brand book pages** follow the fable-editorial-design skill: a 12-column grid, a small section label above each title, and items sized by importance.
- **PDF:** made in the browser. Each page is captured at 300 dpi onto A4 landscape, in the bundled fonts, and the PDF code loads only when someone downloads.
- **Light logos:** a logo that is mostly white is shown on a dark background wherever it would vanish on a light one.
- **Public repository:** the "Image references." folder holds other designers' work. It stays out of git and is never pushed.
- **The app's own look** follows docs/06-design-system.md: its colours, fonts, type sizes, spacing, corners, buttons and the brand book screen's layout. It is not the look of the brand book pages, which come from the templates.
- **This app is the one at localhost:5173,** built from this folder on `main`. The brand-book-os folder (brand-os branch, port 5174) is a separate project: never build this app's work there.
- **Each designer sees only their own clients:** every table has row level security, and the tables and rules are made with the Supabase connector.
- **Keep a designer's existing work:** a client saved in the browser before sign-up moves into their account and is never lost.
- **One test login:** tester@example.com, with its password in .env.test.local, which stays out of git. Test on [::1]:5173 so a browser's real client never moves into the test account, and delete other test accounts when done.
- **Add a page** offers the template's ready-made layouts: Letterhead, Email signature and Logo on colour. A page added goes after the current page and takes the template's look and the next page number.
- **Logo assets** show full colour, black, white and icon versions, and one-colour logos everywhere keep the white details inside them cut out.
- **Downloads:** a PDF, or a .zip with a PNG of every page. On free, every page carries a small "Made with Brand Book".
- **Choose template** opens after New client and shows every template that is ready.

## Environments

The app lives in three places:
- **Development:** this computer, at localhost:5173. Changes show here first.
- **Staging:** a preview link Vercel builds for every branch pushed to GitHub. Stage 3 is built on the `stage-3` branch, at **staging.brandbookdemo.site** (also brand-book-git-stage-3-samirinyemi.vercel.app). Vercel asks you to sign in to see it.
- **Production:** the live link, **brandbookdemo.site** (also brand-book-nine.vercel.app), built from `main`.

Both addresses are on the Vercel project, and the domain's DNS is run by Vercel (bought at Name.com, nameservers ns1 and ns2.vercel-dns.com). When stage 3 is done, staging.brandbookdemo.site moves to the next stage's branch in Vercel's Domains settings.

Each place says where you are: a small "Development" label in the bottom-left corner on this computer, "Staging" on a preview link, and nothing in production. It reads VITE_VERCEL_ENV, which Vercel sets on every build (src/lib/environment.ts).

Rules:
- New work is checked on its branch's preview link before it goes into `main`.
- Test accounts never touch real people's data: test on their own logins and test clients, never on a real designer's account or clients.
- Secret keys go only in Vercel's settings, never in the code or in GitHub.
- .env.example lists the name of every key and where it goes, with no values, and stays in git. A new key gets its name there before it is used.
- Never set VITE_VERCEL_ENV by hand: Vercel sets it, and a build without it shows no label.

## Payments

- **Pro:** ₦15,000 (1,500,000 kobo), paid once, for one year.
- **Kobo:** Paystack counts in kobo, 100 kobo to a naira. Every amount sent to or read from Paystack is in kobo: the price in naira × 100.
- **Test mode until launch day:** use Paystack in test mode, with its test keys, until launch day.
- **The server starts and checks every payment.** The browser never decides that a payment worked. The server starts the payment, then checks with Paystack that it was paid, in naira, for the full price, and by this person. Only then does it set "Pro until".
- **The same payment never counts twice.** A payment that has already counted changes nothing.
- **A webhook does the same:** the same checks, and the same payment never counts twice.
- **Webhook signature:** the webhook checks the Paystack-Signature header if PAYSTACK_WEBHOOK_SECRET is set, else the x-paystack-signature header.

## Before you say it is done

1. Run the type check and the build. Both must pass.
2. Open the page in the browser at laptop size and run that stage's "Done when" checks from docs/05-build-plan.md.
3. Open it at small laptop (1280 × 800), landscape tablet (1024 × 768), portrait tablet (768 × 1024) and phone (375 × 812): every screen opens, nothing is cut off, and on all but the phone the page stays in view.
4. If you touched a download, open the file and check that the fonts and colours match the screen.
5. Say which checks you ran, and which you could not.
6. If I must do something by hand, end with short numbered steps.

## The full documents

- docs/01-problem.md: the problem and our guesses
- docs/02-prd.md: requirements
- docs/03-mvp.md: Now, Next, Later
- docs/04-flows-and-screens.md and docs/04-screen-map.svg: flows, screens, states and words
- docs/05-build-plan.md: the four stages and their checks
- docs/06-design-system.md: the app's own colours, fonts, sizes, spacing, corners, buttons and the brand book screen's layout

# Brand Book

**In one line:** a designer creates a client, uploads the logo, picks a template, and downloads a brand book and logo assets in under 15 minutes.

**Who it is for:** solo freelance brand designers, one to three years in. Studios and founders come later.

**What is in (Now):** create a client; three templates; upload a logo and type the business name; change the colours, typography and font pairing; the brand book with Add a page; the logo assets; PDF and PNG downloads with a small "Made with Brand Book" on free; sign-up and saved clients; Pro, paid in naira, with clean downloads, the Figma download (SVG files that open in Figma) and more than one client. Free gets one client.

**What is out:** the pitch deck and social posts (Next), AI-drafted words, PNG or JPG logos, more templates. Don't build these unless asked.

**When it works:** a stranger opens the live link with a real logo and, without help, downloads a brand book they would send a client, in under 15 minutes.

**Still to prove: the test with five freelancers.** Five solo freelancers who are not friends or classmates each make a brand book from a real client's logo. It passes if at least three would send it to their client with only small edits. It hasn't been run yet. If they say it "looks AI-made", nothing else matters (docs/02-prd.md).

**Stage we are on:** the plan is finished and Brand Book is live. All four stages are done (16, 18, 21 and 24 December). What is left is the test above, not more building. Counting visits waits until I ask. The plan is in docs/05-build-plan.md.

**Where it lives:** the code is at github.com/samirinyemi/brand-book (public), and the app is live at www.brandbookdemo.site (also brand-book-nine.vercel.app). Every push to `main` deploys to Vercel on its own.

## What the app has now

- **The new landing page,** for visitors who aren't signed in (src/screens/Landing.tsx, src/website/, src/styles/landing.css). Pick one of three made-up clients' logos (src/lib/samples.ts) and the book, the background, the buttons and the lines change to that client. Scrolling turns the pages of a real 11-page brand book, and visitors can try colours, fonts, templates and extra pages. Its code, with GSAP and Lenis for the motion, loads only for visitors who aren't signed in. "Start free" is #/start and "Log in" is #/log-in (src/lib/links.ts).
- **The forgotten password email:** "Forgot password?" emails a link that opens "Choose a new password". Saving one opens Clients and logs out everywhere else (src/screens/Email.tsx, src/lib/auth-links.ts).
- **The email that checks a new person's address:** after Sign up, "Check your email" shows the address, with "Send it again" after a minute. Clients opens only once they click the link in the email.
- **Sign-in and data are in Supabase:** sign up and log in with an email and a password. Each designer's clients are saved to their account, and each person sees only their own (row level security). The client from stage 1, kept in a browser, moves into the first account that signs in there.
- **Clients:** every saved client with its logo and name, "New client", and a Free or Pro badge that opens Pro.
- **New client:** a business name and an SVG logo. Any other file is turned away with a plain message. Empty space around the logo is trimmed.
- **Choose template:** opens after New client and shows every ready template with the client's own logo, name and colours. "Back" keeps the name and logo.
- **Colours from the logo:** bright colours come first, then greys and black. The designer can rename, change, add (up to five) or remove colours. Light and Dark are the two text colours.
- **Fonts:** four pairings per template, all bundled with the app.
- **Three templates, each 11 pages:** "Studio" (src/templates/studio.tsx), "Index" (src/templates/index-manual.tsx) and "Marquee" (src/templates/marquee.tsx, a dark book): cover, logo, construction, clear space, wrong ways, colours, colour in use, typography, type sizes, business card and social posts. A switch in the panel moves between them.
- **Add a page:** Letterhead, Email signature and Logo on colour, in each template's look. Added pages can be removed.
- **Logo assets:** full colour, black, white and icon versions of the logo. No logo downloads yet.
- **The brand book screen:** direction A, docked panel, with a layout for each screen size. It saves to the account a moment after each change and shows "Saved".
- **Download:** a PDF, or a .zip with a PNG of every page, made in the browser. Every page of a free download has a small "Made with Brand Book"; Pro downloads are clean. Pro also gets the Figma download: a .zip of SVG files of the logo's full colour, black, white and icon versions, and a sheet of the named colours (src/lib/figma-export.ts).
- **Free and Pro:** the plan is read from the database (the `plans` table, "Pro until"). Free keeps one client: on free with a client, "New client" opens Pro, and the database turns away a second client too. Clean downloads and the Figma download open Pro on free.
- **Pro page:** what Pro gives, ₦15,000 paid once for a year, and "Pay", with every state from docs/04: "Taking you to pay…", "Confirming your payment…", "Payment didn't go through. You weren't charged.", "The payment page didn't open", "We couldn't confirm your payment yet" with "Check again", and "You're on Pro." with its end date.
- **Paying:** server functions in api/: api/pay/start opens Paystack's checkout, api/pay/verify checks the payment when the designer comes back, and api/paystack/webhook takes Paystack's webhook. They share api/_lib/pro.ts. Every payment is a row in the `payments` table, which only the server can read or write.
- **Cheat tests:** tests/payments.test.ts (`npm test`) tries someone else's payment, less than the full price, a webhook with no or a wrong signature, and the same payment twice, against the real api/ code with a pretend Supabase and Paystack. tests/count-once.sql checks the real database counts a payment once.

## Rules for how it is built

- React, Vite and TypeScript, live on Vercel.
- Laptop first: design for a laptop screen, and it must still open on a phone.
- Supabase for data and sign-in: email and password, with "Confirm email" on since 23 December.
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
- **This app is the one at localhost:5173,** built from this folder. The brand-book-os folder (brand-os branch, port 5174) is a separate project: never build this app's work there.
- **Each designer sees only their own clients:** every table has row level security, and the tables and rules are made with the Supabase connector.
- **Keep a designer's existing work:** a client saved in the browser before sign-up moves into their account and is never lost.
- **One test login:** tester@example.com, with its password in .env.test.local, which stays out of git. Test on [::1]:5173 so a browser's real client never moves into the test account, and delete other test accounts when done.
- **Add a page** offers the template's ready-made layouts: Letterhead, Email signature and Logo on colour. A page added goes after the current page and takes the template's look and the next page number.
- **Logo assets** show full colour, black, white and icon versions, and one-colour logos everywhere keep the white details inside them cut out.
- **Downloads:** a PDF, or a .zip with a PNG of every page. On free, every page carries a small "Made with Brand Book".
- **Choose template** opens after New client and shows every template that is ready.
- **The plan is read, never written, by the browser:** each person can read their own row in `plans`; only the server, with the secret key, sets "Pro until".
- **Free keeps one client, in the database too:** the rule that adds a client needs Pro or no other client, and a client the designer already has always saves, whatever their plan.
- **Server code lives only in api/,** with shared code in api/_lib (not a route) and its own type check (tsconfig.api.json). Nothing in src/ may read a secret key.
- **Coming back from Paystack** lands on Pro where the designer was (the brand book or Clients), and "Back" returns them there.
- **Cancelling on Paystack's page** comes back as "Payment didn't go through. You weren't charged.", never as "not confirmed".
- **A payment that can't be confirmed yet** shows "Check again", never "Pay", so nobody pays twice.
- **Tests go in tests/, never in api/.** `npm test` must pass before stage work goes into `main`.
- **Don't touch the live app without my yes:** nothing goes into `main`, and no setting the live app uses changes, until I say so. Staging and the live app share one Supabase project, so a change there reaches both.
- **The landing page's look** follows docs/08-website-second-version.md. Borrow the feel of the websites I like, never copy a brand. The app's own screens keep docs/06-design-system.md.
- **Brand book pages on the landing page are real,** drawn by the templates, never pictures or made-up screenshots.
- **Emails:** Supabase makes the links, Brevo sends them. For now they come from an address at another domain of mine that is already set up in Brevo. Before they can come from brandbookdemo.site, that domain must be added in Brevo and its records put in Vercel. Brevo's log (Transactional, Email, Logs) shows whether an email was delivered.
- **"Confirm email" is one switch for staging and the live app,** because they share one Supabase project. It is on, and the screens work with it on or off.
- **No screen ever says whether an email has an account,** not Sign up, "Forgot password?" or "Check your email". When Supabase answers differently for an email that has one, show the same words.
- **Each link in an email goes back to the site it came from.** That site's address must be on Supabase's list (Authentication, URL Configuration, Redirect URLs). List exact addresses, never a wildcard that another site's name could match.
- **"Choose a new password" comes first** after a password link, even after a refresh, until a password is saved.
- **An old or used link** says "This link is old or already used" and offers a new one, never an error page.
- **Signing up again within a minute** shows "Check your email", never "Too many tries", because an email is already on its way.
- **Localhost runs the same version as staging,** so a check on this computer never shows an older app.
- **staging.brandbookdemo.site shows the branch being worked on.** When a new branch starts, move the address to it in Vercel.
- **Links in our emails must open on a phone.** Not solved yet: one iPhone did it, but I couldn't on mine, and the tap never reached Brevo. Next: a clearer email with a big button, sent from brandbookdemo.site.
- **Every database change** is made with the Supabase connector and saved as a file in supabase/migrations.
- **Test payments** work on staging and the live site: Card, then "Success". Our own checks use the test account on staging. Paystack's test bank step ("Bank Authentication") can stall: that is Paystack's page, not this app.
## Environments

The app lives in three places:
- **Development:** this computer, at localhost:5173. Changes show here first.
- **Staging:** a preview link Vercel builds for every branch pushed to GitHub. **staging.brandbookdemo.site** shows the newest `stage-4` build. Stage 4's own preview link, brand-book-git-stage-4-samirinyemi.vercel.app, shows the same, but Vercel asks you to sign in to see it.
- **Production:** the live link, **www.brandbookdemo.site** (brandbookdemo.site redirects there; also brand-book-nine.vercel.app), built from `main`.

Both addresses are on the Vercel project, and the domain's DNS is run by Vercel (bought at Name.com, nameservers ns1 and ns2.vercel-dns.com).

Each place says where you are: a small "Development" label in the bottom-left corner on this computer, "Staging" on a preview link, and nothing in production. It reads VITE_VERCEL_ENV, which Vercel sets on every build (src/lib/environment.ts).

Rules:
- New work is checked on its branch's preview link before it goes into `main`.
- Test accounts never touch real people's data: test on their own logins and test clients, never on a real designer's account or clients.
- Secret keys go only in Vercel's settings, never in the code or in GitHub. One exception: the Brevo SMTP key goes only in Supabase's email settings, because Supabase sends the emails.
- .env.example lists the name of every key and where it goes, with no values, and stays in git. A new key gets its name there before it is used.
- Never set VITE_VERCEL_ENV by hand: Vercel sets it, and a build without it shows no label.
- **The secret keys:** PAYSTACK_SECRET_KEY and SUPABASE_SECRET_KEY, in Vercel for Preview and Production. They are never in .env.local, the code or GitHub.
- **After adding or changing a key in Vercel, redeploy** the deployment that needs it: the newest one of that branch (stage-4 for staging, main for production). A build only has the keys that were there when it was made.

## Payments

- **Pro:** ₦15,000 (1,500,000 kobo), paid once, for one year.
- **Kobo:** Paystack counts in kobo, 100 kobo to a naira. Every amount sent to or read from Paystack is in kobo: the price in naira × 100.
- **Test key only, for good:** Brand Book is a class project and never takes real money. Staging and the live site both use Paystack's test secret key (it starts with `sk_test_`). Never use or suggest the live key, on launch day or after.
- **Checking the mode:** Paystack's page shows a yellow "TEST" label and the options Success, Bank Authentication and Declined. If it asks for card details with no label, the wrong key is in Vercel.
- **The server starts and checks every payment.** The browser never decides that a payment worked. The server starts the payment, then checks with Paystack that it was paid, in naira, for the full price, and by this person. Only then does it set "Pro until".
- **The same payment never counts twice.** A payment that has already counted changes nothing.
- **A webhook does the same:** the same checks, and the same payment never counts twice.
- **Webhook signature:** the webhook checks the Paystack-Signature header if PAYSTACK_WEBHOOK_SECRET is set, else the x-paystack-signature header.
- **No webhook signing secret is made:** PAYSTACK_WEBHOOK_SECRET stays unset, so the webhook checks x-paystack-signature with PAYSTACK_SECRET_KEY.
- **Webhook address:** https://www.brandbookdemo.site/api/paystack/webhook, as Paystack's Test Webhook URL. Use the www address: the address without www redirects, and Paystack may not follow it.
- **Where the designer comes back:** Paystack returns to /?pay=<reference>, with &cancelled=1 when they cancel. A cancelled payment that Paystack hasn't marked paid counts as declined; a payment Paystack says was paid always counts, after the same checks.

## Before you say it is done

1. Run the type check, the build and `npm test`. All three must pass.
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
- docs/07-website.md: the first version of the landing page, not in use, kept as a record
- docs/08-website-second-version.md: the landing page's look, what moves and why, and the page's order

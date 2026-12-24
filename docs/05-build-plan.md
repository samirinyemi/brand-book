# Brand Book: Build Plan

Four stages for the Now list in docs/03-mvp.md. Each ends live on Vercel; each check runs in the browser on your laptop.

**Riskiest first:** the brand book pages. If they look "AI-made," nothing else matters, so stage 1 starts with template 1's pages and the PDF.

## Stage 1: Wednesday 16 December

**What we build:** a client (business name and logo), the first template's brand book built from the uploaded logo, colours suggested from the logo, changing the colours, fonts and pairing, and the PDF download. Fonts are bundled from day one. The app goes live on Vercel.

**Not in it yet:** sign-up and saving, Add a page, logo assets, PNG downloads, the watermark, templates 2 and 3, Pro, the landing page.

**Done when:**
- Given a new client, When I type a business name and upload an SVG logo, Then the brand book opens with that logo and name.
- Given an uploaded logo, When the brand book opens, Then its colours are suggested as the client's colours.
- Given the brand book, When I change a colour, Then every page uses it, and text on it stays easy to read.
- Given the brand book, When I change the font pairing, Then every page uses the new fonts.
- Given the brand book, When I click "Download brand book," Then the PDF matches the screen, in the same fonts.

## Stage 2: Friday 18 December

**What we build:** sign-up and log in with an email and a password (no email sent), saved clients, Add a page, the logo assets, PNG downloads, and a small "Made with Brand Book" on every download. Choose template shows every template that is ready.

**Not in it yet:** Pro, payment, clean downloads, the Figma download, the one-client limit, the landing page.

**Done when:**
- Given I am new, When I sign up, Then I land on Clients with no email to confirm.
- Given a client I changed, When I log out and back in, Then it is as I left it.
- Given the brand book, When I add a ready-made page, Then it takes the template's look and the next page number.
- Given my logo, When I open Logo assets, Then I see full colour, black, white and icon versions.
- Given a free account, When I download a PDF or PNG, Then each page has a small "Made with Brand Book."

## Stage 3: Saturday 19 December

**What we build:** Pro, paid in naira, started and checked on the server. Pro gives clean downloads, the Figma download (SVG files that open in Figma) and more than one client. Free keeps one client.

**Not in it yet:** the landing page, launch, counting the two numbers.

**Done when:**
- Given a free account with one client, When I click "New client," Then I land on Pro.
- Given Pro, When I pay with a test card, Then I return to where I was and see "You're on Pro."
- Given a declined test card, When I return, Then I see "Payment didn't go through. You weren't charged."
- Given I set my plan to Pro in the browser without paying, When I reload, Then I am still on free.
- Given Pro, When I download, Then there is no watermark, and the Figma SVG files open in Figma.

## Stage 4: from Wednesday 23 December

**Done, and live since 24 December.** The last part of the plan. All of it was built on the `stage-4` branch, which started from the landing page draft (`agent/landing`).

**What we build:** only two things, one at a time. We stop after each so I can check it on the preview link.

### 1. A new look for the landing page

The look comes from pictures of websites I like, put in "Image references./landing" (kept out of git).

1. Write a short look for the landing page from the pictures: colours, fonts, type sizes, spacing and layout, with one reason for each. Borrow the feel, never copy a brand. The version picked is in docs/08-website-second-version.md. Stop for my yes.
2. Build it. Keep what is true now: the promise, "Start free", "Log in", real pages drawn by the templates, and Pro at ₦15,000, paid once, for one year.

The app's own screens keep their look (docs/06-design-system.md).

**Done when:**
- Given a visitor, When the landing page opens, Then they see "Your client's brand book, done in minutes" and "Start free."
- Given my pictures, When I put the landing page beside them, Then I can see what it borrowed, and it copies none of them.
- Given a laptop, a tablet or my phone, When I open the page, Then nothing is cut off and every button goes where it says.

### 2. Real emails

Supabase makes the links and Brevo sends the emails. They should come from an address at brandbookdemo.site once that domain is set up in Brevo; for now they come from another domain.

1. **A forgotten password:** "Forgot password?" asks for an email and sends a link. The link opens "Choose a new password", and then Clients.
2. **Checking a new person's email:** after Sign up, "Check your email" shows the address, with "Send it again". The link in the email opens Clients.

**Going live, in this order:** staging and the live app share one Supabase project, so its "Confirm email" switch changes both at once. If it goes on before the live app has the new screens, nobody new can sign up there. So the new screens work with the switch on or off. First they go live, then the switch goes on, then I sign up on the live link with a new email to check it. (What happened: the switch went on first, on 23 December, and stage 4 went live on 24 December. I then signed up on the live link, and it worked.)

**Done when:**
- Given a forgotten password, When I ask for a link, Then the email arrives, and I can choose a new password and log in with it.
- Given an email with no account, When someone asks for a link, Then they see the same message, so nobody can find out who has an account.
- Given a new person, When they sign up, Then they get into Clients only after they click the link in their email.
- Given a link that is old or already used, When I open it, Then I am told so and can send a new one.
- Given an account made before this, When its owner logs in, Then it opens as it always did.

**Not in stage 4:** counting uploads, downloads and return visits, the stranger test and the five-freelancer test. They wait until I ask. Nothing in Next either.

## Templates 2 and 3

These are built alongside the stages, partly by an agent working towards one goal. Once stage 1 sets how template 1 is written, the agent makes templates 2 and 3 the same way: a design system of tokens plus a list of pages, in one file each.

The agent is done when each new template passes the stage 1 checks using only bundled fonts. Template 2 is ready for stage 2, and template 3 before stage 3 ends. You judge both by eye before they ship.

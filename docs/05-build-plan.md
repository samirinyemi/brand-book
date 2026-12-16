# Brand Book: Build Plan

Four stages, one per class, for the Now list in docs/03-mvp.md. Each ends live on Vercel; each check runs in the browser on your laptop.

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

## Stage 4: Wednesday 23 December

**What we build:** the landing page, counting uploads, downloads and return visits, the "Forgot password?" line, a phone check, and launch. Then the stranger test and the five-freelancer test.

**Not in it yet:** anything in Next.

**Done when:**
- Given a visitor, When the landing page opens, Then they see "Your client's brand book, done in minutes" and "Start free."
- Given my phone, When I open the live link, Then every screen opens and nothing is cut off.
- Given a stranger with a real logo, When they open the live link, Then they download a brand book in under 15 minutes without help.
- Given five freelancers who are not friends or classmates, When each makes a kit from a real client logo, Then at least three would send it with only small edits.

## Templates 2 and 3

These are built alongside the stages, partly by an agent working towards one goal. Once stage 1 sets how template 1 is written, the agent makes templates 2 and 3 the same way: a design system of tokens plus a list of pages, in one file each.

The agent is done when each new template passes the stage 1 checks using only bundled fonts. Template 2 is ready for stage 2, and template 3 before stage 3 ends. You judge both by eye before they ship.

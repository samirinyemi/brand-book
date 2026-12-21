# Agent notes: the landing page draft

Branch `agent/landing`, 21 December. Nothing is merged into `main`, so the live app has not changed. (The notes for templates 2 and 3 are in this file's history on `main`.)

**Preview link:** https://brand-book-git-agent-landing-samirinyemi.vercel.app. It updates with every push to this branch. Vercel asks you to sign in, because previews are private to your account.

## What I did

A visitor who isn't signed in now sees Home instead of the sign-in screen. Home is one long page in the app's own look (docs/06), saved and pushed one section at a time:

1. **The promise.** "Your client’s brand book, done in minutes.", one line on what it does, "Start free", and "Free for your first client. No card." Beside it, a real cover and a real colour page.
2. **How it works.** Three steps (add the client, pick a template, download and send) and the covers of all three templates, Studio, Index and Marquee, with each template's own one-line description.
3. **Inside every book.** A dark band with nine real pages of one book: logo, construction, clear space, wrong ways, colour, typography, type sizes, business card and social posts. It also names Letterhead, Email signature, Logo on colour and the logo files.
4. **Free and Pro.** Free: one client, every template, downloads with a small "Made with Brand Book". Pro: **₦15,000, paid once, for one year**, every client, clean downloads and the Figma download. The price comes from the same place as the Pro page (`src/lib/plan.ts`), so the two can't disagree.
5. **The closing ask.** "Your client said yes to the logo. Send the brand book today.", "Start free" again, "Log in", a real business card page, and the footer.

**Every brand book page on Home is real.** The templates draw them live, the same way they draw a designer's client, for three made-up businesses: Kola Coffee (Studio), Lagoon Swim Co. (Index) and Marrow & Finch Bakery (Marquee). Their names and logos are invented in `src/lib/samples.ts`. There are no screenshots or pictures of pages. If a template changes, Home changes with it.

**Buttons.** There is one ask, "Start free", with the same words and look everywhere. It opens the existing sign-up screen on Sign up. "Log in" opens the same screen on Log in. They use `#/start` and `#/log-in` in the address, so Back returns to Home and nothing needs a server route.

**The app's screens are unchanged.** The only change outside the new files is in `src/App.tsx`: a signed-out visitor sees Home, and `#/start` or `#/log-in` show the sign-in screen they always had. New files: `src/screens/Landing.tsx`, `src/styles/landing.css`, `src/lib/samples.ts`.

**One bug found and fixed:** after "Log in", logging out later showed the sign-in screen with `/` in the address, instead of Home. Now it opens Home.

## What I checked myself

- Type check, build and `npm test` (13 of 13) all pass.
- **Every button.** I clicked all nine links on Home. Each Start free opens "Make your account" on Sign up, and each Log in opens "Log in". Back returns to Home every time, and the "Brand Book" mark goes to the top.
- **The whole path:** Log in with the test account on this computer lands on Clients, and logging out lands on Home again.
- **Nothing cut off,** at 1280 × 800, 1024 × 768, 768 × 1024 and 375 × 812: no sideways scroll, no clipped text, and all 15 real pages drawn. I also looked at each section on a laptop and on the phone.

## What I could not check

- **The preview link itself.** It is behind Vercel's sign-in, so I checked only that it exists, not how it looks there.
- **How quickly Home opens on a slow phone.** It draws 15 real pages with their bundled fonts, so it is heavier than a picture would be. It felt instant on this computer, but I didn't measure it on a real phone.
- **The "Forgot password?" line, counting visits, and launch.** These are the rest of stage 4, not part of this draft.

## What you must check on Wednesday

1. Open the preview link in a private window, so you are signed out, and read Home from top to bottom at laptop size. Are the words right, and is ₦15,000 shown the way you want?
2. Click "Start free" at the top, in the middle and at the bottom. Each should open "Make your account".
3. Click "Log in" in the top bar and in the closing card. Each should open "Log in". Press Back and you should be on Home.
4. Open the same link on your phone and scroll to the end. Nothing should be cut off or need sideways scrolling.
5. Decide whether the three made-up businesses (Kola Coffee, Lagoon Swim Co. and Marrow & Finch Bakery) are the ones you want shown, or whether you'd like others.
6. If you're happy, tell me to merge `agent/landing` into `main` so Home goes live.

# Brand Book: Flows and Screens

This plans only the Now list in docs/03-mvp.md. ⚠ marks where someone could stop or get stuck.

## 1. The main flow

1. They open the link and land on **Home**. ⚠ Not clear in five seconds what it does.
2. "Start free" takes them to **Sign up**. ⚠ Asked to sign up before seeing anything.
3. **Clients** is empty. They click "New client."
4. On **New client**, they type the business name and upload the logo. ⚠ The logo isn't an SVG.
5. On **Choose template**, they pick one of three. ⚠ None feels like their style.
6. **Brand book** opens with colours pulled from the logo and a starting font pairing. ⚠ Wrong colours pulled.
7. They change the colours, typography and font pairing. ⚠ They can't find their font.
8. They check the versions in **Logo assets**.
9. "Download" opens **Download**, where they pick PDF or PNG. ⚠ The watermark surprises them. ⚠ Figma is locked.
10. The file saves. ⚠ It is slow or fails.

## 2. Three more flows

**Adding a page from a ready-made layout**
1. On **Brand book**, they click "Add a page."
2. **Add a page** shows this template's layouts.
3. They pick one, and it is added after the current page in the client's colours and fonts. ⚠ No layout fits.

**Coming back to a saved client**
1. They open the link and log in. If they forgot their password, "Forgot password?" emails them a link to choose a new one.
2. **Clients** lists their saved clients.
3. They open one, and **Brand book** is as they left it.

**Paying for Pro**
1. A clean download, the Figma download or a second client takes them to **Pro**.
2. **Pro** shows what Pro gives and the price in naira. They click "Pay."
3. The payment page opens. ⚠ The card is declined. ⚠ They close it partway.
4. They return to where they were, on Pro. ⚠ They paid, but it still shows free.

## 3. Every screen

| Screen | What is on it | The one thing they do |
|---|---|---|
| Home | What it does, a sample page, "Start free," "Log in" | Start free |
| Sign up / Log in | Email, password, "Forgot password?" | Get in |
| Check your email | The address, "Send it again", "Use a different email" | Open the link in the email |
| Forgot password | Email | Ask for a link |
| Choose a new password | New password | Save it |
| Old link | What happened, email | Get a new link |
| Clients | Saved clients, "New client," Free or Pro | Open a client |
| New client | Business name, logo upload | Create the client |
| Choose template | Three templates with their logo | Pick one |
| Brand book | Pages; colours, typography and pairing panel; "Add a page," "Logo assets," "Download" | Get the book right |
| Add a page | This template's layouts | Add one |
| Logo assets | Full colour, black, white and icon versions | Check them |
| Download | PDF, PNG, Figma (Pro), watermark note | Download |
| Pro | What Pro gives, price in naira, "Pay" | Pay |

## 4. States

**Home**
- Done: Given a visitor, When Home opens, Then "Your client's brand book, done in minutes."

**Sign up / Log in**
- Loading: Given they submit, When we check, Then "Signing you in…"
- Error: Given a wrong password, When they submit, Then "That email and password don't match."
- Error: Given an email they can't sign up with, When they submit, Then "We couldn't make an account with that. If you've used Brand Book before, log in or choose a new password."
- Done: Given a new person and "Confirm email" on, When they sign up, Then "Check your email", with "Send it again" after a minute. Signing up again within that minute shows the same screen.
- Done: Given valid details, When they submit, Then **Clients** opens.

**Forgot password**
- Done: Given any email, When they ask for a link, Then "If that email has an account, a link to choose a new password is on its way." The words are the same whether or not it has one.
- Done: Given a good link, When they open it, Then **Choose a new password** opens first, and still does after a refresh, until they save one.
- Done: Given a new password, When they save it, Then **Clients** opens, and anywhere else they were signed in is logged out.
- Error: Given an old or used link, When they open it, Then "This link is old or already used", with a way to get a new one.

**Clients**
- Empty: Given no clients, When it opens, Then "No clients yet. Make your first brand book."
- Loading: Given saved clients, When it opens, Then grey cards hold their places.
- Error: Given no connection, When it loads, Then "Couldn't load your clients. Try again."
- Done: Given saved clients, When it opens, Then each shows its logo and name.

**New client**
- Empty: Given a new client, When it opens, Then "Business name" and "Drop the logo here (SVG)."
- Loading: Given a logo dropped, When it uploads, Then "Reading your logo…"
- Error: Given a file that isn't an SVG, When dropped, Then "We need the logo as an SVG file."
- Done: Given a name and an SVG, When they click "Create," Then **Choose template** opens.

**Choose template**
- Loading: Given the logo, When it opens, Then "Putting your logo in each template…"
- Done: Given a pick, When they click it, Then **Brand book** opens.

**Brand book**
- Loading: Given a client, When it opens, Then "Building your brand book…"
- Error: Given no colours found, When it opens, Then "We couldn't find colours. Add yours."
- Error: Given a failed save, When they change something, Then "Not saved. Check your connection."
- Done: Given a change, When it saves, Then the pages update and "Saved" shows.

**Add a page**
- Loading: Given the template, When it opens, Then grey cards hold the layouts.
- Done: Given a layout, When they click "Add," Then "Page added."

**Logo assets**
- Loading: Given the logo, When it opens, Then "Making your logo versions…"
- Done: Given the logo, When it opens, Then every version shows, named.

**Download**
- Loading: Given PDF or PNG, When it builds, Then "Getting your files ready…"
- Error: Given a failure, When it builds, Then "The download didn't finish. Try again."
- Done (free): Given a free account, When it finishes, Then the file saves with a small "Made with Brand Book."
- Done (Pro): Given Pro, When it finishes, Then the file saves clean, with Figma unlocked.

**Pro**
- Loading: Given they click "Pay," When it opens, Then "Taking you to pay…"
- Error: Given a declined card, When they return, Then "Payment didn't go through. You weren't charged."
- Loading: Given a slow confirmation, When they return, Then "Confirming your payment…"
- Done: Given a confirmed payment, When they return, Then "You're on Pro."

## 5. The map

```
Home ──> Sign up / Log in ──> Clients
Clients ──> New client ──> Choose template ──> Brand book
Clients ──> saved client ──> Brand book
Brand book <──> Add a page
Brand book <──> Logo assets
Brand book ──> Download ──> file saved
Download ──> clean or Figma, on free ──> Pro
Clients ──> second client, on free ──> Pro
Pro ──> payment page ──> back where they were
```

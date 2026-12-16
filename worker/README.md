# Forms service

A small Cloudflare Worker that receives the website's two forms and emails them to us through Cloudflare Email Sending:

- **Contact form** on the home page → an email to contact@thecodeconsortium.com. Replying to it writes to the person who sent the form.
- **Project brief** at `/brief/` → an email with the brief as a PDF, the answers as JSON and any files they attached.

The sender gets no email: on Cloudflare's free plan, mail can only go to addresses verified in our own account. The website tells them the message was sent, and the brief page lets them download a copy. Sending them one by email needs the Workers Paid plan.

Nothing is stored. Spam is kept out by Cloudflare Turnstile (checked on the server), a hidden trap field, a minimum time on the page, a limit of 4 sends a minute per connection and per email address, and checks on file types and sizes.

It runs at `https://forms.thecodeconsortium.com`, on the free plan.

## Setting it up (once)

1. **Sign in**: `cd worker && npm install && npx wrangler login`.
2. **Sending domain**: in the Cloudflare dashboard, Compute > Email Service > Email Sending > Onboard Domain, `thecodeconsortium.com`. It adds records under `cf-bounce` only. Do **not** turn on Email Routing: that would take over incoming mail from Zoho.
3. **Our mailbox**: add `contact@thecodeconsortium.com` as a destination address and press the link in the email Cloudflare sends to it.
4. **Turnstile**: create a widget named "TCC forms", mode *Managed*, for `thecodeconsortium.com`, `www.thecodeconsortium.com`, `omaar-thecodeconsortium.github.io` and `localhost`. Put the site key in `src/forms/config.js` (it is public) and store the secret with `npx wrangler secret put TURNSTILE_SECRET`, without printing it.
5. **Deploy**: `npx wrangler deploy`, which also creates `forms.thecodeconsortium.com`.
6. **Test**: send the contact form and a short brief, and check that both emails arrive.

## Changing things

- Who receives the forms: `TO_EMAIL` and `allowed_destination_addresses` in `wrangler.toml`. A new address must be verified in Cloudflare first.
- Which sites may send forms: `ALLOWED_ORIGINS` in `wrangler.toml`. A new domain also needs adding to the Turnstile widget.
- Size and file-type limits: the top of `src/index.js`, and the matching list in `src/brief/questions.js`.
- After any change here: `npx wrangler deploy`.

## Trying it locally

`npx wrangler dev` runs the Worker at `http://localhost:8787`. Create `worker/.dev.vars` (ignored by git) with

```
DRY_RUN=1
TURNSTILE_SECRET=1x0000000000000000000000000000000AA
```

so emails are printed instead of sent and Cloudflare's test secret is used. Then run the website with `VITE_FORMS_URL=http://localhost:8787 npm run dev`.

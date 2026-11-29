# Resend contact API

This is the separate serverless backend for the static GitHub Pages contact form. It validates the submission, checks the origin and honeypot, rate-limits bursts, then sends the message using Resend's HTTPS API. The Resend API key is only read in this backend and must never be added to the Astro site or a `PUBLIC_*` variable.

## Setup

### 1. Prepare Resend

1. Create a Resend account.
2. Add a domain you control and complete the DNS verification steps Resend provides. Use a sender address on that verified domain.
3. Create an API key with **Sending access** scoped to that domain. Save the key; Resend shows it only when it is created.

For a first test, Resend's `onboarding@resend.dev` sender can only send to the account's own email address. Set up a verified domain before using the form for public enquiries.

### 2. Deploy this API to Vercel

1. Import the portfolio repository as a new Vercel project.
2. Set **Root Directory** to `contact-api` and deploy.
3. In the Vercel project's **Settings → Environment Variables**, add:

   | Variable | Value |
   | --- | --- |
   | `RESEND_API_KEY` | The send-only Resend API key (sensitive) |
   | `CONTACT_FROM` | For example, `Anik Khan <contact@your-verified-domain.com>` |
   | `CONTACT_TO` | `cse.anik.world@gmail.com` (optional; this is the default) |
   | `ALLOWED_ORIGINS` | `https://codeanik.github.io` (add `http://localhost:4321` only for local form testing) |

4. Redeploy after adding the environment variables. The function URL is `https://<your-vercel-project>.vercel.app/api/contact`.

The API uses Vercel's standard Web `Request`/`Response` handler exports and calls Resend at `https://api.resend.com/emails`. The sender is fixed by server configuration; the visitor's address is set as `reply_to`, so replies go to the person who filled in the form.

### 3. Connect the GitHub Pages site

In the **portfolio** GitHub repository, add an Actions repository variable:

```text
PUBLIC_CONTACT_ENDPOINT=https://<your-vercel-project>.vercel.app/api/contact
```

Re-run the Pages deployment workflow. `PUBLIC_CONTACT_ENDPOINT` is public by design; it contains only the API URL, never the Resend key.

## Local development

```bash
cd contact-api
npm install
```

Copy `.env.example` to `.env`, then set a Resend API key and a sender allowed by your Resend account. `.env` is ignored by Git. To allow the local portfolio form, include `http://localhost:4321` in `ALLOWED_ORIGINS`. Then run:

```bash
npm run dev       # http://localhost:8787/api/contact
npm run typecheck
npm test
```

Build the portfolio with `PUBLIC_CONTACT_ENDPOINT=http://localhost:8787/api/contact` in the portfolio build environment to submit its form to the local API. Without an endpoint, the form opens the visitor's email app.

## Protections and operational notes

- Exact origin allowlist and CORS response headers
- JSON `POST` only, 16 KB request limit, server-side field validation
- Honeypot and minimum form-fill time checks
- Per-IP in-memory limiter (5 submissions per 15 minutes per instance)
- Generic client errors; Resend response details and credentials are not sent to the browser
- HTML-escaped email content and plain-text alternative

The in-memory limiter is best-effort across serverless instances. Use a shared rate-limit store or Vercel firewall rule if you need a strict global quota. Monitor sends in the Resend dashboard.

## Environment variables

See [`.env.example`](.env.example). Only `RESEND_API_KEY` is secret. Never set it as `PUBLIC_RESEND_API_KEY` or add it to the portfolio repository's GitHub Actions variables.

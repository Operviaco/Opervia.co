# Opervia project inquiries

The form collects a name, optional company, email address, message, and privacy acknowledgement. The direct email alternative is `arda@opervia.co`.

## Review privately

Run the corporate build with `CONTACT_PREVIEW_MODE=true npm run start` and open `/contact` on port 3000. To use the authenticated Cloud preview, also set `CONTACT_PREVIEW_ORIGIN` to the assigned HTTPS preview origin, without a trailing slash. Preview mode validates a submission on the server, displays a preview confirmation, and avoids all external providers. The preview branch accepts only localhost or the assigned Cloud preview origin and stays off on Vercel.

## Configure Resend

1. In Resend, open **Domains → Add Domain**, then enter `opervia.co` if the preferred sender is `notifications@opervia.co`. A dedicated sending subdomain such as `notifications.opervia.co` also works. If you choose a subdomain, use a matching From address such as `notifications@notifications.opervia.co`.
2. Add the exact DNS records displayed by Resend at the authoritative DNS provider. A Resend return-path MX record for a specific sending subdomain belongs on that hostname only. Keep Google Workspace's existing MX records at the apex. Review each required SPF, DKIM, or DMARC record before adding it. Preserve current records, use the unique DKIM selector supplied by Resend, and avoid creating multiple SPF policies on the same hostname. If a record conflicts, choose a separate sending subdomain or have the DNS owner review the required change before proceeding.
3. In Resend, select **Verify DNS Records** and wait for the domain to show **Verified**. Under **API Keys → Create API key**, choose **Sending access**, restrict it to the verified domain if offered, and save the key to a secret manager. The Resend free tier is sufficient for low-volume testing. Check its current daily and monthly limits before enabling delivery.

## Configure Turnstile

1. In the Cloudflare dashboard, open **Turnstile → Add widget**. Name it **Opervia project inquiries** and add `opervia.co` under **Hostname Management**. Select **Managed** mode and create the widget. Turnstile can be used with the existing DNS hosting.
2. Copy the public **Site key** and private **Secret key**. The application sends the fixed action `project_inquiry` and validates the action and hostname against the Siteverify response. Keep the widget restricted to the production hostname. The Cloud preview uses a local simulation.

## Configure distributed throttling

1. In Upstash, choose **Redis → Create database**, select the **Free** plan and a region near the Opervia Vercel functions. Continue using the free plan and review the current free-tier limits. The handler fails closed if the service becomes unavailable or reaches its quota.
2. Open the database's **REST API** details. Copy the HTTPS REST URL and read/write REST token. Use a dedicated database because the route needs permission to run the atomic counter operation.
3. Generate an independent secret with `openssl rand -hex 32`. Save it securely and keep it stable across deployments. The server derives a per-window protected key for each IP and separate Resend idempotency keys using HMAC-SHA-256.

The limiter allows eight attempts per IP and 100 attempts across the site per fixed 10-minute window. It uses Vercel's managed forwarded-IP header. Redis receives a keyed identifier and integer counters with a 10-minute expiry. Inquiry contents and email addresses never enter Redis. Both outbound messages use separate Resend idempotency keys based on the validated, normalized inquiry. After an ambiguous failure, retries of the same details reuse those keys within Resend's documented 24-hour idempotency window.

## Set Vercel environment variables

In the existing **opervia** project, open **Settings → Environment Variables → Add**. Set the following for **Production**. Store secret values as sensitive variables. Use the existing Vercel system variable `VERCEL_ENV` to distinguish production. Keep the project on Node.js 24.x.

| Variable | Value |
| --- | --- |
| `RESEND_API_KEY` | Domain-scoped Resend sending key |
| `CONTACT_FROM_EMAIL` | A bare address on the verified Opervia sending domain, preferably `notifications@opervia.co` |
| `CONTACT_TO_EMAIL` | `arda@opervia.co` |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Turnstile site key |
| `TURNSTILE_SECRET_KEY` | Turnstile secret key |
| `CONTACT_IDEMPOTENCY_SECRET` | Stable random secret with at least 32 characters |
| `UPSTASH_REDIS_REST_URL` | Upstash HTTPS REST endpoint |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash read/write REST token |
| `CONTACT_LIVE_ENABLED` | `true` only after provider review and explicit release approval |

Leave `CONTACT_PREVIEW_MODE` unset on Vercel. Leave `CONTACT_LIVE_ENABLED` unset or `false` until the provider checks are complete. The repository contains placeholder names in `.env.example` only. After approval, rebuild and redeploy the existing production project to apply the settings.

## Verify the live configuration after approval

1. Open `https://opervia.co/contact` and check that the security widget appears. An approved delivery test should use a mailbox you control. For routine QA, use the mocked provider tests.
2. Confirm in Resend that the notification was accepted before the acknowledgement. Check that the notification Reply-To is your submitted address, and the acknowledgement Reply-To is `arda@opervia.co`. Provider acceptance indicates queueing for delivery. Use Resend's separate delivery status to check what happened afterwards.
3. In GTM, use the existing container and add a GA4 Event tag for `project_inquiry_submitted` with an exact custom-event trigger. Map only `cta_location` and approved page context and require `analytics_storage`. The app uses `contact_page` and emits the event after successful provider acceptance. Keep form auto-collection and DOM variables off this route. See [GA4 setup](analytics/GA4-SETUP.md).
4. Check the analytics tag with consent granted and denied. The Turnstile check is part of the submission flow and operates independently from optional analytics consent.

The form reports success after the internal notification is accepted. If the acknowledgement fails, the form confirms the inquiry and avoids asking for a second submission. The direct email option remains visible in every mode.

- [Resend domain verification](https://resend.com/docs/dashboard/domains/introduction)
- [Resend idempotency](https://resend.com/docs/dashboard/emails/idempotency-keys)
- [Cloudflare Turnstile setup](https://developers.cloudflare.com/turnstile/get-started/)
- [Upstash Redis REST API](https://upstash.com/docs/redis/features/restapi)

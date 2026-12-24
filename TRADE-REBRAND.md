# Opervia sourcing website

The trade website uses English at the root and Turkish and Japanese at `/tr` and `/ja`. The language links preserve the current page. Services, Industries, How It Works, About, Request a Quote, Contact, and Privacy are available in each review locale.

## Review deployment

- Push `rebrand/japan-sourcing` to GitHub. The connected Vercel project builds it as a Preview.
- Use sample data to exercise either inquiry form. Vercel’s preview hosts and an explicitly enabled local preview validate the request without calling Resend, Turnstile, or Upstash.
- Run locally with `CONTACT_PREVIEW_MODE=true npm run dev`. Use `http://localhost:3000` or `http://127.0.0.1:3000`.
- Japanese copy requires review by a native Japanese speaker. Production omits Japanese routes, language links, and sitemap entries until the Production environment sets `TRADE_JAPANESE_APPROVED=true` after review.
- Wait for rebrand approval before merging into the production branch.

## Production inquiry delivery

Reuse the existing Vercel, Resend, Turnstile, and Upstash setup in [CONTACT-SETUP.md](CONTACT-SETUP.md). The trade form uses the existing secrets and sender/recipient configuration. It sends the team an inquiry and then sends the buyer a localized acknowledgement. Verify the sender, security provider, and rate limiter before enabling production submissions. The direct email address remains available while submission credentials are absent.

## Routing and analytics

`proxy.ts` serves the trade pages at public URLs. Existing software, calculator, and demo source routes remain available through their existing URLs, carry a `noindex` header on this rebrand, and are omitted from the trade sitemap. The independent Opervia Quote deployment is outside this rebrand. Google Tag Manager, consent preferences, and event names are reused. Form fields never enter the analytics payload.

## Photography

The Tokyo editorial photograph is by Jezael Melgoza, distributed under the Unsplash License. The website and social cards use optimized local copies. The photograph depicts Tokyo and is not an Opervia office, facility, or supplier.

- [Unsplash image](https://images.unsplash.com/photo-1540959733332-eab4deabeeaf)
- [Unsplash License](https://unsplash.com/license)

The container freight photograph is editorial imagery distributed under the Unsplash License.

- [Container terminal photograph](https://images.unsplash.com/photo-1494412519320-aa613dfb7738)
- [Instrument Serif license](public/trade/fonts/OFL.txt)

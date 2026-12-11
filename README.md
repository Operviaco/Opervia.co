# Opervia

Opervia is an independent software brand focused on practical, scalable business software. The homepage features Opervia Quote, the first public product demo, with a screenshot of its sample project. Contact links open the visitor’s email app with `arda@opervia.co` as the recipient.

The site uses the Next.js App Router, TypeScript, Tailwind CSS, Lucide React, and Geist loaded locally through `next/font`. The public page and metadata routes are prerendered during the production build. The site runs without application services. Optional analytics requires production environment configuration.

## Local installation

Use Node.js 22 or 24 and npm. From the project root, install the versions recorded in `package-lock.json`.

```sh
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The development server reloads as you edit the source.

## Development and production commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Run the local Next.js development server. |
| `npm run lint` | Check the project with ESLint and fail on warnings. |
| `npm run typecheck` | Generate Next.js route types and check TypeScript. |
| `npm run build` | Create the optimized production build and check TypeScript. |
| `npm run start` | Serve the existing production build. |

To verify and serve the production version locally, run the commands below in order.

```sh
npm ci
npm run lint
npm run typecheck
npm run build
npm run start
```

## Deploy from GitHub to Vercel

1. Commit the source files, `package.json`, and `package-lock.json` to the GitHub repository. Keep dependencies, generated builds, and local environment files out of Git.
2. In Vercel, choose **Add New → Project** and import the GitHub repository. Use the directory containing `package.json` as the project root.
3. Choose the **Next.js** framework preset and select Node.js 24.x. Set the install command to `npm ci`, use `npm run build` for the build command, and leave the output directory at the framework default. This project requires no environment variables.
4. Deploy and check the Vercel-provided URL before attaching the production domain. For subsequent changes, test the Vercel Preview deployment from a GitHub pull request before merging into the configured production branch.
5. Check the homepage at desktop, tablet, and phone widths. Test the anchor navigation, mobile menu, and all email links, which should target `mailto:arda@opervia.co`. Confirm Opervia Quote is marked as upcoming. Verify that `/icon.svg`, `/robots.txt`, `/sitemap.xml`, and `/opengraph-image` load on the deployment, and that the canonical and social URLs reference `https://opervia.co`.

## Configure opervia.co

1. In the Vercel project, open **Settings → Domains**, add `opervia.co`, and assign it to the production deployment.
2. At your DNS provider, enter the record shown for the domain in Vercel. Preserve existing email-related records, including MX and any SPF, DKIM, and DMARC TXT records.
3. If you want `www.opervia.co` to work, add it in Vercel, create the DNS record Vercel shows, and set it to redirect to `opervia.co`. The site already uses `https://opervia.co` as its canonical origin.
4. Once Vercel verifies DNS and issues the TLS certificate, open [https://opervia.co](https://opervia.co). Repeat the preview checks on the live domain, including HTTPS and any configured redirect.

## Project structure

```text
app/
  page.tsx                 Home page sections and footer
  layout.tsx               Root layout, Geist, and SEO metadata
  globals.css              Tailwind theme and responsive styles
  opengraph-image.tsx       Social sharing image
  robots.ts                /robots.txt
  sitemap.ts               /sitemap.xml
components/
  site-header.tsx          Navigation and mobile menu
  wordmark.tsx             Brand symbol and wordmark lockup
  workspace-concept.tsx    HTML/CSS workspace illustration
  products.tsx             Products section and live demo showcase
  product-card.tsx         Shared product card and demo link
  illustration-caption.tsx Label for static product previews
lib/
  site.ts                  Brand, canonical URL, email, and navigation
public/
  icon.svg                 Shared SVG brand symbol and favicon
  products/                Product screenshots
eslint.config.mjs           Next.js ESLint configuration
postcss.config.mjs          Tailwind CSS integration
tsconfig.json               TypeScript configuration
```

To add a product, add a `ProductCard` in `components/products.tsx` and pass its screenshot or preview as a child. Verify the product’s public demo URL before publishing. Update `lib/site.ts` if the contact email or canonical domain changes.

## Analytics

See the [Opervia analytics guide](analytics/README.md) for event names, privacy, production environment setup, and Google Tag Assistant testing.

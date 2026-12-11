# Google Search Console setup

The canonical public hosts are `https://opervia.co` and `https://quote.opervia.co`. Search Console ownership and Google’s actual index state require access to the property.

## Recommended: Domain property

1. Open **Google Search Console → Property selector**. If there is a verified **Domain** property for `opervia.co`, select it and continue to the sitemap step.
2. Otherwise use **Add property → Domain**, enter `opervia.co`, and copy the TXT record Google supplies.
3. Add that TXT record at the apex of the DNS zone, using the DNS host’s apex convention, often `@`. Preserve existing records, then select **Verify** in Search Console. This covers both public hosts.
4. After production approval and release, open **Sitemaps** for the domain property. Submit these URLs separately:
   - `https://opervia.co/sitemap.xml`
   - `https://quote.opervia.co/sitemap.xml`
5. In **URL Inspection**, run a live test on the corporate homepage, one new solution, the product detail, and the Quote landing page. The canonical should match the inspected public URL, and Google should be allowed to index it. Request indexing for key updated public URLs as needed.
6. Inspect `https://quote.opervia.co/app` separately. The workspace is intentionally crawlable so Google can see its `noindex` directive. It is excluded from the sitemap, so do not request indexing for it or block it through `robots.txt`.

## Alternative: URL-prefix properties

1. Add or use two **URL prefix** properties with the exact HTTPS origins. Choose **HTML tag** for any property you need to verify.
2. In each matching Vercel project, set the Production variable `GOOGLE_SITE_VERIFICATION` to the meta tag’s **content** value. Each property can have a different token. The next approved deployment renders the token in the page head.
3. Confirm the deployed tag, click **Verify** in each matching property, then submit that property’s `sitemap.xml`.

You can confirm changes in **Page indexing** and **Core Web Vitals** as Search Console gathers data. The laboratory checks in the readiness report do not establish indexing or Chrome field metrics.

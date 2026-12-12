# Opervia Live Demos

The navigation links to **Live Demos** at the existing `/showcase` URL. The original Opervia Quote walkthrough stays at `/showcase/spreadsheet-to-quotation`. The demo launches with synthetic sample data. Free Tools retain their own directory and calculator URLs under `/tools`. The new `/resources` route provides a short software project planning guide.

## Adding a working demo

1. Build the workflow as a separate application or isolated application route. Implement realistic create, edit, delete, search, filtering, reports, or exports where they support the workflow. Use synthetic data and local browser storage when practical.
2. Verify the real launch URL, screenshots, workflow steps, and mobile and keyboard use. Describe storage behavior and the supported collaboration and access scope accurately.
3. After review, add the stable slug in `lib/catalog-ids.ts` and a complete Live Demo record in `lib/catalog.ts`. Add its actual launch URL, sample data description, runtime scope, storage behavior, and related solutions. The directory, detail page, breadcrumbs, and sitemap all use these records. Demo clicks may carry a registered `showcase_name` without a product entry.
4. Leave proposals and incomplete demos out of the public registry. Store future design notes separately.

Planning candidates include Opervia Operations, Inventory, Insights, Field, CRM, and Solar. They are implementation candidates for later work. The only listed demo in this update is Opervia Quote.

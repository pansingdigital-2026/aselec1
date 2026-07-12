# Creating A New Client Site

1. Run `npm run migrate-template`.
2. Back up `data/site.json`.
3. Apply a suitable preset from **Admin > Presets**.
4. Change global brand, contact, footer and SEO settings.
5. Create or duplicate pages from **Pages**.
6. Populate reusable collections.
7. Insert collection sections into pages.
8. Replace demo content and remove any claims that are not true for the client.
9. Upload compressed images with useful alt text.
10. Run `npm run validate`.
11. Start the server and run `npm run smoke-test`.

## Demo Presets

Use `npm run seed-demo -- aqua-teal --with-demo` to apply the AquaFlow-style demo pages. The demo pages are published but marked no-index so they can be inspected without entering the sitemap.

## Launch Checklist

- Admin credentials changed.
- `PUBLIC_BASE_URL` set.
- Contact details are real.
- SEO titles/descriptions added.
- No fake ratings, testimonials or certifications.
- Large images compressed.
- GitHub sync tested if enabled.
- Validation and smoke tests pass.


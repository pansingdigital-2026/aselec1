# Existing Feature Audit

Audit date: 2026-07-12

## Current Architecture

The project is a dependency-free Node.js 20 website. The public website, admin panel, static assets, JSON data reads/writes, image uploads, enquiry capture, sitemap, robots.txt, GitHub sync, and admin authentication are implemented in `server.js`.

Primary files:

- `server.js`: HTTP server, renderer, admin routes, auth, image upload, GitHub sync, sitemap, robots, enquiries.
- `data/site.json`: global settings, articles, pages, and page sections.
- `data/admin.json`: hashed admin credentials and session secret.
- `public/styles.css`: public website styles.
- `public/admin.css`: admin interface styles.
- `public/site.js`: mobile menu behavior.
- `public/admin.js`: repeatable admin fields, image pickers, color helper, unsaved-change warning.
- `scripts/validate.js`: filesystem and content-reference validation.
- `scripts/smoke-test.js`: public/admin integration smoke checks.
- `scripts/reset-admin.js`: admin password reset.
- `scripts/seed-as-electricals.js`: active A S Electricals content seeding.

## Features Already Working

- JSON-driven pages and content.
- Editable global site settings.
- Editable navigation and CTA.
- Editable logo, logo display height, favicon, colors, contact details, and footer.
- Admin login with PBKDF2-hashed password, HttpOnly SameSite session cookie, and session expiry.
- Page-level title, path, meta title, and meta description editing.
- Section add, duplicate, delete, move, JSON fallback editing, visibility toggle, and friendly field editing.
- Section desktop/mobile/AMP visibility.
- Hero height editing.
- Card editing with desktop/mobile visibility and separate mobile image/title/text.
- Image upload and deletion for uploaded files.
- Articles editing.
- Enquiry form storage in `data/enquiries.json`.
- GitHub sync for `data/site.json` and uploads, with admin credential sync optional.
- Sitemap and robots.txt generation.
- Validation and smoke-test scripts.

## Existing Data Structure

Current `data/site.json` contains:

- `settings`: brand, logo, favicon, colors, header, contact, footer, Google verification, Google tag.
- `articles`: article collection with slug, title, category, excerpt, and body paragraphs.
- `pages`: page collection with slug, path, title, SEO fields, and section arrays.

Existing section types:

- `hero`
- `pageHero`
- `split`
- `cards`
- `trust`
- `process`
- `projects`
- `articles`
- `contact`
- `cta`
- `content`

## Hard-Coded A S Electricals Assumptions

- Package name and description use A S Electricals.
- Admin page title and header text use "A S Electricals Admin".
- Session cookie name is `as_electricals_session`.
- GitHub committer defaults and user agent include A S Electricals.
- Public logo alt fallback and footer fallback use A S Electricals.
- Default seed script creates only A S Electricals content.
- Some default section content created through admin is neutral, but older settings and dashboard copy remain business-specific.

## Features Only Available Through Raw JSON

- Header variants beyond sticky/colors/CTA/nav.
- Top header bar configuration.
- Footer layout and hide/show controls.
- Page publish/draft/archive state, homepage selection, canonical/noindex fields, and header/footer overrides.
- Hero variant, image position, mobile hero controls, trust points, breadcrumbs, overlay, and statistics visibility.
- Section layout variant, width, spacing, borders, dividers, background image, and animation.
- Card variant, size, badge, icon, desktop span, featured flag, and custom colors.
- Products, services, solutions, testimonials, brands, FAQs, statistics, and projects as reusable global collections.
- Design presets, preset import/export, and demo content reset.
- Enquiry status, notes, filtering, detail view, and CSV export.
- Media alt text/caption metadata.

## Missing Admin Controls

- Dedicated Dashboard, Global Design, Header, Footer, Products, Services, Solutions, Projects, Testimonials, Brands, FAQs, Presets, Enquiries, SEO & Tracking, and Preview modules.
- Page creation, duplication, safe deletion/archive, publish/unpublish, homepage selection, and template-based page creation.
- Friendly controls for top bar, header height, logo height, transparent/solid header, phone/WhatsApp buttons, mobile menu style, and per-page header overrides.
- Friendly controls for hero variants, hero enable/disable, mobile image/height, breadcrumbs, image position, statistics, trust points, and CTA buttons.
- Friendly controls for section spacing/width/layout/card size.
- Collection-level create/duplicate/delete/reorder/publish operations for products, services, solutions, and projects.
- Import/export tools for full site, individual pages, and presets.

## Migration Requirements

- Keep existing A S Electricals content as the active site.
- Add `schemaVersion`.
- Add safe defaults for settings, design tokens, header, footer, SEO, modules, presets, collections, forms, media, and page states.
- Preserve old section data and render it with backward-compatible defaults.
- Create backups before major admin saves and imports.
- Keep enquiries outside public GitHub sync.
- Prevent duplicate page paths and duplicate slugs within collections.


# Template Architecture

## Goal

This project remains a lightweight Node.js website template for low-cost Node hosting. It uses plain HTML, CSS, JavaScript, and JSON files. The upgrade adds structured flexibility without introducing WordPress, React, a database, or a freeform visual canvas.

## Data Model

The migrated `data/site.json` uses this broad shape:

```json
{
  "schemaVersion": 2,
  "settings": {},
  "presets": [],
  "pages": [],
  "products": [],
  "services": [],
  "solutions": [],
  "projects": [],
  "testimonials": [],
  "brands": [],
  "faqs": [],
  "statistics": [],
  "articles": [],
  "media": [],
  "forms": []
}
```

Older files without these keys are migrated at read time and saved in the new shape after the first admin save or migration script run.

## Core Concepts

- **Design tokens**: controlled colors, typography, radius, spacing, button style, and content widths stored under `settings.design`.
- **Industry presets**: named preset bundles that can apply design only or design plus optional demo content.
- **Header system**: top bar and main header are independently configurable. Pages can override header behavior.
- **Footer system**: footer visibility, layout, colors, columns, contact/social/logo/legal/newsletter toggles, and spacing are configurable.
- **Page manager**: pages carry state, navigation metadata, templates, SEO fields, and per-page header/footer overrides.
- **Section builder**: sections use safe type, layout variant, width, spacing, background, border, divider, and card/layout options.
- **Reusable collections**: products, services, solutions, projects, testimonials, brands, FAQs, and statistics are stored once and inserted into pages through sections.
- **Media library**: uploaded and bundled assets are listed with size metadata, and optional media records can hold alt text and captions.
- **Backups**: `data/backups/` stores timestamped JSON backups before major writes and imports.

## Rendering Rules

The renderer applies defaults when fields are absent. This keeps old A S Electricals sections working while allowing newer template sections to use richer variants.

Safe layout variants include split heroes, centered heroes, background-image heroes, diagram heroes, bento grids, catalogue rows, alternating rows, timelines, comparison tables, and CTA/form layouts. Mobile layouts collapse automatically without requiring raw grid coordinates.

## Admin Design

The admin exposes friendly fields for routine business-owner work and keeps advanced JSON editing as a fallback. Destructive actions use confirmation prompts. Long lists get search/filter controls where useful.

## Persistence

Normal website content is stored in `data/site.json`. Enquiries are stored separately in `data/enquiries.json` and are not included in public GitHub sync. Admin credentials remain in `data/admin.json` and are only synced when explicitly enabled by environment variable.

## Hosting

The project continues to run with:

```bash
npm start
```

It is intended for Node.js 20+ hosting such as Hostinger Node.js apps. No build step or database is required.


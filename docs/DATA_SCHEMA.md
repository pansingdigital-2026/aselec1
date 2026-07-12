# Data Schema

Current schema version: `2`.

Broad shape:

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

## Settings

`settings.design` stores colours, typography, shape, spacing and button tokens.

`settings.header` stores `topBar`, `main`, `nav` and dropdown-capable nav items.

`settings.footer` stores visibility, layout, colours, summary, columns, contact/social/logo/newsletter toggles, copyright and legal links.

`settings.seo` stores global site URL, social image, organization fields, robots and sitemap settings.

## Pages

Pages include slug, path, title, status, navigation fields, template, SEO fields, index/follow flags, structured data type, header overrides, footer override and sections.

## Collections

Products, services, solutions, projects, testimonials, brands, FAQs and statistics are reusable global collections. Slugs must be unique within each collection.

## Migration

`lib/template-schema.js` migrates missing fields on read and applies safe defaults. `npm run migrate-template` writes the migrated structure to disk after creating a backup.


# Multi-Industry Node.js Website Template

This is a lightweight JSON-driven Node.js website template. It began as the A S Electricals & Contractors site, and that content remains active, but the software is now reusable for electrical supplies, water systems, solar, CNC, interiors, automation, HVAC, construction suppliers, consultants and similar business websites.

The project uses plain Node.js, HTML, CSS and JavaScript. There is no database, no WordPress, no React/Next build step, and no paid external service required.

## Local Setup

```bash
npm start
```

Default URLs:

- Website: `http://127.0.0.1:3000`
- Admin: `http://127.0.0.1:3000/admin/login`

Run on another port:

```bash
PORT=3010 HOST=127.0.0.1 npm start
```

## Admin Login

Default credentials:

- Username: `admin`
- Password: `ASElectricals@2026!`

Change them before launch from **Admin > Admin Account**, or run:

```bash
npm run reset-admin -- admin "NewStrongPasswordHere"
```

## Main Admin Modules

The admin includes Dashboard, Pages, Global Design, Header, Footer, Products, Services, Solutions, Projects, Testimonials, Brands, FAQs, Articles, Enquiries, Images, SEO & Tracking, Presets, GitHub Sync and Admin Account.

Routine editing is available through friendly fields. Advanced JSON remains available as a fallback.

## Data Storage

Website content is stored in `data/site.json`.

Enquiries are stored separately in `data/enquiries.json` and are not included in public GitHub sync.

Admin credentials are stored as hashes in `data/admin.json`.

Backups are stored in `data/backups/`. The original site data is backed up as `data/backups/site-original-2026-07-12.json`, and admin saves/imports create timestamped backups.

## Presets

Design presets live in `data/site.json` and can be applied from **Admin > Presets**.

Included presets:

- Electrical Amber
- Aqua Teal
- Solar Yellow
- Industrial Blue
- Interior Warm Neutral
- Corporate Navy
- Healthcare Green
- Custom

Apply **design only** to preserve content, or apply optional demo content when testing an industry layout.

## Creating A New Client Site

1. Run `npm run migrate-template`.
2. Log into admin.
3. Change **Global Design**, **Header**, **Footer**, **SEO & Tracking** and contact details.
4. Use **Pages** to create or duplicate pages from safe templates.
5. Fill reusable **Products**, **Services**, **Solutions**, **Projects**, **Brands** and **FAQs**.
6. Insert those collections into page sections.
7. Replace images and write factual client-specific content.
8. Run `npm run validate` and `npm run smoke-test` before launch.

## Validation

```bash
npm run validate
```

With the server running:

```bash
BASE_URL=http://127.0.0.1:3010 npm run smoke-test
```

The smoke test checks public pages, sitemap/robots, admin login, new admin modules, header/top-bar controls, hero variants, page lifecycle, section builder, card/mobile behavior, product CRUD, enquiries/CSV, image upload/delete, GitHub/account pages and settings saves.

## Image Optimization

The template includes optional WebP optimization through `sharp`.

When `sharp` is installed, image uploads automatically create responsive WebP variants beside the original file. Public pages render `<picture>`/`srcset` markup so browsers download a smaller image when appropriate.

Existing bundled images can be optimized with:

```bash
npm run optimize-images
```

The original images are preserved. If `sharp` is unavailable on a host, uploads still work and the website falls back to the original images.

Generated files use names such as:

```text
image-name-320.webp
image-name-768.webp
image-name-1200.webp
```

These generated variants are hidden from the normal admin image picker.

## Environment Variables

```env
NODE_ENV=production
PUBLIC_BASE_URL=https://example.com
HOST=0.0.0.0
MAX_UPLOAD_MB=50

GITHUB_SYNC_ENABLED=true
GITHUB_TOKEN=your_fine_grained_github_token
GITHUB_REPO=github-user-or-org/repo-name
GITHUB_BRANCH=main
GITHUB_SYNC_ROOT=
GITHUB_AUTO_SYNC=true
GITHUB_SYNC_INCLUDE_UPLOADS=true
GITHUB_SYNC_INCLUDE_ADMIN=false
GITHUB_COMMITTER_NAME=Website Admin
GITHUB_COMMITTER_EMAIL=admin@example.com
```

Do not set `PORT` unless the host requires it. Most Node hosts provide `process.env.PORT`.

## Hostinger Deployment

1. Zip the project folder after validation.
2. In Hostinger, create or open a Node.js app.
3. Upload/extract the project files.
4. Set Node.js version to 20 or newer.
5. Set startup file to `server.js`.
6. Add production environment variables.
7. Run no build command. This project runs directly with Node.js; there is no React/Next/Vite compile step.
8. Start/restart the Node app.
9. Visit `/admin/login`, change credentials, update `PUBLIC_BASE_URL`, then submit `/sitemap.xml` in Search Console.

## Image Recommendations

- Cards: `1200 x 750 px` or compressed WebP/JPG.
- Mobile cards: `640 x 480 px`.
- Heroes: `1600 x 1000 px` or `1920 x 1080 px`.
- Logo: transparent SVG/PNG/WebP, around `600 x 180 px` or larger.
- Favicon: simple `512 x 512 px` PNG/SVG or `.ico`.

Keep images compressed. The dashboard flags files over the recommended size and missing image alt text.

## Security Notes

- Change default admin credentials before launch.
- Keep repositories private if syncing admin credential hashes.
- Do not expose `data/` publicly.
- Use a strong GitHub token with least required permissions.
- Keep `GITHUB_SYNC_INCLUDE_ADMIN=false` unless intentionally syncing credentials to a private repo.

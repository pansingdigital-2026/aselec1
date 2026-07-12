# Deployment

## Hostinger Node.js

1. Run `npm run validate`.
2. Start locally and run `BASE_URL=http://127.0.0.1:3010 npm run smoke-test`.
3. Zip the project folder.
4. Create a Node.js app in Hostinger.
5. Upload and extract files.
6. Set Node.js to version 20 or newer.
7. Set startup file to `server.js`.
8. Add environment variables.
9. Let Hostinger run `npm install`, or run it from the app terminal if needed.
10. Do not configure a frontend build command.
11. Start/restart the app.
12. Log in to `/admin/login`, change credentials and confirm content.

## Environment

```env
NODE_ENV=production
PUBLIC_BASE_URL=https://example.com
HOST=0.0.0.0
MAX_UPLOAD_MB=50
```

Optional GitHub sync:

```env
GITHUB_SYNC_ENABLED=true
GITHUB_TOKEN=your_token
GITHUB_REPO=owner/repo
GITHUB_BRANCH=main
GITHUB_AUTO_SYNC=true
GITHUB_SYNC_INCLUDE_UPLOADS=true
GITHUB_SYNC_INCLUDE_ADMIN=false
```

## No Build Step

This project runs directly with `npm start`. Do not configure a frontend build command.

## Optional Image Optimization

The project declares `sharp` as an optional dependency. When installed, uploads generate WebP variants and the renderer serves responsive `srcset` images. If `sharp` cannot be installed on a host, the app still runs and serves original images.

Run this after uploading existing assets if you want to regenerate variants:

```bash
npm run optimize-images
```

# SL LEAK video platform

The video platform is in the repository root. Set the Vercel project Root Directory to `./` (repository root), Framework Preset to Next.js, and Node.js 20.x or newer.

## Deploy

1. Import this repository into Vercel.
2. Keep Root Directory set to the repository root.
3. Add the environment variables below.
4. Deploy and test an admin upload and a share link.

## Environment variables

- `ADMIN_PASSWORD`: strong admin password
- `APP_SECRET`: random secret of at least 32 characters
- `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`

Create a scoped Cloudflare R2 API token with read/write access to this bucket. Keep all credentials server-side. Configure bucket CORS to allow your exact Vercel site origin and PUT requests with the Content-Type header.

## Features

- Admin password login with signed HttpOnly cookie
- Presigned direct browser uploads to private R2
- Thumbnail captured from selected video frame
- Video metadata stored as JSON objects in R2
- Shareable watch page with short-lived signed video/thumbnail URLs
- Three sequential 13-second advertisement steps before video URLs are issued
- Share-page and direct video links shown below the player
- Public homepage does not display the Admin link; open `/admin` directly to sign in

## Ad-gate limitation

The 13-second gate checks elapsed time on the server and requires all three steps before issuing video URLs. It does not prove that a visitor actually watched or interacted with the advertiser's landing page. For verified rewarded-ad completion, integrate an ad provider that supports server-side callbacks / SSV. The configured outbound ad destinations are third-party content and must be reviewed regularly; the app cannot guarantee that partner landing pages are free of adult, deceptive, or malicious content.

## Production hardening

- Add rate limits to login and upload endpoints.
- Add malware/content review and database-backed records before high-traffic production use.
- The current upload flow uses a single PUT (up to 5 GiB); add S3 multipart upload for larger files.
- Upload only content you own or are authorized to distribute.

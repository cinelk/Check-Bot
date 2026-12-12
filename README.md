# SL LEAK video platform (inside Check-Bot repository)

This app is kept in `sl-leak/` so the existing WhatsApp downloader bot at repository root remains untouched.

## Deploy
Set Vercel project Root Directory to `sl-leak`, Framework Preset Next.js, Node.js 20.x or newer.

## Environment variables
- `ADMIN_PASSWORD`: strong admin password
- `APP_SECRET`: random 32+ byte signing secret
- `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`

Create a scoped R2 API token with read/write access to this bucket. Keep all credentials server-side. Configure bucket CORS to allow your exact Vercel site origin and PUT requests with Content-Type header.

## Features
- Admin password login with signed HttpOnly cookie
- Presigned direct browser uploads to private R2
- Thumbnail captured from selected video frame
- Video metadata stored as JSON objects in R2
- Shareable watch page with short-lived signed video/thumbnail URLs

## Important limitations
- Rewarded advertising is not yet integrated. Do not claim users have completed an ad until a real provider's server-verified callback / SSV is configured.
- Configure a strong APP_SECRET and ADMIN_PASSWORD before enabling admin access.
- This initial version uses single PUT upload (up to 5 GiB); add S3 multipart upload for larger files.
- Add rate limits, malware/content review and database-backed records before high-traffic production use.
- Upload only content you own or are authorized to distribute.

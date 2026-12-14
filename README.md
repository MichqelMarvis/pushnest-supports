
# PushNest Support

A private support portal inspired by the dark, card-based Railway Station reference video. It includes private complaint submission, reference-number status lookup, and a password-protected support dashboard API.

## Deploy on Railway

1. Create a PostgreSQL database in your Railway project.
2. Create a new Railway service from this project repository (or upload this project to GitHub and deploy the repo).
3. Railway should detect Node.js and run `npm start`.
4. Add environment variables to the web service:
   - `DATABASE_URL`: reference the Railway PostgreSQL service's `DATABASE_URL`.
   - `ADMIN_PASSWORD`: choose a long, unique password. Keep it secret.
   - `NODE_ENV`: `production`
5. Generate a public domain for the service in Railway.
6. In Railway service Settings → Networking → Custom Domains, add `support.pushnest.com`.
7. Add the DNS record Railway displays at your DNS provider. Do not guess the target; copy Railway's exact CNAME/record values.
8. Test complaint submission and lookup before sharing the link.

## Support team access

The first version exposes the admin ticket API at `GET /api/admin/tickets` and status updates at `PATCH /api/admin/tickets/:code`. Send the header `Authorization: Bearer YOUR_ADMIN_PASSWORD`. Do not share the password with customers. A dedicated admin UI and email notifications can be added next.

## Privacy and production notes

- Complaints are stored in PostgreSQL, not browser storage.
- Public visitors cannot browse submitted complaints.
- Status lookup requires both the ticket reference and the submitting email address.
- Admin API is password protected and API requests are rate-limited.
- Use HTTPS through Railway.
- Add a privacy policy and data-retention policy before launch. Configure automated database backups in Railway.
- This starter does not yet send email notifications or accept file attachments.

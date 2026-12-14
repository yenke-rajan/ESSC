# Everest Study Solution Consultancy

The ESSC website has English and Nepali public pages, six study destination guides, searchable university and scholarship directories, and a private administration dashboard. The public content is server-rendered. Motion powers the entrance and scroll effects and respects the browser’s reduced-motion setting.

## Run locally

Use Node.js 22.18 or newer. From the project folder, run these commands in PowerShell.

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd run admin:create -- evereststudysolution@gmail.com
npm.cmd start
```

Open [the website](http://localhost:3000/en), [the Nepali homepage](http://localhost:3000/ne), or [the admin dashboard](http://localhost:3000/admin). The admin command prints a generated password once. Save it in a password manager. Each admin account can sign in with its configured email and change its password in Website settings. If an admin loses access, run the same command with `--reset` to issue a new password and invalidate its sessions. Use `npm.cmd run dev` for a local server that rebuilds assets at startup and restarts on server-code changes.

Copy `.env.example` to `.env` to override local settings. The app creates its SQLite database under `data/`. The database, backups and environment file contain private operational information and belong outside the public document root and source control.

## Manage ESSC content

- The inbox receives both general inquiries and free counselling requests. Review a message, update its status and respond using the contact details provided by the student.
- Website content manages pages, country guides, services, university profiles, scholarships, blog articles, student stories, team profiles and vacancies. Edits to fixed pages and destination guides go live on save. Entries in the other collections can be drafted, published or taken back to draft. Provide copy in both languages before publishing.
- Testimonials and stories require the administrator to confirm the student gave permission. Add ESSC’s approved records, team profiles, vacancies and official social links through the dashboard.
- Reports show aggregate page views and inquiry demand. Export page views as CSV. Data uses Nepal time and the site sets no visitor tracking cookies.

## Deploy with HTTPS and email

1. Confirm where the domain is registered and who controls its DNS. The .com registry returned HTTP 404 for `evereststudysolution.com` when checked on 2 December 2026. This indicates the registry did not return an active registration at the time of the check. Check with your registrar before using the address. [Verisign .com RDAP](https://rdap.verisign.com/com/v1/domain/evereststudysolution.com)
2. Provision a Docker host with a persistent disk and open ports 80 and 443. Set `DOMAIN` in `.env` and point the selected domain’s DNS records at the host. The Compose stack uses Caddy to obtain and renew the HTTPS certificate.
3. Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_FROM` and any authentication settings in `.env`. Use `SMTP_SECURE=true` for implicit TLS or port 587 for STARTTLS. Set the notification recipient in Website settings. Pending alerts stay in the outbox and retry if delivery fails. The email only links to the protected inquiry, keeping student details in the dashboard.
4. Start the stack and create the production admin from a private terminal. Enable `ALLOW_INDEXING=true` when the public site is ready for search engines.

```sh
docker compose up -d --build
docker compose exec app node scripts/create-admin.mjs evereststudysolution@gmail.com
```

The app keeps a daily SQLite snapshot in the persistent data volume. Download a fresh snapshot in Website settings or run `npm.cmd run backup` locally (or `docker compose exec app node scripts/backup.mjs` on the host). Keep a secured copy off-host for recovery. To restore a verified snapshot, stop all app processes and replace the offline database and any associated SQLite sidecars. A snapshot contains inquiry data and credentials in hashed form. Access and retention should match your operational privacy requirements.

## Image assets

The original ESSC logo is stored in `Logo.jpeg`. The navigation logo, site icon and campus illustrations are in `public/media/`.

Destination photos are distributed under the [Unsplash License](https://unsplash.com/license).

- [United Kingdom](https://images.unsplash.com/photo-1486299267070-83823f5448dd)
- [United States](https://images.unsplash.com/photo-1485871981521-5b1fd3805eee)
- [Canada](https://images.unsplash.com/photo-1517935706615-2717063c2225)
- [Australia](https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9)
- [New Zealand](https://images.unsplash.com/photo-1507699622108-4be3abd695ad)
- [Europe](https://images.unsplash.com/photo-1534351590666-13e3e96b5017)

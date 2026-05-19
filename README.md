# Gallerio

Photography contest submission, public display, and administrator evaluation platform.

## Local Development

1. Copy `.env.example` to `.env`.
2. Install dependencies: `npm install`.
3. Generate the Prisma client: `npm run db:generate`.
4. Apply database migrations: `npm run db:migrate`.
5. Seed the administrator account: `npm run db:seed`.
6. Start the development server: `npm run dev`.

Default local administrator:

- Username: `admin`
- Password: `admin123456`

Change the default administrator credentials and `SESSION_SECRET` before using real data.

## Useful Commands

- `npm run test`: run unit tests with Vitest.
- `npm run lint`: run ESLint.
- `npm run build`: create a production Next.js build.
- `npm run test:e2e`: run Playwright end-to-end tests.
- `docker compose up -d --build`: build and start the production container.

End-to-end tests use an isolated SQLite database at `prisma/e2e.db` and isolated uploads at `tmp-e2e-uploads`, then leave local development data in `prisma/dev.db` untouched.

## Deployment

For VPS deployment with Docker Compose, SQLite persistence, local uploads, Nginx, and HTTPS, see [docs/deployment.md](docs/deployment.md).

## Key Rules

- Participants do not log in.
- Participants never see scores, comments, stars, rankings, or contact data.
- Homepage random display is separate from the selected-photo announcement.
- All uploaded works remain stored.

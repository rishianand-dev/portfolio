# Portfolio Control

A Next.js portfolio with:

- a public homepage
- one admin panel for theme and content visibility
- a PostgreSQL-backed GraphQL API

## Setup

1. Copy `.env.example` to `.env.local` and fill in your values.
2. Point `DATABASE_URL` at a PostgreSQL database.
3. Set `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET`.
4. Run the schema in `database/schema.sql` against your database.

## Development

```bash
npm run dev
```

Open `http://localhost:3000` for the public site and `http://localhost:3000/admin` for the admin control panel.

## Backend

- GraphQL endpoint: `/api/graphql`
- Admin login: `/api/admin/login`
- Admin logout: `/api/admin/logout`

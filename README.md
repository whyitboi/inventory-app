# Mini Message Board

A small full-stack message board built with **Node.js**, **Express** and **EJS**, backed by a **PostgreSQL** database. Anyone can read the board, open a single message, and post a new one. Messages are stored in Postgres, so they survive restarts and redeploys.

**Live demo:** [mini-message-board-production-7f8ab9fd.up.railway.app](https://mini-message-board-production-7f8ab9fd.up.railway.app/)

![Screenshot of the Mini Message Board home page](./screenshot.png)

---

## Table of contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Database](#database)
- [Routes](#routes)
- [Validation](#validation)
- [Error handling](#error-handling)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Scripts](#scripts)
- [Deployment (Railway)](#deployment-railway)

---

## Features

- **Read messages:** all messages on the home page, newest first.
- **Message details:** open any message on its own page at `/messages/:id`.
- **Post a message:** a form with a name and a message.
- **Server-side validation:** with `express-validator`. Invalid input re-renders the form with error messages and keeps what was typed.
- **Persistent storage:** PostgreSQL through `pg` with a connection pool.
- **Safe queries:** every query uses parameterised values (`$1`, `$2`), never string-building, to prevent SQL injection.
- **Friendly 404s:** unknown pages, invalid ids and missing messages show "not found" instead of a crash or a database error.
- **Readable dates:** formatted with `date-fns`, for example *16 Dec 2026 3:33 PM*.
- **Accessible markup:** labelled form fields, `aria-current` on the active nav link, and semantic `<time>` and `<article>` elements.

## Tech stack

| Layer | Tool |
| --- | --- |
| Runtime | Node.js (ES modules) |
| Server | Express 5 |
| Templates | EJS |
| Database | PostgreSQL + `pg` |
| Validation | express-validator |
| Dates | date-fns |
| Hosting | Railway (app and database) |
| Formatting | Prettier + `prettier-plugin-ejs` |

## Project structure

```
mini-message-board/
├── app.js                      # Express setup: views, static files, routers, error handling
├── controllers/
│   └── messageController.js    # Route handlers + validation chains
├── db/
│   ├── pool.js                 # Shared pg Pool (reads DATABASE_URL)
│   ├── queries.js              # All SQL lives here
│   └── populate.js             # One-off script: creates the table + sample messages
├── errors/
│   └── CustomNotFoundErrors.js # 404 error class
├── public/
│   ├── styles.css
│   ├── signature.css
│   └── images/                 # Signature lion images
├── routes/
│   └── indexRouter.js          # Maps URLs to controller functions
└── views/
    ├── index.ejs               # Message list
    ├── message.ejs             # Single message
    ├── new.ejs                 # New message page
    └── components/             # header, footer, form, signature partials
```

The app is split into **routes → controllers → queries**:
- **Routes** only map URLs to handlers.
- **Controllers** validate the input and decide what to render.
- **Queries** are the only place that talks to the database.

## Database

One table, `messages`:

```sql
CREATE TABLE IF NOT EXISTS messages (
  id       INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  username VARCHAR(255) NOT NULL,
  text     TEXT NOT NULL,
  added    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

- **`id`:** Postgres numbers the rows automatically.
- **`added`:** filled in by the database when a row is inserted. `TIMESTAMPTZ` stores the time zone, so times display correctly wherever the server runs.
- **`NOT NULL`:** a message can never be saved without a name or text, even if validation were skipped.

## Routes

| Method | Path | What it does |
| --- | --- | --- |
| `GET` | `/` | Lists all messages, newest first |
| `GET` | `/messages/:messageId` | Shows one message (404 if the id is invalid or not found) |
| `GET` | `/new` | Shows the new message form |
| `POST` | `/new` | Validates and saves a message, then redirects to `/` |

## Validation

Validation happens on the **server**, so it can't be skipped by editing the page in the browser. The form also has matching HTML attributes as a convenience.

| Field | Rules |
| --- | --- |
| `name` | Trimmed, required, 3–20 characters |
| `message` | Trimmed, required, 4–600 characters |
| `messageId` (URL) | Whole number from 1 to 2,147,483,647 (the largest Postgres `INTEGER`) |

If the form fails validation, the page is re-rendered with **status 400**, a list of errors, and the user's input still in the fields.

## Error handling

- **Unknown routes** throw a `CustomNotFoundError` (status 404).
- **Bad or missing message ids** are caught before or after the query and also return 404, so visitors never see raw database errors.
- **A final error middleware** in `app.js` logs the error and sends a status and message.
- **`pool.on("error")`** logs dropped idle database connections, for example when the database restarts, so they don't crash the app.
- **Express 5** passes errors from `async` handlers to the error middleware automatically.

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) **20.11 or newer** (uses `import.meta.dirname` and `--env-file`)
- [PostgreSQL](https://www.postgresql.org/) running locally

### 1. Clone and install

```bash
git clone https://github.com/whyitboi/mini-message-board.git
cd mini-message-board
npm install
```

### 2. Create a local database

```bash
psql
```

```sql
CREATE DATABASE mini_message_board;
```

### 3. Add a `.env` file

Create `.env` in the project root (it's already in `.gitignore`):

```
DATABASE_URL=postgresql://YOUR_USER:YOUR_PASSWORD@localhost:5432/mini_message_board
```

> If your password contains special characters such as `@`, `#`, `/` or `?`, URL-encode them (`@` → `%40`).

### 4. Create the table and sample messages

```bash
npm run seed
```

### 5. Start the app

```bash
npm run dev
```

Open [http://localhost:8080](http://localhost:8080).

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Postgres connection string. The app refuses to start without it. |
| `PORT` | No | Port to listen on (default `8080`). Railway sets this automatically. |

## Scripts

| Command | What it does |
| --- | --- |
| `npm start` | Starts the server (used in production) |
| `npm run dev` | Starts with `.env` loaded and restarts on file changes |
| `npm run seed` | Runs `db/populate.js` against the database in `.env` |

`db/populate.js` also accepts a connection string as an argument, to seed a different database:

```bash
node db/populate.js "postgresql://user:password@host:port/database"
```

## Deployment (Railway)

1. **Deploy the app** from the GitHub repo as a new Railway service.
2. **Add a PostgreSQL service** to the same project.
3. **In the app service's Variables**, add `DATABASE_URL` as a reference to the database:
   ```
   ${{Postgres.DATABASE_URL}}
   ```
   This uses Railway's private network and updates itself if the credentials change.
4. **Seed the production database once:**
   - On the Postgres service, enable **Settings → Networking → TCP Proxy** (port 5432) and apply the change.
   - Copy the **public** connection URL from **Connect → Public Network**. The private `*.railway.internal` address only works inside Railway.
   - From your computer, run:
     ```bash
     node db/populate.js "<public connection url>"
     ```
   - Turn the TCP Proxy off again and apply the change.
5. **Generate a domain** under the app service's **Settings → Networking**.

> Railway stages settings changes. After changing networking or variables, apply and deploy them, or new commits may not deploy.

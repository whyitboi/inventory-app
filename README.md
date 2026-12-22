# Trantor: Galactic Library

A full-stack inventory app for an imaginary science-fiction bookshop, built with **Node.js**, **Express** and **EJS**, backed by a **PostgreSQL** database. Anyone can browse, add, edit and delete books, authors, genres and publishers. Books can have several authors and several genres, and everything is stored in Postgres, so it survives restarts and redeploys.

**Live demo:** [inventory-app-production-a0eaecca.up.railway.app](https://inventory-app-production-a0eaecca.up.railway.app/)

![Screenshot of the Trantor home page](./screenshot.png)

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

- **Full CRUD for four entities:** create, read, update and delete books, authors, genres and publishers.
- **Home page overview:** genre links, live counts for each section, and the five most recently added books.
- **Many-to-many relations:** a book can have several authors (_The Mote in God's Eye_) and several genres (_Do Androids Dream of Electric Sheep?_).
- **Book covers:** loaded from the [Open Library Covers API](https://openlibrary.org/dev/docs/api/covers) by ISBN, with no API key and no extra requests from the server.
- **Safe deletes:** deleting a genre or publisher keeps its books. An author who still has books can't be deleted, and the page explains why.
- **Transactions:** a book and its author and genre links are saved together, or not at all.
- **Server-side validation:** with `express-validator`. Invalid input re-renders the form with error messages and keeps what was typed, including ticked checkboxes.
- **Safe queries:** every query uses parameterised values (`$1`, `$2`), never string-building, to prevent SQL injection.
- **Friendly errors:** unknown pages and invalid ids show "not found", duplicates show a clear message, and visitors never see raw database errors.
- **Accessible markup:** labelled form fields, grouped checkboxes with `<fieldset>` and `<legend>`, `aria-current` on the active nav link, and colours that pass WCAG AA contrast.

## Tech stack

| Layer       | Tool                             |
| ----------- | -------------------------------- |
| Runtime     | Node.js (ES modules)             |
| Server      | Express 5                        |
| Templates   | EJS                              |
| Database    | PostgreSQL + `pg`                |
| Validation  | express-validator                |
| Book covers | Open Library Covers API          |
| Hosting     | Railway (app and database)       |
| Formatting  | Prettier + `prettier-plugin-ejs` |

## Project structure

```
inventory-app/
├── app.js                      # Express setup: views, static files, routers, error handling
├── config/
│   └── constants.js            # MAX_INT: the largest Postgres INTEGER
├── controllers/
│   ├── bookController.js       # Route handlers + validation chains, one file per entity
│   ├── authorController.js
│   ├── genreController.js
│   └── publisherController.js
├── db/
│   ├── pool.js                 # Shared pg Pool (reads DATABASE_URL)
│   ├── schema.sql              # CREATE TABLE statements
│   ├── seed.sql                # Sample data: 18 books, 18 authors, 12 publishers, 5 genres
│   ├── populate.js             # One-off script: runs schema.sql then seed.sql
│   └── queries/                # All SQL lives here, one file per entity, plus home.js
├── errors/
│   └── CustomErrors.js         # CustomNotFoundError (404) and ConflictError (409)
├── public/
│   ├── styles.css
│   ├── signature.css
│   └── images/                 # Signature lion images
├── routes/
│   ├── indexRoutes.js          # Home page
│   ├── bookRoutes.js           # Mounted at /book
│   ├── authorRoutes.js         # Mounted at /author
│   ├── genreRoutes.js          # Mounted at /genre
│   └── publisherRoutes.js      # Mounted at /publisher
└── views/
    ├── index.ejs               # Home page
    ├── book/                   # list, details and form, for each entity
    ├── author/
    ├── genre/
    ├── publisher/
    └── partials/               # header, footer, errors, nameForm, nameList, bookList, deleteForm, signature
```

The app is split into **routes → controllers → queries**:

- **Routes** only map URLs to handlers.
- **Controllers** validate the input and decide what to render.
- **Queries** are the only place that talks to the database.

Genres, authors and publishers share the same partials (`nameForm`, `nameList`), so each of their views is a short wrapper.

## Database

![Entity relationship diagram](./erd.png)

Six tables:

| Table          | Holds                                           | Relations                                       |
| -------------- | ----------------------------------------------- | ----------------------------------------------- |
| `books`        | Title, ISBN, year first published, price, stock | Each book has 0–1 publisher                     |
| `authors`      | Name                                            | Many-to-many with books, through `book_authors` |
| `genres`       | Name (unique)                                   | Many-to-many with books, through `book_genres`  |
| `publishers`   | Name (unique)                                   | One publisher has many books                    |
| `book_authors` | `book_id`, `author_id`                          | Join table: one row per book–author pair        |
| `book_genres`  | `book_id`, `genre_id`                           | Join table: one row per book–genre pair         |

**Constraints:**

- **`price NUMERIC(6, 2)`** with `CHECK (price >= 0)`. `NUMERIC`, not a float, so money is stored exactly.
- **`stock`** defaults to `0` and can't be negative.
- **`isbn VARCHAR(13) UNIQUE`** is optional, because books from before 1970 have no ISBN. It's stored as text, because it's an identifier, not a number.
- **`year_published`** is between 1000 and 9999. "No later than this year" is checked by the validator, because a database constraint can't depend on today's date.
- **The join tables** use both columns as their primary key, so the same link can't be added twice.

**Delete rules:**

| When you delete… | Rule                          | What happens                             |
| ---------------- | ----------------------------- | ---------------------------------------- |
| A genre          | `CASCADE` on `book_genres`    | The books stay and just lose that genre  |
| A publisher      | `SET NULL` on `books`         | The books stay, with no publisher        |
| An author        | `RESTRICT` on `book_authors`  | Refused while the author still has books |
| A book           | `CASCADE` on both join tables | Its author and genre links go with it    |

## Routes

Each of the four sections, `book`, `author`, `genre` and `publisher`, has the same seven routes:

| Method | Path                   | What it does                                                                                     |
| ------ | ---------------------- | ------------------------------------------------------------------------------------------------ |
| `GET`  | `/`                    | Home page: genres, counts and recently added books                                               |
| `GET`  | `/:section`            | Lists everything in the section                                                                  |
| `GET`  | `/:section/new`        | Shows an empty form                                                                              |
| `POST` | `/:section/new`        | Validates and saves, then redirects                                                              |
| `GET`  | `/:section/:id`        | Shows one item (404 if the id is invalid or not found)                                           |
| `GET`  | `/:section/:id/edit`   | Shows the form, filled in                                                                        |
| `POST` | `/:section/:id/edit`   | Validates and updates, then redirects (to the book itself for books, to the list for the others) |
| `POST` | `/:section/:id/delete` | Deletes, then redirects to the list                                                              |

For example, `/book/5/edit` edits book 5, and `/genre/new` adds a genre. Each router puts `/new` before `/:id`, so "new" is never read as an id.

## Validation

Validation happens on the **server**, so it can't be skipped by editing the page in the browser. The forms also have matching HTML attributes as a convenience.

| Field            | Rules                                                                 |
| ---------------- | --------------------------------------------------------------------- |
| Genre `name`     | Trimmed, required, 4–30 characters, unique                            |
| Publisher `name` | Trimmed, required, 4–255 characters, unique                           |
| Author `name`    | Trimmed, required, 2–255 characters                                   |
| `title`          | Trimmed, required, 2–255 characters                                   |
| `isbn`           | Optional. Hyphens and spaces removed, then a valid ISBN-13, unique    |
| `yearPublished`  | Optional. Whole number from 1000 to the current year                  |
| `price`          | Required. 0 to 9,999.99                                               |
| `stock`          | Required. Whole number from 0 to 100,000                              |
| `publisherId`    | Optional. A publisher id from the dropdown                            |
| `authorIds`      | At least one                                                          |
| `genreIds`       | Optional, any number                                                  |
| `:id` (URL)      | Whole number from 1 to 2,147,483,647 (the largest Postgres `INTEGER`) |

If a form fails validation, the page is re-rendered with **status 400**, a list of errors, and the user's input still in the fields.

## Error handling

- **Unknown routes** throw a `CustomNotFoundError` (status 404).
- **Bad or missing ids** are caught before or after the query and also return 404.
- **Conflicts** return 409 with a clear message on the same page: a duplicate genre or publisher name, a duplicate ISBN, or deleting an author who still has books. The query files turn Postgres's error codes (`23505` unique violation, `23503` foreign key violation) into a `ConflictError`, so controllers don't need to know about Postgres.
- **Transactions** roll back on any error, so a book is never saved without its authors.
- **A final error middleware** in `app.js` logs the full error, but only shows a general message for unexpected (500) errors.
- **`pool.on("error")`** logs dropped idle database connections, for example when the database restarts, so they don't crash the app.
- **Express 5** passes errors from `async` handlers to the error middleware automatically.

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) **20.11 or newer** (uses `import.meta.dirname` and `--env-file`)
- [PostgreSQL](https://www.postgresql.org/) running locally

### 1. Clone and install

```bash
git clone https://github.com/whyitboi/inventory-app.git
cd inventory-app
npm install
```

### 2. Create a local database

```bash
psql
```

```sql
CREATE DATABASE inventory_app;
```

### 3. Add a `.env` file

Create `.env` in the project root (it's already in `.gitignore`):

```
DATABASE_URL=postgresql://YOUR_USER:YOUR_PASSWORD@localhost:5432/inventory_app
```

> If your password contains special characters such as `@`, `#`, `/` or `?`, URL-encode them (`@` → `%40`).

### 4. Create the tables and sample data

```bash
npm run seed
```

> Run it once, on an empty database. The sample links between books, authors and genres use fixed ids, so a second run would duplicate data or fail.

### 5. Start the app

```bash
npm run dev
```

Open [http://localhost:8080](http://localhost:8080).

## Environment variables

| Variable       | Required | Description                                                          |
| -------------- | -------- | -------------------------------------------------------------------- |
| `DATABASE_URL` | Yes      | Postgres connection string. The app refuses to start without it.     |
| `PORT`         | No       | Port to listen on (default `8080`). Railway sets this automatically. |

## Scripts

| Command        | What it does                                           |
| -------------- | ------------------------------------------------------ |
| `npm start`    | Starts the server (used in production)                 |
| `npm run dev`  | Starts with `.env` loaded and restarts on file changes |
| `npm run seed` | Runs `db/populate.js` against the database in `.env`   |

`db/populate.js` also accepts a connection string as an argument, to seed a different database:

```bash
node db/populate.js "postgresql://user:password@host:port/database"
```

> Railway stages settings changes. After changing networking or variables, apply and deploy them, or new commits may not deploy.

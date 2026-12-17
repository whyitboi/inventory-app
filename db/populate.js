import { Client } from "pg";

const SQL = `
CREATE TABLE IF NOT EXISTS publishers (
    id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    name VARCHAR(255) NOT NULL UNIQUE,
    text TEXT NOT NULL;

CREATE TABLE IF NOT EXISTS authors (
    id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    name VARCHAR(255) NOT NULL;

CREATE TABLE IF NOT EXISTS genres (
    id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    name VARCHAR(255) NOT NULL UNIQUE;

CREATE TABLE IF NOT EXISTS books (
    id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    title VARCHAR(255) NOT NULL,
    isbn VARCHAR(13) UNIQUE OPTIONAL,
    year_published INTEGER CHECK(year_published BETWEEN 1000 AND 9999),
    price NUMERIC(6, 2) NOT NULL CHECK(price >= 0),
    stock INTEGER NOT NULL DEFAULT 0 CHECK(stock >= 0),
    publisher_id INTEGER FOREIGN KEY OPTIONAL ON DELETE SET NULL;


CREATE TABLE IF NOT EXISTS book_authors (
    book_id INTEGER PRIMARY KEY FOREIGN KEY ON DELETE CASCADE,
    author_id INTEGER PRIMARY KEY FOREIGN KEY ON DELETE RESTRICT;

CREATE TABLE IF NOT EXISTS book_genres (
    book_id INTEGER PRIMARY KEY FOREIGN KEY ON DELETE CASCADE,
    genre_id INTEGER PRIMARY KEY FOREIGN KEY ON DELETE CASCADE;

INSERT INTO books (title, isbn, year_published, price, publisher_id)
VALUES
    ()
`;

async function main() {
  console.log("seeding...");
  const client = new Client({
    connectionString: process.argv[2] ?? process.env.DATABASE_URL,
  });

  await client.connect();
  await client.query(SQL);
  await client.end();

  console.log("done");
}

main();

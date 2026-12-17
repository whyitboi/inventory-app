import { Client } from "pg";

const SQL = `
CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    username VARCHAR(255) NOT NULL,
    text TEXT NOT NULL,
    added TIMESTAMPTZ NOT NULL DEFAULT NOW());

INSERT INTO messages (username, text)
VALUES
    ('Paul', 'I recognize your footsteps, old man'),
    ('Muadib', 'May thy knife chip and shatter'),
    ('Usul', 'You know I don''t believe in all that Stilgar')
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

import { Client } from "pg";
import { readFile } from "node:fs/promises";
import path from "node:path";

const schema = await readFile(
  path.join(import.meta.dirname, "schema.sql"),
  "utf-8",
);
const seed = await readFile(
  path.join(import.meta.dirname, "seed.sql"),
  "utf-8",
);

async function main() {
  console.log("seeding...");
  const client = new Client({
    connectionString: process.argv[2] ?? process.env.DATABASE_URL,
  });

  await client.connect();
  await client.query(schema);
  await client.query(seed);
  await client.end();

  console.log("done");
}

main();

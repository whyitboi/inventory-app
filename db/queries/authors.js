import { ConflictError } from "../../errors/CustomErrors.js";
import { pool } from "../pool.js";

export async function getAllAuthors() {
  const { rows } = await pool.query(`SELECT * FROM authors ORDER BY name`);
  return rows;
}

export async function getAuthorById(id) {
  const { rows } = await pool.query(`SELECT * FROM authors WHERE id = $1`, [
    id,
  ]);
  return rows[0];
}

export async function getBooksByAuthorId(id) {
  const { rows } = await pool.query(
    `SELECT b.*, a.name AS author_name
        FROM books b
        JOIN book_authors ba ON b.id = ba.book_id
        JOIN authors a ON ba.author_id = a.id
        WHERE a.id = $1
        ORDER BY b.title`,
    [id],
  );
  return rows;
}

export async function insertAuthor(name) {
  await pool.query(`INSERT INTO authors (name) VALUES ($1)`, [name]);
}

export async function updateAuthor(id, name) {
  await pool.query(`UPDATE authors SET name = $1 WHERE id = $2`, [name, id]);
}

export async function deleteAuthor(id) {
  try {
    await pool.query(`DELETE FROM authors WHERE id = $1`, [id]);
  } catch (error) {
    if (error.code === "23503")
      throw new ConflictError(
        "Remove or reassign this author's books before deleting",
        { cause: error },
      );
    throw error;
  }
}

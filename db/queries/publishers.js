import { ConflictError } from "../../errors/CustomErrors.js";
import { pool } from "../pool.js";

export async function getAllPublishers() {
  const { rows } = await pool.query(`SELECT * FROM publishers ORDER BY name`);
  return rows;
}

export async function getPublisherById(id) {
  const { rows } = await pool.query(`SELECT * FROM publishers WHERE id = $1`, [
    id,
  ]);
  return rows[0];
}

export async function getBooksByPublisherId(id) {
  const { rows } = await pool.query(
    `SELECT *
        FROM books
        WHERE publisher_id = $1
        ORDER BY title`,
    [id],
  );
  return rows;
}

export async function insertPublisher(name) {
  try {
    await pool.query(`INSERT INTO publishers (name) VALUES ($1)`, [name]);
  } catch (error) {
    if (error.code === "23505")
      throw new ConflictError("That publisher already exists", {
        cause: error,
      });
    throw error;
  }
}

export async function updatePublisher(id, name) {
  try {
    await pool.query(`UPDATE publishers SET name = $1 WHERE id = $2`, [
      name,
      id,
    ]);
  } catch (error) {
    if (error.code === "23505")
      throw new ConflictError("That publisher already exists", {
        cause: error,
      });
    throw error;
  }
}

export async function deletePublisher(id) {
  await pool.query(`DELETE FROM publishers WHERE id = $1`, [id]);
}

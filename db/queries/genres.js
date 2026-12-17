import { ConflictError } from "../../errors/CustomErrors.js";
import { pool } from "../pool.js";

export async function getAllGenres() {
  const { rows } = await pool.query("SELECT * FROM genres ORDER BY name");
  return rows;
}

export async function getGenreById(id) {
  const { rows } = await pool.query("SELECT * FROM genres WHERE id = $1", [id]);

  return rows[0];
}

export async function getBooksByGenreId(id) {
  const { rows } = await pool.query(
    `SELECT b.*, g.name AS genre_name 
    FROM books b 
    JOIN book_genres bg ON b.id = bg.book_id 
    JOIN genres g ON bg.genre_id = g.id 
    WHERE g.id = $1 
    ORDER BY b.title`,
    [id],
  );
  return rows;
}

export async function insertGenre(name) {
  try {
    await pool.query(`INSERT INTO genres (name) VALUES ($1)`, [name]);
  } catch (error) {
    if (error.code === "23505")
      throw new ConflictError("That genre already exists", { cause: error });
    throw error;
  }
}

export async function updateGenre(id, name) {
  try {
    await pool.query(`UPDATE genres SET name = $1 WHERE id = $2`, [name, id]);
  } catch (error) {
    if (error.code === "23505")
      throw new ConflictError("That genre already exists", { cause: error });
    throw error;
  }
}

export async function deleteGenre(id) {
  await pool.query(`DELETE FROM genres WHERE id = $1`, [id]);
}

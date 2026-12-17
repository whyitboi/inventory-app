import { pool } from "../pool.js";

export async function getAllGenres() {
  const { rows } = await pool.query("SELECT * FROM genres ORDER BY id");
  return rows;
}

export async function getGenreById(id) {
  const { rows } = await pool.query("SELECT * FROM genres WHERE id = $1", [id]);

  return rows[0];
}

export async function getBooksByGenreId(id) {
  const { rows } = await pool.query(
    `SELECT b.*, g.name AS genre_name 
    FROM books b, 
    JOIN book_genres bg ON b.id = bg.book_id 
    JOIN genres g ON bg.genre_id = g.id 
    WHERE g.id = $1 
    ORDER BY b.title`,
    [id],
  );
}

export async function insertGenre(name) {
  await pool.query(`INSERT INTO genres (name) VALUES ($1)`, [name]);
}

export async function updateGenre(id, name) {
  await pool.query(`INSERT INTO genres (name) VALUES ($1) WHERE id = $2`, [
    name,
    id,
  ]);
}

export async function deleteGenre(id) {
  await pool.query("DELETE FROM genres WHERE id = $1", [id]);
}

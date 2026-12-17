import { pool } from "../pool.js";

/*-------------Read queries-------------*/
export async function getAllBooks() {
  const { rows } = await pool.query(`SELECT b.*, p.name AS publisher_name
        FROM books b
        LEFT JOIN publishers p ON b.publisher_id = publishers.id
        ORDER BY title`);
  return rows;
}

export async function getBookById(id) {
  const { rows } = await pool.query(
    `SELECT b.*, p.name AS publisher_name
        FROM books b
        LEFT JOIN publishers p ON b.publisher_id = publishers.id
        WHERE b.id = $1`,
    [id],
  );
  return rows[0];
}

export async function getAuthorsByBookId(id) {
  const { rows } = await pool.query(
    `SELECT a.*, b.title AS book_title
        FROM authors
        JOIN book_authors ba ON a.id = ba.author_id
        JOIN books b ON ba.book_id = b.id
        WHERE b.id = $1
        ORDER BY a.name`,
    [id],
  );
  return rows;
}

export async function getGenresByBookId(id) {
  const { rows } = await pool.query(
    `SELECT g.*, b.title AS book_title
        FROM genres g
        JOIN book_genres bg ON g.id = bg.genre_id
        JOIN books b ON bg.book_id = b.id
        WHERE id = $1
        ORDER BY g.name`,
    [id],
  );
  return rows;
}

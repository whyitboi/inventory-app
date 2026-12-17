import { ConflictError } from "../../errors/CustomNotFoundErrors.js";
import { pool } from "../pool.js";

/*-------------Read queries-------------*/
export async function getAllBooks() {
  const { rows } = await pool.query(`SELECT b.*, p.name AS publisher_name
        FROM books b
        LEFT JOIN publishers p ON b.publisher_id = p.id
        ORDER BY b.title`);
  return rows;
}

export async function getBookById(id) {
  const { rows } = await pool.query(
    `SELECT b.*, p.name AS publisher_name
        FROM books b
        LEFT JOIN publishers p ON b.publisher_id = p.id
        WHERE b.id = $1`,
    [id],
  );
  return rows[0];
}

export async function getAuthorsByBookId(id) {
  const { rows } = await pool.query(
    `SELECT a.*, b.title AS book_title
        FROM authors a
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
        WHERE b.id = $1
        ORDER BY g.name`,
    [id],
  );
  return rows;
}

/*-------------Write queries-------------*/

export async function inserstBook({
  title,
  isbn,
  yearPublished,
  price,
  stock,
  publisherId,
  authorIds,
  genreIds,
}) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { rows } = await client.query(
      `INSERT INTO books (title, isbn, year_published, price, stock, publisher_id) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [title, isbn, yearPublished, price, stock, publisherId],
    );
    const bookId = rows[0].id;

    //Loop for authorIds
    for (const authorId of authorIds) {
      await client.query(
        `INSERT INTO book_authors (book_id, author_id) VALUES ($1, $2)`,
        [bookId, authorId],
      );
    }

    //Loop for generIds
    for (const genreId of genreIds) {
      await client.query(
        `INSERT INTO book_genres (book_id, genre_id) VALUES ($1, $2)`,
        [bookId, genreId],
      );
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    if (error.code === "23505" && error.constraint === "books_isbn_key")
      throw new ConflictError("A book with this ISBN already exists", {
        cause: error,
      });
    throw error;
  } finally {
    client.release();
  }
}

export async function updateBook(id, book) {}

export async function deltebook(id) {
  await pool.query(`DELETE FROM books WHERE id = $1`, [id]);
}

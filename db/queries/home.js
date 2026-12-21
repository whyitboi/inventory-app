import { pool } from "../pool.js";

export const getCounts = async () => {
  const { rows } = await pool.query(`
        SELECT
            (SELECT COUNT(*) FROM books)::int AS books,
            (SELECT COUNT(*) FROM authors)::int AS authors,
            (SELECT COUNT(*) FROM genres)::int AS genres,
            (SELECT COUNT(*) FROM publishers)::int AS publishers`);
  return rows[0];
};

export const getRecentBooks = async () => {
  const { rows } = await pool.query(
    `SELECT * FROM books ORDER BY id DESC LIMIT 5`,
  );
  return rows;
};

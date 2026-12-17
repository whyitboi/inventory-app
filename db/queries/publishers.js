import { pool } from "../pool";

export async function getAllPublishers() {
  const { rows } = await pool.query(`SELECT * FROM publishers ORDER BY name`);
  return rows;
}

export async function getPublishersById(id) {
  const { rows } = await pool.query(`SELECT * FROM publishers WHERE id = $1`, [
    id,
  ]);
  return rows[0];
}

export async function getBooksByPublisherId(id) {
  const { rows } = await pool.query(
    `SELECT b.*, p.name
        FROM books b
        JOIN publisher p ON b.publisher_id = p.id
        WHERE id = $1
        ORDER BY b.title`,
    [id],
  );
  return rows;
}

export async function insertPublisher(name) {
  await pool.query(`INSERT INTO publishers (name) VALUES ($1)`, [name]);
}

export async function updatePublisher(id, name) {
  await pool.query(`UPDATE publishers SET name = $1 WHERE id = $2`, [name, id]);
}

export async function deletePublisher(id) {
  await pool.query(`DELETE FROM publishers WHERE id = $1`, [id]);
}

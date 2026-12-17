import { pool } from "./pool.js";

export async function getAllMessages() {
  const { rows } = await pool.query(
    "SELECT * FROM messages ORDER BY added DESC",
  );
  return rows;
}

export async function getMessagesById(id) {
  const { rows } = await pool.query("SELECT * FROM messages WHERE id = $1", [
    id,
  ]);
  //this returns the first element of the rows array
  //which will be undefined if no message is found
  //important for error check in messageController
  return rows[0];
}

export async function insertMessage(username, message) {
  await pool.query("INSERT INTO messages (username, text) VALUES ( $1, $2)", [
    username,
    message,
  ]);
}

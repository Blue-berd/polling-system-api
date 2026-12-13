const db = require("./database");

async function findById(id) {
  const result = await db.query(
    "SELECT id, question_id, text, votes FROM options WHERE id = ?",
    [id],
  );

  return result.rows[0] || null;
}

async function create(questionId, text) {
  const result = await db.query(
    "INSERT INTO options (question_id, text) VALUES (?, ?) RETURNING id",
    [questionId, text],
  );

  return findById(Number(result.rows[0].id));
}

async function deleteById(id) {
  const result = await db.query("DELETE FROM options WHERE id = ?", [id]);
  return result.rowCount > 0;
}

async function incrementVotes(id) {
  const result = await db.query(
    "UPDATE options SET votes = votes + 1 WHERE id = ?",
    [id],
  );

  return result.rowCount > 0 ? findById(id) : null;
}

module.exports = { findById, create, deleteById, incrementVotes };

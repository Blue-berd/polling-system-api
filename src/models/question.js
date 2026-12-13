const db = require("./database");

function findAll() {
  return db
    .prepare(
      `SELECT q.id, q.title, q.created_at,
    COALESCE(SUM(o.votes), 0) AS total_votes, COUNT(o.id) AS option_count
    FROM questions q LEFT JOIN options o ON o.question_id = q.id
    GROUP BY q.id ORDER BY q.created_at DESC, q.id DESC`,
    )
    .all();
}

function findById(id) {
  const question = db
    .prepare("SELECT id, title, created_at FROM questions WHERE id = ?")
    .get(id);
  if (!question) return null;
  question.options = db
    .prepare(
      "SELECT id, text, votes FROM options WHERE question_id = ? ORDER BY id",
    )
    .all(id);
  return question;
}

function create(title) {
  const result = db
    .prepare("INSERT INTO questions (title) VALUES (?)")
    .run(title);
  return findById(Number(result.lastInsertRowid));
}

function deleteById(id) {
  const result = db.prepare("DELETE FROM questions WHERE id = ?").run(id);
  return result.changes > 0;
}

module.exports = { findAll, findById, create, deleteById };

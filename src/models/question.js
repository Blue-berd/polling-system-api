const db = require("./database");

async function findAll() {
  const result = await db.query(
    `SELECT q.id, q.title, q.created_at,
      CAST(COALESCE(SUM(o.votes), 0) AS INTEGER) AS total_votes,
      COUNT(o.id) AS option_count
    FROM questions q
    LEFT JOIN options o ON o.question_id = q.id
    GROUP BY q.id
    ORDER BY q.created_at DESC, q.id DESC`,
  );

  return result.rows;
}

async function findById(id) {
  const questionResult = await db.query(
    "SELECT id, title, created_at FROM questions WHERE id = ?",
    [id],
  );
  const question = questionResult.rows[0];

  if (!question) return null;

  const optionsResult = await db.query(
    "SELECT id, text, votes FROM options WHERE question_id = ? ORDER BY id",
    [id],
  );

  question.options = optionsResult.rows;
  return question;
}

async function create(title) {
  const result = await db.query(
    "INSERT INTO questions (title) VALUES (?) RETURNING id",
    [title],
  );

  return findById(Number(result.rows[0].id));
}

async function deleteById(id) {
  const result = await db.query("DELETE FROM questions WHERE id = ?", [id]);
  return result.rowCount > 0;
}

module.exports = { findAll, findById, create, deleteById };

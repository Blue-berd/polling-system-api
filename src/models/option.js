const db = require("./database");

function findById(id) {
  return db
    .prepare("SELECT id, question_id, text, votes FROM options WHERE id = ?")
    .get(id);
}

function create(questionId, text) {
  const result = db
    .prepare("INSERT INTO options (question_id, text) VALUES (?, ?)")
    .run(questionId, text);
  return findById(Number(result.lastInsertRowid));
}

function deleteById(id) {
  const result = db.prepare("DELETE FROM options WHERE id = ?").run(id);
  return result.changes > 0;
}

function incrementVotes(id) {
  const result = db
    .prepare("UPDATE options SET votes = votes + 1 WHERE id = ?")
    .run(id);
  return result.changes > 0 ? findById(id) : null;
}

module.exports = { findById, create, deleteById, incrementVotes };

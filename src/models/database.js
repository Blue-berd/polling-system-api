const fs = require("node:fs");
const path = require("node:path");

const usePostgres = Boolean(process.env.DATABASE_URL);
let database;

if (usePostgres) {
  const { Pool } = require("pg");

  database = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: Number(process.env.DB_POOL_SIZE) || 5,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
  });
} else {
  const Database = require("better-sqlite3");
  const dataDir = path.join(__dirname, "../../data");
  const dbFile = process.env.DB_PATH || path.join(dataDir, "polls.sqlite");

  fs.mkdirSync(path.dirname(dbFile), { recursive: true });
  database = new Database(dbFile);
  database.pragma("journal_mode = WAL");
  database.pragma("foreign_keys = ON");
}

const sqliteSchema = `
  CREATE TABLE IF NOT EXISTS questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL CHECK(length(trim(title)) > 0),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS options (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    text TEXT NOT NULL CHECK(length(trim(text)) > 0),
    votes INTEGER NOT NULL DEFAULT 0 CHECK(votes >= 0),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE INDEX IF NOT EXISTS options_question_id_idx ON options(question_id);
`;

if (!usePostgres) database.exec(sqliteSchema);

function postgresPlaceholders(sql) {
  let index = 0;
  return sql.replace(/\?/g, () => `$${++index}`);
}

async function query(sql, params = []) {
  if (usePostgres) {
    return database.query(postgresPlaceholders(sql), params);
  }

  const statement = database.prepare(sql);
  if (statement.reader || /\bRETURNING\b/i.test(sql)) {
    const rows = statement.all(...params);
    return { rows, rowCount: rows.length };
  }

  const result = statement.run(...params);
  return {
    rows: [],
    rowCount: result.changes,
    lastInsertRowid: result.lastInsertRowid,
  };
}

async function initialize() {
  if (!usePostgres) return;

  await database.query(`
    CREATE TABLE IF NOT EXISTS questions (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL CHECK(length(trim(title)) > 0),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS options (
      id SERIAL PRIMARY KEY,
      question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
      text TEXT NOT NULL CHECK(length(trim(text)) > 0),
      votes INTEGER NOT NULL DEFAULT 0 CHECK(votes >= 0),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS options_question_id_idx ON options(question_id);
  `);
}

module.exports = { query, initialize };

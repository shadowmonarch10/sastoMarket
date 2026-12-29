/**
 * Database configuration.
 *
 * We use SQLite (via better-sqlite3) instead of MySQL/Postgres so the whole
 * project runs locally with zero external services -- perfect for a course
 * demo. The schema, queries and access patterns are plain SQL, so porting to
 * MySQL/Postgres later mostly means swapping this file + driver, not
 * rewriting the controllers. See README "Switching to MySQL" section.
 */
const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');

const dataDir = path.resolve(__dirname, '../../data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const dbFile = process.env.DATABASE_FILE
  ? path.resolve(__dirname, '../../', process.env.DATABASE_FILE)
  : path.join(dataDir, 'sastomarket.db');

const db = new Database(dbFile);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

function initSchema() {
  const schema = fs.readFileSync(path.join(__dirname, '../db/schema.sql'), 'utf8');
  db.exec(schema);
}

module.exports = { db, initSchema };

const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, 'db', 'feedback.db');
const SCHEMA_PATH = path.join(__dirname, 'db', 'schema.sql');

const db = new DatabaseSync(DB_PATH);

const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
db.exec(schema);

// Add summary column to existing DBs that predate this feature
try {
  db.exec('ALTER TABLE feedbacks ADD COLUMN summary TEXT');
} catch {
  // Column already exists — safe to ignore
}

module.exports = db;

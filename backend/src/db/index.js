import Database from 'better-sqlite3';
import { readFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const path = process.env.DB_PATH || 'data/escape-room.db';
if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });

const db = new Database(path);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));

export const users = {
  create: (user) =>
    db.prepare(`INSERT INTO users (username, email, password_hash, semester, difficulty)
                VALUES (@username, @email, @passwordHash, @semester, @difficulty) RETURNING *`).get(user),
  findByName: (username) => db.prepare('SELECT * FROM users WHERE username = ?').get(username),
};

export const progress = {
  all: (userId) => db.prepare('SELECT puzzle, part, solved_at FROM puzzle_progress WHERE user_id = ?').all(userId),
  add: (userId, puzzle, part) =>
    db.prepare('INSERT OR IGNORE INTO puzzle_progress (user_id, puzzle, part) VALUES (?, ?, ?)').run(userId, puzzle, part),
};

export const scores = {
  find: (userId) => db.prepare('SELECT seconds FROM scores WHERE user_id = ?').get(userId),
  create: (userId, seconds) => db.prepare('INSERT INTO scores (user_id, seconds) VALUES (?, ?)').run(userId, seconds),
  top: (limit) =>
    db.prepare(`SELECT u.username, u.semester, u.difficulty AS schwierigkeitsgrad, s.seconds
                FROM scores s JOIN users u ON u.id = s.user_id
                ORDER BY s.seconds, s.rowid LIMIT ?`).all(limit),
};

import Database from 'better-sqlite3'

let db: Database.Database

export function getDB(): Database.Database {
  if (!db) {
    db = new Database(':memory:')
    db.exec(`
      CREATE TABLE users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT DEFAULT 'user',
        bio TEXT DEFAULT '',
        created_at TEXT DEFAULT (datetime('now'))
      );
      CREATE TABLE sessions (
        id TEXT PRIMARY KEY,
        user_id INTEGER NOT NULL,
        expires_at TEXT NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id)
      );
    `)

    // Seed - note passwords are properly hashed in "real" version
    const insert = db.prepare('INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)')
    insert.run('admin', 'admin@example.com', '$2b$10$hashhashhash', 'admin')
    insert.run('alice', 'alice@example.com', '$2b$10$hashhashhash', 'user')
    insert.run('bob', 'bob@example.com', '$2b$10$hashhashhash', 'user')
  }
  return db
}

export function resetDB() {
  if (db) { db.close(); db = undefined as any }
}

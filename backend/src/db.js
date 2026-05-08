const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');

const dbFile = process.env.DB_FILE || './data/app.db';
const absoluteDbFile = path.isAbsolute(dbFile) ? dbFile : path.join(process.cwd(), dbFile);

fs.mkdirSync(path.dirname(absoluteDbFile), { recursive: true });

const db = new sqlite3.Database(absoluteDbFile);

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function onRun(err) {
      if (err) return reject(err);
      resolve(this);
    });
  });
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row);
    });
  });
}

async function ensureColumn(table, column, definition) {
  const columns = await all(`PRAGMA table_info(${table})`);
  const exists = columns.some((col) => col.name === column);
  if (!exists) {
    await run(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

async function initDb() {
  await run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      email TEXT,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('admin', 'user')),
      password_reset_token TEXT,
      password_reset_expires INTEGER
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS animals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      species TEXT NOT NULL,
      origin TEXT NOT NULL,
      description TEXT NOT NULL,
      daily_price REAL NOT NULL,
      available INTEGER NOT NULL DEFAULT 1,
      image_data TEXT
    )
  `);

  await ensureColumn('users', 'email', 'TEXT');
  await ensureColumn('users', 'password_reset_token', 'TEXT');
  await ensureColumn('users', 'password_reset_expires', 'INTEGER');
  await ensureColumn('animals', 'image_data', 'TEXT');

  await run('CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users(email)');

  const admin = await get('SELECT id FROM users WHERE username = ?', ['admin']);
  if (!admin) {
    const adminHash = await bcrypt.hash('Admin123!', 10);
    await run(
      'INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
      ['admin', 'admin@local.dev', adminHash, 'admin']
    );
  } else {
    await run(
      'UPDATE users SET email = COALESCE(email, ?) WHERE username = ?',
      ['admin@local.dev', 'admin']
    );
  }

  const user = await get('SELECT id FROM users WHERE username = ?', ['user']);
  if (!user) {
    const userHash = await bcrypt.hash('User123!', 10);
    await run(
      'INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
      ['user', 'user@local.dev', userHash, 'user']
    );
  } else {
    await run(
      'UPDATE users SET email = COALESCE(email, ?) WHERE username = ?',
      ['user@local.dev', 'user']
    );
  }

  const countRow = await get('SELECT COUNT(*) as count FROM animals');
  if (!countRow || countRow.count === 0) {
    const seed = [
      ['Milo', 'Fenek pustynny', 'Północna Afryka', 'Mały, szybki i bardzo towarzyski fenek do pokazowej adopcji na czas.', 120.0, 1, null],
      ['Naya', 'Kameleon lamparci', 'Madagaskar', 'Kolorowy gad o spokojnym usposobieniu i wyjątkowym wyglądzie.', 95.0, 1, null],
      ['Riko', 'Kapibara', 'Ameryka Południowa', 'Uroczy olbrzym lubiący spokój, wodę i kontakt z człowiekiem.', 180.0, 0, null],
      ['Suri', 'Arara niebiesko-żółta', 'Brazylia', 'Inteligentna papuga o głośnym głosie i silnym charakterze.', 140.0, 1, null],
      ['Taro', 'Tamaryna cesarska', 'Amazonia', 'Niewielki małpiszon o efektownym wąsie i dużej energii.', 160.0, 1, null]
    ];

    for (const row of seed) {
      await run(
        'INSERT INTO animals (name, species, origin, description, daily_price, available, image_data) VALUES (?, ?, ?, ?, ?, ?, ?)',
        row
      );
    }
  }
}

module.exports = {
  db,
  run,
  all,
  get,
  initDb
};

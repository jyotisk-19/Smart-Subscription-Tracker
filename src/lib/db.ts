import { DatabaseSync } from 'node:sqlite';
import path from 'path';
import fs from 'fs';

const DB_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DB_DIR, 'subscriptions.db');

// Ensure data directory exists
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

// --------------------------------------------------------------------------
// node:sqlite ships built into Node.js (v22.5+, no flag needed as of Node
// 24) so there's nothing to npm-install and nothing that needs native
// compilation for your platform/Node version — this is what previously
// broke via the `sqlite3` package on newer Node versions.
//
// Its API is synchronous (prepare/get/all/run), whereas the rest of this
// codebase was written against the old `sqlite` package's async API. This
// thin wrapper keeps that same async-looking get/all/run/exec/close surface
// so no other file in the project has to change.
// --------------------------------------------------------------------------

export interface DbHandle {
  get: (sql: string, params?: any[]) => Promise<any>;
  all: (sql: string, params?: any[]) => Promise<any[]>;
  run: (sql: string, params?: any[]) => Promise<{ lastID?: number; changes?: number }>;
  exec: (sql: string) => Promise<void>;
  close: () => Promise<void>;
}

function sanitizeParams(params: any[]): any[] {
  // node:sqlite throws if a bound parameter is `undefined` (the old sqlite3
  // driver silently treated it as NULL). Normalize here so every existing
  // API route - many of which pass optional fields straight through -
  // keeps working without individually auditing each one.
  return params.map((p) => (p === undefined ? null : p));
}

function wrap(raw: DatabaseSync): DbHandle {
  return {
    async get(sql: string, params: any[] = []) {
      const stmt = raw.prepare(sql);
      return stmt.get(...sanitizeParams(params));
    },
    async all(sql: string, params: any[] = []) {
      const stmt = raw.prepare(sql);
      return stmt.all(...sanitizeParams(params));
    },
    async run(sql: string, params: any[] = []) {
      const stmt = raw.prepare(sql);
      const result = stmt.run(...sanitizeParams(params));
      return {
        lastID: result.lastInsertRowid !== undefined ? Number(result.lastInsertRowid) : undefined,
        changes: result.changes !== undefined ? Number(result.changes) : undefined,
      };
    },
    async exec(sql: string) {
      raw.exec(sql);
    },
    async close() {
      raw.close();
    },
  };
}

async function openRaw(): Promise<DbHandle> {
  const raw = new DatabaseSync(DB_PATH);
  return wrap(raw);
}

let initPromise: Promise<void> | null = null;

export async function getDb(): Promise<DbHandle> {
  // Ensure schema exists before the connection is used. Cached so this only
  // runs once per server process instead of on every request.
  if (!initPromise) {
    initPromise = initializeDb().catch((err) => {
      initPromise = null; // allow retry on next call if it failed
      throw err;
    });
  }
  await initPromise;

  return openRaw();
}

async function safeAlter(db: any, sql: string) {
  try {
    await db.exec(sql);
  } catch (e) {
    // Column/table already exists - ignore
  }
}

export const DEFAULT_CATEGORIES = [
  { name: 'Streaming', icon: 'mdi:television-play', color: '#e50914' },
  { name: 'Music', icon: 'mdi:music-note', color: '#1db954' },
  { name: 'Productivity', icon: 'mdi:briefcase-outline', color: '#03DAC6' },
  { name: 'Cloud Storage', icon: 'mdi:cloud-outline', color: '#4285f4' },
  { name: 'Gaming', icon: 'mdi:gamepad-variant-outline', color: '#b388ff' },
  { name: 'News & Media', icon: 'mdi:newspaper-variant-outline', color: '#fb923c' },
  { name: 'Fitness & Health', icon: 'mdi:heart-pulse', color: '#f472b6' },
  { name: 'Utilities', icon: 'mdi:flash-outline', color: '#facc15' },
  { name: 'Education', icon: 'mdi:school-outline', color: '#60a5fa' },
  { name: 'Other', icon: 'mdi:shape-outline', color: '#94a3b8' },
];

export async function initializeDb() {
  const db = await openRaw();

  // ---------- users ----------
  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL
    )
  `);

  await safeAlter(db, `ALTER TABLE users ADD COLUMN email TEXT`);
  await safeAlter(db, `ALTER TABLE users ADD COLUMN name TEXT`);
  await safeAlter(db, `ALTER TABLE users ADD COLUMN avatar TEXT`);
  await safeAlter(db, `ALTER TABLE users ADD COLUMN reset_token TEXT`);
  await safeAlter(db, `ALTER TABLE users ADD COLUMN reset_token_expiry INTEGER`);
  await safeAlter(db, `ALTER TABLE users ADD COLUMN failed_attempts INTEGER NOT NULL DEFAULT 0`);
  await safeAlter(db, `ALTER TABLE users ADD COLUMN locked_until INTEGER`);
  await safeAlter(db, `ALTER TABLE users ADD COLUMN created_at TEXT DEFAULT CURRENT_TIMESTAMP`);

  const user = await db.get('SELECT * FROM users ORDER BY id DESC LIMIT 1');
  if (!user) {
    // No default user is seeded here since we can't safely hardcode a verified
    // bcrypt hash in this environment. Visit /register to create the first account.
  }

  // ---------- user_configuration ----------
  await db.exec(`
    CREATE TABLE IF NOT EXISTS user_configuration (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      currency TEXT NOT NULL,
      show_currency_symbol INTEGER NOT NULL DEFAULT 1
    )
  `);
  await safeAlter(db, `ALTER TABLE user_configuration ADD COLUMN user_id INTEGER`);
  await safeAlter(db, `ALTER TABLE user_configuration ADD COLUMN theme TEXT DEFAULT 'dark'`);
  await safeAlter(db, `ALTER TABLE user_configuration ADD COLUMN monthly_budget REAL`);
  await safeAlter(db, `ALTER TABLE user_configuration ADD COLUMN date_format TEXT DEFAULT 'MM/DD/YYYY'`);

  const config = await db.get('SELECT * FROM user_configuration ORDER BY id DESC LIMIT 1');
  if (!config) {
    await db.run(
      'INSERT INTO user_configuration (currency, show_currency_symbol, theme) VALUES (?, ?, ?)',
      ['USD', 1, 'dark']
    );
  }

  // ---------- categories ----------
  await db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      name TEXT NOT NULL,
      icon TEXT,
      color TEXT
    )
  `);
  const catCount = await db.get('SELECT COUNT(*) as c FROM categories');
  if (!catCount || catCount.c === 0) {
    for (const cat of DEFAULT_CATEGORIES) {
      await db.run(
        'INSERT INTO categories (user_id, name, icon, color) VALUES (NULL, ?, ?, ?)',
        [cat.name, cat.icon, cat.color]
      );
    }
  }

  // ---------- payment_methods ----------
  await db.exec(`
    CREATE TABLE IF NOT EXISTS payment_methods (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      name TEXT NOT NULL,
      type TEXT DEFAULT 'card',
      last4 TEXT,
      icon TEXT,
      color TEXT,
      is_default INTEGER DEFAULT 0
    )
  `);

  // ---------- subscriptions ----------
  await db.exec(`
    CREATE TABLE IF NOT EXISTS subscriptions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      name TEXT NOT NULL,
      amount REAL NOT NULL,
      due_date TEXT NOT NULL,
      icon TEXT,
      color TEXT,
      account TEXT,
      autopay INTEGER NOT NULL DEFAULT 0,
      interval_value INTEGER NOT NULL DEFAULT 1,
      interval_unit TEXT NOT NULL,
      notify INTEGER NOT NULL DEFAULT 0,
      currency TEXT DEFAULT 'default',
      tags TEXT
    )
  `);
  await safeAlter(db, 'ALTER TABLE subscriptions ADD COLUMN user_id INTEGER');
  await safeAlter(db, 'ALTER TABLE subscriptions ADD COLUMN category_id INTEGER');
  await safeAlter(db, 'ALTER TABLE subscriptions ADD COLUMN payment_method_id INTEGER');
  await safeAlter(db, `ALTER TABLE subscriptions ADD COLUMN status TEXT DEFAULT 'active'`);
  await safeAlter(db, `ALTER TABLE subscriptions ADD COLUMN url TEXT`);
  await safeAlter(db, `ALTER TABLE subscriptions ADD COLUMN notes TEXT`);
  await safeAlter(db, `ALTER TABLE subscriptions ADD COLUMN created_at TEXT DEFAULT CURRENT_TIMESTAMP`);

  // ---------- activity_log ----------
  await db.exec(`
    CREATE TABLE IF NOT EXISTS activity_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id INTEGER,
      description TEXT NOT NULL,
      metadata TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // ---------- notifications ----------
  await db.exec(`
    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      subscription_id INTEGER,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // ---------- email_reminders (simulated) ----------
  await db.exec(`
    CREATE TABLE IF NOT EXISTS email_reminders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      subscription_id INTEGER,
      email_to TEXT NOT NULL,
      subject TEXT NOT NULL,
      body TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'sent',
      sent_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // ---------- ntfy_settings ----------
  await db.exec(`
    CREATE TABLE IF NOT EXISTS ntfy_settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      topic TEXT NOT NULL,
      domain TEXT DEFAULT 'https://ntfy.sh'
    )
  `);
  await safeAlter(db, 'ALTER TABLE ntfy_settings ADD COLUMN user_id INTEGER');

  await db.close();
}

export async function logActivity(
  userId: number,
  action: string,
  entityType: string,
  entityId: number | null,
  description: string,
  metadata?: Record<string, any>
) {
  try {
    const db = await getDb();
    await db.run(
      `INSERT INTO activity_log (user_id, action, entity_type, entity_id, description, metadata)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, action, entityType, entityId, description, metadata ? JSON.stringify(metadata) : null]
    );
    await db.close();
  } catch (e) {
    console.error('logActivity error:', e);
  }
}

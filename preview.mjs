// Local-only preview for Node 24+. A browser profile acts as one simulated visitor.
import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { parseArgs } from 'node:util';
import worker from './dist/server/index.js';

const { values } = parseArgs({ options: {
  memory: { type: 'boolean' }, port: { type: 'string', default: '8764' }
} });
const port = Number(values.port);
if (!Number.isInteger(port) || port < 0 || port > 65535) throw Error('Invalid port');
const dir = new URL('./.local/', import.meta.url);
if (!values.memory) mkdirSync(dir, { recursive: true });
const db = new DatabaseSync(values.memory ? ':memory:' : new URL('Dusk.sqlite', dir));
db.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000');

function atomic(fn) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const value = fn();
    db.exec('COMMIT');
    return value;
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}
db.exec(`CREATE TABLE IF NOT EXISTS _preview_migrations(name TEXT PRIMARY KEY);
  CREATE TABLE IF NOT EXISTS _preview_sessions(token TEXT PRIMARY KEY, visitor TEXT NOT NULL)`);
const sqlDir = new URL('./drizzle/', import.meta.url);
for (const file of readdirSync(sqlDir).filter(f => f.endsWith('.sql')).sort()) {
  atomic(() => {
    if (db.prepare('SELECT 1 FROM _preview_migrations WHERE name=?').get(file)) return;
    db.exec(readFileSync(new URL(file, sqlDir), 'utf8'));
    db.prepare('INSERT INTO _preview_migrations VALUES(?)').run(file);
  });
}

// Synchronous execution keeps statements in a D1 batch inside one SQLite transaction.
const stats = db.prepare('SELECT total_changes() AS changes, last_insert_rowid() AS last_row_id');
class Query {
  constructor(sql, args = []) { this.sql = sql; this.args = args; }
  bind(...args) { return new Query(this.sql, args); }
  execute() {
    const q = db.prepare(this.sql);
    const args = /\?\d/.test(this.sql)
      ? [Object.fromEntries(this.args.map((v, i) => [i + 1, v]))] : this.args;
    const before = stats.get().changes;
    const results = q.all(...args);
    const meta = stats.get();
    meta.changes -= before;
    return { success: true, results, meta };
  }
  async run() { return this.execute(); }
  async all() { return this.execute(); }
  async first(field) {
    const [row] = this.execute().results;
    return (field === undefined ? row : row?.[field]) ?? null;
  }
}
const DB = {
  prepare: sql => new Query(sql),
  async batch(statements) { return atomic(() => statements.map(s => s.execute())); }
};

const server = createServer(async (req, res) => {
  const host = '127.0.0.1:' + server.address().port;
  const origin = 'http://' + host;
  if (req.headers.host !== host || !req.url.startsWith('/') ||
      (req.headers.origin && req.headers.origin !== origin)) {
    res.writeHead(403).end();
    return;
  }
  try {
    const headers = new Headers();
    for (const name of ['content-type', 'content-length', 'origin', 'accept', 'sec-fetch-site']) {
      if (req.headers[name]) headers.set(name, req.headers[name]);
    }
    const token = req.headers.cookie?.match(/(?:^|;\s*)dusk_preview=([0-9a-f-]{36})(?:;|$)/)?.[1];
    let id = token && db.prepare('SELECT visitor FROM _preview_sessions WHERE token=?').get(token)?.visitor;
    if (!id) {
      const session = randomUUID();
      id = 'preview-' + randomUUID();
      db.prepare('INSERT INTO _preview_sessions VALUES(?,?)').run(session, id);
      res.setHeader('Set-Cookie', 'dusk_preview=' + session + '; Path=/; HttpOnly; SameSite=Strict; Max-Age=31536000');
    }
    headers.set('oai-authenticated-user-id', id);
    const chunks = [];
    let bytes = 0;
    for await (const chunk of req) {
      bytes += chunk.length;
      if (bytes > 131072) return res.writeHead(413).end();
      chunks.push(chunk);
    }
    const request = new Request(origin + req.url, {
      method: req.method, headers, body: bytes ? Buffer.concat(chunks) : undefined
    });
    const result = await worker.fetch(request, { DB }, {});
    res.writeHead(result.status, Object.fromEntries(result.headers));
    res.end(Buffer.from(await result.arrayBuffer()));
  } catch (e) {
    console.error('Local preview error', e.message);
    if (!res.headersSent) res.writeHead(500);
    res.end();
  }
});
server.listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + server.address().port + '/'));

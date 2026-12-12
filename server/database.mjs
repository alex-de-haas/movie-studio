import { isDeepStrictEqual } from 'node:util';
import { createRequire } from 'node:module';
const { DatabaseSync } = createRequire(import.meta.url)('node:sqlite');
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { workspaceSchema } from '../src/persistence/schema.ts';

export function openDatabase(directory) {
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(join(directory, 'movie-studio.sqlite'), { timeout: 5000 });
  db.exec(`PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL;
    CREATE TABLE IF NOT EXISTS workspaces (owner TEXT PRIMARY KEY, revision INTEGER NOT NULL, body TEXT NOT NULL, saved_at TEXT NOT NULL, mutation_id TEXT NOT NULL);`);
  return {
    read(owner) {
      const row = db.prepare('SELECT * FROM workspaces WHERE owner = ?').get(owner);
      return row ? { revision: row.revision, workspace: workspaceSchema.parse(JSON.parse(row.body)), savedAt: row.saved_at } : { revision: 0, workspace: null, savedAt: null };
    },
    save(owner, revision, workspace, mutationId) {
      const validated = workspaceSchema.parse(workspace);
      // Do not acknowledge a save if schema parsing silently removes client fields.
      if (!isDeepStrictEqual(validated, workspace)) {
        throw Object.assign(new Error('The save contains fields this server would discard. Update the server before saving.'), { status: 409, code: 'SAVE_SCHEMA_MISMATCH' });
      }
      const body = JSON.stringify(validated);
      db.exec('BEGIN IMMEDIATE');
      try {
        const previous = db.prepare('SELECT revision, mutation_id FROM workspaces WHERE owner = ?').get(owner);
        // Retrying an acknowledged write whose response was lost is safe.
        if (previous?.mutation_id === mutationId) { db.exec('COMMIT'); return this.read(owner); }
        if ((previous?.revision ?? 0) !== revision) {
          throw Object.assign(new Error('This save changed in another window. Export your changes before reloading.'), { status: 409 });
        }
        const savedAt = new Date().toISOString();
        db.prepare('INSERT INTO workspaces VALUES (?, ?, ?, ?, ?) ON CONFLICT(owner) DO UPDATE SET revision=excluded.revision, body=excluded.body, saved_at=excluded.saved_at, mutation_id=excluded.mutation_id').run(owner, revision + 1, body, savedAt, mutationId);
        db.exec('COMMIT');
        return { revision: revision + 1, savedAt };
      } catch (error) { if (db.isTransaction) db.exec('ROLLBACK'); throw error; }
    },
    close() { db.exec('PRAGMA wal_checkpoint(TRUNCATE)'); db.close(); }
  };
}

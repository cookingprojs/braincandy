import { createClient, type Client } from "@libsql/client";
import { mkdirSync } from "node:fs";
import { MIGRATIONS } from "./migrations";
import { SCHEMA } from "./schema";

let client: Client | null = null;
let ready: Promise<void> | null = null;

/**
 * DATABASE_URL selects a hosted database. Without it, a local file is used: `data/` in
 * development, and the writable temporary folder on serverless hosts such as Vercel.
 */
function databaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (url) return url;
  const folder = process.env.VERCEL ? "/tmp" : "data";
  mkdirSync(folder, { recursive: true });
  return `file:${folder}/braincandy.db`;
}

/** Runs migrations that this database has not seen yet. One indexed read when there are none. */
async function migrate(c: Client): Promise<void> {
  await c.execute(`CREATE TABLE IF NOT EXISTS schema_migrations (id TEXT PRIMARY KEY, applied_at INTEGER NOT NULL)`);
  const applied = new Set((await c.execute(`SELECT id FROM schema_migrations`)).rows.map((r) => String(r.id)));
  for (const migration of MIGRATIONS) {
    if (applied.has(migration.id)) continue;
    for (const statement of migration.statements) {
      try {
        await c.execute(statement);
      } catch (error) {
        // A column may already exist in a database created after the change; that is fine.
        if (!/duplicate column/i.test(error instanceof Error ? error.message : String(error))) throw error;
      }
    }
    await c.execute({
      sql: `INSERT INTO schema_migrations (id, applied_at) VALUES (?, ?)`,
      args: [migration.id, Date.now()],
    });
  }
}

/** Returns the shared database client and makes sure the schema and migrations are applied. */
export async function db(): Promise<Client> {
  if (!client) {
    client = createClient({ url: databaseUrl(), authToken: process.env.DATABASE_AUTH_TOKEN });
  }
  if (!ready) {
    const c = client;
    ready = (async () => {
      for (const statement of SCHEMA) await c.execute(statement);
      await migrate(c);
    })().catch((error: unknown) => {
      ready = null;
      throw error;
    });
  }
  await ready;
  return client;
}

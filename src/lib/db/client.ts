import { createClient, type Client } from "@libsql/client";
import { mkdirSync } from "node:fs";
import { SCHEMA } from "./schema";

let client: Client | null = null;
let ready: Promise<void> | null = null;

function databaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (url) return url;
  mkdirSync("data", { recursive: true });
  return "file:data/braincandy.db";
}

/** Returns the shared database client and makes sure the schema exists. */
export async function db(): Promise<Client> {
  if (!client) {
    client = createClient({ url: databaseUrl(), authToken: process.env.DATABASE_AUTH_TOKEN });
  }
  if (!ready) {
    const c = client;
    ready = (async () => {
      for (const statement of SCHEMA) await c.execute(statement);
    })().catch((error: unknown) => {
      ready = null;
      throw error;
    });
  }
  await ready;
  return client;
}

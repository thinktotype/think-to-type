import { PrismaD1 } from "@prisma/adapter-d1";
import { PrismaClient } from "@prisma/client";
import { getCloudflareContext } from "@opennextjs/cloudflare";

type D1Database = ConstructorParameters<typeof PrismaD1>[0];

const clientsByD1 = new WeakMap<D1Database, PrismaClient>();

const globalForPrisma = globalThis as typeof globalThis & {
  localPrisma?: PrismaClient;
};

function getLocalPrisma() {
  globalForPrisma.localPrisma ??= new PrismaClient();
  return globalForPrisma.localPrisma;
}

export async function getCloudflareD1(): Promise<D1Database | null> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    return env.DB ?? null;
  } catch {
    return null;
  }
}

/**
 * Return a Prisma client bound to this Worker's D1 instance. Plain `next dev`
 * and `next start` retain the existing SQLite workflow; a Worker without its
 * D1 binding fails closed instead of silently opening a local SQLite file.
 */
export async function getPrisma() {
  let env: CloudflareEnv;
  try {
    ({ env } = await getCloudflareContext({ async: true }));
  } catch (error) {
    // Runtime lookup is unavailable during normal local Node.js development.
    // Never fall back to SQLite in a production/Worker runtime.
    if (process.env.NODE_ENV !== "production") return getLocalPrisma();
    throw error;
  }

  if (!env.DB) throw new Error("The Cloudflare Worker is missing its D1 binding (DB).");

  let client = clientsByD1.get(env.DB);
  if (!client) {
    client = new PrismaClient({ adapter: new PrismaD1(env.DB) });
    clientsByD1.set(env.DB, client);
  }
  return client;
}

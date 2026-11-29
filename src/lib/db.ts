import fs from "node:fs";
import path from "node:path";

/**
 * Database access. With DATABASE_URL set (Supabase in production) it uses
 * Postgres over the network. Without it (local playtesting) it uses PGlite,
 * an in-process Postgres stored in ./.data, so no setup is needed.
 */
export interface Db {
  query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]>;
}

const g = globalThis as unknown as { __hrDb?: Promise<Db> };

async function connect(): Promise<Db> {
  const schema = fs.readFileSync(path.join(process.cwd(), "db", "schema.sql"), "utf8");
  if (process.env.DATABASE_URL) {
    const postgres = (await import("postgres")).default;
    const sql = postgres(process.env.DATABASE_URL, {
      prepare: false,
      max: 5,
      onnotice: () => {},
      // The app passes JSON columns as JSON text (JSON.stringify), like PGlite and node-postgres expect.
      // postgres.js would stringify that text a second time and store a JSON *string*, which breaks
      // every query that looks inside the JSON (settings->'showcase', onboarding || ...). Pass text as is.
      types: {
        json: { to: 3802, from: [114, 3802], serialize: (x: unknown) => (typeof x === "string" ? x : JSON.stringify(x)), parse: (x: string) => JSON.parse(x) },
      },
    });
    await sql.unsafe(schema);
    await unwrapJsonStrings((text) => sql.unsafe(text));
    return {
      async query<T>(text: string, params: unknown[] = []) {
        return (await sql.unsafe(text, params as never[])) as unknown as T[];
      },
    };
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const dir = process.env.PGLITE_DIR ?? path.join(process.cwd(), ".data", "pglite");
  fs.mkdirSync(dir, { recursive: true });
  const pg = new PGlite(dir);
  await pg.exec(schema);
  return {
    async query<T>(text: string, params: unknown[] = []) {
      const res = await pg.query(text, params);
      return res.rows as T[];
    },
  };
}

/** Every JSON column, as table.column. */
const JSON_COLUMNS = [
  "games.settings", "decisions.data", "change_log.old_value", "change_log.new_value", "results.data", "research_reports.data",
  "creative_submissions.links", "creative_submissions.scores", "members.onboarding", "activity_signals.detail", "peer_reviews.scores",
];

/**
 * One-time repair (Nov 2026): before the fix above, the Supabase database stored each JSON value as a
 * JSON string holding the real JSON. Unwrap those once. Runs a single time, recorded in hr_migrations.
 */
async function unwrapJsonStrings(run: (text: string) => Promise<unknown>) {
  await run("create table if not exists hr_migrations (id text primary key, at timestamptz not null default now())");
  if (((await run("select 1 from hr_migrations where id = 'unwrap-json-strings'")) as unknown[]).length) return;
  await run(`create or replace function hr_try_jsonb(t text) returns jsonb language plpgsql as $f$
    begin return t::jsonb; exception when others then return to_jsonb(t); end $f$`);
  // One statement, so it runs in one transaction; the lock stops two servers starting up together from doing it twice.
  const updates = JSON_COLUMNS.map((tc) => {
    const [t, c] = tc.split(".");
    return `update ${t} set ${c} = hr_try_jsonb(${c} #>> '{}') where jsonb_typeof(${c}) = 'string';`;
  }).join("\n");
  await run(`do $m$ begin
    perform pg_advisory_xact_lock(4751);
    if exists (select 1 from hr_migrations where id = 'unwrap-json-strings') then return; end if;
    ${updates}
    insert into hr_migrations (id) values ('unwrap-json-strings');
  end $m$`);
}

export function db(): Promise<Db> {
  if (!g.__hrDb) g.__hrDb = connect();
  return g.__hrDb;
}

export async function q<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
  return (await db()).query<T>(sql, params);
}

export async function one<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T | null> {
  const rows = await q<T>(sql, params);
  return rows[0] ?? null;
}

export function newId(prefix = ""): string {
  return prefix + crypto.randomUUID().replace(/-/g, "").slice(0, 16);
}

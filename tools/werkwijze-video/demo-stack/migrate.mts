// Past het schema van orbit-engine toe op de lokale demodatabase, met de stubs uit de ketentest.
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "pg";

// De repository orbit-engine staat standaard naast orbit; zet ORBIT_ENGINE als hij elders staat.
const ENGINE = process.env.ORBIT_ENGINE ?? join(dirname(fileURLToPath(import.meta.url)), "../../../../orbit-engine");
const src = readFileSync(join(ENGINE, "scripts/chain/postgres.ts"), "utf8");
const grab = (name: string) => { const m = src.match(new RegExp("const " + name + " = `([\\s\\S]*?)`;")); if (!m) throw new Error(name); return m[1].replace(/\\`/g, "`"); };
const c = new Client({ host: "127.0.0.1", port: 54322, user: "postgres", database: "postgres" });
await c.connect();
await c.query(grab("AUTH_STUB"));
await c.query(grab("VAULT_STUB"));
await c.query(`
  grant usage on schema public to anon, authenticated, service_role;
  alter default privileges in schema public grant select, insert, update, delete on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
  alter default privileges in schema public grant usage, select on sequences to anon, authenticated, service_role;
  grant select on auth.users to service_role, authenticated;
`);
const dir = join(ENGINE, "supabase/migrations");
const skip = new Set(["0002_achtergrondwerk.sql", "0013_geplande_taken.sql", "0015_herinneringen.sql"]);
for (const f of readdirSync(dir).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()) {
  if (skip.has(f)) { console.log("overslaan", f); continue; }
  try { await c.query(readFileSync(join(dir, f), "utf8")); console.log("ok", f); }
  catch (e) { console.log("FOUT", f, (e as Error).message); process.exit(1); }
}
await c.query(`grant select, insert, update, delete on all tables in schema public to service_role; grant usage, select on all sequences in schema public to service_role; grant execute on all functions in schema public to service_role;`);
await c.end();

// Lokale gateway voor de demodatabase van de video-opnames. Luistert alleen op 127.0.0.1 en kent alleen
// het demo-account (wachtwoord hieronder); voor niets anders bedoeld dan het vastleggen van onderdelen.
// /rest/v1/* gaat door naar de lokale PostgREST; /auth/v1/* beantwoordt de paar vragen die de app aan
// de Auth-server stelt (inloggen met het demo-account, sessie controleren, gebruiker opzoeken).
import http from "node:http";
import crypto from "node:crypto";
import pg from "pg";

const SECRET = process.env.JWT_SECRET;
const DEMO_WACHTWOORD = "demo-lokaal";
const db = new pg.Pool({ host: "127.0.0.1", port: 54322, user: "postgres", database: "postgres" });

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
function teken(payload) {
  const h = b64({ alg: "HS256", typ: "JWT" });
  const b = b64(payload);
  return `${h}.${b}.${crypto.createHmac("sha256", SECRET).update(`${h}.${b}`).digest("base64url")}`;
}
function lees(token) {
  const [h, b, s] = String(token ?? "").split(".");
  if (!h || !b || !s) return null;
  const goed = crypto.createHmac("sha256", SECRET).update(`${h}.${b}`).digest("base64url");
  if (goed !== s) return null;
  const p = JSON.parse(Buffer.from(b, "base64url").toString());
  if (p.exp && p.exp < Date.now() / 1000) return null;
  return p;
}
function gebruiker(r) {
  return {
    id: r.id, aud: "authenticated", role: "authenticated", email: r.email,
    email_confirmed_at: r.email_confirmed_at ?? r.created_at, confirmed_at: r.email_confirmed_at ?? r.created_at,
    last_sign_in_at: r.last_sign_in_at ?? new Date().toISOString(), created_at: r.created_at, updated_at: r.created_at,
    app_metadata: { provider: "email", providers: ["email"] }, user_metadata: r.raw_user_meta_data ?? {}, identities: [], is_anonymous: false,
  };
}
async function zoek(kolom, waarde) {
  const { rows } = await db.query(`select * from auth.users where ${kolom} = $1`, [waarde]);
  return rows[0] ?? null;
}
function sessie(r) {
  const nu = Math.floor(Date.now() / 1000);
  const exp = nu + 7 * 24 * 3600;
  const access_token = teken({ sub: r.id, email: r.email, role: "authenticated", aud: "authenticated", exp, iat: nu, session_id: crypto.randomUUID(), aal: "aal1", amr: [{ method: "password", timestamp: nu }] });
  return { access_token, token_type: "bearer", expires_in: exp - nu, expires_at: exp, refresh_token: `demo.${r.id}`, user: gebruiker(r) };
}
const json = (res, status, body) => { res.writeHead(status, { "content-type": "application/json" }); res.end(JSON.stringify(body)); };
const body = (req) => new Promise((ok) => { const d = []; req.on("data", (c) => d.push(c)); req.on("end", () => ok(Buffer.concat(d))); });

async function auth(req, res, url) {
  const pad = url.pathname.replace(/^\/auth\/v1/, "");
  const token = (req.headers.authorization ?? "").replace(/^Bearer /i, "");
  if (pad === "/user" && req.method === "GET") {
    const p = lees(token);
    if (!p?.sub) return json(res, 401, { code: 401, error_code: "bad_jwt", msg: "invalid JWT" });
    const r = await zoek("id", p.sub);
    return r ? json(res, 200, gebruiker(r)) : json(res, 404, { msg: "User not found" });
  }
  if (pad === "/token" && req.method === "POST") {
    const b = JSON.parse((await body(req)).toString() || "{}");
    const soort = url.searchParams.get("grant_type");
    if (soort === "password") {
      const r = await zoek("lower(email)", String(b.email ?? "").toLowerCase());
      if (!r || b.password !== DEMO_WACHTWOORD) return json(res, 400, { error: "invalid_grant", error_description: "Invalid login credentials", code: 400, error_code: "invalid_credentials", msg: "Invalid login credentials" });
      return json(res, 200, sessie(r));
    }
    if (soort === "refresh_token") {
      const id = String(b.refresh_token ?? "").replace(/^demo\./, "");
      const r = await zoek("id", id);
      return r ? json(res, 200, sessie(r)) : json(res, 400, { error: "invalid_grant" });
    }
  }
  if (pad === "/logout") { res.writeHead(204); return res.end(); }
  const admin = pad.match(/^\/admin\/users(?:\/([0-9a-f-]{36}))?$/);
  if (admin && req.method === "GET" && lees(token)?.role === "service_role") {
    if (admin[1]) {
      const r = await zoek("id", admin[1]);
      return r ? json(res, 200, gebruiker(r)) : json(res, 404, { msg: "User not found" });
    }
    const { rows } = await db.query("select * from auth.users order by created_at");
    return json(res, 200, { users: rows.map(gebruiker), aud: "authenticated" });
  }
  return json(res, 501, { msg: `niet nagebootst: ${req.method} ${pad}` });
}

function rest(req, res, url) {
  const doel = url.pathname.replace(/^\/rest\/v1/, "") + url.search;
  const headers = { ...req.headers };
  delete headers.host;
  const p = http.request({ host: "127.0.0.1", port: 3001, path: doel, method: req.method, headers }, (r) => {
    res.writeHead(r.statusCode ?? 502, r.headers);
    r.pipe(res);
  });
  p.on("error", (e) => json(res, 502, { msg: e.message }));
  req.pipe(p);
}

http.createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", "http://127.0.0.1");
  try {
    if (url.pathname.startsWith("/rest/v1")) return rest(req, res, url);
    if (url.pathname.startsWith("/auth/v1")) return await auth(req, res, url);
    json(res, 404, { msg: "onbekend" });
  } catch (e) {
    json(res, 500, { msg: String(e) });
  }
}).listen(54321, "127.0.0.1", () => console.log("demo-gateway op 127.0.0.1:54321"));

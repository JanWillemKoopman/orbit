// Maakt een willekeurig JWT-geheim en de twee sleutels (anon en service_role) voor de lokale demodatabase.
// Alleen voor de lokale opzet in deze map; schrijft niets weg, zet de uitvoer in een eigen .env buiten git.
import crypto from "node:crypto";
const geheim = crypto.randomBytes(32).toString("hex");
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const teken = (p) => { const h = b64({ alg: "HS256", typ: "JWT" }); const b = b64(p); return `${h}.${b}.${crypto.createHmac("sha256", geheim).update(`${h}.${b}`).digest("base64url")}`; };
const exp = Math.floor(Date.now() / 1000) + 30 * 24 * 3600;
console.log(`JWT_SECRET=${geheim}`);
console.log(`ANON_KEY=${teken({ iss: "supabase", role: "anon", exp })}`);
console.log(`SERVICE_KEY=${teken({ iss: "supabase", role: "service_role", exp })}`);

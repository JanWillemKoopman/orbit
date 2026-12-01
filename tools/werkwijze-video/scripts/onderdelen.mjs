// Haalt de echte onderdelen van ORBIT ENGINE uit een lokaal draaiende app met het voorbeeldbedrijf
// Vlijmhoek Installatietechniek, en bewaart per onderdeel de HTML met de echte klassen en teksten in
// src/onderdelen/<naam>.json. De video animeert die HTML; de opmaak komt uit de css van dezelfde build
// (src/app-css). Zie README.md voor het opzetten van de lokale app met voorbeelddata.
//
// Gebruik: node scripts/onderdelen.mjs [--basis http://localhost:3000] [--sessie state.json] [--psql "psql -h ..."]
//
// Sommige onderdelen horen bij een eerdere stand van dezelfde pagina (de tekst vóór goedkeuren, de pagina
// toen hij nog in het contentplan stond). Het script zet de voorbeelddata daarvoor even in die stand, legt
// het onderdeel vast en zet alles daarna terug. Het raakt alleen het fictieve voorbeeldbedrijf.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PAD ?? "playwright");
const HIER = dirname(dirname(fileURLToPath(import.meta.url)));
const arg = (naam, std) => { const i = process.argv.indexOf(naam); return i > 0 ? process.argv[i + 1] : std; };
const BASIS = arg("--basis", "http://localhost:3000");
const SESSIE = arg("--sessie", "state.json");
const PSQL = arg("--psql", "psql -h 127.0.0.1 -p 54322 -U postgres -v ON_ERROR_STOP=1 -q").split(" ");
const UIT = join(HIER, "src/onderdelen");
const REF = arg("--referentie", null);
mkdirSync(UIT, { recursive: true });

const P = "8e1c646f-f1bc-068b-768b-91c2b9c8c352"; // Vlijmhoek Installatietechniek (voorbeeld)
const CLUSTER = "d2c40f07-0ddc-7808-ffc9-9fb8c938c298"; // Vloerverwarming in een bestaand huis
const PAGINA = "416f2962-a5ea-c0cf-e49d-82078b13d3a7"; // Vragen over vloerverwarming met een warmtepomp
const STUK = "8efbaa50-8905-bcfe-86db-376edb2ce1b6";
const DECEMBER = "fe876d62-18f8-dc87-47ca-2ae4802c0e36";
const SEPTEMBER = "75d57f43-9094-4e6f-a56d-f3733bb0d0bf";
const ONDERZOEK = "6a1f0c7e-2d4b-4c8e-9b1a-7e5d3c2b1a09"; // tijdelijk bedrijf in onderzoek
const HELD = "Werkt vloerverwarming goed met een warmtepomp?";
const GEEL = "Op het infreeswerk geven we tien jaar garantie.";
const sql = (q) => execFileSync(PSQL[0], [...PSQL.slice(1), "-c", q], { stdio: "pipe" });

const STANDEN = {
  live: `
    update planned_pages set plan_month_id = '${SEPTEMBER}', status = 'geplaatst', scheduled_for = '2026-09-23', content_piece_id = '${STUK}', sort_order = 15 where id = '${PAGINA}';
    update content_pieces set status = 'published', published_at = '2026-09-29 13:15+00', published_url = 'https://vlijmhoek-installatie.nl/kennisbank/vragen-vloerverwarming-warmtepomp',
      reviewed_at = '2026-09-25 11:00+00', needs_review = false, controle_json = jsonb_set(controle_json, '{bevestigd}', '["${GEEL}"]') where id = '${STUK}';
    update fact_requests set status = 'beantwoord', answer = 'Tussen de € 40 en € 50, inclusief dichtsmeren.', answered_at = '2026-09-12 19:40+00'
      where question = 'Wat kost infrezen per vierkante meter bij jullie, ongeveer?';
    delete from profiles where id = '${ONDERZOEK}';`,
  plan: `
    update planned_pages set plan_month_id = '${DECEMBER}', status = 'gepland', scheduled_for = '2026-12-09', content_piece_id = null, sort_order = 3 where id = '${PAGINA}';`,
  vragen: `
    update planned_pages set status = 'gepland', content_piece_id = '${STUK}' where id = '${PAGINA}';
    update content_pieces set status = 'briefing', published_at = null, published_url = null, reviewed_at = null, needs_review = false where id = '${STUK}';
    update fact_requests set status = 'open', answer = null, answered_at = null where question = 'Wat kost infrezen per vierkante meter bij jullie, ongeveer?';`,
  goedkeuren: `
    update planned_pages set status = 'ter_goedkeuring', content_piece_id = '${STUK}' where id = '${PAGINA}';
    update content_pieces set status = 'ready', published_at = null, published_url = null, reviewed_at = null, needs_review = true,
      controle_json = jsonb_set(controle_json, '{bevestigd}', '[]') where id = '${STUK}';`,
  plaatsen: `
    update planned_pages set status = 'goedgekeurd', content_piece_id = '${STUK}' where id = '${PAGINA}';
    update content_pieces set status = 'ready', published_at = null, published_url = null, reviewed_at = '2026-09-25 11:00+00', needs_review = false,
      controle_json = jsonb_set(controle_json, '{bevestigd}', '["${GEEL}"]') where id = '${STUK}';`,
  onderzoek: `
    create temp table t as select * from profiles where id = '${P}';
    update t set id = '${ONDERZOEK}', status = 'bezig', is_demo = true;
    insert into profiles select * from t on conflict (id) do nothing;`,
};

async function main() {
  const browser = await chromium.launch();
  const opslaan = (naam, data) => writeFileSync(join(UIT, `${naam}.json`), JSON.stringify(data) + "\n");

  async function pak(naam, pad, kiezer, { breedte = 1440, hoogte = 1400, mobiel = false, voor, routes } = {}) {
    const ctx = await browser.newContext({
      viewport: { width: breedte, height: hoogte }, deviceScaleFactor: 2, locale: "nl-NL", timezoneId: "Europe/Amsterdam",
      storageState: SESSIE, isMobile: mobiel, hasTouch: mobiel,
    });
    await ctx.route("**/api/version", (r) => r.fulfill({ status: 404, body: "" }));
    for (const [patroon, antwoord] of Object.entries(routes ?? {})) await ctx.route(patroon, antwoord);
    const page = await ctx.newPage();
    await page.goto(BASIS + pad, { waitUntil: "networkidle" });
    if (voor) await voor(page);
    await page.waitForTimeout(500);
    const uit = await page.evaluate(({ kiezer }) => {
      const vind = (sel, tekst) => {
        const teksten = [].concat(tekst ?? []);
        const kandidaten = [...document.querySelectorAll(sel)].filter((e) => teksten.every((t) => (e.textContent ?? "").includes(t)));
        kandidaten.sort((a, b) => (a.textContent ?? "").length - (b.textContent ?? "").length);
        return kandidaten[0] ?? null;
      };
      const el = vind(kiezer.sel, kiezer.tekst);
      if (!el) return null;
      el.setAttribute("data-onderdeel", "1");
      // Een ingevuld veld staat niet in de HTML zelf; zet de waarde erin, zodat de video hem kan tonen.
      for (const veld of el.querySelectorAll("input, textarea")) {
        if (veld.tagName === "TEXTAREA") veld.textContent = veld.value;
        else veld.setAttribute("value", veld.value);
      }
      const r = el.getBoundingClientRect();
      return { html: el.outerHTML, breedte: Math.round(r.width), hoogte: Math.round(r.height), htmlKlasse: document.documentElement.className };
    }, { kiezer });
    if (!uit) throw new Error(`${naam}: niets gevonden voor ${JSON.stringify(kiezer)} op ${pad}`);
    if (REF) await page.locator("[data-onderdeel]").screenshot({ path: join(REF, `${naam}.png`) });
    opslaan(naam, { bron: pad, ...uit });
    console.log(naam, uit.breedte, "x", uit.hoogte);
    await ctx.close();
  }

  const openHeld = async (page) => {
    await page.locator("summary", { hasText: HELD }).first().click();
  };

  // ── Stand 1: de pagina staat live en is nagemeten ──────────────────────────────────────────────
  sql(STANDEN.live);
  await pak("deze-maand", `/merk/${P}`, { sel: ".card", tekst: "Deze maand" });
  await pak("cijfer-alle", `/merk/${P}/analytics`, { sel: ".card", tekst: "Zichtbaarheid over alle clusters" });
  await pak("vragen-actueel", `/merk/${P}/analytics?cluster=${CLUSTER}`, { sel: "table", tekst: HELD }, { voor: openHeld });
  await pak("vragen-nul", `/merk/${P}/analytics?cluster=${CLUSTER}&periode=2026-05-02`, { sel: "table", tekst: HELD }, { voor: openHeld });
  await pak("effect", `/merk/${P}/strategie/bibliotheek/${PAGINA}`, { sel: "section.card", tekst: "Noemen AI-assistenten" });
  await pak("standbalk-live", `/merk/${P}/strategie/bibliotheek/${PAGINA}`, { sel: "ol.standbalk" });
  await pak("verslag-kop", `/merk/${P}/verslag`, { sel: "div", tekst: "Door Studio Kade" });
  await pak("verslag-cijfer", `/merk/${P}/verslag`, { sel: ".card", tekst: "Zichtbaarheid in AI-assistenten" });
  await pak("nieuw-formulier", "/merk/nieuw", { sel: ".card", tekst: "Start het onderzoek" }, {
    voor: async (page) => {
      await page.fill("input >> nth=0", "Vlijmhoek Installatietechniek");
      await page.fill("input >> nth=1", "vlijmhoek-installatie.nl");
      await page.locator("body").click({ position: { x: 5, y: 5 } });
    },
  });
  await pak("bedrijven", "/merk", { sel: "table", tekst: "Vlijmhoek" });
  await pak("onboarding-voortgang", `/merk/${P}/admin/onboarding`, { sel: "div.vlak", tekst: "Kern:" });
  await pak("onboarding-groei", `/merk/${P}/admin/onboarding`, { sel: "div", tekst: ["Waar wil je op groeien?", "Dit klopt"] }, {
    voor: async (page) => { await page.locator("nav >> text=Je aanbod en waar je op wilt groeien").first().click(); await page.waitForTimeout(800); },
  });

  // ── Stand 2: de pagina staat nog in het contentplan ────────────────────────────────────────────
  sql(STANDEN.plan);
  await pak("plan-december", `/merk/${P}/strategie/plan`, { sel: "section.card", tekst: "December 2026" });

  // ── Stand 3: de vraag aan het bedrijf staat open, via de link zonder account ───────────────────
  sql(STANDEN.vragen);
  await pak("vragenlink", "/vragen/videoDemoLinkVlijmhoekVloerverwarming01", { sel: "section", tekst: "Wat kost infrezen per vierkante meter" }, {
    breedte: 390, hoogte: 1600, mobiel: true,
  });
  await pak("standbalk-vragen", `/merk/${P}/strategie/bibliotheek/${PAGINA}`, { sel: "ol.standbalk" });
  await pak("aan-zet-vragen", `/merk/${P}/strategie/bibliotheek/${PAGINA}`, { sel: "section", tekst: ["Aan zet", "Nog 1 vraag"] });
  await pak("waarom", `/merk/${P}/strategie/bibliotheek/${PAGINA}`, { sel: "section, div", tekst: ["Waarom deze pagina", HELD] });
  await pak("vragenlink-kop", "/vragen/videoDemoLinkVlijmhoekVloerverwarming01", { sel: "main > div.flex.flex-col.gap-6 > div", tekst: "Vragen voor" }, { breedte: 390, hoogte: 1600, mobiel: true });

  // ── Stand 4: de tekst is geschreven en wacht op goedkeuring ────────────────────────────────────
  sql(STANDEN.live);
  sql(STANDEN.goedkeuren);
  await pak("standbalk-goedkeuren", `/merk/${P}/strategie/bibliotheek/${PAGINA}`, { sel: "ol.standbalk" });
  await pak("tekst", `/merk/${P}/strategie/bibliotheek/${PAGINA}`, { sel: "article.card", tekst: HELD });
  await pak("gele-zinnen", `/merk/${P}/strategie/bibliotheek/${PAGINA}`, { sel: "#gele-zinnen" });
  await pak("actiebalk", `/merk/${P}/strategie/bibliotheek/${PAGINA}`, { sel: "section.sticky", tekst: "Keur goed" });

  // ── Stand 5: goedgekeurd, klaar om op de site te zetten ───────────────────────────────────────
  sql(STANDEN.live);
  sql(STANDEN.plaatsen);
  await pak("plaatsen", `/merk/${P}/strategie/bibliotheek/${PAGINA}`, { sel: "section.card", tekst: "Plaats dit op je site" });
  await pak("adres-melden", `/merk/${P}/strategie/bibliotheek/${PAGINA}`, { sel: "section.card", tekst: "Adres van de pagina op je site" }, {
    voor: async (page) => { await page.fill("input[type=url], input[placeholder*='jouwsite']", "https://vlijmhoek-installatie.nl/kennisbank/vragen-vloerverwarming-warmtepomp"); },
  });

  // ── Stand 6: een nieuw bedrijf in onderzoek (de voortgang komt van een vaste stand) ────────────
  sql(STANDEN.live);
  sql(STANDEN.onderzoek);
  const stappen = [
    ["profile_light_scan", "Je website verkennen", "klaar", "118 pagina's gevonden"],
    ["profile_discover", "Je website uitlezen", "klaar", null],
    ["profile_research", "Je merk en je markt leren kennen", "klaar", null],
    ["profile_offering", "Je diensten en producten in kaart brengen", "klaar", "6 diensten"],
    ["profile_market", "Je concurrenten en marktbronnen uitzoeken", "bezig", null],
    ["technical_audit", "Technische controle uitvoeren", "wacht", null],
    ["propose_topics", "Onderwerpen voorstellen", "wacht", null],
    ["profile_llm_baseline", "Testen wat AI-assistenten al weten", "wacht", null],
    ["profile_synthesis", "Alles samenbrengen tot één dossier", "wacht", null],
  ].map(([job, label, state, result]) => ({ job, label, state, result }));
  await pak("onderzoek", `/merk/${ONDERZOEK}`, { sel: ".card", tekst: "Orbit leert je bedrijf kennen" }, {
    routes: {
      [`**/api/profiles/${ONDERZOEK}/research`]: (r) => r.fulfill({ status: 200, contentType: "application/json", body: "{}" }),
      [`**/api/profiles/${ONDERZOEK}/status*`]: (r) => r.fulfill({
        status: 200, contentType: "application/json",
        body: JSON.stringify({ status: "bezig", pendingJobs: 5, failedJobs: 0, retrying: false, attempts: 1, etaText: "nog ongeveer 6 minuten", steps: stappen }),
      }),
    },
    voor: async (page) => { await page.waitForTimeout(2500); },
  });
  sql(STANDEN.live);
  await browser.close();
}

main().catch((e) => { try { sql(STANDEN.live); } catch {} console.error(e); process.exit(1); });

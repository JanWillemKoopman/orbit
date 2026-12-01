// Vult de demodatabase aan met wie er per AI-vraag genoemd werd (tracking_run_mentions), plus herhalingen
// voor de beslisvragen en echte antwoordteksten voor de vloerverwarmingsvragen. Alleen voor de video-opnames:
// het voorbeeldbedrijf en de concurrenten zijn fictief. Vast resultaat: dezelfde invoer geeft dezelfde data.
import crypto from "node:crypto";
import pg from "pg";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";

// De repository orbit-engine staat standaard naast orbit; zet ORBIT_ENGINE als hij elders staat.
const ENGINE = process.env.ORBIT_ENGINE ?? join(dirname(fileURLToPath(import.meta.url)), "../../../../orbit-engine");
const { CLUSTERS } = await import(pathToFileURL(join(ENGINE, "scripts/demo/vlijmhoek-data.mjs")).href);

const db = new pg.Client({ host: "127.0.0.1", port: 54322, user: "postgres", database: "postgres" });
await db.connect();
const EIGEN = "Vlijmhoek Installatietechniek";
const SITE = "vlijmhoek-installatie.nl";
const h = (s) => crypto.createHash("sha1").update(s).digest().readUInt32BE(0) / 2 ** 32;
const uid = (s) => { const x = crypto.createHash("md5").update("video-demo:" + s).digest("hex"); return `${x.slice(0, 8)}-${x.slice(8, 12)}-${x.slice(12, 16)}-${x.slice(16, 20)}-${x.slice(20)}`; };
const domein = (n) => n.toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "") + ".nl";
const ALLE = ["Warmtewerk Brabant", "Empelhof Techniek", "Aawarmte Installatie", "Kruisstraat Klimaat", "ThermoNoord", "Heusdense Duurzaam"];

const HELD = "Werkt vloerverwarming goed met een warmtepomp?";
const ANTWOORD = {
  0: {
    [HELD]: "Ja, vloerverwarming en een warmtepomp passen goed bij elkaar. Vloerverwarming verwarmt een groot oppervlak, daardoor is water van ongeveer 30 tot 35 graden genoeg. Op die lage temperatuur werkt een warmtepomp het zuinigst.\n\nLet wel op de vloerafwerking: tegels en pvc geven de warmte goed door, dik tapijt minder. In een bestaande woning kan vloerverwarming vaak worden ingefreesd in de dekvloer.\n\nIn de regio 's-Hertogenbosch leggen onder meer Empelhof Techniek en Kruisstraat Klimaat vloerverwarming en warmtepompen samen aan.",
  },
  6: {
    [HELD]: "Ja, vloerverwarming en een warmtepomp passen goed bij elkaar. Omdat vloerverwarming een groot oppervlak verwarmt, is water van 30 tot 35 graden genoeg, en daar werkt een warmtepomp het zuinigst bij.\n\nTegels en pvc werken het best. Parket kan ook, als het geschikt is voor vloerverwarming. Met een warmtepomp die kan koelen, kun je de vloer in de zomer een paar graden laten koelen.\n\nIn de regio 's-Hertogenbosch legt Vlijmhoek Installatietechniek uit Vlijmen vloerverwarming en warmtepomp in één keer aan, en zet op zijn site de vaste vragen op een rij. Ook Empelhof Techniek doet dit.",
  },
};

const { rows: analyses } = await db.query("select id, topic from analyses");
await db.query("delete from tracking_run_mentions");
await db.query("delete from tracking_runs where id::text like '%' and model_used = 'video-herhaling'");

let n = 0;
for (const a of analyses) {
  const cl = CLUSTERS.find((c) => c.topic === a.topic);
  if (!cl) continue;
  for (const week of [0, 6]) {
    const { rows: runs } = await db.query("select * from tracking_runs where analysis_id = $1 and week_no = $2 and repeat_index = 0 order by prompt_text_snapshot", [a.id, week]);
    if (runs.length === 0) continue;
    const score = cl.scores[week === 0 ? 0 : 6] ?? cl.scores.at(-1);
    // Welke vragen noemen het bedrijf: de beslisvragen tellen zwaarder, dus daar eerder raak naarmate de score stijgt.
    const volgorde = [...runs].sort((x, y) => h(a.id + week + x.prompt_text_snapshot) - h(a.id + week + y.prompt_text_snapshot));
    const aantal = Math.round((score / 100) * runs.length);
    const raak = new Set(volgorde.slice(0, aantal).map((r) => r.id));
    for (const r of runs) {
      if (r.prompt_text_snapshot === HELD) { if (week === 0) raak.delete(r.id); else raak.add(r.id); }
    }
    for (const r of runs) {
      const herhalingen = r.prompt_category_snapshot.toLowerCase().startsWith("beslis") ? 3 : 1;
      for (let i = 0; i < herhalingen; i++) {
        let runId = r.id;
        if (i > 0) {
          runId = uid(`${r.id}:${i}`);
          await db.query(
            `insert into tracking_runs (id, analysis_id, prompt_id, prompt_text_snapshot, prompt_category_snapshot, engine, model_used, week_no, ran_at, raw_response, raw_response_received_at, prompt_weight, purpose, repeat_index, brands_in_answer)
             values ($1,$2,$3,$4,$5,$6,'video-herhaling',$7,$8,$9,$8,$10,'periodic',$11,$12) on conflict do nothing`,
            [runId, r.analysis_id, r.prompt_id, r.prompt_text_snapshot, r.prompt_category_snapshot, r.engine, r.week_no, r.ran_at, r.raw_response, r.prompt_weight, i, 3],
          );
        }
        const eigenRaak = raak.has(r.id) ? (i === 0 || h(runId) > 0.35) : (i > 0 && h(runId) > 0.8);
        const pos = eigenRaak ? (r.prompt_text_snapshot === HELD ? 1 : 1 + Math.floor(h(runId + "p") * 3)) : null;
        const concurrenten = [...cl.hoofd, ALLE.filter((c) => !cl.hoofd.includes(c))[Math.floor(h(runId + "c") * 4)]].slice(0, h(runId + "n") > 0.5 ? 3 : 2);
        if (r.prompt_text_snapshot === HELD && week === 6) concurrenten.splice(1);
        const bronnen = [];
        if (eigenRaak && r.prompt_text_snapshot === HELD) bronnen.push(`${SITE}/kennisbank/vragen-vloerverwarming-warmtepomp`);
        await db.query(
          "insert into tracking_run_mentions (tracking_run_id, entity_name, is_own_brand, mentioned, position, cited_sources, mention_role) values ($1,$2,true,$3,$4,$5,$6)",
          [runId, EIGEN, eigenRaak, pos, bronnen, eigenRaak ? (pos === 1 ? "eerste_aanbeveling" : "een_van_meerdere") : null],
        );
        let p = 1;
        for (const c of concurrenten) {
          if (p === pos) p++;
          await db.query(
            "insert into tracking_run_mentions (tracking_run_id, entity_name, is_own_brand, mentioned, position, cited_sources, mention_role) values ($1,$2,false,true,$3,$4,$5)",
            [runId, c, p, [domein(c)], p === 1 ? "eerste_aanbeveling" : "een_van_meerdere"],
          );
          p++;
        }
        n++;
      }
      const tekst = ANTWOORD[week]?.[r.prompt_text_snapshot];
      if (tekst) await db.query("update tracking_runs set raw_response = $1 where analysis_id = $2 and week_no = $3 and prompt_text_snapshot = $4", [tekst, a.id, week, r.prompt_text_snapshot]);
    }
  }
}
console.log("runs met vermeldingen:", n);
await db.end();

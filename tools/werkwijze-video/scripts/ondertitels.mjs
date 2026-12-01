// Maakt de Nederlandse ondertitels (SRT en WebVTT) uit dezelfde bronnen als de video: de tekst uit
// src/voiceover.json, de starttijden uit src/tijdlijn.json en de duur per zin uit src/vo-duur.json.
// Elke zin van de voice-over wordt op zijn punten gesplitst. Waar het ene stuk ophoudt en het volgende
// begint, haalt het script uit de pauzes in de opname zelf (ffmpeg silencedetect); de lengte van de tekst
// bepaalt alleen welke pauze bij welke grens hoort. Een regel is hooguit 42 tekens.
//
// Gebruik: node scripts/ondertitels.mjs [uitmap]   (standaard out/)
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HIER = dirname(dirname(fileURLToPath(import.meta.url)));
const lees = (p) => JSON.parse(readFileSync(join(HIER, p), "utf8"));
const { zinnen } = lees("src/voiceover.json");
const { start } = lees("src/tijdlijn.json");
const duur = lees("src/vo-duur.json");
const uit = process.argv[2] ?? join(HIER, "out");
mkdirSync(uit, { recursive: true });

function regels(tekst, max = 42) {
  const woorden = tekst.split(" ");
  const r = [""];
  for (const w of woorden) {
    const nu = r[r.length - 1];
    if ((nu + " " + w).trim().length > max) r.push(w);
    else r[r.length - 1] = (nu + " " + w).trim();
  }
  // Twee regels die ongeveer even lang zijn lezen rustiger dan een lange en een korte.
  if (r.length === 2 && tekst.length <= max * 2) {
    let beste = r;
    let verschil = Math.abs(r[0].length - r[1].length);
    for (let i = 1; i < woorden.length; i++) {
      const a = woorden.slice(0, i).join(" ");
      const b = woorden.slice(i).join(" ");
      if (a.length <= max && b.length <= max && Math.abs(a.length - b.length) < verschil) {
        beste = [a, b];
        verschil = Math.abs(a.length - b.length);
      }
    }
    return beste;
  }
  return r;
}

/** De pauzes in een opname: begin en eind van elke stilte, in seconden. */
function pauzes(id) {
  // silencedetect schrijft naar stderr.
  const log = spawnSync("ffmpeg", ["-hide_banner", "-i", join(HIER, `public/vo/${id}.wav`), "-af", "silencedetect=n=-38dB:d=0.16", "-f", "null", "-"], {
    encoding: "utf8",
  }).stderr;
  const uitLog = (re) => [...log.matchAll(re)].map((m) => Number(m[1]));
  return { starts: uitLog(/silence_start: ([\d.]+)/g), ends: uitLog(/silence_end: ([\d.]+)/g) };
}

const stukken = [];
for (const z of zinnen) {
  const delen = z.tekst.match(/[^.?!]+[.?!]+/g)?.map((s) => s.trim()) ?? [z.tekst];
  const totaal = delen.reduce((n, d) => n + d.length, 0);
  const grenzen = [0];
  if (delen.length > 1) {
    const { starts, ends } = pauzes(z.id);
    let geteld = 0;
    for (const d of delen.slice(0, -1)) {
      geteld += d.length;
      const schatting = (duur[z.id] * geteld) / totaal;
      // De pauze die het dichtst bij de schatting ligt; de nieuwe zin begint waar die stilte eindigt.
      let beste = schatting;
      let afstand = Infinity;
      ends.forEach((e, i) => {
        const midden = ((starts[i] ?? e) + e) / 2;
        if (Math.abs(midden - schatting) < afstand) { afstand = Math.abs(midden - schatting); beste = e; }
      });
      grenzen.push(afstand < 1.2 ? beste : schatting);
    }
  }
  grenzen.push(duur[z.id]);
  delen.forEach((d, i) => stukken.push({ van: start[z.id] + grenzen[i], tot: start[z.id] + grenzen[i + 1], regels: regels(d) }));
}
// Een ondertitel blijft staan tot vlak voor de volgende, maar nooit langer dan een halve seconde na de stem.
for (let i = 0; i < stukken.length; i++) {
  const volgende = stukken[i + 1]?.van ?? Infinity;
  stukken[i].tot = Math.min(stukken[i].tot + 0.5, volgende - 0.05);
}

const tijd = (s, scheiding) => {
  const ms = Math.round(s * 1000);
  const p = (n, l = 2) => String(n).padStart(l, "0");
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)}${scheiding}${p(ms % 1000, 3)}`;
};
const srt = stukken.map((s, i) => `${i + 1}\n${tijd(s.van, ",")} --> ${tijd(s.tot, ",")}\n${s.regels.join("\n")}\n`).join("\n");
const vtt = "WEBVTT\n\n" + stukken.map((s) => `${tijd(s.van, ".")} --> ${tijd(s.tot, ".")}\n${s.regels.join("\n")}\n`).join("\n");
writeFileSync(join(uit, "orbit-werkwijze.nl.srt"), srt);
writeFileSync(join(uit, "orbit-werkwijze.nl.vtt"), vtt);
console.log(`${stukken.length} ondertitels naar ${uit}`);

// Het inspreekklare script met tijdcodes, uit dezelfde bronnen (VOICEOVER.md in de map van het project).
const STAPNAAM = {
  0: "Opening",
  1: "1. Voeg je klant toe",
  2: "2. Bespreek wat je klant wil bereiken",
  3: "3. Meet hoe vaak AI je klant noemt",
  4: "4. Kies welke pagina's je gaat maken",
  6: "5 en 6. Orbit bereidt de pagina voor, je klant vult aan",
  7: "7 en 8. Orbit schrijft, jij kijkt na en publiceert",
  9: "9. Bekijk wat er na publicatie verandert",
  10: "10. Bespreek de maand met je klant",
};
const mmss = (s) => `${String(Math.floor(s / 60)).padStart(1, "0")}:${(s % 60).toFixed(1).padStart(4, "0")}`;
const woorden = zinnen.reduce((n, z) => n + z.tekst.split(/\s+/).length, 0);
const md = [
  "# Voice-over: Orbit, de werkwijze in één minuut",
  "",
  `Nederlands, ${woorden} woorden, gesproken in ${Object.values(duur).reduce((a, b) => a + b, 0).toFixed(1)} seconden. Spreek de kijker aan met je, rustig en zeker, als iemand van een bureau die een collega iets laat zien. De tijdcodes zijn het begin en eind van elke zin in de video.`,
  "",
  "Dit bestand wordt gemaakt door `node scripts/ondertitels.mjs`; pas de tekst aan in `src/voiceover.json` en de starttijden in `src/tijdlijn.json`.",
  "",
  "| Tijd | Stap | Tekst |",
  "|---|---|---|",
  ...zinnen.map((z) => `| ${mmss(start[z.id])} tot ${mmss(start[z.id] + duur[z.id])} | ${STAPNAAM[z.stap] ?? ""} | ${z.tekst} |`),
  "",
  "Uitspraakhulp voor de computerstem (alleen in de opname, niet in de ondertitels): " +
    Object.entries(JSON.parse(readFileSync(join(HIER, "src/voiceover.json"), "utf8")).uitspraak ?? {})
      .map(([w, k]) => `${w} als ${k}`)
      .join(", ") +
    ".",
  "",
].join("\n");
writeFileSync(join(HIER, "VOICEOVER.md"), md);
console.log("VOICEOVER.md bijgewerkt");

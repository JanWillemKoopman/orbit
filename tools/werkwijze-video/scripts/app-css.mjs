// Neemt de gecompileerde css en lettertypes over uit een build van ORBIT ENGINE (`next build`), zodat de
// onderdelen in de video precies zo zijn opgemaakt als in de app. Schrijft naar src/app-css.
//
// Gebruik: node scripts/app-css.mjs /pad/naar/orbit-engine
import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HIER = dirname(dirname(fileURLToPath(import.meta.url)));
const bron = process.argv[2];
if (!bron) throw new Error("Geef het pad naar orbit-engine mee (met een .next-map van `next build`).");
const cssMap = join(bron, ".next/static/css");
const mediaMap = join(bron, ".next/static/media");
const uit = join(HIER, "src/app-css");
rmSync(uit, { recursive: true, force: true });
mkdirSync(join(uit, "media"), { recursive: true });

let css = "";
for (const f of readdirSync(cssMap).filter((f) => f.endsWith(".css")).sort()) {
  css += `/* ${f} */\n` + readFileSync(join(cssMap, f), "utf8") + "\n";
}
const gebruikt = new Set();
css = css.replace(/url\(\/_next\/static\/media\/([^)]+)\)/g, (_, naam) => {
  gebruikt.add(naam);
  return `url(./media/${naam})`;
});
for (const naam of gebruikt) copyFileSync(join(mediaMap, naam), join(uit, "media", naam));
// De klassen die next/font op <html> zet, zodat de lettertypevariabelen bekend zijn.
const variabelen = [...new Set(css.match(/\.__variable_[a-z0-9]+/g) ?? [])].map((k) => k.slice(1));
writeFileSync(join(uit, "app.css"), css);
writeFileSync(join(uit, "html-klassen.json"), JSON.stringify(variabelen) + "\n");
console.log(`app.css (${Math.round(css.length / 1024)} kB), ${gebruikt.size} lettertypes, klassen: ${variabelen.join(" ")}`);

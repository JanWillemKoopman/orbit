// Rendert losse frames van de video als png, om de montage te controleren zonder de hele video te renderen.
// Gebruik: node scripts/stills.mjs 120 300 450 ...   (frames; zonder argumenten elke twee seconden)
// Schrijft naar out/frames/<frame>.png. Zet CHROME_PAD om een eigen Chromium te gebruiken.
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HIER = dirname(dirname(fileURLToPath(import.meta.url)));
const schaal = Number(process.env.SCHAAL ?? 1);
const frames = process.argv.slice(2).map(Number);
const serveUrl = await bundle({ entryPoint: join(HIER, "src/index.ts") });
const browserExecutable = process.env.CHROME_PAD ?? null;
const composition = await selectComposition({ serveUrl, id: "Werkwijze", browserExecutable });
const lijst = frames.length ? frames : Array.from({ length: Math.ceil(composition.durationInFrames / 60) }, (_, i) => i * 60);
mkdirSync(join(HIER, "out/frames"), { recursive: true });
for (const frame of lijst) {
  await renderStill({ composition, serveUrl, frame, output: join(HIER, `out/frames/${String(frame).padStart(4, "0")}.png`), scale: schaal, browserExecutable });
  process.stdout.write(`${frame} `);
}
console.log();

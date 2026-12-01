# Productvideo /werkwijze

Een video van 60 seconden (1920 × 1080, 30 fps) die de tien stappen van /werkwijze laat zien met de echte
onderdelen van ORBIT ENGINE: het formulier Nieuw bedrijf, het onderzoek, Klant onboarding, de tabel met
AI-vragen, het contentplan, de vragenlink zonder account, de tekst met een gele zin, de hermeting en het
maandverslag. Alles draait om één vraag van een klant van het voorbeeldbedrijf, "Werkt vloerverwarming
goed met een warmtepomp?", die je van de meting tot de hermeting ziet terugkomen.

Gebouwd met [Remotion](https://www.remotion.dev). Het project staat los van de website: eigen
`package.json`, eigen `node_modules`, en de tsconfig van de site slaat deze map over.

## Wat er in de map staat

| Pad | Wat |
|---|---|
| `src/Werkwijze.tsx` | De compositie: achtergrond, scènes, stappenbalk linksboven, stem en muziek |
| `src/scenes/` | Eén bestand per scène, met in de kop de tijd en de zin van de voice-over waar hij bij hoort |
| `src/onderdelen/` | De vastgelegde onderdelen van de app: HTML met de echte klassen en teksten |
| `src/app-css/` | De css en lettertypes van dezelfde build van de app |
| `src/voiceover.json` | De tekst van de voice-over, per zin |
| `src/tijdlijn.json` | Wanneer elke zin begint; `src/vo-duur.json` hoe lang hij duurt |
| `public/vo/`, `public/sfx/` | De opgenomen stem, de geluidseffecten en de muziekbedding |
| `VOICEOVER.md` | Het inspreekklare script met tijdcodes (gemaakt door `scripts/ondertitels.mjs`) |
| `ondertitels/` | De Nederlandse ondertitels als SRT en WebVTT |
| `scripts/` | Alles om de onderdelen, de stem, de geluiden en de ondertitels opnieuw te maken |
| `demo-stack/` | De lokale opzet met voorbeelddata om de onderdelen uit de app te halen |

De video zelf staat op de site als `public/video/werkwijze-demo.mp4`, met `werkwijze-demo-poster.webp` en
`werkwijze-demo.nl.vtt`, en wordt getoond door `components/werkwijze/WerkwijzeVideo.tsx`.

## Opnieuw renderen

Nodig: Node 22 en ffmpeg. Remotion downloadt zelf een Chromium; staat er al een, zet dan `CHROME_PAD`.

```bash
cd tools/werkwijze-video
npm ci
CHROME_PAD=/opt/pw-browsers/chromium_headless_shell npx remotion render src/index.ts Werkwijze out/orbit-werkwijze.mp4
```

Zonder eigen Chromium: laat `CHROME_PAD=...` weg. Rendertijd is ongeveer twee minuten op vier kernen.
Bekijken en bijstellen kan in de studio met `npm run studio`; losse frames met
`node scripts/stills.mjs 120 600 1500` (naar `out/frames`).

Daarna de versie voor de site, de poster en de ondertitels:

```bash
cd ../..   # naar de map van de website
ffmpeg -y -i tools/werkwijze-video/out/orbit-werkwijze.mp4 -c:v libx264 -preset slow -crf 19 -pix_fmt yuv420p \
  -color_range tv -profile:v high -level 4.1 -movflags +faststart -c:a aac -b:a 160k -ar 48000 public/video/werkwijze-demo.mp4
ffmpeg -y -ss 3.1 -i tools/werkwijze-video/out/orbit-werkwijze.mp4 -frames:v 1 -vf scale=1600:-1 -c:v libwebp -quality 85 \
  public/video/werkwijze-demo-poster.webp
node tools/werkwijze-video/scripts/ondertitels.mjs tools/werkwijze-video/ondertitels
cp tools/werkwijze-video/ondertitels/orbit-werkwijze.nl.vtt public/video/werkwijze-demo.nl.vtt
```

## De voice-over

Lokaal ingesproken met [Piper](https://github.com/OHF-Voice/piper1-gpl) en de Nederlandse stem
`nl_NL-ronnie-medium` (licentie CC0). Een andere tekst: pas `src/voiceover.json` aan en draai

```bash
pip install piper-tts   # eenmalig; de stem staat op huggingface.co/rhasspy/piper-voices (nl/nl_NL/ronnie/medium)
python scripts/voiceover.py --model /pad/naar/nl_NL-ronnie-medium.onnx
```

Dat schrijft `public/vo/*.wav` en `src/vo-duur.json`. Kijk daarna of de starttijden in `src/tijdlijn.json`
nog passen (een zin mag de volgende niet raken) en maak de ondertitels opnieuw. Piper klinkt elke keer iets
anders; draai het script dus alleen als de tekst verandert. Een opname door een echte stemacteur kan in
dezelfde bestanden (`public/vo/v01.wav` tot en met `v10.wav`, 48 kHz): zet daarna de duur in
`src/vo-duur.json` en schuif de starttijden waar nodig. Het script voor de opname staat in `VOICEOVER.md`.

## Geluid en muziek

`python scripts/geluid.py` maakt alle effecten (klik, toetsen, blip, pop, succes, whoosh, dreun, riser) en de
muziekbedding van 62 seconden in code, met numpy. Er zit geen opname of sample van iemand anders in.

## De onderdelen van de app opnieuw vastleggen

Nodig als een scherm in de app verandert. De onderdelen komen uit een lokaal draaiende ORBIT ENGINE met het
fictieve voorbeeldbedrijf Vlijmhoek Installatietechniek, nooit uit een echte installatie of van echte klanten.

1. **Database.** Een lege PostgreSQL 16 op poort 54322 met de rollen `anon`, `authenticated`,
   `service_role` (bypassrls) en `authenticator`, het schema `extensions` met pgcrypto en uuid-ossp, en dan
   `npx tsx demo-stack/migrate.mts` (vanuit de map van orbit-engine, voor `pg`). Dat zijn alle migraties
   met dezelfde stubs als de ketentest van orbit-engine.
2. **PostgREST** op poort 3001 (`db-anon-role = "anon"`, het JWT-geheim uit `node demo-stack/sleutels.mjs`)
   en `node demo-stack/gateway.mjs` op poort 54321 met `JWT_SECRET` in de omgeving. De gateway geeft
   `/rest/v1` door aan PostgREST en beantwoordt de inlogvragen voor het demo-account.
3. **Voorbeelddata.** Een bureau `Studio Kade` en een beheerder (de id's bovenin
   `orbit-engine/scripts/demo/vlijmhoek.mjs`), dan `node orbit-engine/scripts/demo/vlijmhoek.mjs | psql ...`,
   `node demo-stack/seed-mentions.mjs` (wie per AI-vraag genoemd werd) en `psql -f demo-stack/held.sql`
   (de pagina over vloerverwarming, de hermeting, de vragenlink).
4. **De app.** `next build` en `next start` in orbit-engine met `NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321`,
   de twee sleutels, `EMAILS_ENABLED=false` en `WEB_SEARCH_ENABLED=false`. Log in als het demo-account
   (wachtwoord in `demo-stack/gateway.mjs`) en bewaar de sessie met Playwright (`storageState`).
5. **Vastleggen.** `node scripts/onderdelen.mjs --sessie state.json` schrijft `src/onderdelen/*.json`, en
   `node scripts/app-css.mjs /pad/naar/orbit-engine` haalt de css van dezelfde build op.

Het voorbeeldbedrijf staat op `is_demo`, er draait geen werker en de OpenAI-sleutel van het bureau is
ongeldig: er wordt niets gemeten, geschreven of betaald. De cijfers in de video zijn nagespeeld; dat staat
in het slotbeeld en in de tekst boven de video op de site. Het effect na 14 en 28 dagen rekent de app zelf
uit (`lib/pipeline/impact-math.ts`); de voorbeelddata is zo gekozen dat de app daar zelf "gestegen" van maakt.

## Rechten

- Stem: Piper met `nl_NL-ronnie-medium`, CC0.
- Geluidseffecten en muziek: gemaakt door `scripts/geluid.py`, zonder materiaal van anderen.
- Lettertypes: Inter (SIL Open Font License) en Geist Mono (SIL Open Font License), zoals in de app.
- Remotion: gratis voor personen en bedrijven tot en met drie medewerkers; daarboven is een
  [bedrijfslicentie](https://www.remotion.pro/license) nodig om ermee te renderen.

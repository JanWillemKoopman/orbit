import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { easeInOut, easeOutExpo, easeOutQuad, getypt, meng, voortgang } from "../lib/anim";
import { Geluid, Typen } from "../lib/geluid";
import { Onderdeel } from "../lib/onderdeel";
import { Standbalk } from "../lib/standbalk";
import { Cursor, Plaats, Pop, Rimpel, zwevend } from "../lib/ui";

// Stap 7 en 8, 35,85 tot 44,6 s. De tekst verschijnt, met de gemiste vraag als kop en het antwoord van
// de klant erin. Eén garantie heeft geen bron: die wordt geel, de beheerder bevestigt hem, daarna gaat
// de tekst naar de site. Voice-over: "Orbit schrijft een tekst die precies die vraag beantwoordt. Een
// garantie zonder bron wordt geel, tot jij hem bevestigt."
// Lokale frames: "beantwoordt" valt op 81, "Een garantie" op 123, "geel" op 167, "bevestigt" op 202.
const VRAAG = "Werkt vloerverwarming goed met een warmtepomp?";
const GEEL = "Op het infreeswerk geven we tien jaar garantie.";
const KLOPT = 198;
const ADRES = "https://vlijmhoek-installatie.nl/kennisbank/vragen-vloerverwarming-warmtepomp";
const CONTROLEER = 252;

export function Schrijven() {
  const frame = useCurrentFrame();
  const binnen = voortgang(frame, 0, 16);

  // Stappenbalk: van Schrijven naar Goedkeuren.
  const nu = frame < 40 ? 1 : 2;
  const lijn = nu === 1 ? voortgang(frame, 2, 18) : voortgang(frame, 40, 56);

  // De tekst bouwt zich op, blok voor blok.
  const blokken = Array.from({ length: 11 }, (_, i) => {
    const t = voortgang(frame, 10 + i * 6, 24 + i * 6);
    return `& .prose > *:nth-child(${i + 1}) { opacity: ${t}; transform: translateY(${(1 - t) * 10}px); }`;
  }).join("\n");
  const kop = voortgang(frame, 66, 86, easeOutQuad);
  const bedrag = voortgang(frame, 98, 114, easeOutQuad);
  const geel = voortgang(frame, 122, 132) * (1 - voortgang(frame, KLOPT + 4, KLOPT + 16, easeOutQuad));
  // De camera schuift mee naar de alinea met het bedrag en de garantie.
  const scroll = voortgang(frame, 88, 124, easeInOut);
  const tekstY = meng(700, 470, scroll);

  // Het blok Loop deze zinnen na, met de knoppen.
  const zinnenIn = voortgang(frame, 134, 156, easeOutExpo);
  const gekozen = frame >= KLOPT + 2;

  // Cursor naar Klopt.
  const cursorT = voortgang(frame, 160, KLOPT - 2, easeOutExpo);
  const klopt = { x: 420, y: 936 };
  const druk = voortgang(frame, KLOPT, KLOPT + 3) * (1 - voortgang(frame, KLOPT + 4, KLOPT + 9));

  // Daarna: goedgekeurd, op de site zetten en het adres melden.
  const naarSite = voortgang(frame, 216, 228, easeInOut);
  const siteIn = voortgang(frame, 221, 236, easeOutExpo);
  const adres = getypt(ADRES, frame, 234, 5);
  const druk2 = voortgang(frame, CONTROLEER, CONTROLEER + 3) * (1 - voortgang(frame, CONTROLEER + 4, CONTROLEER + 9));
  const uit = voortgang(frame, 256, 266, easeOutQuad);

  return (
    <AbsoluteFill style={{ opacity: binnen * (1 - uit) }}>
      <div style={{ opacity: 1 - naarSite }}>
        <Plaats x={960} y={tekstY} schaal={1.5} extra={`translateY(${(1 - binnen) * 20}px)`}>
          <div style={{ ...zwevend }}>
            <Onderdeel
              naam="tekst"
              id="tekst"
              breedte={880}
              vervang={[
                [`>${VRAAG}</h2>`, `><span class="kop-vraag">${VRAAG}</span></h2>`],
                ["tussen de € 40 en € 50", '<span class="bedrag">tussen de € 40 en € 50</span>'],
              ]}
              css={`
                ${blokken}
                & .kop-vraag { background: linear-gradient(rgba(188,255,47,0.22), rgba(188,255,47,0.22)) no-repeat 0 100% / ${kop * 100}% 40%; }
                & .bedrag { background: linear-gradient(var(--accent), var(--accent)) no-repeat 0 100% / ${bedrag * 100}% 2px; color: var(--text-primary); }
                & .tekst-punt {
                  background-color: color-mix(in srgb, var(--intent-warning-surface) ${geel * 100}%, transparent) !important;
                  text-decoration-color: color-mix(in srgb, var(--intent-warning-solid) ${geel * 100}%, transparent) !important;
                  outline: ${geel > 0.5 && frame < KLOPT ? "1px solid var(--intent-warning-solid)" : "none"}; outline-offset: 1px;
                }
              `}
            />
          </div>
        </Plaats>

        {/* De stappenbalk staat boven de tekst, op een eigen vlak zodat hij niet in de tekst loopt */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 372, background: "linear-gradient(#08090a 84%, rgba(8,9,10,0))" }} />
        <Plaats x={960} y={300} schaal={1.32} opacity={binnen}>
          <Standbalk nu={nu} lijn={lijn} id="schrijven" breedte={1000} />
        </Plaats>

        {frame >= 132 && (
          <Plaats x={960} y={850} schaal={1.5} opacity={zinnenIn} extra={`translateY(${(1 - zinnenIn) * 40}px)`}>
            <div style={{ ...zwevend }}>
              <Onderdeel
                naam="gele-zinnen"
                id="geel"
                breedte={900}
                vervang={gekozen ? [['class="tekst-punt-link"', 'class="tekst-punt-link" data-gekozen=""']] : []}
                css={`
                  & .btn-outline:first-child { transform: scale(${1 - druk * 0.05}); ${gekozen ? "border-color: #27a644; color: var(--text-primary);" : ""} }
                `}
              />
            </div>
          </Plaats>
        )}
        {frame >= 158 && frame < KLOPT + 16 && (
          <Cursor x={meng(1200, klopt.x, cursorT)} y={meng(1040, klopt.y, cursorT)} zichtbaar={voortgang(frame, 158, 166) * (1 - voortgang(frame, KLOPT + 8, KLOPT + 16))} druk={druk} />
        )}
        <Rimpel x={klopt.x} y={klopt.y} frame={frame} op={KLOPT} />
        <Pop x={klopt.x + 390} y={klopt.y - 26} tekst="Klopt" frame={frame} op={KLOPT + 2} />
      </div>

      {/* Goedgekeurd: het adres van de pagina melden, Orbit controleert of hij live staat */}
      {frame >= 220 && (
        <Plaats x={960} y={640} schaal={2.05} opacity={siteIn} extra={`translateY(${(1 - siteIn) * 30}px)`}>
          <div style={{ ...zwevend }}>
            <Onderdeel
              naam="adres-melden"
              id="adres"
              breedte={420}
              vervang={[[`value="${ADRES}"`, `value="${adres}"`]]}
              css={`& .btn-primary { transform: scale(${1 - druk2 * 0.05}); }`}
            />
          </div>
        </Plaats>
      )}
      <Rimpel x={744} y={836} frame={frame} op={CONTROLEER} />

      <Geluid naam="blip" op={4} volume={0.18} />
      <Geluid naam="blip" op={42} volume={0.2} />
      <Typen van={12} tot={78} elke={4} volume={0.1} />
      <Geluid naam="blip" op={70} volume={0.2} />
      <Geluid naam="whoosh-kort" op={90} volume={0.16} />
      <Geluid naam="pop" op={122} volume={0.34} />
      <Geluid naam="whoosh-kort" op={134} volume={0.2} />
      <Geluid naam="klik" op={KLOPT} volume={0.45} />
      <Geluid naam="succes" op={KLOPT + 3} volume={0.3} />
      <Geluid naam="whoosh" op={220} volume={0.22} />
      <Typen van={232} tot={248} elke={2} volume={0.12} />
      <Geluid naam="klik" op={CONTROLEER} volume={0.4} />
    </AbsoluteFill>
  );
}

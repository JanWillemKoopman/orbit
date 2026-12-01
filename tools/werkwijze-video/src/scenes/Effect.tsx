import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { easeInOut, easeOutExpo, easeOutQuad, meng, voortgang } from "../lib/anim";
import { Geluid } from "../lib/geluid";
import { Onderdeel } from "../lib/onderdeel";
import { Standbalk } from "../lib/standbalk";
import { Plaats, zwevend } from "../lib/ui";

// Stap 9, 44,6 tot 51,9 s. De hermeting na 14 en 28 dagen, en dezelfde vraag als in de nulmeting: nu
// noemt ChatGPT het bedrijf wel, met de eigen pagina als bron. Dit deel krijgt rust.
// Voice-over: "Twee en vier weken na publicatie meet Orbit opnieuw. Deze keer noemt ChatGPT je klant wel."
// Lokale frames: "twee" valt op 5, "vier weken" op 30, "Deze keer" op 122, "noemt" op 143, "wel" op 194.
const VRAAG = "Werkt vloerverwarming goed met een warmtepomp?";
const FLIP = 146;

export function Effect() {
  const frame = useCurrentFrame();
  const binnen = voortgang(frame, 0, 18);

  const nu = frame < 16 ? 3 : frame < 36 ? 4 : 5;
  const lijn = nu === 3 ? voortgang(frame, 2, 14) : nu === 4 ? voortgang(frame, 16, 30) : voortgang(frame, 36, 50);

  const golf1 = voortgang(frame, 6, 22);
  const golf2 = voortgang(frame, 30, 46);
  const cijfer1 = voortgang(frame, 52, 70, easeOutQuad);
  const cijfer2 = voortgang(frame, 64, 82, easeOutQuad);
  const rust = voortgang(frame, 20, 116, easeOutQuad);

  const wissel = voortgang(frame, 112, 134, easeInOut);
  const heldIn = voortgang(frame, 118, 140, easeOutExpo);
  const flip = voortgang(frame, FLIP, FLIP + 10, easeOutExpo);
  const bron = voortgang(frame, 176, 196, easeOutQuad);
  const uit = voortgang(frame, 210, 222, easeOutQuad);

  return (
    <AbsoluteFill style={{ opacity: binnen * (1 - uit) }}>
      <div style={{ opacity: 1 - wissel }}>
        <Plaats x={960} y={300} schaal={1.32} opacity={1 - voortgang(frame, 50, 64, easeOutQuad)}>
          <Standbalk nu={nu} lijn={lijn} id="effect" breedte={1000} />
        </Plaats>
        <Plaats x={960} y={meng(700, 640, voortgang(frame, 48, 70, easeInOut))} schaal={1.62 + rust * 0.04} extra={`translateY(${(1 - binnen) * 20 - wissel * 40}px)`}>
          <div style={{ ...zwevend }}>
            <Onderdeel
              naam="effect"
              id="effect"
              breedte={940}
              vervang={[
                ["vóór publicatie 0, nu 3.", 'vóór publicatie <span class="getal g1">0, nu 3</span>.'],
                ["vóór publicatie 0, nu 4.", 'vóór publicatie <span class="getal g2">0, nu 4</span>.'],
              ]}
              css={`
                & ol > li:nth-child(1) { opacity: ${golf1}; transform: translateY(${(1 - golf1) * 14}px); }
                & ol > li:nth-child(2) { opacity: ${golf2}; transform: translateY(${(1 - golf2) * 14}px); }
                & ol > li:nth-child(1) .chip { transform: scale(${0.8 + 0.2 * voortgang(frame, 14, 24, easeOutExpo)}); }
                & ol > li:nth-child(2) .chip { transform: scale(${0.8 + 0.2 * voortgang(frame, 38, 48, easeOutExpo)}); }
                & .getal { color: var(--text-primary); padding-bottom: 1px; background: linear-gradient(var(--accent), var(--accent)) no-repeat 0 100% / 0% 2px; }
                & .g1 { background-size: ${cijfer1 * 100}% 2px; }
                & .g2 { background-size: ${cijfer2 * 100}% 2px; }
                & a.link { display: none; }
              `}
            />
          </div>
        </Plaats>
      </div>

      {/* Dezelfde vraag als in de nulmeting, nu gemeten na publicatie */}
      {frame >= 112 && (
        <Plaats x={960} y={meng(700, 640, heldIn)} schaal={1.82 + voortgang(frame, 140, 222, easeOutQuad) * 0.04} opacity={heldIn}>
          <div className="onderdeel card" style={{ ...zwevend, padding: "8px 22px" }}>
            <Onderdeel
              naam="vragen-actueel"
              id="held-na"
              breedte={920}
              vervang={[
                ...(frame < FLIP
                  ? ([[`chip chip-success">genoemd</span><span class="min-w-0 flex-1">${VRAAG}`, `chip chip-neutral">gemist</span><span class="min-w-0 flex-1">${VRAAG}`]] as [string, string][])
                  : []),
                ["Bronnen: vlijmhoek-installatie.nl/kennisbank/vragen-vloerverwarming-warmtepomp", 'Bronnen: <span class="eigen-bron">vlijmhoek-installatie.nl/kennisbank/vragen-vloerverwarming-warmtepomp</span>'],
              ]}
              css={`
                & thead { display: none; }
                & tbody > tr:not(:has(details[open])) { display: none; }
                & td:nth-child(4), & th:nth-child(4) { display: none; }
                & tbody > tr { box-shadow: inset 2px 0 0 rgba(39,166,68,${flip}); }
                & summary .chip { transform: scale(${frame >= FLIP ? 1 + 0.3 * (1 - flip) : 1}); }
                & details[open] > div > p:nth-child(2) { display: -webkit-box; -webkit-line-clamp: 5; -webkit-box-orient: vertical; overflow: hidden; }
                & .eigen-bron { color: var(--text-primary); background: linear-gradient(var(--accent), var(--accent)) no-repeat 0 100% / ${bron * 100}% 2px; padding-bottom: 1px; }
              `}
            />
          </div>
        </Plaats>
      )}

      <Geluid naam="blip" op={4} volume={0.18} />
      <Geluid naam="blip" op={18} volume={0.18} />
      <Geluid naam="blip" op={38} volume={0.2} />
      <Geluid naam="pop" op={14} volume={0.26} />
      <Geluid naam="pop" op={38} volume={0.26} />
      <Geluid naam="whoosh" op={112} volume={0.2} />
      <Geluid naam="pop" op={FLIP} volume={0.4} />
      <Geluid naam="succes" op={FLIP + 2} volume={0.32} />
    </AbsoluteFill>
  );
}

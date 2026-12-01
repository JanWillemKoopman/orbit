import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { easeInOut, easeOutExpo, easeOutQuad, meng, telOp, voortgang } from "../lib/anim";
import { Geluid } from "../lib/geluid";
import { Onderdeel } from "../lib/onderdeel";
import { Plaats, zwevend } from "../lib/ui";

// Stap 3, 14,75 tot 26,75 s (de meting en de gemiste vraag).
// "Per onderwerp stelt Orbit dertig vragen die klanten echt stellen. Elk cijfer krijgt een marge."
// "Bij deze vraag noemt ChatGPT twee concurrenten. Je klant niet."
// Lokale frames: 0 = 14,75 s. "30 vragen" valt op 50, "marge" op 169, "Bij deze vraag" op 201,
// "twee concurrenten" op 271, "Je klant niet" op 323.
const HELD_ANTWOORD = "Ook genoemd: Empelhof Techniek, Kruisstraat Klimaat.";

export function Meten() {
  const frame = useCurrentFrame();

  // ── De tabel met AI-vragen van de nulmeting ─────────────────────────────────────────────────
  const tabelIn = voortgang(frame, 0, 16);
  const rijen = Array.from({ length: 12 }, (_, i) => {
    const t = voortgang(frame, 6 + i * 3.5, 20 + i * 3.5);
    return `& tbody > tr:nth-child(${i + 1}) { opacity: ${t}; transform: translateY(${(1 - t) * 14}px); }`;
  }).join("\n");
  // Een band die langs de vragen loopt: Orbit stelt ze een voor een.
  const scan = voortgang(frame, 20, 92, easeInOut);
  const dimVoorCijfer = voortgang(frame, 112, 128, easeOutQuad) * (1 - voortgang(frame, 196, 212, easeOutQuad));
  const naarHeld = voortgang(frame, 200, 232, easeInOut);
  const tabelSchaal = meng(1.32, 1.32, 0) + naarHeld * 0.5 + voortgang(frame, 40, 110, easeOutQuad) * 0.03;
  const tabelOp = tabelIn * (1 - dimVoorCijfer * 0.78) * (1 - voortgang(frame, 200, 218, easeOutQuad));

  // ── Het cijfer met de marge ──────────────────────────────────────────────────────────────────
  const cijferIn = voortgang(frame, 114, 136);
  const cijferUit = voortgang(frame, 182, 194, easeOutQuad);
  const pct = telOp(frame, 118, 150, 43);
  const marge = voortgang(frame, 160, 178, easeOutQuad);

  // ── De vraag die gemist werd, uitgelicht ──────────────────────────────────────────────────────
  const heldIn = voortgang(frame, 206, 236, easeOutExpo);
  const heldSchaal = meng(1.32, 1.82, heldIn) + voortgang(frame, 236, 340, easeOutQuad) * 0.05;
  const heldY = meng(930, 610, heldIn);
  const detail = voortgang(frame, 236, 262);
  const namen = voortgang(frame, 268, 292, easeOutQuad);
  const gemist = voortgang(frame, 318, 330) * (1 - voortgang(frame, 344, 358, easeOutQuad));
  const heldUit = voortgang(frame, 352, 368, easeOutQuad);

  return (
    <AbsoluteFill>
      {/* De nulmeting: twaalf vragen van dit cluster, met per vraag of het bedrijf genoemd werd */}
      <Plaats x={960} y={650} schaal={tabelSchaal} opacity={tabelOp} extra={`translateY(${naarHeld * 90}px)`}>
        <div className="onderdeel card" style={{ ...zwevend, padding: "6px 22px 10px", position: "relative", overflow: "hidden" }}>
          <Onderdeel
            naam="vragen-nul"
            id="tabel"
            css={`
              & thead { opacity: ${voortgang(frame, 2, 14)}; }
              & thead tr { position: static !important; }
              ${rijen}
              & details[open] > div { display: none; }
            `}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: `${meng(6, 94, scan)}%`,
              height: 40,
              background: "linear-gradient(180deg, transparent, rgba(188,255,47,0.07), transparent)",
              borderTop: "1px solid rgba(188,255,47,0.18)",
              opacity: voortgang(frame, 20, 28) * (1 - voortgang(frame, 86, 96)),
            }}
          />
        </div>
      </Plaats>

      {/* Zichtbaarheid over alle clusters: het cijfer met zijn marge */}
      {frame < 214 && (
        <Plaats x={960} y={640} schaal={1.6} opacity={cijferIn * (1 - cijferUit)} extra={`translateY(${(1 - cijferIn) * 26 - cijferUit * 20}px)`}>
          <div style={{ ...zwevend }}>
            <Onderdeel
              naam="cijfer-alle"
              id="cijfer"
              breedte={880}
              vervang={[['class="data-card-waarde">43%', `class="data-card-waarde">${pct}%`]]}
              css={`
                & .data-card-waarde > span {
                  color: ${marge > 0 ? "var(--text-primary)" : "inherit"};
                  background: linear-gradient(var(--accent), var(--accent)) no-repeat 0 100% / ${marge * 100}% 2px;
                  padding-bottom: 2px;
                }
              `}
            />
          </div>
        </Plaats>
      )}

      {/* Dezelfde rij, uit de tabel getild: de vraag, het label "gemist" en wie ChatGPT wel noemde */}
      {frame >= 204 && (
        <Plaats x={960} y={heldY} schaal={heldSchaal} opacity={voortgang(frame, 204, 214) * (1 - heldUit)}>
          <div className="onderdeel card" style={{ ...zwevend, padding: "8px 22px" }}>
            <Onderdeel
              naam="vragen-nul"
              id="held"
              breedte={920}
              vervang={[[HELD_ANTWOORD, 'Ook genoemd: <span class="namen">Empelhof Techniek, Kruisstraat Klimaat</span>.']]}
              css={`
                & thead { display: none; }
                & tbody > tr:not(:has(details[open])) { display: none; }
                & td:nth-child(4), & th:nth-child(4) { display: none; }
                & tbody > tr { box-shadow: inset 2px 0 0 rgba(188,255,47,${heldIn}); }
                & details[open] > div { opacity: ${detail}; transform: translateY(${(1 - detail) * 10}px); max-height: ${detail * 400}px; overflow: hidden; }
                & details[open] > div > p:nth-child(2) { display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden; }
                & .namen { color: var(--text-primary); background: linear-gradient(var(--accent), var(--accent)) no-repeat 0 100% / ${namen * 100}% 2px; padding-bottom: 2px; }
                & .chip-neutral { transform: scale(${1 + gemist * 0.25}); box-shadow: 0 0 0 ${gemist * 4}px rgba(188,255,47,${0.35 * gemist}); color: ${gemist > 0.2 ? "var(--text-primary)" : "inherit"}; }
              `}
            />
          </div>
        </Plaats>
      )}

      {[0, 2, 4, 6, 8, 10].map((i) => (
        <Geluid key={i} naam="toets2" op={8 + i * 3.5} volume={0.14} />
      ))}
      <Geluid naam="whoosh-kort" op={112} volume={0.22} />
      <Geluid naam="blip" op={150} volume={0.2} />
      <Geluid naam="pop" op={162} volume={0.28} />
      <Geluid naam="whoosh" op={202} volume={0.26} />
      <Geluid naam="blip" op={270} volume={0.22} />
      <Geluid naam="pop" op={318} volume={0.38} />
    </AbsoluteFill>
  );
}

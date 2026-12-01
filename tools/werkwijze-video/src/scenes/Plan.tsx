import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { easeInOut, easeOutExpo, easeOutQuad, meng, voortgang } from "../lib/anim";
import { Geluid } from "../lib/geluid";
import { Onderdeel } from "../lib/onderdeel";
import { Standbalk } from "../lib/standbalk";
import { KLEUR, Plaats, SANS, zwevend } from "../lib/ui";

// Stap 4 en 5, 26,75 tot 31,3 s. De gemiste vraag vliegt het contentplan in en wordt een pagina; die
// pagina draagt de vraag mee als reden. Voice-over: "Die gemiste vraag zet je in het contentplan."
// Lokale frames: "contentplan" valt op 60.
const VRAAG = "Werkt vloerverwarming goed met een warmtepomp?";
const LANDT = 40;

export function Plan() {
  const frame = useCurrentFrame();

  // De vraag als pil, van de plek in de tabel naar de eerste rij van december.
  const vlucht = voortgang(frame, 2, LANDT, easeInOut);
  const pilX = meng(700, 650, vlucht);
  const pilY = meng(486, 452, vlucht);
  const pilSchaal = meng(1, 0.86, vlucht);
  const pilOp = voortgang(frame, 0, 6) * (1 - voortgang(frame, LANDT - 2, LANDT + 8, easeOutQuad));

  const planIn = voortgang(frame, 4, 24);
  const rijIn = voortgang(frame, LANDT, LANDT + 12, easeOutExpo);
  const flits = voortgang(frame, LANDT, LANDT + 6) * (1 - voortgang(frame, LANDT + 18, LANDT + 46, easeOutQuad));
  const overige = Array.from({ length: 5 }, (_, i) => {
    const t = voortgang(frame, 10 + i * 4, 22 + i * 4);
    return `& ul > li:nth-child(${i + 2}) { opacity: ${t}; transform: translateY(${(1 - t) * 10}px); }`;
  }).join("\n");

  // Daarna de pagina zelf: hij staat bij Vragen, met de reden waarom hij er is.
  const naarPagina = voortgang(frame, 84, 104, easeInOut);
  const paginaIn = voortgang(frame, 92, 112);
  const reden = voortgang(frame, 106, 124, easeOutQuad);
  const uit = voortgang(frame, 134, 146, easeOutQuad);

  return (
    <AbsoluteFill style={{ opacity: 1 - uit }}>
      <Plaats x={960} y={640} schaal={1.85 + naarPagina * 0.35} opacity={planIn * (1 - naarPagina)} extra={`translateY(${(1 - planIn) * 20 + naarPagina * 60}px)`}>
        <div style={{ ...zwevend }}>
          <Onderdeel
            naam="plan-december"
            id="plan"
            css={`
              ${overige}
              & ul > li:nth-child(1) { opacity: ${rijIn}; transform: translateX(${(1 - rijIn) * -16}px);
                background: rgba(188,255,47,${0.12 * flits}); box-shadow: inset 2px 0 0 rgba(188,255,47,${Math.max(flits, rijIn * 0.6)}); }
            `}
          />
        </div>
      </Plaats>

      {frame < LANDT + 10 && (
        <div
          style={{
            position: "absolute",
            left: pilX,
            top: pilY,
            transform: `translate(-50%, -50%) scale(${pilSchaal})`,
            opacity: pilOp,
            display: "flex",
            alignItems: "center",
            gap: 16,
            padding: "14px 26px",
            borderRadius: 9999,
            background: "#141516",
            border: "1px solid rgba(188,255,47,0.35)",
            boxShadow: "0 7px 32px rgba(0,0,0,.45), 0 0 40px rgba(188,255,47,0.08)",
            fontFamily: SANS,
            fontSize: 30,
            fontWeight: 510,
            letterSpacing: "-0.012em",
            color: KLEUR.tekst,
            whiteSpace: "nowrap",
          }}
        >
          <span className="onderdeel">
            <span className="chip chip-neutral" style={{ transform: "scale(1.7)", transformOrigin: "left center", display: "inline-flex", marginRight: 34 }}>
              gemist
            </span>
          </span>
          {VRAAG}
        </div>
      )}

      {frame >= 88 && (
        <>
          <Plaats x={960} y={360} schaal={1.5} opacity={paginaIn} extra={`translateY(${(1 - paginaIn) * 14}px)`}>
            <Standbalk nu={0} id="vragen" breedte={820} />
          </Plaats>
          <Plaats x={960} y={640} schaal={1.78} opacity={paginaIn} extra={`translateY(${(1 - paginaIn) * 22}px)`}>
            <div className="onderdeel card" style={{ ...zwevend, padding: "4px 26px 22px" }}>
              <Onderdeel
                naam="waarom"
                id="waarom"
                breedte={820}
                vervang={[[`"${VRAAG}"`, `<span class="vraag">"${VRAAG}"</span>`]]}
                css={`
                  & section { border-top: 0 !important; padding-top: 18px !important; }
                  & .vraag { color: var(--text-primary); background: linear-gradient(var(--accent), var(--accent)) no-repeat 0 100% / ${reden * 100}% 2px; padding-bottom: 1px; }
                `}
              />
            </div>
          </Plaats>
        </>
      )}

      <Geluid naam="whoosh-kort" op={2} volume={0.26} />
      <Geluid naam="blip" op={LANDT} volume={0.3} />
      <Geluid naam="whoosh" op={86} volume={0.22} />
      <Geluid naam="blip" op={108} volume={0.2} />
    </AbsoluteFill>
  );
}

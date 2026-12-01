import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { easeInOut, easeOutExpo, easeOutQuad, telOp, voortgang } from "../lib/anim";
import { Geluid } from "../lib/geluid";
import { Onderdeel } from "../lib/onderdeel";
import { KLEUR, OrbitMerk, Plaats, SANS, zwevend } from "../lib/ui";

// Stap 10 en het slot, 51,9 tot 60 s. Het maandverslag met de naam van het bureau, dan de maand die
// zich herhaalt (meten, plannen, schrijven, publiceren, hermeten), dan Orbit en wat het een bureau geeft.
// Voice-over: "Elke maand een verslag met jouw bureaunaam. Zo wordt AI-zichtbaarheid een vaste dienst."
// Lokale frames: "bureaunaam" valt op 55, "Zo wordt" op 87, "dienst" op 150.
const USPS = ["Een meting met marge", "Geen verzonnen feiten", "Effect na 14 en 28 dagen", "Jouw naam, jouw marge"];

export function Verslag() {
  const frame = useCurrentFrame();
  const binnen = voortgang(frame, 0, 18);

  const pct = telOp(frame, 14, 44, 48);
  const naam = voortgang(frame, 50, 68, easeOutQuad);
  const naarMaand = voortgang(frame, 80, 98, easeInOut);
  const maandIn = voortgang(frame, 88, 108, easeOutExpo);
  // De vijf stappen van de maand lichten een voor een op, als een rondgang.
  const actief = (i: number) => voortgang(frame, 104 + i * 7, 112 + i * 7) * (1 - voortgang(frame, 144, 156, easeOutQuad) * (i < 4 ? 1 : 0));
  const stappenCss = Array.from({ length: 5 }, (_, i) => {
    const a = actief(i);
    return `& ol > li:nth-child(${i + 1}) { box-shadow: inset 0 0 0 1px rgba(188,255,47,${0.55 * a}), 0 0 ${24 * a}px rgba(188,255,47,${0.12 * a}); transform: translateY(${-4 * a}px); }`;
  }).join("\n");

  const slot = voortgang(frame, 152, 170, easeInOut);
  const logo = voortgang(frame, 158, 182, easeOutExpo);
  const zin = voortgang(frame, 168, 188);
  const usp = (i: number) => voortgang(frame, 178 + i * 5, 194 + i * 5);
  const knop = voortgang(frame, 198, 214);

  return (
    <AbsoluteFill style={{ opacity: binnen }}>
      <div style={{ opacity: 1 - naarMaand }}>
        <Plaats x={960} y={390} schaal={2.6} extra={`translateY(${(1 - binnen) * 10 - naarMaand * 20}px)`}>
          <Onderdeel
            naam="verslag-kop"
            id="verslag-kop"
            breedte={400}
            vervang={[["Door Studio Kade, met Orbit.", 'Door <span class="bureau">Studio Kade</span>, met Orbit.']]}
            css={`
              & h1 { color: var(--text-primary); }
              & .bureau { color: var(--text-primary); background: linear-gradient(var(--accent), var(--accent)) no-repeat 0 100% / ${naam * 100}% 2px; padding-bottom: 1px; }
            `}
          />
        </Plaats>
        <Plaats x={960} y={740} schaal={1.5} extra={`translateY(${(1 - binnen) * 24 - naarMaand * 30}px)`}>
          <div style={{ ...zwevend }}>
            <Onderdeel naam="verslag-cijfer" id="verslag-cijfer" breedte={900} vervang={[["48<!-- -->%", `${pct}<!-- -->%`]]} />
          </div>
        </Plaats>
      </div>

      <div style={{ opacity: maandIn * (1 - slot) }}>
        <Plaats x={960} y={650} schaal={1.62} extra={`translateY(${(1 - maandIn) * 30 - slot * 30}px)`}>
          <div style={{ ...zwevend }}>
            <Onderdeel naam="deze-maand" id="maand" breedte={1040} css={stappenCss} />
          </div>
        </Plaats>
      </div>

      {/* Slotbeeld: Orbit, de belofte en vier redenen voor een bureau */}
      {frame >= 150 && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", fontFamily: SANS, opacity: slot }}>
          <div style={{ display: "flex", alignItems: "center", gap: 26, marginTop: -150, opacity: logo, transform: `translateY(${(1 - logo) * 16}px)` }}>
            <div style={{ color: KLEUR.tekst, filter: "drop-shadow(0 0 28px rgba(188,255,47,0.22))" }}>
              <OrbitMerk maat={104} draai={(1 - logo) * 30} />
            </div>
            <span style={{ fontSize: 112, fontWeight: 590, letterSpacing: "-0.04em", color: KLEUR.tekst }}>Orbit</span>
          </div>
          <div style={{ marginTop: 28, fontSize: 46, fontWeight: 510, letterSpacing: "-0.018em", color: KLEUR.tekst2, opacity: zin, transform: `translateY(${(1 - zin) * 10}px)` }}>
            AI-zichtbaarheid als vaste dienst voor je klanten
          </div>
          <div style={{ display: "flex", gap: 16, marginTop: 56 }}>
            {USPS.map((u, i) => (
              <div
                key={u}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  height: 66,
                  padding: "0 28px",
                  borderRadius: 9999,
                  background: "rgba(255,255,255,0.04)",
                  boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.09)",
                  fontSize: 29,
                  fontWeight: 510,
                  letterSpacing: "-0.012em",
                  color: KLEUR.tekst2,
                  opacity: usp(i),
                  transform: `translateY(${(1 - usp(i)) * 12}px)`,
                }}
              >
                <svg width="20" height="20" viewBox="0 0 16 16" fill="none" stroke={KLEUR.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m3.5 8.5 3 3 6-7" />
                </svg>
                {u}
              </div>
            ))}
          </div>
          <div
            style={{
              marginTop: 60,
              height: 64,
              padding: "0 34px",
              display: "flex",
              alignItems: "center",
              borderRadius: 9999,
              background: "#e5e5e6",
              color: "#08090a",
              fontSize: 26,
              fontWeight: 510,
              letterSpacing: "-0.012em",
              opacity: knop,
              transform: `translateY(${(1 - knop) * 10}px)`,
            }}
          >
            Gratis uitproberen
          </div>
          <div style={{ position: "absolute", bottom: 44, fontSize: 19, color: KLEUR.tekst4, letterSpacing: "-0.01em", opacity: knop }}>
            Echte schermen van Orbit, met een fictief voorbeeldbedrijf.
          </div>
        </AbsoluteFill>
      )}

      <Geluid naam="whoosh-kort" op={0} volume={0.2} />
      <Geluid naam="blip" op={44} volume={0.18} />
      <Geluid naam="pop" op={52} volume={0.3} />
      <Geluid naam="whoosh" op={82} volume={0.2} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Geluid key={i} naam="blip" op={106 + i * 7} volume={0.16} />
      ))}
      <Geluid naam="dreun" op={156} volume={0.32} />
    </AbsoluteFill>
  );
}

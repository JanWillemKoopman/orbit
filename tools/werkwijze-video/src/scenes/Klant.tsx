import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { easeOutExpo, easeOutQuad, getypt, voortgang } from "../lib/anim";
import { Geluid, Typen } from "../lib/geluid";
import { Onderdeel } from "../lib/onderdeel";
import { Plaats, Pop, Rimpel } from "../lib/ui";

// Stap 6, 31,3 tot 35,85 s. De pagina Vragen voor het bedrijf, zoals de klant hem op de telefoon opent
// via de link, zonder account. Voice-over: "Wat alleen je klant weet, vraag je op via een link, zonder account."
// Lokale frames: "link" valt op 81, "zonder account" op 88 tot 118.
const ANTWOORD = "tussen 40 en 50";
const TIK = 98;
const SCHAAL = 1.85;

export function Klant() {
  const frame = useCurrentFrame();
  const binnen = voortgang(frame, 0, 22, easeOutExpo);
  const uit = voortgang(frame, 130, 142, easeOutQuad);
  const tekst = getypt(ANTWOORD, frame, 36, 0.6);
  const opgeslagen = frame >= TIK + 4;
  const druk = voortgang(frame, TIK, TIK + 3) * (1 - voortgang(frame, TIK + 4, TIK + 9));

  // De positie van de knop Opslaan op het scherm, voor de tik.
  const knop = { x: 1080, y: 992 };

  return (
    <AbsoluteFill style={{ opacity: 1 - uit }}>
      <Plaats x={1290} y={660} schaal={SCHAAL} opacity={binnen} extra={`translateY(${(1 - binnen) * 40}px)`}>
        {/* Een telefoon in de vorm van de app: een donker vlak met een dunne rand, verder niets */}
        <div
          style={{
            width: 390,
            padding: "26px 16px 22px",
            borderRadius: 44,
            background: "#08090a",
            boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.14), inset 0 1px 0 rgba(255,255,255,0.06), 0 30px 90px rgba(0,0,0,0.55)",
            display: "flex",
            flexDirection: "column",
            gap: 22,
          }}
        >
          <div style={{ width: 96, height: 5, borderRadius: 3, background: "rgba(255,255,255,0.12)", margin: "-10px auto 4px" }} />
          <Onderdeel
            naam="vragenlink-kop"
            id="link-kop"
            breedte={358}
            css={`& p.text-secondary, & label { display: none; }`}
          />
          <Onderdeel
            naam="vragenlink"
            id="link-vraag"
            breedte={358}
            vervang={[
              ['maxlength="1500" value=""', `maxlength="1500" value="${tekst}"`],
              ...(tekst.length > 0 ? ([['disabled=""', ""]] as [string, string][]) : []),
            ]}
            css={`
              & .card { box-shadow: ${opgeslagen ? "inset 2px 0 0 #27a644" : "none"}; }
              & .field { border-color: ${frame >= 30 && !opgeslagen ? "color-mix(in srgb, var(--border-focus) 70%, transparent)" : "var(--border-default)"}; }
              & .btn-primary { transform: scale(${1 - druk * 0.05}); }
            `}
          />
        </div>
      </Plaats>
      <Rimpel x={knop.x} y={knop.y} frame={frame} op={TIK} />
      <Pop x={knop.x + 120} y={knop.y - 30} tekst="Opgeslagen" frame={frame} op={TIK + 3} />

      <Geluid naam="whoosh-kort" op={0} volume={0.24} />
      <Typen van={36} tot={62} elke={2} volume={0.15} />
      <Geluid naam="klik" op={TIK} volume={0.4} />
      <Geluid naam="succes" op={TIK + 3} volume={0.28} />
    </AbsoluteFill>
  );
}

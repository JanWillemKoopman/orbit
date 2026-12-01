import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { easeInOut, easeOutExpo, easeOutQuad, getypt, meng, voortgang } from "../lib/anim";
import { Geluid, Typen } from "../lib/geluid";
import { Onderdeel } from "../lib/onderdeel";
import { Cursor, Plaats, Rimpel, zwevend } from "../lib/ui";

// Stap 1, 6,35 tot 11,9 s. Het formulier Nieuw bedrijf vult zich, daarna loopt het onderzoek.
// Voice-over: "Vul naam en website in. Orbit onderzoekt het bedrijf en zijn concurrenten."
const NAAM = "Vlijmhoek Installatietechniek";
const SITE = "vlijmhoek-installatie.nl";
const KLIK = 64;

export function Toevoegen() {
  const frame = useCurrentFrame();

  const naam = getypt(NAAM, frame, 8, 1.15);
  const site = getypt(SITE, frame, 38, 1.3);
  const actiefVeld = frame < 37 ? 1 : frame < KLIK - 4 ? 2 : 0;
  const binnen = voortgang(frame, 0, 18);
  const druk = voortgang(frame, KLIK, KLIK + 3, easeOutQuad) * (1 - voortgang(frame, KLIK + 4, KLIK + 9, easeOutQuad));

  // Het formulier wijkt naar links, het onderzoek schuift in.
  const wissel = voortgang(frame, KLIK + 6, KLIK + 30, easeInOut);
  const formX = meng(960, 560, wissel);
  const formSchaal = meng(1.75, 1.2, wissel);
  const formOp = binnen * (1 - voortgang(frame, KLIK + 14, KLIK + 30, easeOutQuad));
  const onderzoekIn = voortgang(frame, KLIK + 12, KLIK + 36);
  const uit = voortgang(frame, 160, 174, easeOutQuad);

  // De stappen van het onderzoek komen een voor een binnen; de eerste vier zijn klaar.
  const stapOp = (i: number) => KLIK + 26 + i * 6;
  const stappenCss = Array.from({ length: 9 }, (_, i) => {
    const t = voortgang(frame, stapOp(i), stapOp(i) + 12);
    return `& ul > li:nth-child(${i + 1}) { opacity: ${t}; transform: translateX(${(1 - t) * 24}px); }`;
  }).join("\n");

  // Cursor: komt van rechtsonder, gaat naar de knop en klikt.
  const cursorT = voortgang(frame, 34, KLIK - 2, easeOutExpo);
  const knop = { x: 965, y: 784 };
  const cx = meng(1500, knop.x + 40, cursorT);
  const cy = meng(1000, knop.y + 6, cursorT);

  return (
    <AbsoluteFill style={{ opacity: 1 - uit }}>
      <Plaats x={formX} y={640} schaal={formSchaal} opacity={formOp} extra={`translateY(${(1 - binnen) * 16}px)`}>
        <div style={{ ...zwevend }}>
          <Onderdeel
            naam="nieuw-formulier"
            id="form"
            vervang={[
              [`value="${NAAM}"`, `value="${naam}"`],
              [`value="${SITE}"`, `value="${site}"`],
            ]}
            css={`
              & .card > div:nth-of-type(1) { display: none; }
              & .card > div:nth-of-type(2) > span:last-child { display: none; }
              & .card > label:nth-of-type(${actiefVeld || 9}) .field { border-color: color-mix(in srgb, var(--border-focus) 70%, transparent); }
              & .btn-primary { transform: scale(${1 - druk * 0.03}); }
            `}
          />
        </div>
      </Plaats>

      <Plaats x={1060} y={650} schaal={1.42} opacity={onderzoekIn} extra={`translateX(${(1 - onderzoekIn) * 60}px)`}>
        <div style={{ ...zwevend }}>
          <Onderdeel naam="onderzoek" id="onderzoek" breedte={860} css={`${stappenCss}
            & .card > p.vlak { opacity: ${voortgang(frame, stapOp(8), stapOp(8) + 12)}; }`} />
        </div>
      </Plaats>

      {frame < KLIK + 16 && <Cursor x={cx} y={cy} zichtbaar={voortgang(frame, 34, 42) * (1 - voortgang(frame, KLIK + 8, KLIK + 16))} druk={druk} />}
      <Rimpel x={knop.x + 40} y={knop.y} frame={frame} op={KLIK} />

      <Typen van={8} tot={34} elke={2} volume={0.18} />
      <Typen van={38} tot={56} elke={2} volume={0.18} />
      <Geluid naam="klik" op={KLIK} volume={0.5} />
      <Geluid naam="whoosh-kort" op={KLIK + 8} volume={0.25} />
      {[0, 1, 2, 3].map((i) => (
        <Geluid key={i} naam="blip" op={stapOp(i) + 4} volume={0.2} />
      ))}
    </AbsoluteFill>
  );
}

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { easeOutExpo, easeOutQuad, meng, voortgang } from "../lib/anim";
import { Geluid } from "../lib/geluid";
import { Onderdeel } from "../lib/onderdeel";
import { Cursor, Plaats, Pop, Rimpel, zwevend } from "../lib/ui";

// Stap 2, 11,9 tot 14,75 s. Klant onboarding: waar wil het bedrijf op groeien.
// Voice-over: "Met je klant kies je waar de groei moet komen."
const KLIK = 60;

export function Onboarding() {
  const frame = useCurrentFrame();
  const binnen = voortgang(frame, 0, 16);
  const uit = voortgang(frame, 82, 94, easeOutQuad);
  const balk = voortgang(frame, 6, 40, easeOutQuad);

  const items = [1, 2, 3]
    .map((k) => {
      const t = voortgang(frame, 8 + k * 6, 22 + k * 6);
      return `& ol > li:nth-child(${k}) { opacity: ${t}; transform: translateX(${(1 - t) * 20}px); }`;
    })
    .join("\n");
  // De belangrijkste dienst licht kort op: daar moet de groei vandaan komen.
  const nadruk = voortgang(frame, 34, 48) * (1 - voortgang(frame, 70, 86, easeOutQuad));

  const cursorT = voortgang(frame, 30, KLIK - 2, easeOutExpo);
  const knop = { x: 1216, y: 836 };
  const druk = voortgang(frame, KLIK, KLIK + 3) * (1 - voortgang(frame, KLIK + 4, KLIK + 9));

  return (
    <AbsoluteFill style={{ opacity: binnen * (1 - uit) }}>
      <Plaats x={960} y={318} schaal={1.3} extra={`translateY(${(1 - binnen) * 10}px)`}>
        <Onderdeel
          naam="onboarding-voortgang"
          id="onb-balk"
          breedte={1000}
          css={`& .vlak > div > div:nth-child(2) { width: ${80 * balk}% !important; }`}
        />
      </Plaats>
      <Plaats x={960} y={672} schaal={1.68} extra={`translateY(${(1 - binnen) * 18}px)`}>
        <div className="onderdeel card" style={{ ...zwevend, padding: "20px 24px" }}>
          <Onderdeel
            naam="onboarding-groei"
            id="onb-groei"
            breedte={700}
            css={`
              ${items}
              & ol > li:nth-child(1) { background: rgba(188,255,47,${0.08 * nadruk}); box-shadow: inset 2px 0 0 rgba(188,255,47,${nadruk}); border-radius: 6px; }
              & .group\\/acties .btn-outline, & button:last-child { transform: scale(${1 - druk * 0.04}); }
            `}
          />
        </div>
      </Plaats>
      {frame < KLIK + 14 && (
        <Cursor x={meng(1400, knop.x, cursorT)} y={meng(1010, knop.y, cursorT)} zichtbaar={voortgang(frame, 30, 38) * (1 - voortgang(frame, KLIK + 6, KLIK + 14))} druk={druk} />
      )}
      <Rimpel x={knop.x} y={knop.y} frame={frame} op={KLIK} />
      <Pop x={knop.x - 40} y={knop.y + 70} tekst="Vastgelegd" frame={frame} op={KLIK + 2} />
      {[1, 2, 3].map((k) => (
        <Geluid key={k} naam="blip" op={10 + k * 6} volume={0.16} />
      ))}
      <Geluid naam="klik" op={KLIK} volume={0.45} />
      <Geluid naam="pop" op={KLIK + 2} volume={0.3} />
    </AbsoluteFill>
  );
}

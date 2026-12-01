import React from "react";

// De stappenbalk van een pagina (components/pagina/standbalk.tsx in de app), met dezelfde klassen en het
// vinkje uit dezelfde icoonset. `nu` is de stap waar de pagina staat (0 = Vragen ... 4 = Effect, 5 = alles
// gedaan); `lijn` tekent de lijn naar die stap, zoals de app dat bij het laden doet.
const FASEN = ["Vragen", "Schrijven", "Goedkeuren", "Live", "Effect"];
const VINK = (
  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="currentColor" viewBox="0 0 256 256" aria-hidden className="shrink-0">
    <path d="M229.66,77.66l-128,128a8,8,0,0,1-11.32,0l-56-56a8,8,0,0,1,11.32-11.32L96,188.69,218.34,66.34a8,8,0,0,1,11.32,11.32Z" />
  </svg>
);

export function Standbalk({ nu, lijn = 1, id, breedte = 1106 }: { nu: number; lijn?: number; id: string; breedte?: number }) {
  const klasse = `sb-${id}`;
  // De lijn vóór stap `nu` (nth-child nu+1) groeit; de eerdere lijnen staan al.
  const css = `
    .${klasse} .standbalk-stap:after { transform: scaleX(0) !important; }
    ${FASEN.map((_, i) => (i >= 1 && i < nu ? `.${klasse} .standbalk-stap:nth-child(${i + 1}):after { transform: scaleX(1) !important; }` : "")).join("\n")}
    ${nu >= 1 && nu <= 4 ? `.${klasse} .standbalk-stap:nth-child(${nu + 1}):after { transform: scaleX(${lijn}) !important; }` : ""}
    ${nu >= 5 ? `.${klasse} .standbalk-stap:nth-child(5):after { transform: scaleX(${lijn}) !important; }` : ""}
  `;
  return (
    <div className={`onderdeel ${klasse}`} style={{ width: breedte }}>
      <style>{css}</style>
      <ol className="standbalk" aria-label="Waar deze pagina staat">
        {FASEN.map((fase, i) => {
          const stand = i < nu ? "gedaan" : i === nu ? "nu" : "later";
          return (
            <li key={fase} className="standbalk-stap" data-stand={stand}>
              <span className="standbalk-punt" aria-hidden>
                {stand === "gedaan" ? VINK : null}
              </span>
              <span className="standbalk-label">{fase}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

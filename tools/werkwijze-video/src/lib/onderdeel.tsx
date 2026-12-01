import React from "react";
import { ONDERDELEN, type OnderdeelNaam } from "./onderdelen";

/**
 * Eén echt onderdeel van ORBIT ENGINE: de HTML zoals de app hem tekende, met de klassen en teksten van
 * de app, opgemaakt met de css van dezelfde build (src/app-css). Beweging gaat via `css`: regels die per
 * frame opnieuw worden opgebouwd, met `&` als plek van dit onderdeel. Met `vervang` verandert een tekst
 * voor een animatie (een teller die oploopt, een veld dat zich vult); de structuur blijft die van de app.
 */
export function Onderdeel({
  naam,
  id,
  css = "",
  vervang = [],
  breedte,
  style,
}: {
  naam: OnderdeelNaam;
  /** Unieke naam in de scène, voor de css. */
  id: string;
  css?: string;
  vervang?: [string | RegExp, string][];
  /** Andere breedte dan in de app: de inhoud loopt opnieuw door, zoals in een smaller venster. */
  breedte?: number;
  style?: React.CSSProperties;
}) {
  const data = ONDERDELEN[naam];
  let html = data.html;
  for (const [zoek, door] of vervang) html = html.replace(zoek, door);
  const klasse = `o-${id}`;
  return (
    <div className={`onderdeel ${klasse}`} style={{ width: breedte ?? data.breedte, ...style }}>
      {css && <style>{css.replaceAll("&", `.${klasse}`)}</style>}
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}

export const breedteVan = (naam: OnderdeelNaam) => ONDERDELEN[naam].breedte;
export const hoogteVan = (naam: OnderdeelNaam) => ONDERDELEN[naam].hoogte;

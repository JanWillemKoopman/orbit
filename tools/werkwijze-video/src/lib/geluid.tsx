import React from "react";
import { Audio, Sequence, staticFile } from "remotion";

export type GeluidNaam =
  | "klik" | "toets1" | "toets2" | "toets3" | "toets4" | "blip" | "pop" | "succes"
  | "whoosh" | "whoosh-kort" | "dreun" | "riser";

/** Een geluidseffect op een frame binnen de scène (public/sfx, gemaakt door scripts/geluid.py). */
export function Geluid({ naam, op, volume = 0.5 }: { naam: GeluidNaam; op: number; volume?: number }) {
  return (
    <Sequence from={Math.max(0, Math.round(op))} layout="none">
      <Audio src={staticFile(`sfx/${naam}.wav`)} volume={volume} />
    </Sequence>
  );
}

/** Toetsaanslagen onder getypte tekst: om de paar frames een van de vier varianten. */
export function Typen({ van, tot, elke = 3, volume = 0.22 }: { van: number; tot: number; elke?: number; volume?: number }) {
  const tikken: React.ReactNode[] = [];
  for (let fr = van, i = 0; fr < tot; fr += elke, i++) {
    const naam = (["toets1", "toets2", "toets3", "toets4"] as const)[(i * 7) % 4];
    tikken.push(<Geluid key={fr} naam={naam} op={fr + ((i * 5) % 2)} volume={volume * (0.8 + ((i * 13) % 5) / 12)} />);
  }
  return <>{tikken}</>;
}

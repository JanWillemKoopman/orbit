import React, { useEffect, useState } from "react";
import { Composition, continueRender, delayRender } from "remotion";
import "./app-css/app.css";
import htmlKlassen from "./app-css/html-klassen.json";
import { Werkwijze } from "./Werkwijze";
import { DUUR, FPS } from "./lib/tijd";

/**
 * De lettertypevariabelen van de app staan op <html> (next/font). Pas als die er staan en Inter en
 * Geist Mono geladen zijn, mag Remotion een frame vastleggen; anders staat er een vervangend lettertype.
 */
function MetLettertypes({ children }: { children: React.ReactNode }) {
  const [handle] = useState(() => delayRender("Lettertypes van de app laden"));
  useEffect(() => {
    document.documentElement.classList.add(...htmlKlassen);
    const gewichten = ["400", "510", "590", "680"];
    Promise.all([
      ...gewichten.map((g) => document.fonts.load(`${g} 32px Inter`)),
      document.fonts.load("400 32px GeistMono"),
    ])
      .then(() => document.fonts.ready)
      .finally(() => continueRender(handle));
  }, [handle]);
  return <>{children}</>;
}

const Video: React.FC = () => (
  <MetLettertypes>
    <Werkwijze />
  </MetLettertypes>
);

export const Root: React.FC = () => (
  <Composition id="Werkwijze" component={Video} durationInFrames={DUUR} fps={FPS} width={1920} height={1080} />
);

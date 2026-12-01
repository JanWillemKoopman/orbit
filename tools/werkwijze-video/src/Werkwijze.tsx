import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile } from "remotion";
import voiceover from "./voiceover.json";
import { Achtergrond, StapHud } from "./lib/ui";
import { DUUR, scene, zin, type SceneNaam, type ZinId } from "./lib/tijd";
import { Opening } from "./scenes/Opening";
import { Toevoegen } from "./scenes/Toevoegen";
import { Onboarding } from "./scenes/Onboarding";
import { Meten } from "./scenes/Meten";
import { Plan } from "./scenes/Plan";
import { Klant } from "./scenes/Klant";
import { Schrijven } from "./scenes/Schrijven";
import { Effect } from "./scenes/Effect";
import { Verslag } from "./scenes/Verslag";

// Elke scène loopt iets langer door dan zijn plek in de tijdlijn, zodat hij onder de volgende uit kan faden.
const UITLOOP = 12;

const SCENE_COMPONENTEN: [SceneNaam, React.FC][] = [
  ["opening", Opening],
  ["toevoegen", Toevoegen],
  ["onboarding", Onboarding],
  ["meten", Meten],
  ["plan", Plan],
  ["klant", Klant],
  ["schrijven", Schrijven],
  ["effect", Effect],
  ["verslag", Verslag],
];

// Geen animatie of overgang uit de css van de app: die lopen op de klok van de browser, niet op de frames
// van de video. Alle beweging komt uit de scènes zelf.
const VIDEO_CSS = `
  html, body { background: #08090a; }
  .onderdeel, .onderdeel * { animation: none !important; transition: none !important; caret-color: transparent; }
  .onderdeel { font-family: var(--font-sans); font-size: .875rem; line-height: 1.5; color: var(--text-primary);
    -webkit-font-smoothing: antialiased; font-feature-settings: var(--font-features); text-rendering: optimizeLegibility; }
`;

/** De muziek zakt weg onder de stem en komt op tussen de zinnen een fractie terug. */
function muziekVolume(frame: number) {
  const basis = 0.2;
  let onderStem = false;
  for (const z of voiceover.zinnen) {
    const { van, tot } = zin(z.id as ZinId);
    if (frame >= van - 6 && frame <= tot + 4) onderStem = true;
  }
  const inUit = interpolate(frame, [0, 40, DUUR - 75, DUUR - 4], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (onderStem ? basis * 0.55 : basis) * inUit;
}

export function Werkwijze() {
  return (
    <AbsoluteFill>
      <style>{VIDEO_CSS}</style>
      <Achtergrond />
      {SCENE_COMPONENTEN.map(([naam, Scene]) => {
        const { van, tot } = scene(naam);
        // Een scène die anderen omvat (meten tot en met kans, plan met voorbereiden...) geeft zelf zijn eind op.
        const eind = SCENE_EIND[naam] ?? tot;
        return (
          <Sequence key={naam} from={van} durationInFrames={eind - van + UITLOOP} name={naam}>
            <Scene />
          </Sequence>
        );
      })}
      <StapHud />

      {voiceover.zinnen.map((z) => (
        <Sequence key={z.id} from={zin(z.id as ZinId).van} name={`stem ${z.id}`} layout="none">
          <Audio src={staticFile(`vo/${z.id}.wav`)} volume={1} />
        </Sequence>
      ))}
      <Audio src={staticFile("sfx/muziek.mp3")} volume={muziekVolume} />
    </AbsoluteFill>
  );
}

// Scènes die over meer dan één stuk van de tijdlijn lopen.
const SCENE_EIND: Partial<Record<SceneNaam, number>> = {
  meten: scene("kans").tot,
  plan: scene("voorbereiden").tot,
  schrijven: scene("publiceren").tot,
  verslag: scene("einde").tot,
};

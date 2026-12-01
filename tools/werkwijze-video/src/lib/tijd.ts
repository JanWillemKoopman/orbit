import tijdlijn from "../tijdlijn.json";
import duur from "../vo-duur.json";

export const FPS = tijdlijn.fps;
export const DUUR = Math.round(tijdlijn.duurSeconden * FPS);
export const f = (seconden: number) => Math.round(seconden * FPS);

export type ZinId = keyof typeof tijdlijn.start;
/** Begin en eind van een zin van de voice-over, in frames. */
export const zin = (id: ZinId) => ({
  van: f(tijdlijn.start[id]),
  tot: f(tijdlijn.start[id] + duur[id]),
});

// De scènes, in seconden. Ze overlappen een fractie, zodat de overgangen in elkaar lopen.
export const SCENES = {
  opening: [0, 6.35],
  toevoegen: [6.35, 11.9],
  onboarding: [11.9, 14.75],
  meten: [14.75, 21.25],
  kans: [21.25, 26.75],
  plan: [26.75, 29.9],
  voorbereiden: [29.9, 31.3],
  klant: [31.3, 35.85],
  schrijven: [35.85, 43.6],
  publiceren: [43.6, 44.6],
  effect: [44.6, 51.9],
  verslag: [51.9, 57.0],
  einde: [57.0, 60],
} as const;

export type SceneNaam = keyof typeof SCENES;
export const scene = (naam: SceneNaam) => ({ van: f(SCENES[naam][0]), tot: f(SCENES[naam][1]) });

/** De tien stappen van /werkwijze, met wanneer elke stap in beeld komt (seconden). */
export const STAPPEN: { nr: number; titel: string; vanaf: number; usp: string }[] = [
  { nr: 1, titel: "Voeg je klant toe", vanaf: 6.35, usp: "Merkdossier in ongeveer tien minuten" },
  { nr: 2, titel: "Bespreek wat je klant wil bereiken", vanaf: 11.9, usp: "De doelen van je klant sturen alles" },
  { nr: 3, titel: "Meet hoe vaak AI je klant noemt", vanaf: 14.75, usp: "Standaard 30 vragen per onderwerp, met marge" },
  { nr: 4, titel: "Kies welke pagina’s je gaat maken", vanaf: 26.75, usp: "Elke gemiste vraag wordt een pagina-idee" },
  { nr: 5, titel: "Orbit bereidt elke pagina voor", vanaf: 29.9, usp: "Met het bewijs uit de meting erbij" },
  { nr: 6, titel: "Vraag je klant om de ontbrekende informatie", vanaf: 31.3, usp: "Zonder account, ook op de telefoon" },
  { nr: 7, titel: "Orbit schrijft de tekst", vanaf: 35.85, usp: "Beantwoordt precies de gemiste vraag" },
  { nr: 8, titel: "Kijk de tekst na en publiceer", vanaf: 39.8, usp: "Bedragen en garanties gecontroleerd in code" },
  { nr: 9, titel: "Bekijk wat er na publicatie verandert", vanaf: 44.6, usp: "Hermeting na 14 en 28 dagen" },
  { nr: 10, titel: "Bespreek de maand met je klant", vanaf: 51.9, usp: "Verslag met jouw bureaunaam" },
];
export const HUD_TOT = 57.0;

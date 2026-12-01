import { Easing, interpolate } from "remotion";

// De curves van de app en de website (Linear): ease-out-quad voor kleur en kleine dingen, ease-out-expo
// voor beweging van beeld en panelen. Nooit lineair, nooit stuiterend.
export const easeOutQuad = Easing.bezier(0.25, 0.46, 0.45, 0.94);
export const easeOutExpo = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);

/** 0 → 1 tussen twee frames, met een curve. */
export function voortgang(frame: number, van: number, tot: number, curve = easeOutExpo) {
  return interpolate(frame, [van, tot], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: curve });
}

/** Lineair mengen. */
export const meng = (a: number, b: number, t: number) => a + (b - a) * t;

/** Binnenkomen zoals in de app: een kleine verschuiving plus fade. */
export function binnen(frame: number, van: number, duur = 14, afstand = 18) {
  const t = voortgang(frame, van, van + duur);
  return { opacity: t, transform: `translateY(${(1 - t) * afstand}px)` };
}

/** Uitgaan: fade en een kleine verschuiving omhoog. */
export function weg(frame: number, van: number, duur = 10, afstand = -14) {
  const t = voortgang(frame, van, van + duur, easeOutQuad);
  return { opacity: 1 - t, transform: `translateY(${t * afstand}px)` };
}

/** Getypte tekst: hoeveel tekens er na zoveel frames staan. */
export function getypt(tekst: string, frame: number, van: number, tekensPerFrame = 0.9) {
  const n = Math.max(0, Math.floor((frame - van) * tekensPerFrame));
  return tekst.slice(0, Math.min(tekst.length, n));
}

/** Een getal dat optelt. */
export function telOp(frame: number, van: number, tot: number, doel: number) {
  return Math.round(doel * voortgang(frame, van, tot, easeOutQuad));
}

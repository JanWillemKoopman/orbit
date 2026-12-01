import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { easeOutQuad, getypt, voortgang } from "../lib/anim";
import { Geluid, Typen } from "../lib/geluid";
import { KLEUR, MONO, OrbitMerk, SANS } from "../lib/ui";

// 0 tot 6,4 s. De vraag die een klant aan ChatGPT stelt, wie er genoemd wordt en wie niet, en dan Orbit.
// Voice-over: "Je klant wil weten of ChatGPT hem aanraadt. Met Orbit laat je het zien."
const VRAAG = "Werkt vloerverwarming goed met een warmtepomp?";

export function Opening() {
  const frame = useCurrentFrame();

  // De vraag typt zich, daarna de namen die ChatGPT noemt, daarna het bedrijf dat ontbreekt.
  const label = voortgang(frame, 6, 20);
  const tekst = getypt(VRAAG, frame, 12, 1.15);
  const klaar = tekst.length === VRAAG.length;
  const caretAan = !klaar || Math.floor(frame / 8) % 2 === 0;
  const namen = [
    { naam: "Empelhof Techniek", chip: "genoemd", soort: "chip-success", op: 58 },
    { naam: "Kruisstraat Klimaat", chip: "genoemd", soort: "chip-success", op: 64 },
    { naam: "Vlijmhoek Installatietechniek", chip: "gemist", soort: "chip-neutral", op: 76 },
  ];

  // Alles wijkt voor het logo.
  const wijk = voortgang(frame, 100, 122, easeOutQuad);
  const logo = voortgang(frame, 116, 146);
  const woord = voortgang(frame, 124, 150);
  const zin = voortgang(frame, 136, 158);
  const uit = voortgang(frame, 176, 192, easeOutQuad);

  return (
    <AbsoluteFill style={{ fontFamily: SANS }}>
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          opacity: 1 - wijk,
          transform: `translateY(${-wijk * 40}px) scale(${1 - wijk * 0.06})`,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 34, marginTop: -40 }}>
          <span style={{ fontFamily: MONO, fontSize: 22, letterSpacing: "0.08em", textTransform: "uppercase", color: KLEUR.tekst3, opacity: label }}>
            Een klant vraagt het aan ChatGPT
          </span>
          <div style={{ fontSize: 76, fontWeight: 590, letterSpacing: "-0.028em", lineHeight: 1.08, color: KLEUR.tekst, textAlign: "center", maxWidth: 1500, minHeight: 90 }}>
            {tekst}
            <span style={{ display: "inline-block", width: 5, height: 70, marginLeft: 6, verticalAlign: "-8px", background: KLEUR.accent, opacity: caretAan ? 1 : 0 }} />
          </div>
          <div style={{ display: "flex", gap: 22, marginTop: 18 }}>
            {namen.map((n) => {
              const t = voortgang(frame, n.op, n.op + 14);
              const ontbreekt = n.chip === "gemist";
              const nadruk = ontbreekt ? voortgang(frame, n.op + 8, n.op + 30, easeOutQuad) : 0;
              return (
                <div
                  key={n.naam}
                  className="onderdeel"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 16,
                    padding: "16px 24px",
                    borderRadius: 14,
                    background: "rgba(255,255,255,0.035)",
                    boxShadow: ontbreekt
                      ? `inset 0 0 0 1px rgba(188,255,47,${0.15 + nadruk * 0.45}), 0 0 ${40 * nadruk}px rgba(188,255,47,${0.12 * nadruk})`
                      : "inset 0 0 0 1px rgba(255,255,255,0.08)",
                    opacity: t,
                    transform: `translateY(${(1 - t) * 18}px)`,
                  }}
                >
                  <span className={`chip ${n.soort}`} style={{ transform: "scale(1.9)", transformOrigin: "left center", marginRight: 54 }}>
                    {n.chip}
                  </span>
                  <span style={{ fontSize: 28, fontWeight: 510, letterSpacing: "-0.012em", color: ontbreekt ? KLEUR.tekst : KLEUR.tekst2 }}>{n.naam}</span>
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>

      {/* Het logo van Orbit, met de bol die zijn banden op hun plek draait */}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: (logo > 0 ? 1 : 0) * (1 - uit), transform: `translateY(${-uit * 30}px)` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 30, marginTop: -30 }}>
          <div style={{ opacity: logo, transform: `scale(${0.6 + logo * 0.4}) rotate(${(1 - logo) * -30}deg)`, color: KLEUR.tekst, filter: `drop-shadow(0 0 ${30 * logo}px rgba(188,255,47,0.25))` }}>
            <OrbitMerk maat={124} draai={(1 - logo) * 40} />
          </div>
          <span style={{ fontSize: 132, fontWeight: 590, letterSpacing: "-0.04em", color: KLEUR.tekst, opacity: woord, transform: `translateX(${(1 - woord) * -24}px)` }}>Orbit</span>
        </div>
        <div style={{ marginTop: 34, fontSize: 38, fontWeight: 510, letterSpacing: "-0.018em", color: KLEUR.tekst3, opacity: zin, transform: `translateY(${(1 - zin) * 12}px)` }}>
          AI-zichtbaarheid als vaste dienst voor je klanten
        </div>
      </AbsoluteFill>

      <Geluid naam="dreun" op={2} volume={0.55} />
      <Typen van={12} tot={52} elke={2} volume={0.16} />
      <Geluid naam="blip" op={58} volume={0.28} />
      <Geluid naam="blip" op={64} volume={0.28} />
      <Geluid naam="pop" op={78} volume={0.4} />
      <Geluid naam="riser" op={96} volume={0.32} />
      <Geluid naam="dreun" op={118} volume={0.35} />
      <Geluid naam="whoosh" op={178} volume={0.3} />
    </AbsoluteFill>
  );
}


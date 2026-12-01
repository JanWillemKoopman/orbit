import React, { useId } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { easeOutExpo, easeOutQuad, voortgang } from "./anim";
import { HUD_TOT, STAPPEN, f } from "./tijd";
import bandenJson from "./orbit-banden.json";

export const KLEUR = {
  bg: "#08090a",
  accent: "#bcff2f",
  tekst: "#f7f8f8",
  tekst2: "#d0d6e0",
  tekst3: "#8a8f98",
  tekst4: "#62666d",
  rand: "rgba(255,255,255,.08)",
};

export const SANS = "Inter, var(--font-inter), system-ui, sans-serif";
export const MONO = "GeistMono, var(--font-geist-mono), ui-monospace, monospace";

/** Het beeldmerk van Orbit (components/orbit-merk.tsx in de app): een bol met drie spleten. */
// Het beeldmerk komt letterlijk uit components/orbit-merk.tsx van de app.
const BANDEN: string[] = bandenJson;

export function OrbitMerk({ maat = 24, kleur = "currentColor", draai = 0 }: { maat?: number; kleur?: string; draai?: number }) {
  const id = "bol" + useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg width={maat} height={maat} viewBox="1 1 22 22" aria-hidden style={{ display: "block" }}>
      <mask id={id}>
        <rect x="-6" y="-6" width="36" height="36" fill="#fff" />
        <g transform={`rotate(${-25 + draai} 12 12)`}>
          {BANDEN.map((d) => (
            <path key={d} d={d} fill="#000" />
          ))}
        </g>
      </mask>
      <circle cx="12" cy="12" r="11" fill={kleur} mask={`url(#${id})`} />
    </svg>
  );
}

/** Rustige achtergrond: bijna zwart, een zweem accent bovenin en donkere randen. */
export function Achtergrond() {
  const frame = useCurrentFrame();
  const x = 30 + Math.sin(frame / 140) * 8;
  return (
    <AbsoluteFill style={{ background: KLEUR.bg }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(1100px 620px at ${x}% -8%, rgba(188,255,47,0.075), transparent 62%), radial-gradient(900px 700px at 85% 115%, rgba(78,167,252,0.045), transparent 60%)`,
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.55) 100%)" }} />
    </AbsoluteFill>
  );
}

/** Linksboven: bij welke van de tien stappen van /werkwijze we zijn, met de kern ervan. */
export function StapHud() {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const zichtbaar = voortgang(frame, f(STAPPEN[0].vanaf) - 4, f(STAPPEN[0].vanaf) + 12) * (1 - voortgang(frame, f(HUD_TOT) - 10, f(HUD_TOT) + 4, easeOutQuad));
  if (zichtbaar <= 0) return null;
  let i = 0;
  for (let k = 0; k < STAPPEN.length; k++) if (t >= STAPPEN[k].vanaf) i = k;
  const stap = STAPPEN[i];
  const sinds = frame - f(stap.vanaf);
  const wissel = voortgang(sinds, 0, 16);
  const nr = String(stap.nr).padStart(2, "0");
  return (
    <div style={{ position: "absolute", left: 96, top: 64, right: 96, opacity: zichtbaar, fontFamily: SANS }}>
      {/* Tien streepjes: de werkwijze van begin tot eind */}
      <div style={{ display: "flex", gap: 6, marginBottom: 26, width: 520 }}>
        {STAPPEN.map((s, k) => {
          const vol = k < i ? 1 : k === i ? voortgang(sinds, 0, 22, easeOutQuad) : 0;
          return (
            <div key={s.nr} style={{ flex: 1, height: 3, borderRadius: 2, background: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
              <div style={{ width: `${vol * 100}%`, height: "100%", background: KLEUR.accent }} />
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
        <span style={{ fontFamily: MONO, fontSize: 22, letterSpacing: "0.02em", color: KLEUR.accent, opacity: wissel, transform: `translateY(${(1 - wissel) * 10}px)`, display: "inline-block" }}>
          {nr}
          <span style={{ color: KLEUR.tekst4 }}> / 10</span>
        </span>
        <span
          style={{
            fontSize: 40,
            fontWeight: 590,
            letterSpacing: "-0.022em",
            color: KLEUR.tekst,
            opacity: wissel,
            transform: `translateY(${(1 - wissel) * 12}px)`,
            display: "inline-block",
          }}
        >
          {stap.titel}
        </span>
      </div>
      <div
        style={{
          marginTop: 10,
          marginLeft: 84,
          fontSize: 25,
          fontWeight: 510,
          letterSpacing: "-0.012em",
          color: KLEUR.tekst3,
          opacity: voortgang(sinds, 6, 22),
          transform: `translateY(${(1 - voortgang(sinds, 6, 22)) * 8}px)`,
        }}
      >
        {stap.usp}
      </div>
    </div>
  );
}

/** De cursor van de herovideo's op de website: een witte pijl. */
export function Cursor({ x, y, zichtbaar = 1, druk = 0 }: { x: number; y: number; zichtbaar?: number; druk?: number }) {
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: zichtbaar, transform: `scale(${1.6 * (1 - druk * 0.12)})`, transformOrigin: "3px 2px", zIndex: 50, filter: "drop-shadow(0 4px 10px rgba(0,0,0,.45))" }}>
      <svg width="22" height="22" viewBox="0 0 22 22" style={{ display: "block", margin: "-2px 0 0 -3px" }}>
        <path d="M3 2l14.5 7-6.2 1.9L8.6 17.5z" fill="#fff" stroke="#0b0c0d" strokeWidth="1.3" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

/** De klikrimpel: een ring die uitdijt en verdwijnt. */
export function Rimpel({ x, y, frame, op }: { x: number; y: number; frame: number; op: number }) {
  const t = voortgang(frame, op, op + 16, easeOutQuad);
  if (frame < op || t >= 1) return null;
  const s = 0.4 + t * 1.4;
  return (
    <div
      style={{
        position: "absolute",
        left: x - 34,
        top: y - 34,
        width: 68,
        height: 68,
        borderRadius: "50%",
        border: `3px solid ${KLEUR.accent}`,
        opacity: 1 - t,
        transform: `scale(${s})`,
        zIndex: 49,
      }}
    />
  );
}

/** Het bevestigingslabel van de herovideo's: een pil met een vinkje. */
export function Pop({ x, y, tekst, frame, op }: { x: number; y: number; tekst: string; frame: number; op: number }) {
  const t = voortgang(frame, op, op + 12, easeOutExpo);
  const uit = voortgang(frame, op + 34, op + 44, easeOutQuad);
  if (frame < op || uit >= 1) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        height: 52,
        padding: "0 22px",
        borderRadius: 9999,
        background: "#1b1d1f",
        border: "1px solid rgba(255,255,255,0.16)",
        color: KLEUR.tekst2,
        fontFamily: SANS,
        fontSize: 24,
        fontWeight: 510,
        boxShadow: "0 7px 32px rgba(0,0,0,.45)",
        opacity: t * (1 - uit),
        transform: `translateY(${(1 - t) * 10 - uit * 8}px) scale(${0.96 + t * 0.04})`,
        whiteSpace: "nowrap",
        zIndex: 51,
      }}
    >
      <svg width="20" height="20" viewBox="0 0 16 16" fill="none" stroke="#27a644" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="m3.5 8.5 3 3 6-7" />
      </svg>
      {tekst}
    </div>
  );
}

/** Een podium: alles erin wordt geschaald vanuit het midden van het beeld, als een camera. */
export function Camera({ x = 0, y = 0, schaal = 1, children, style }: { x?: number; y?: number; schaal?: number; children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(${schaal})`, transformOrigin: "50% 50%", ...style }}>
      {children}
    </AbsoluteFill>
  );
}

/** Een kaartje dat boven alles zweeft: de lichte rand en schaduw van de app. */
export const zwevend: React.CSSProperties = {
  boxShadow: "0 0 0 1px rgba(0,0,0,.6), 0 7px 32px rgba(0,0,0,.45), 0 24px 80px rgba(0,0,0,.35)",
  borderRadius: 12,
};

/** Zet iets met zijn midden op (x, y), geschaald; `extra` komt na de schaal (bijvoorbeeld een verschuiving). */
export function Plaats({
  x,
  y,
  schaal = 1,
  extra = "",
  opacity = 1,
  children,
  style,
}: {
  x: number;
  y: number;
  schaal?: number;
  extra?: string;
  opacity?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}) {
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${schaal}) ${extra}`,
        transformOrigin: "50% 50%",
        opacity,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

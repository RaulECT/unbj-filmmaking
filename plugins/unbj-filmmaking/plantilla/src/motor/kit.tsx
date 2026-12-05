// Kit para escenas nuevas y escenas propias (portado del EP. 01). Documentado en references/kit.md.
//   const k = useEscena(ctx);      // k.t = tiempo local, k.dur, k.en("frase" | 2.4 | "60%", porDefecto)
//   k.sube(at, dur) / k.baja(at, dur)  → 0..1 con curva suave
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { C, TITLE, BODY, sombra, mezcla, OSCURO } from "./marca";
import { useLinea, type Ctx } from "./linea";
import { useT } from "./tiempo";
import { normPal } from "./subtitulos";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE_IN = Easing.bezier(0.16, 1, 0.3, 1);
const EASE_OUT = Easing.bezier(0.7, 0, 0.84, 0);
export const sube = (t: number, at: number, dur = 0.8) => interpolate(t, [at, at + Math.max(0.033, dur)], [0, 1], { ...clamp, easing: EASE_IN });
export const baja = (t: number, at: number, dur = 0.5) => 1 - interpolate(t, [at, at + Math.max(0.033, dur)], [0, 1], { ...clamp, easing: EASE_OUT });

/** Tiempo de un sub-evento: número (s locales), "40%" (de la duración) o una frase de la narración
 *  (se busca dentro del tramo de la escena; sin narración o si no aparece, se usa porDefecto). */
export function useEscena(ctx: Ctx) {
  const L = useLinea();
  const t = useT() - ctx.o;
  const dur = ctx.fin - ctx.o;
  const pal = L.palabras;
  const en = (x: number | string | undefined, porDefecto: number): number => {
    if (typeof x === "number") return x;
    if (typeof x !== "string" || !x.trim()) return porDefecto;
    const pc = x.match(/^([\d.]+)%$/);
    if (pc) return (dur * Number(pc[1])) / 100;
    const p = x.split(/\s+/).map(normPal).filter(Boolean);
    for (let i = 0; i < pal.length - p.length + 1; i++) {
      if (pal[i].s < ctx.o - 0.3) continue;
      if (pal[i].s > ctx.fin) break;
      if (p.every((w, k) => normPal(pal[i + k].w) === w)) return pal[i].s - ctx.o;
    }
    return porDefecto;
  };
  return { t, dur, en, sube: (at: number, d?: number) => sube(t, at, d), baja: (at: number, d?: number) => baja(t, at, d) };
}

/** Colores de la pantalla invertida (pregunta): fondo = color del texto, tinta = fondo de la marca */
export const INV = { fondo: C.text, tinta: C.bg, tenue: mezcla(C.bg, C.text, 0.35) };

/** Grano de papel */
export const Grano: React.FC<{ opacity?: number }> = ({ opacity = 0.1 }) => (
  <AbsoluteFill style={{ opacity, mixBlendMode: OSCURO ? "screen" : "multiply", pointerEvents: "none" }}>
    <svg width="100%" height="100%">
      <filter id="kgr"><feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves={3} seed={3} /><feColorMatrix type="saturate" values="0" /></filter>
      <rect width="100%" height="100%" filter="url(#kgr)" />
    </svg>
  </AbsoluteFill>
);

/** Pantalla invertida a sangre que entra con cortinilla desde abajo y sale hacia arriba */
export const PantallaInvertida: React.FC<{ t: number; entra: number; sale?: number; children?: React.ReactNode }> = ({ t, entra, sale = 1e9, children }) => {
  const i = sube(t, entra, 0.5);
  const o = sube(t, sale, 0.45);
  if (i <= 0 || o >= 1) return null;
  return (
    <AbsoluteFill style={{ clipPath: `inset(${(1 - i) * 100}% 0 ${o * 100}% 0)` }}>
      <AbsoluteFill style={{ background: INV.fondo }} />
      <Grano opacity={0.1} />
      {children}
      <div style={{ position: "absolute", left: 0, right: 0, top: `${(1 - i) * 100}%`, height: 3, background: C.lime, opacity: i < 1 ? 0.9 : 0, boxShadow: `0 0 30px ${C.lime}` }} />
    </AbsoluteFill>
  );
};

/** Tipografía cinética: líneas con jerarquías distintas que entran con la voz.
 *  tam: tamaño; cursiva; sans (eyebrow espaciado); color; sep: margen superior */
export type Linea = { texto: string; at: number; tam: number; cursiva?: boolean; sans?: boolean; color?: string; sep?: number };
export const Cinetico: React.FC<{ t: number; lineas: Linea[]; alinear?: "left" | "center"; color?: string; style?: React.CSSProperties }> = ({ t, lineas, alinear = "left", color = C.text, style }) => (
  <div style={{ textAlign: alinear, ...style }}>
    {lineas.map((l, i) => {
      const q = sube(t, l.at, 0.75);
      const base: React.CSSProperties = l.sans
        ? { fontFamily: BODY, fontWeight: 700, fontSize: l.tam, letterSpacing: "0.2em", textTransform: "uppercase" }
        : { fontFamily: TITLE, fontSize: l.tam, lineHeight: 1.0, fontStyle: l.cursiva ? "italic" : "normal", letterSpacing: "-0.01em" };
      return <div key={i} style={{ ...base, color: l.color ?? color, marginTop: l.sep ?? 10, opacity: q, filter: `blur(${(1 - q) * 8}px)`, transform: `translateY(${(1 - q) * 26}px)` }}>{l.texto}</div>;
    })}
  </div>
);

/** Tarjeta de papel (citas): el texto entra por fragmentos sincronizados */
export const Tarjeta: React.FC<{ ancho?: number; pad?: number; luz?: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({ ancho = 900, pad = 72, luz = 0, children, style }) => (
  <div style={{ position: "relative", width: ancho, padding: pad, borderRadius: 26, overflow: "hidden", background: OSCURO ? mezcla(C.text, C.bg, 0.06) : C.card,
    boxShadow: `0 50px 140px ${sombra(OSCURO ? 0.6 : 0.18)}${luz ? `, 0 0 ${170 * luz}px ${C.lime}66` : ""}`, ...style }}>
    <Grano opacity={0.08} />
    <div style={{ position: "absolute", left: pad * 0.45, top: pad, bottom: pad, width: 2, background: `${C.lime}66` }} />
    <div style={{ position: "relative" }}>{children}</div>
  </div>
);
/** tinta sobre la tarjeta */
export const TINTA = OSCURO ? C.bg : C.text;

/** Numeral fantasma: contorno enorme detrás del contenido */
export const Fantasma: React.FC<{ children: React.ReactNode; tam?: number; opacity?: number; style?: React.CSSProperties }> = ({ children, tam = 520, opacity = 1, style }) => (
  <div style={{ fontFamily: TITLE, fontSize: tam, lineHeight: 0.85, color: "transparent", WebkitTextStroke: `1.5px ${C.text}38`, opacity, ...style }}>{children}</div>
);

/** Trazo SVG que se dibuja */
export const Trazo: React.FC<{ d: string; p: number; w: number; h: number; color?: string; grosor?: number; style?: React.CSSProperties }> = ({ d, p, w, h, color = C.lime, grosor = 3, style }) => (
  <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ overflow: "visible", ...style }}>
    <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={grosor} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1} strokeDashoffset={1 - p} />
  </svg>
);

/** Etiqueta pequeña con raya (referencia de una cita, dato) */
export const Referencia: React.FC<{ children: React.ReactNode; color?: string; style?: React.CSSProperties }> = ({ children, color = C.lime, style }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 14, fontFamily: BODY, fontWeight: 700, fontSize: 26, letterSpacing: "0.12em", textTransform: "uppercase", color, ...style }}>
    <span style={{ width: 28, height: 2, background: color, opacity: 0.7 }} />
    {children}
  </div>
);

/** Luz (presencia, foco): el único degradado permitido, solo si la escena lo declara con "luz" */
export const Luz: React.FC<{ fuerza: number; x?: string; y?: string; color?: string }> = ({ fuerza, x = "50%", y = "36%", color = C.lime }) => (
  fuerza > 0.01 ? <AbsoluteFill style={{ opacity: fuerza, background: `radial-gradient(60% 40% at ${x} ${y}, ${color}80 0%, transparent 70%)`, mixBlendMode: OSCURO ? "screen" : "multiply", pointerEvents: "none" }} /> : null
);

/** Transiciones de entrada/salida para escenas nuevas: "desenfoque" | "barrido" | "destello" | "zoom" | "papel" | "corte" */
export const Transicion: React.FC<{ tipo?: string; t: number; dur: number; children: React.ReactNode }> = ({ tipo = "desenfoque", t, dur, children }) => {
  const i = sube(t, 0, 0.45);
  const o = 1 - sube(t, dur - 0.3, 0.3);
  let st: React.CSSProperties = {};
  switch (tipo) {
    case "corte": break;
    case "barrido": st = { clipPath: `inset(0 ${(1 - i) * 100}% 0 0)` }; break;
    case "zoom": st = { transform: `scale(${1.25 - 0.25 * i})`, opacity: i * o }; break;
    case "papel": st = { clipPath: `polygon(0 ${100 - i * 100}%, 100% ${100 - i * 115}%, 100% 100%, 0 100%)` }; break;
    case "destello": st = { opacity: o, filter: `brightness(${1 + (1 - i) * 3})` }; break;
    default: st = { opacity: i * o, filter: i < 1 ? `blur(${(1 - i) * 14}px)` : undefined };
  }
  return <AbsoluteFill style={st}>{children}</AbsoluteFill>;
};

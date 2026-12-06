// Pases entre escenas (motor v4). Se declaran en la escena que SALE: "pase": "barrido" o
// "pase": { "tipo": "iris", "dur": 0.6, "desde": [0.86, 0.85], "hacia": [0.5, 0.36], "color": "#1C1C1C" }.
// Cómo funciona: el video se arma por capas con tiempo global, así que durante la ventana del pase [B − d/2, B + d/2]
// (B = corte) se dibuja dos veces: A con el reloj antes del corte y B con el reloj después, ambos a media velocidad
// (A recorre [B − d/2, B) y B recorre [B, B + d/2]). No hay saltos y ninguna copia cruza el corte. El audio y los
// subtítulos se dibujan una sola vez, fuera del pase.
import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { noise2D } from "@remotion/noise";
import { C } from "./marca";
import { TiempoCtx, rnd } from "./tiempo";
import { BlurDir, velocidad } from "./anim";
import { Fuga } from "./fx";
import { useLinea } from "./linea";
import CATALOGO from "./pases.json"; // nombre → { dur, desc }: lo leen también validar.mjs y el guion
const CAT = CATALOGO as Record<string, { dur: number; desc: string }>;

export type PaseProps = { p: number; a: React.ReactNode; b: React.ReactNode; dur: number; fps: number; t: number; w: number; h: number; o: any };
const io = Easing.bezier(0.65, 0, 0.35, 1);
const whip = Easing.bezier(0.7, 0, 0.2, 1);
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const PASES: Record<string, { dur: number; desc: string; C: React.FC<PaseProps> }> = {
  "zoom-atraves": {
    ...CAT["zoom-atraves"],
    C: ({ p, a, b, t }) => {
      const pa = Easing.in(Easing.cubic)(Math.min(1, p / 0.6)), pb = Easing.out(Easing.cubic)(Math.max(0, (p - 0.4) / 0.6));
      return (
        <>
          {p < 0.62 && <AbsoluteFill style={{ transform: `scale(${1 + pa * 5})`, transformOrigin: "50% 46%", opacity: 1 - Math.max(0, (p - 0.4) / 0.22), filter: `blur(${pa * 14}px)` }}>{a}</AbsoluteFill>}
          {p > 0.4 && <AbsoluteFill style={{ transform: `scale(${1.35 - 0.35 * pb})`, opacity: Math.min(1, (p - 0.4) / 0.15), filter: `blur(${(1 - pb) * 10}px)` }}>{b}</AbsoluteFill>}
          <Fuga p={Math.sin(Math.PI * p) * 0.9} t={t} />
        </>
      );
    },
  },
  barrido: {
    ...CAT["barrido"],
    C: ({ p, a, b, dur, fps, w, o }) => {
      const s = o?.dir === "der" ? -1 : 1;
      const x = whip(p);
      const bx = Math.min(90, velocidad(whip, p, 1 / (dur * fps)) * w * 0.6);
      return (
        <BlurDir id="paseBarrido" x={bx}>
          <AbsoluteFill style={{ transform: `translateX(${-s * w * x}px)` }}>{a}</AbsoluteFill>
          <AbsoluteFill style={{ transform: `translateX(${s * w * (1 - x)}px)` }}>{b}</AbsoluteFill>
        </BlurDir>
      );
    },
  },
  tinta: {
    ...CAT["tinta"],
    C: ({ p, a, b, o }) => {
      const e = io(p);
      const borde = (adelanto: number) => {
        const pts: string[] = [];
        for (let i = 0; i <= 24; i++) {
          const y = (i / 24) * 100;
          pts.push(`${(e * 1.5 - 0.25 + adelanto) * 100 - (y / 100) * 25 + noise2D("tinta", i * 0.7, 0) * 4}% ${y}%`);
        }
        return `polygon(0% 0%, ${pts.join(", ")}, 0% 100%)`;
      };
      return (
        <>
          {a}
          <AbsoluteFill style={{ background: o?.color ?? C.text, clipPath: borde(0.06) }} />
          <AbsoluteFill style={{ clipPath: borde(0) }}>{b}</AbsoluteFill>
        </>
      );
    },
  },
  glitch: {
    ...CAT["glitch"],
    C: ({ p, a, b, fps, t }) => {
      const paso = Math.floor(t * fps), N = 7;
      return (
        <AbsoluteFill style={{ background: "#000" }}>
          {Array.from({ length: N }, (_, k) => {
            const umbral = rnd(k, 7) * 0.7 + 0.15;
            const muestraB = p > umbral || (Math.abs(p - umbral) < 0.15 && rnd(k, paso) > 0.5);
            const dx = Math.sin(Math.PI * p) * (rnd(k, paso + 3) - 0.5) * 160;
            return <AbsoluteFill key={k} style={{ clipPath: `inset(${(k / N) * 100}% 0 ${100 - ((k + 1) / N) * 100}% 0)`, transform: `translateX(${dx}px)` }}>{muestraB ? b : a}</AbsoluteFill>;
          })}
          <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen", opacity: Math.sin(Math.PI * p) * 0.9 }}>
            {Array.from({ length: 5 }, (_, k) => (
              <div key={k} style={{ position: "absolute", left: 0, right: 0, top: `${rnd(k, paso) * 100}%`, height: 6 + rnd(k, paso + 1) * 30, background: k % 2 ? "#ff2a3d" : "#2af6ff", opacity: 0.6, transform: `translateX(${(rnd(k, paso + 2) - 0.5) * 200}px)` }} />
            ))}
          </AbsoluteFill>
        </AbsoluteFill>
      );
    },
  },
  iris: {
    ...CAT["iris"],
    C: ({ p, a, b, w, h, o }) => {
      const R = Math.hypot(w, h);
      const [ax, ay] = o?.desde ?? [0.5, 0.5], [bx, by] = o?.hacia ?? [0.5, 0.5];
      const ca = Easing.in(Easing.cubic)(Math.min(1, p / 0.5)), cb = Easing.out(Easing.cubic)(Math.max(0, (p - 0.5) / 0.5));
      return (
        <AbsoluteFill style={{ background: o?.color ?? C.text }}>
          {p < 0.5 && <AbsoluteFill style={{ clipPath: `circle(${R * (1 - ca)}px at ${ax * w}px ${ay * h}px)` }}>{a}</AbsoluteFill>}
          {p >= 0.5 && <AbsoluteFill style={{ clipPath: `circle(${R * cb + 1}px at ${bx * w}px ${by * h}px)` }}>{b}</AbsoluteFill>}
        </AbsoluteFill>
      );
    },
  },
  empuje: {
    ...CAT["empuje"],
    C: ({ p, a, b, dur, fps, h }) => {
      const f = (x: number) => spring({ frame: x * dur * fps, fps, config: { damping: 16, stiffness: 140, mass: 0.7 }, durationInFrames: dur * fps });
      const s = f(p);
      const by = Math.min(70, velocidad(f, p, 1 / (dur * fps)) * h * 0.35);
      return (
        <BlurDir id="paseEmpuje" y={by}>
          <AbsoluteFill style={{ transform: `translateY(${-s * h * 0.4}px) scale(${1 - s * 0.08})`, filter: `brightness(${1 - s * 0.4})` }}>{a}</AbsoluteFill>
          <AbsoluteFill style={{ transform: `translateY(${(1 - s) * h}px)`, boxShadow: "0 -40px 80px rgba(0,0,0,.25)" }}>{b}</AbsoluteFill>
        </BlurDir>
      );
    },
  },
  apagado: {
    ...CAT["apagado"],
    C: ({ p, a, b, fps, t }) => {
      const sy = interpolate(p, [0, 0.35], [1, 0.006], { ...cl, easing: Easing.in(Easing.cubic) });
      const sx = interpolate(p, [0.35, 0.55], [1, 0], { ...cl, easing: Easing.in(Easing.quad) });
      const parpadeo = p > 0.62 ? (Math.floor(t * fps) % 3 === 0 && p < 0.85 ? 0.35 : 1) * interpolate(p, [0.62, 0.8], [0, 1], cl) : 0;
      return (
        <AbsoluteFill style={{ background: "#0b0b0b" }}>
          {p < 0.55 && <AbsoluteFill style={{ transform: `scale(${sx}, ${sy})`, filter: `brightness(${1 + (1 - sy) * 2.5})` }}>{a}</AbsoluteFill>}
          {p > 0.3 && p < 0.62 && <div style={{ position: "absolute", left: "50%", top: "50%", width: 30, height: 30, marginLeft: -15, marginTop: -15, borderRadius: 99, background: "#fff", boxShadow: "0 0 60px 30px rgba(255,255,255,.6)", transform: `scale(${interpolate(p, [0.45, 0.62], [1, 0], cl)})` }} />}
          {p > 0.62 && <AbsoluteFill style={{ opacity: parpadeo }}>{b}</AbsoluteFill>}
        </AbsoluteFill>
      );
    },
  },
  tramado: {
    ...CAT["tramado"],
    C: ({ p, a, b }) => {
      const r = io(p) * 38;
      const m = `radial-gradient(circle, #000 ${r}px, transparent ${r + 1.5}px)`;
      return (
        <>
          {a}
          <AbsoluteFill style={{ WebkitMaskImage: m, maskImage: m, WebkitMaskSize: "52px 52px", maskSize: "52px 52px", WebkitMaskPosition: "center", maskPosition: "center" }}>{b}</AbsoluteFill>
        </>
      );
    },
  },
  cubo: {
    ...CAT["cubo"],
    C: ({ p, a, b, w }) => {
      const e = io(p);
      return (
        <AbsoluteFill style={{ background: "#141414", perspective: 2200 }}>
          <AbsoluteFill style={{ transformOrigin: "100% 50%", transform: `translateX(${-w * e}px) rotateY(${-90 * e}deg)`, filter: `brightness(${1 - e * 0.6})`, backfaceVisibility: "hidden" }}>{a}</AbsoluteFill>
          <AbsoluteFill style={{ transformOrigin: "0% 50%", transform: `translateX(${w * (1 - e)}px) rotateY(${90 * (1 - e)}deg)`, filter: `brightness(${0.4 + e * 0.6})`, backfaceVisibility: "hidden" }}>{b}</AbsoluteFill>
        </AbsoluteFill>
      );
    },
  },
  destello: {
    ...CAT["destello"],
    C: ({ p, a, b, t }) => {
      const f = Math.sin(Math.PI * p);
      return (
        <>
          {p < 0.5 ? <AbsoluteFill style={{ transform: `scale(${1 + p * 0.3})` }}>{a}</AbsoluteFill> : <AbsoluteFill style={{ transform: `scale(${1.15 - (p - 0.5) * 0.3})` }}>{b}</AbsoluteFill>}
          <AbsoluteFill style={{ background: "#FFF6EA", opacity: Math.pow(f, 2.2) }} />
          <Fuga p={f} t={t} />
        </>
      );
    },
  },
  fundido: {
    ...CAT["fundido"],
    C: ({ p, a, b }) => (
      <>
        {a}
        <AbsoluteFill style={{ opacity: io(p) }}>{b}</AbsoluteFill>
      </>
    ),
  },
};

export type Pase = { corte: number; dur: number; tipo: string; o: any };
/** normaliza "pase" de video.json: string o { tipo, dur, ...opciones } */
export const leerPase = (x: any): { tipo: string; dur: number; o: any } | null => {
  if (!x) return null;
  const o = typeof x === "string" ? { tipo: x } : x;
  const def = PASES[o.tipo];
  if (!def) return null;
  return { tipo: o.tipo, dur: o.dur ?? def.dur, o };
};

/** Lee "pase" de cada escena (salvo la última) y lo convierte en cortes absolutos. Recorta la duración a lo que cabe. */
export const armarPases = (L: { items: { o: number; fin: number; e: any }[]; pases: Pase[] }) => {
  L.pases = [];
  L.items.forEach((it, i) => {
    const sig = L.items[i + 1];
    const x = leerPase(it.e.pase);
    // con persona a cámara no hay pase: su video lleva el audio y no se puede dibujar dos veces
    if (!x || !sig || it.e.tipo === "persona" || sig.e.tipo === "persona") return;
    const cabe = 2 * Math.min(it.fin - it.o, sig.fin - sig.o) * 0.9;
    L.pases.push({ corte: it.fin, dur: Math.min(x.dur, cabe), tipo: x.tipo, o: x.o });
  });
  return L;
};

/** Dibuja `capa` (las capas visuales del video) y, durante un pase, la mezcla de sus dos copias con reloj remapeado. */
export const Pases: React.FC<{ capa: () => React.ReactNode }> = ({ capa }) => {
  const L = useLinea();
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const P = L.pases.find((x) => t >= x.corte - x.dur / 2 && t < x.corte + x.dur / 2);
  if (!P) return <>{capa()}</>;
  const t0 = P.corte - P.dur / 2;
  const tA = (tt: number) => Math.min(P.corte - 1 / fps / 2, t0 + (tt - t0) * 0.5);
  const tB = (tt: number) => P.corte + (tt - t0) * 0.5;
  const K = PASES[P.tipo].C;
  return (
    <K p={(t - t0) / P.dur} dur={P.dur} fps={fps} t={t} w={width} h={height} o={P.o}
      a={<TiempoCtx.Provider value={tA}>{capa()}</TiempoCtx.Provider>}
      b={<TiempoCtx.Provider value={tB}>{capa()}</TiempoCtx.Provider>} />
  );
};

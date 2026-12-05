// Motor compuesto (v4): cada herramienta en su capa, todo derivado del cuadro.
//  · Ritmo (cuándo entra cada cosa): tiempo.ts (ramp, pop, glide) y enTramo (narración). No cambia.
//  · Movimiento fino: GSAP (SplitText, DrawSVG…) con useGsap: timeline en pausa que Remotion mueve al cuadro.
//  · Física: resorte() (spring de Remotion) y useMotion() (Motion con su tiempo fijado por el cuadro).
//  · Cámara: mano() y sacudida() con @remotion/noise; foco() para rack focus.
//  · Desenfoque de movimiento: BlurDir (una sola pasada). No usar @remotion/motion-blur sobre fondos con
//    degradados: acumula copias y el redondeo a 8 bits deja bandas.
// Regla: nada con reloj propio (setTimeout, requestAnimationFrame, animaciones CSS, Motion sin pausar).
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, spring } from "remotion";
import { useGsapTimeline } from "@remotion/gsap";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { animate } from "motion";
import { noise2D } from "@remotion/noise";
const FPS_MOTOR = 30; // igual que Root.tsx (los resortes se evalúan por segundos)

gsap.registerPlugin(SplitText);
export { gsap, SplitText };

// ---------- física ----------
export const RESORTES = {
  suave: { damping: 200, stiffness: 100, mass: 1 }, // sin rebote
  firme: { damping: 18, stiffness: 200, mass: 0.8 }, // llega con un rebote corto
  rebote: { damping: 10, stiffness: 220, mass: 0.6 }, // rebota visible
  golpe: { damping: 8, stiffness: 320, mass: 0.5 }, // impacto (sellos, palabras que caen)
} as const;
export type Resorte = keyof typeof RESORTES;
/** 0→1 con física de resorte desde el segundo `at` (t en segundos; vale con tiempo global o local). */
export const resorte = (t: number, at: number, preset: Resorte = "firme", fps = FPS_MOTOR) =>
  t < at ? 0 : spring({ frame: (t - at) * fps, fps, config: RESORTES[preset] });

/** Motion sin reloj propio: la animación se crea en pausa y su tiempo lo fija el cuadro (t − at). */
export function useMotion<T extends Element>(keyframes: any, options: any, t: number, at = 0) {
  const ref = useRef<T>(null);
  const ctl = useRef<any>(null);
  useLayoutEffect(() => {
    if (!ref.current) return;
    ctl.current = animate(ref.current as any, keyframes, options);
    ctl.current.pause();
    return () => ctl.current?.stop();
  }, []);
  useLayoutEffect(() => {
    if (ctl.current) ctl.current.time = Math.max(0, t - at);
  });
  return ref;
}

/**
 * GSAP en tiempo de escena: `build` arma un timeline local (posiciones en segundos desde el inicio de la escena)
 * y se coloca en `o` (inicio de la escena en el video). Devuelve la ref del contenedor (los selectores se limitan a él).
 */
export function useGsap<T extends Element = HTMLDivElement>(o: number, build: (c: { tl: gsap.core.Timeline; q: gsap.utils.SelectorFunc; scope: T }) => void, deps: React.DependencyList = []) {
  return useGsapTimeline<T>(({ timeline, selector, scope }) => {
    const tl = gsap.timeline();
    build({ tl, q: selector, scope });
    timeline.add(tl, Math.max(0, o));
  }, { dependencies: [o, ...deps] });
}

// ---------- cámara ----------
/** Cámara en mano: deriva suave y continua (determinista por semilla). */
export const mano = (t: number, fuerza = 1, semilla = "m") => ({
  x: noise2D(semilla + "x", t * 0.55, 0) * 7 * fuerza,
  y: noise2D(semilla + "y", t * 0.55, 0) * 7 * fuerza,
  r: noise2D(semilla + "r", t * 0.45, 0) * 0.4 * fuerza,
});
/** Sacudida de impacto que decae en ~0,4 s. */
export const sacudida = (t: number, at: number, amp = 18, semilla = "s") => {
  const k = t > at ? Math.exp(-(t - at) * 9) : 0;
  return { x: noise2D(semilla + "x", t * 24, 0) * amp * k, y: noise2D(semilla + "y", t * 24, 0) * amp * k };
};
/** Rack focus: desenfoque (px) de una capa según su distancia al plano de foco. */
export const foco = (z: number, plano: number, k = 0.022, max = 14) => Math.min(max, Math.abs(z - plano) * k);

export const Mano: React.FC<{ t: number; fuerza?: number; extra?: { x: number; y: number }; semilla?: string; children: React.ReactNode }> = ({ t, fuerza = 1, extra, semilla, children }) => {
  const m = mano(t, fuerza, semilla);
  return <AbsoluteFill style={{ transform: `translate(${m.x + (extra?.x ?? 0)}px, ${m.y + (extra?.y ?? 0)}px) rotate(${m.r}deg) scale(${1 + 0.02 * fuerza})` }}>{children}</AbsoluteFill>;
};

/** Desenfoque direccional en una sola pasada (barridos, empujes). x/y en px; usar un id único por uso. */
export const BlurDir: React.FC<{ id: string; x?: number; y?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ id, x = 0, y = 0, style, children }) => (
  <AbsoluteFill style={style}>
    <svg width="0" height="0" style={{ position: "absolute" }}>
      <filter id={id} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={`${x.toFixed(2)} ${y.toFixed(2)}`} /></filter>
    </svg>
    <AbsoluteFill style={{ filter: x + y > 0.3 ? `url(#${id})` : undefined }}>{children}</AbsoluteFill>
  </AbsoluteFill>
);
/** Velocidad de una curva 0→1 entre dos cuadros: sirve para dar desenfoque proporcional al movimiento. */
export const velocidad = (f: (p: number) => number, p: number, dp: number) => Math.abs(f(Math.min(1, p + dp)) - f(p));

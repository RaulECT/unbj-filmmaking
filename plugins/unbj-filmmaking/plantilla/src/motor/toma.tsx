// Cámara por datos (F3): campo opcional "toma" en cualquier escena, también en las del reel.
// Mueve el cuadro entero durante la escena (fondo, mundo, celular y textos), así que funciona con los pases:
// cada copia del pase usa su propio reloj y su propia escena.
//   "toma": "acercar"                                  (nombre corto)
//   "toma": { "mov": "golpe-zoom", "en": "gratis", "mano": 0.6, "sacudidas": ["todas gratuitas", 1.2] }
// Sin "toma" en ninguna escena el video sale idéntico (paridad).
// No confundir con "camara" de las escenas editoriales/iso: esa mueve el contenido 3D de la escena por dentro.
import React from "react";
import { AbsoluteFill, Easing } from "remotion";
import { useT } from "./tiempo";
import { enTramo, type Linea } from "./linea";
import { mano, resorte, sacudida } from "./anim";
import CAT from "./tomas.json";

export const TOMAS = CAT as Record<string, { desc: string }>;
export type Toma = { mov: string; en?: number | string; mano?: number; sacudidas?: (number | string)[]; fuerza?: number; dir?: "izq" | "der" | "arriba" | "abajo" };

export const leerToma = (x: any): Toma | null => {
  if (!x) return null;
  if (typeof x === "string") return { mov: x };
  if (typeof x === "object") return { mov: "fijo", ...x };
  return null;
};

const sal = Easing.bezier(0.16, 1, 0.3, 1);
const io = Easing.inOut(Easing.cubic);
const cl = (v: number) => Math.max(0, Math.min(1, v));

type V = { x: number; y: number; s: number; r: number; ry: number; blur: number };

/** Valores de cámara en tiempo local tl (segundos) de una escena de duración dur. */
export const tomaEn = (k: Toma, tl: number, dur: number, en: (x: any, d: number) => number): V => {
  const f = k.fuerza ?? 1;
  const u = cl(tl / Math.max(0.1, dur));
  const v: V = { x: 0, y: 0, s: 1, r: 0, ry: 0, blur: 0 };
  const sg = k.dir === "izq" || k.dir === "arriba" ? -1 : 1;
  switch (k.mov) {
    case "acercar": v.s = 1 + 0.1 * f * sal(u); break;
    case "alejar": v.s = 1 + 0.1 * f * (1 - sal(u)); break;
    case "lateral": v.s = 1.06 + 0.02 * f; v.x = sg * (io(u) - 0.5) * 70 * f; break;
    case "grua": v.s = 1.06 + 0.02 * f; v.y = -sg * (io(u) - 0.5) * 90 * f; break;
    case "golpe-zoom": { const p = resorte(tl, en(k.en, dur * 0.4), "golpe"); v.s = 1 + 0.16 * f * p; break; }
    case "orbita": v.s = 1.08; v.ry = (io(u) - 0.5) * 7 * f; v.r = (io(u) - 0.5) * 0.8 * f; break;
    case "enfoque": { const at = en(k.en, 0); v.blur = 10 * f * (1 - sal(cl((tl - at) / 0.7))); v.s = 1 + 0.03 * sal(u); break; }
    default: break; // fijo
  }
  if (k.mano) { const m = mano(tl, k.mano, "toma"); v.x += m.x; v.y += m.y; v.r += m.r; v.s = Math.max(v.s, 1 + 0.025 * k.mano); }
  for (const sx of k.sacudidas ?? []) { const d = sacudida(tl, en(sx, -1), 22 * f, "t" + String(sx)); v.x += d.x; v.y += d.y; v.s = Math.max(v.s, 1.03); }
  return v;
};

/** Precalcula, por escena, la toma y el resolvedor de tiempos (frases de la narración). */
export const armarTomas = (L: Linea) =>
  L.items.map((it) => ({ o: it.o, fin: it.fin, k: leerToma(it.e.toma), en: enTramo(L.palabras, it.o, it.fin) }));

export const Tomas: React.FC<{ L: Linea; children: React.ReactNode }> = ({ L, children }) => {
  const lista = React.useMemo(() => armarTomas(L), [L]);
  const t = useT();
  if (!lista.some((x) => x.k)) return <>{children}</>;
  const it = lista.find((x) => t >= x.o && t < x.fin) ?? lista[lista.length - 1];
  if (!it?.k) return <AbsoluteFill>{children}</AbsoluteFill>;
  const v = tomaEn(it.k, t - it.o, it.fin - it.o, it.en);
  return (
    <AbsoluteFill style={{ perspective: 2400, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${v.x.toFixed(2)}px, ${v.y.toFixed(2)}px) scale(${v.s.toFixed(4)}) rotateY(${v.ry.toFixed(3)}deg) rotate(${v.r.toFixed(3)}deg)`, filter: v.blur > 0.2 ? `blur(${v.blur.toFixed(2)}px)` : undefined }}>
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Cámara cinematográfica 2.5D (portada del EP. 01) para las escenas nuevas y las escenas propias.
// La cámara global del reel (World, en piezas.tsx) no cambia: esta vive dentro de cada escena.
//   <Camara kf={[{ t: 0, z: 0 }, { t: 2, z: 140, ry: 6 }, { t: 3, cut: true, z: -200 }]}> … </Camara>
// t en segundos locales de la escena. z acerca (+) o aleja (−); rx/ry/rz giran; x/y desplazan;
// p = perspectiva (vértigo: subir z y p a la vez). cut: cambio de plano seco. ease: "inout" | "out" | "in".
import React from "react";
import { AbsoluteFill, Easing } from "remotion";
import { useT } from "./tiempo";

export type CamK = { t: number; z?: number; rx?: number; ry?: number; rz?: number; x?: number; y?: number; p?: number; cut?: boolean; ease?: "inout" | "out" | "in" };
const BASE = { z: 0, rx: 0, ry: 0, rz: 0, x: 0, y: 0, p: 1800 };
type CamV = typeof BASE;

export const camEn = (t: number, kf: CamK[]): CamV => {
  const full: (CamV & { t: number; cut?: boolean; ease?: CamK["ease"] })[] = [];
  let prev: CamV = { ...BASE };
  for (const k of kf) {
    prev = { ...prev, ...Object.fromEntries(Object.entries(k).filter(([key]) => key in BASE)) } as CamV;
    full.push({ ...prev, t: k.t, cut: k.cut, ease: k.ease });
  }
  if (!full.length) return BASE;
  if (t <= full[0].t) return full[0];
  for (let i = 0; i < full.length - 1; i++) {
    const A = full[i], B = full[i + 1];
    if (t >= A.t && t < B.t) {
      if (B.cut) return A;
      const raw = (t - A.t) / (B.t - A.t);
      const e = B.ease === "out" ? Easing.bezier(0.16, 1, 0.3, 1)(raw) : B.ease === "in" ? Easing.in(Easing.cubic)(raw) : Easing.inOut(Easing.cubic)(raw);
      const o = {} as CamV;
      (Object.keys(BASE) as (keyof CamV)[]).forEach((key) => { o[key] = A[key] + (B[key] - A[key]) * e; });
      return o;
    }
  }
  return full[full.length - 1];
};

/** Movimientos listos: "acercar", "alejar", "orbita", "vertigo", "atravesar" (zoom a través), "fijo". */
export const movimiento = (tipo: string | undefined, dur: number): CamK[] => {
  switch (tipo) {
    case "acercar": return [{ t: 0, z: 0 }, { t: dur, z: 160, ease: "out" }];
    case "alejar": return [{ t: 0, z: 180 }, { t: dur, z: 0, ease: "out" }];
    case "orbita": return [{ t: 0, ry: -10, rx: 8, z: 40 }, { t: dur, ry: 10, rx: 4, z: 120 }];
    case "vertigo": return [{ t: 0, z: 0, p: 1800 }, { t: dur, z: 260, p: 700 }];
    case "atravesar": return [{ t: 0, z: 0 }, { t: Math.max(0.1, dur - 0.5), z: 120 }, { t: dur, z: 1600, ease: "in" }];
    case "fijo": return [{ t: 0 }];
    default: return [{ t: 0, z: 0 }, { t: dur, z: 70 }];
  }
};

/** o = inicio de la escena (tiempo absoluto); deriva = respiración sutil de cámara en mano */
export const Camara: React.FC<{ o: number; kf: CamK[]; deriva?: number; children: React.ReactNode }> = ({ o, kf, deriva = 1, children }) => {
  const t = useT() - o;
  const dx = Math.sin(t * 30 / 170) * 1.4 * deriva;
  const dy = Math.cos(t * 30 / 210) * 1.0 * deriva;
  const k = camEn(t, kf);
  return (
    <AbsoluteFill style={{ perspective: k.p, perspectiveOrigin: "50% 45%" }}>
      <AbsoluteFill style={{ transformStyle: "preserve-3d", transform: `translate3d(${k.x}px, ${k.y}px, ${k.z}px) rotateX(${k.rx + dy}deg) rotateY(${k.ry + dx}deg) rotateZ(${k.rz}deg)` }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Capa en el espacio: se desenfoca al alejarse (profundidad de campo) */
export const Capa3D: React.FC<{ z?: number; x?: number; y?: number; ry?: number; rx?: number; opacity?: number; centro?: boolean; nitida?: boolean; children: React.ReactNode }> = ({ z = 0, x = 0, y = 0, ry = 0, rx = 0, opacity = 1, centro = true, nitida = false, children }) => {
  const blur = !nitida && z < -150 ? Math.min(14, (-z - 150) / 60) : 0;
  return (
    <AbsoluteFill style={{ transformStyle: "preserve-3d", alignItems: centro ? "center" : undefined, justifyContent: centro ? "center" : undefined, transform: `translate3d(${x}px, ${y}px, ${z}px) rotateY(${ry}deg) rotateX(${rx}deg)`, opacity, filter: blur ? `blur(${blur}px)` : undefined }}>
      {children}
    </AbsoluteFill>
  );
};

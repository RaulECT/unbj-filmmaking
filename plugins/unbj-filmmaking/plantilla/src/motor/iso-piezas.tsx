// Piezas vectoriales con volumen (v5 · F4) sobre el kit isométrico (motor/iso.tsx), sin instalar nada.
// Unidad del mundo: una persona mide ~2,2; un escritorio 2,2 × 1,1 × 1,1. z hacia arriba.
// Cada pieza deja su sombra de contacto (si el Iso tiene sombras) y se dibuja en orden de pintor:
// quien la use debe llamar las piezas de atrás hacia adelante (menor x + y primero). Ver entornoVector().
import React from "react";
import { C, mezcla, oscurecer } from "./marca";
import { Iso, Mat, mat } from "./iso";

const madera = () => mezcla("#B47C4A", C.bg, 0.12);
const oscuro = () => mat(mezcla(C.text, C.bg, 0.15));

export const escritorio = (I: Iso, x: number, y: number, q = 1, color = madera()) => {
  const m = mat(color), h = 1.05 * q;
  I.sombra(x + 1.1, y + 0.55, 1.2);
  const pata = (px: number, py: number) => I.box(px, py, 0, 0.12, 0.12, h - 0.12, mat(oscurecer(color, 0.2)));
  pata(x + 0.08, y + 0.08); pata(x + 2.0, y + 0.08);
  I.box(x + 1.35, y + 0.1, 0.25 * q, 0.75, 0.9, h - 0.37 * q, m); // cajonera
  pata(x + 0.08, y + 0.9);
  I.box(x, y, h - 0.12, 2.2, 1.1, 0.12, m);
  I.box(x + 2.1, y + 0.4, 0.55 * q, 0.01, 0.3, 0.05, mat(C.text)); // jaladera
  return h;
};
export const silla = (I: Iso, x: number, y: number, color = C.lime) => {
  const m = mat(color);
  I.sombra(x + 0.4, y + 0.4, 0.55);
  I.cyl(x + 0.4, y + 0.4, 0, 0.32, 0.06, oscuro());
  I.cyl(x + 0.4, y + 0.4, 0.06, 0.05, 0.45, oscuro());
  I.box(x, y, 0.5, 0.8, 0.8, 0.14, m);
  I.box(x, y, 0.64, 0.8, 0.14, 0.75, m); // respaldo atrás (lado y)
};
export const laptop = (I: Iso, x: number, y: number, z: number, pantalla = C.card) => {
  I.box(x, y, z, 0.9, 0.62, 0.05, oscuro());
  const P = I.p;
  I.poly([P(x, y, z + 0.05), P(x + 0.9, y, z + 0.05), P(x + 0.9, y - 0.08, z + 0.65), P(x, y - 0.08, z + 0.65)], oscuro()[2]);
  I.poly([P(x + 0.05, y - 0.005, z + 0.1), P(x + 0.85, y - 0.005, z + 0.1), P(x + 0.85, y - 0.075, z + 0.6), P(x + 0.05, y - 0.075, z + 0.6)], pantalla);
  I.poly([P(x + 0.1, y - 0.01, z + 0.48), P(x + 0.5, y - 0.01, z + 0.48), P(x + 0.5, y - 0.05, z + 0.54), P(x + 0.1, y - 0.05, z + 0.54)], C.lime);
};
export const monitor = (I: Iso, x: number, y: number, z: number, ancho = 1.3, pantalla = C.card) => {
  I.box(x + ancho / 2 - 0.2, y, z, 0.4, 0.3, 0.04, oscuro());
  I.box(x + ancho / 2 - 0.05, y + 0.08, z, 0.1, 0.08, 0.35, oscuro());
  I.box(x, y, z + 0.3, ancho, 0.08, 0.8, oscuro());
  const P = I.p, yy = y + 0.085;
  I.poly([P(x + 0.06, yy, z + 0.36), P(x + ancho - 0.06, yy, z + 0.36), P(x + ancho - 0.06, yy, z + 1.04), P(x + 0.06, yy, z + 1.04)], pantalla);
  I.poly([P(x + 0.15, yy, z + 0.85), P(x + ancho * 0.6, yy, z + 0.85), P(x + ancho * 0.6, yy, z + 0.95), P(x + 0.15, yy, z + 0.95)], C.lime);
  I.poly([P(x + 0.15, yy, z + 0.5), P(x + ancho * 0.45, yy, z + 0.5), P(x + ancho * 0.45, yy, z + 0.75), P(x + 0.15, yy, z + 0.75)], mezcla(C.violet, C.card, 0.4));
};
export const libros = (I: Iso, x: number, y: number, z: number, n = 3) => {
  const cs = [C.lime, C.violet, C.text, mezcla(C.lime, C.bg, 0.4)];
  for (let i = 0; i < n; i++) I.box(x + (i % 2) * 0.04, y + (i % 2) * 0.03, z + i * 0.13, 0.55, 0.38, 0.12, mat(cs[i % cs.length]));
  return z + n * 0.13;
};
export const taza = (I: Iso, x: number, y: number, z: number) => {
  I.cyl(x, y, z, 0.11, 0.2, mat(C.card));
  const a = I.p(x + 0.11, y + 0.02, z + 0.15), b = I.p(x + 0.11, y + 0.02, z + 0.05);
  I.raw(<path d={`M${a[0]} ${a[1]} q ${I.s * 0.12} ${(b[1] - a[1]) / 2} 0 ${b[1] - a[1]}`} fill="none" stroke={oscurecer(C.card, 0.2)} strokeWidth={I.s * 0.04} strokeLinecap="round" />);
  I.cyl(x, y, z + 0.17, 0.09, 0.02, mat("#6B3E1F"));
};
export const lampara = (I: Iso, x: number, y: number, z: number) => {
  I.cyl(x, y, z, 0.14, 0.04, oscuro());
  I.cyl(x, y, z + 0.04, 0.025, 0.5, oscuro());
  I.cyl(x, y, z + 0.45, 0.2, 0.28, mat("#F6E3A8"), 1, 0.12);
};
/** planta en maceta con hojas (pinceladas proyectadas) */
export const planta = (I: Iso, x: number, y: number, z = 0, k = 1) => {
  I.sombra(x, y, 0.45 * k, z);
  I.cyl(x, y, z, 0.3 * k, 0.55 * k, mat(C.lime), 1, 0.36 * k);
  I.cyl(x, y, z + 0.5 * k, 0.37 * k, 0.08 * k, mat(oscurecer(C.lime, 0.1)));
  const base = I.p(x, y, z + 0.58 * k), v = mezcla("#4E9A6B", C.violet, 0.25);
  [[-0.9, 1.7], [-0.4, 2.0], [0.15, 2.1], [0.6, 1.8], [1.0, 1.4], [-1.2, 1.2]].forEach(([dx, l], i) => {
    const tx = base[0] + dx * I.s * 0.42 * k, ty = base[1] - l * I.s * 0.55 * k;
    I.raw(<path d={`M${base[0]} ${base[1]} Q ${(base[0] + tx) / 2 - I.s * 0.18 * k} ${(base[1] + ty) / 2} ${tx} ${ty} Q ${(base[0] + tx) / 2 + I.s * 0.18 * k} ${(base[1] + ty) / 2} ${base[0]} ${base[1]} Z`} fill={i % 2 ? oscurecer(v, 0.15) : v} />);
  });
};
export const librero = (I: Iso, x: number, y: number, alto = 2.6, ancho = 1.4) => {
  const m = mat(madera());
  I.sombra(x + ancho / 2, y + 0.3, ancho * 0.7);
  I.box(x, y, 0, ancho, 0.1, alto, m); // fondo
  I.box(x, y, 0, 0.1, 0.55, alto, m);
  const cs = [C.lime, C.violet, C.text, mezcla(C.lime, C.bg, 0.4), mezcla(C.violet, C.bg, 0.4)];
  const pisos = 4;
  for (let i = 0; i < pisos; i++) {
    const z = (i * alto) / pisos;
    I.box(x + 0.1, y + 0.1, z, ancho - 0.2, 0.45, 0.07, m);
    if (i < pisos - 1) for (let j = 0; j < 6; j++) { const hh = 0.32 + ((i * 7 + j * 3) % 4) * 0.05; I.box(x + 0.16 + j * 0.18, y + 0.14, z + 0.07, 0.15, 0.36, hh, mat(cs[(i + j) % cs.length])); }
  }
  I.box(x + ancho - 0.1, y, 0, 0.1, 0.55, alto, m);
};
export const sofa = (I: Iso, x: number, y: number, color = C.violet) => {
  const m = mat(color);
  I.sombra(x + 1.2, y + 0.5, 1.4);
  I.box(x, y, 0, 2.4, 1.0, 0.5, m);
  I.box(x, y, 0.5, 2.4, 0.28, 0.6, m); // respaldo
  I.box(x, y, 0.5, 0.25, 1.0, 0.35, m);
  I.box(x + 0.3, y + 0.3, 0.5, 0.85, 0.65, 0.14, mat(mezcla(color, "#FFFFFF", 0.15)));
  I.box(x + 1.25, y + 0.3, 0.5, 0.85, 0.65, 0.14, mat(mezcla(color, "#FFFFFF", 0.15)));
  I.box(x + 2.15, y, 0.5, 0.25, 1.0, 0.35, m);
};
export const mesa = (I: Iso, x: number, y: number, w = 1.6, dd = 0.9, h = 0.55, color = madera()) => {
  I.sombra(x + w / 2, y + dd / 2, Math.max(w, dd) * 0.55);
  const pata = (px: number, py: number) => I.box(px, py, 0, 0.1, 0.1, h - 0.1, mat(oscurecer(color, 0.2)));
  pata(x + 0.06, y + 0.06); pata(x + w - 0.16, y + 0.06); pata(x + 0.06, y + dd - 0.16);
  I.box(x, y, h - 0.1, w, dd, 0.1, mat(color));
  pata(x + w - 0.16, y + dd - 0.16);
  return h;
};
export const tapete = (I: Iso, x: number, y: number, r = 1.6, color = C.lime) => I.cyl(x, y, 0, r, 0.03, mat(color));
export const microfono = (I: Iso, x: number, y: number, z: number) => {
  I.cyl(x, y, z, 0.16, 0.04, oscuro());
  I.cyl(x, y, z + 0.04, 0.03, 0.45, oscuro());
  const c = I.p(x, y, z + 0.6);
  I.raw(<rect x={c[0] - I.s * 0.1} y={c[1] - I.s * 0.16} width={I.s * 0.2} height={I.s * 0.3} rx={I.s * 0.1} fill={oscurecer(C.text, 0)} />);
  I.raw(<rect x={c[0] - I.s * 0.06} y={c[1] - I.s * 0.12} width={I.s * 0.05} height={I.s * 0.2} rx={I.s * 0.03} fill="rgba(255,255,255,.25)" />);
};
export const puerta = (I: Iso, x: number, y: number) => {
  const m = mat(madera());
  I.box(x, y, 0, 0.12, 0.12, 2.6, m); I.box(x + 1.28, y, 0, 0.12, 0.12, 2.6, m);
  I.box(x, y, 2.5, 1.4, 0.12, 0.12, m);
  const P = I.p;
  I.poly([P(x + 0.12, y + 0.06, 0), P(x + 1.28, y + 0.06, 0), P(x + 1.28, y + 0.06, 2.5), P(x + 0.12, y + 0.06, 2.5)], mat(C.lime)[1]);
  const k = P(x + 1.1, y + 0.07, 1.2);
  I.raw(<circle cx={k[0]} cy={k[1]} r={I.s * 0.05} fill={C.card} />);
};

// ---------- persona con volumen ----------
export type Pose = "parado" | "saluda" | "sentado" | "celebra";
export type Look = { ropa?: string; pantalon?: string; piel?: string; pelo?: string; peinado?: "corto" | "largo" | "chongo" };
export const PIELES = ["#EBC3A4", "#C98C67", "#9A6444", "#6B4330"];
const PELOS = ["#2B1D14", "#5A3825", "#1C1C1C", "#8A5A2B"];
/** look determinista a partir de un nombre o número (variedad sin datos) */
export const lookDe = (semilla: string | number): Look => {
  const n = typeof semilla === "number" ? semilla : [...String(semilla)].reduce((a, c) => a + c.charCodeAt(0), 0);
  const ropas = [C.lime, C.violet, mezcla(C.lime, C.bg, 0.35), C.text, mezcla(C.violet, C.bg, 0.3)];
  return { ropa: ropas[n % ropas.length], pantalon: n % 3 === 0 ? mezcla(C.text, C.bg, 0.25) : "#3B4A6B", piel: PIELES[(n * 7) % 4], pelo: PELOS[(n * 3) % 4], peinado: (["corto", "largo", "chongo"] as const)[(n * 5) % 3] };
};
/**
 * Persona estilizada con volumen: piernas, torso, brazos, cabeza con pelo y ojos.
 * (x, y) = pies; k = escala (1 ≈ 2,2 de alto); t mueve el saludo y la respiración.
 */
export const persona = (I: Iso, x: number, y: number, z = 0, o: Look & { pose?: Pose; k?: number; t?: number } = {}) => {
  const k = o.k ?? 1, t = o.t ?? 0, pose = o.pose ?? "parado";
  const L = { ...lookDe(Math.round(x * 13 + y * 7)), ...o };
  const s = I.s;
  const respira = Math.sin(t * 2.4) * 0.015 * k;
  I.sombra(x, y, 0.42 * k, z);
  const sentado = pose === "sentado";
  const zc = z + (sentado ? 0.55 : 0.95) * k; // cadera
  // piernas
  if (sentado) {
    I.box(x - 0.12 * k, y - 0.25 * k, zc - 0.05 * k, 0.6 * k, 0.5 * k, 0.22 * k, mat(L.pantalon!));
    I.box(x + 0.38 * k, y - 0.22 * k, z, 0.2 * k, 0.18 * k, zc - z, mat(L.pantalon!));
    I.box(x + 0.38 * k, y + 0.04 * k, z, 0.2 * k, 0.18 * k, zc - z, mat(L.pantalon!));
  } else {
    I.cyl(x - 0.1 * k, y + 0.1 * k, z, 0.13 * k, zc - z, mat(L.pantalon!), 1, 0.15 * k);
    I.cyl(x + 0.1 * k, y - 0.1 * k, z, 0.13 * k, zc - z, mat(L.pantalon!), 1, 0.15 * k);
    I.box(x - 0.2 * k, y + 0.0 * k, z, 0.3 * k, 0.2 * k, 0.08 * k, oscuroM());
    I.box(x + 0.0 * k, y - 0.2 * k, z, 0.3 * k, 0.2 * k, 0.08 * k, oscuroM());
  }
  // torso (un poco más ancho en los hombros)
  const ht = 0.85 * k + respira;
  I.cyl(x, y, zc, 0.27 * k, ht, mat(L.ropa!), 1, 0.33 * k);
  // brazos: trazos gruesos con mano
  const hombro = (lado: number) => I.p(x + lado * 0.24 * k, y - lado * 0.24 * k, zc + ht - 0.1 * k);
  const brazo = (lado: number, arriba: boolean) => {
    const a = hombro(lado);
    const ang = arriba ? Math.sin(t * 7) * 0.25 : 0;
    const dx = arriba ? lado * s * 0.38 * k * Math.cos(0.9 + ang) : lado * s * 0.14 * k;
    const dy = arriba ? -s * 0.75 * k * Math.sin(0.9 + ang) - s * 0.1 * k : s * 0.72 * k;
    const b: [number, number] = [a[0] + dx, a[1] + dy];
    I.raw(<line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={oscurecer(L.ropa!, 0.12)} strokeWidth={s * 0.2 * k} strokeLinecap="round" />);
    I.raw(<circle cx={b[0]} cy={b[1]} r={s * 0.1 * k} fill={L.piel} />);
  };
  const celebra = pose === "celebra";
  brazo(1, pose === "saluda" || celebra);
  // cuello y cabeza
  const cz = zc + ht + 0.32 * k;
  const c = I.p(x, y, cz), r = s * 0.3 * k;
  I.raw(<rect x={c[0] - s * 0.08 * k} y={c[1] + r * 0.6} width={s * 0.16 * k} height={s * 0.2 * k} fill={oscurecer(L.piel!, 0.12)} />);
  if (L.peinado === "largo") I.raw(<path d={`M${c[0] - r * 1.05} ${c[1] - r * 0.1} Q ${c[0] - r * 1.15} ${c[1] + r * 1.5} ${c[0] - r * 0.55} ${c[1] + r * 1.55} L ${c[0] + r * 0.55} ${c[1] + r * 1.55} Q ${c[0] + r * 1.15} ${c[1] + r * 1.5} ${c[0] + r * 1.05} ${c[1] - r * 0.1} Z`} fill={L.pelo} />);
  I.raw(<circle cx={c[0]} cy={c[1]} r={r} fill={L.piel} />);
  I.raw(<path d={`M${c[0] + r * 0.35} ${c[1] - r * 0.92} A ${r} ${r} 0 0 1 ${c[0] + r * 0.35} ${c[1] + r * 0.92} A ${r * 0.8} ${r} 0 0 0 ${c[0] + r * 0.35} ${c[1] - r * 0.92} Z`} fill={oscurecer(L.piel!, 0.12)} />);
  // pelo: casquete
  I.raw(<path d={`M${c[0] - r * 1.04} ${c[1] + r * 0.05} A ${r * 1.04} ${r * 1.04} 0 0 1 ${c[0] + r * 1.04} ${c[1] + r * 0.05} Q ${c[0] + r * 0.3} ${c[1] - r * 0.55} ${c[0] - r * 0.4} ${c[1] - r * 0.3} Q ${c[0] - r * 0.8} ${c[1] - r * 0.1} ${c[0] - r * 1.04} ${c[1] + r * 0.05} Z`} fill={L.pelo} />);
  if (L.peinado === "chongo") I.raw(<circle cx={c[0] - r * 0.15} cy={c[1] - r * 1.15} r={r * 0.42} fill={L.pelo} />);
  // ojos
  [-0.32, 0.12].forEach((dx) => I.raw(<ellipse cx={c[0] + dx * r} cy={c[1] + r * 0.18} rx={r * 0.075} ry={r * 0.11} fill={C.text} />));
  I.raw(<path d={`M${c[0] - r * 0.2} ${c[1] + r * 0.5} q ${r * 0.13} ${r * 0.12} ${r * 0.26} 0`} fill="none" stroke={C.text} strokeWidth={r * 0.06} strokeLinecap="round" />);
  // brazo del frente al final (encima del torso)
  brazo(-1, celebra);
};
const oscuroM = (): Mat => mat(mezcla(C.text, C.bg, 0.1));

// ---------- entornos vectoriales (respaldo cuando no hay módulo 3D) ----------
export const ENTORNOS_VECTOR = ["escritorio", "sala", "aula", "biblioteca", "podcast", "plataforma"] as const;
/** Dibuja un entorno sobre una plataforma redonda de la marca. t para la animación de la persona; q (0→1) levanta la plataforma. */
export const entornoVector = (I: Iso, nombre: string, o: { t?: number; q?: number; pose?: Pose; personas?: number; look?: Look } = {}) => {
  const t = o.t ?? 0, q = o.q ?? 1;
  const R = 3.7;
  I.cyl(0, 0, -0.45, R, 0.45 * q, [mezcla(C.cream, "#FFFFFF", 0.5), C.lime, oscurecer(C.lime, 0.2)]);
  if (q < 0.6) return;
  const quien = (x: number, y: number, z = 0, extra: object = {}) => persona(I, x, y, z, { t, k: 1.2, pose: o.pose ?? "parado", ...o.look, ...extra });
  switch (nombre) {
    case "escritorio":
      tapete(I, 0.2, 0.4, 2.0);
      librero(I, -2.6, -2.6, 2.6);
      planta(I, 1.9, -2.0);
      escritorio(I, -1.1, -1.0);
      laptop(I, -0.6, -0.55, 1.05); libros(I, -0.95, -0.9, 1.05, 2); lampara(I, 0.85, -0.75, 1.05); taza(I, 0.55, -0.2, 1.05);
      silla(I, -0.4, 0.55);
      quien(1.7, 1.2, 0, { pose: o.pose ?? "saluda" });
      break;
    case "sala":
      tapete(I, 0, 0.5, 2.3, C.violet);
      planta(I, -2.6, -1.6, 0, 1.1);
      sofa(I, -1.2, -1.6);
      mesa(I, -0.7, 0.4, 1.5, 0.9, 0.5);
      libros(I, -0.4, 0.55, 0.5, 2); taza(I, 0.4, 0.8, 0.5);
      quien(1.9, 1.4);
      break;
    case "aula": {
      const pantalla = mezcla(C.card, C.bg, 0.1);
      monitor(I, -1.2, -3.0, 0.9, 2.4, pantalla); mesa(I, -0.6, -3.1, 1.2, 0.5, 0.9);
      quien(1.6, -2.2, 0, { pose: "saluda" });
      [[-2.2, -0.7], [0.4, -0.7], [-2.2, 1.3], [0.4, 1.3]].forEach(([mx, my], i) => { mesa(I, mx, my, 1.6, 0.8, 0.75); if (i === 1) laptop(I, mx + 0.4, my + 0.15, 0.75); else libros(I, mx + 0.5, my + 0.2, 0.75, 1 + (i % 2)); silla(I, mx + 0.4, my + 0.95); });
      break;
    }
    case "biblioteca":
      tapete(I, 0.3, 0.6, 2.0, C.violet);
      librero(I, -2.9, -2.4, 2.6, 1.4); librero(I, -1.4, -2.4, 2.6, 1.4); librero(I, 0.1, -2.4, 2.6, 1.4);
      mesa(I, 1.5, -0.2, 0.9, 0.9, 0.6); lampara(I, 1.95, 0.25, 0.6);
      quien(0.0, 0.9, 0, { pose: o.pose ?? "parado" });
      planta(I, 2.4, 1.6);
      break;
    case "podcast":
      tapete(I, 0, 0.3, 2.2);
      mesa(I, -1.0, -0.6, 2.0, 1.1, 0.8);
      monitor(I, -0.55, -0.55, 0.8, 1.1); microfono(I, -0.6, 0.15, 0.8); microfono(I, 0.6, 0.15, 0.8); taza(I, 0.75, -0.35, 0.8);
      quien(-0.4, 1.3, 0, { pose: "sentado" }); quien(1.3, 1.0, 0, { pose: "saluda", ...lookDe(5) });
      planta(I, 2.4, -1.6);
      break;
    default: {
      const n = Math.max(1, Math.min(4, o.personas ?? 2));
      for (let i = 0; i < n; i++) quien(-1.2 + (2.4 * i) / Math.max(1, n - 1) * (n > 1 ? 1 : 0), 0.4 - (i % 2) * 0.5, 0, { ...lookDe(i * 3 + 1), pose: o.pose ?? (i % 2 ? "celebra" : "saluda") });
    }
  }
};

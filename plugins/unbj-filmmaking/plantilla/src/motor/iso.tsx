// Kit isométrico (portado del EP. 01): volúmenes de caras planas en tres tonos, sin contornos ni degradados.
// Coordenadas del mundo: x a la derecha-abajo, y a la izquierda-abajo, z hacia arriba. Unidad = s píxeles.
// El orden de dibujo es el orden de llamada (pintor): dibuja de atrás hacia adelante.
// Lo usan las escenas "iso" y las escenas propias (escenas-propias/*.tsx). Ver references/isometrico.md.
import React from "react";
import { useVideoConfig } from "remotion";
import { C, mezcla, oscurecer } from "./marca";

/** material: [arriba, cara izquierda (+y), cara derecha (+x)] */
export type Mat = [string, string, string];
/** material de tres tonos a partir de un color (la luz viene de arriba a la izquierda) */
export const mat = (color: string): Mat => [mezcla(color, "#FFFFFF", 0.12), color, oscurecer(color, 0.22)];
/** materiales de la marca */
export const MATS = {
  get acento() { return mat(C.lime); },
  get secundario() { return mat(C.violet); },
  get suelo() { return [C.losaOeste, C.losaSur, oscurecer(C.losaSur, 0.12)] as Mat; },
  get tarjeta() { return mat(C.card); },
  get texto() { return mat(C.text); },
};

type P2 = [number, number];
const d = (pts: P2[], close = true) => "M" + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L") + (close ? " Z" : "");

const hull = (P: P2[]): P2[] => {
  const pts = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: P2[] = [], up: P2[] = [];
  for (const p of pts) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of pts.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
};

export class Iso {
  els: React.ReactNode[] = [];
  private k = 0;
  /** v5 · F4: contorno fino en cada cara (acabado low-poly) y sombras de contacto (clay). Apagados por defecto. */
  contorno = false;
  sombras = false;
  constructor(public o: P2, public s: number, op: { acabado?: "flat" | "clay" | "low-poly" } = {}) {
    if (op.acabado === "low-poly") this.contorno = true;
    if (op.acabado === "clay" || op.acabado === "low-poly") this.sombras = true;
  }
  /** sombra de contacto suave en el piso (solo con sombras activas) */
  sombra(x: number, y: number, r: number, z = 0, op = 1) {
    if (!this.sombras || op <= 0.001) return this;
    const c = this.p(x, y, z);
    this.els.push(<ellipse key={this.k++} cx={c[0]} cy={c[1]} rx={r * 0.866 * this.s * 1.25} ry={r * 0.5 * this.s * 1.25} fill="rgba(0,0,0,0.2)" opacity={op} filter="url(#isoSombra)" />);
    return this;
  }
  /** cualquier elemento SVG ya proyectado (para piezas con curvas) */
  raw(el: React.ReactElement) { this.els.push(React.cloneElement(el, { key: this.k++ })); return this; }
  p = (x: number, y: number, z: number): P2 => [this.o[0] + (x - y) * 0.866 * this.s, this.o[1] + (x + y) * 0.5 * this.s - z * this.s];

  poly(pts: P2[], fill: string, op = 1) {
    if (op <= 0.001) return this;
    this.els.push(this.contorno
      ? <path key={this.k++} d={d(pts)} fill={fill} opacity={op} stroke={oscurecer(fill, 0.38)} strokeWidth={Math.max(1, this.s * 0.012)} strokeLinejoin="round" />
      : <path key={this.k++} d={d(pts)} fill={fill} opacity={op} />);
    return this;
  }
  line(pts: P2[], stroke: string, w = 2, op = 1, progress = 1) {
    if (op <= 0.001 || progress <= 0) return this;
    this.els.push(<path key={this.k++} d={d(pts, false)} fill="none" stroke={stroke} strokeWidth={w} strokeLinecap="round" opacity={op} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - progress} />);
    return this;
  }
  /** caja alineada a ejes; h puede animarse (extrusión) */
  box(x: number, y: number, z: number, w: number, dd: number, h: number, c: Mat, op = 1) {
    if (h <= 0.0005 || op <= 0.001) return this;
    const P = this.p;
    this.poly([P(x, y + dd, z), P(x + w, y + dd, z), P(x + w, y + dd, z + h), P(x, y + dd, z + h)], c[1], op);
    this.poly([P(x + w, y, z), P(x + w, y + dd, z), P(x + w, y + dd, z + h), P(x + w, y, z + h)], c[2], op);
    this.poly([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + dd, z + h), P(x, y + dd, z + h)], c[0], op);
    return this;
  }
  /** caja girada `rot` (rad) alrededor de su centro en z: para órbitas */
  boxR(cx: number, cy: number, z: number, w: number, dd: number, h: number, rot: number, c: Mat, op = 1) {
    if (h <= 0.0005 || op <= 0.001) return this;
    const cs = Math.cos(rot), sn = Math.sin(rot);
    const corner = (u: number, v: number): [number, number] => [cx + u * cs - v * sn, cy + u * sn + v * cs];
    const base = [corner(-w / 2, -dd / 2), corner(w / 2, -dd / 2), corner(w / 2, dd / 2), corner(-w / 2, dd / 2)];
    const faces: { pts: P2[]; depth: number; col: string }[] = [];
    for (let i = 0; i < 4; i++) {
      const a = base[i], b = base[(i + 1) % 4];
      const nx = b[1] - a[1], ny = -(b[0] - a[0]); // normal hacia afuera (orden horario en pantalla)
      const mx = (a[0] + b[0]) / 2 - cx, my = (a[1] + b[1]) / 2 - cy;
      const out = nx * mx + ny * my > 0 ? 1 : -1;
      const vx = nx * out, vy = ny * out;
      if (vx + vy <= 0) continue; // cara de espaldas a la cámara (que mira desde +x +y)
      const t = Math.atan2(vy, vx) / (Math.PI / 2); // 0 → cara +x (B), 1 → cara +y (A)
      faces.push({ pts: [this.p(a[0], a[1], z), this.p(b[0], b[1], z), this.p(b[0], b[1], z + h), this.p(a[0], a[1], z + h)], depth: a[0] + a[1] + b[0] + b[1], col: t > 0.5 ? c[1] : c[2] });
    }
    faces.sort((f1, f2) => f1.depth - f2.depth).forEach((f) => this.poly(f.pts, f.col, op));
    this.poly(base.map((q) => this.p(q[0], q[1], z + h)), c[0], op);
    return this;
  }
  /** cilindro vertical (r2 = radio superior para formas cónicas) */
  cyl(x: number, y: number, z: number, r: number, h: number, c: Mat, op = 1, r2 = r) {
    if (h <= 0.0005 || op <= 0.001) return this;
    const N = 28, A: P2[] = [], B: P2[] = [];
    for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2; A.push(this.p(x + Math.cos(a) * r, y + Math.sin(a) * r, z)); B.push(this.p(x + Math.cos(a) * r2, y + Math.sin(a) * r2, z + h)); }
    this.poly(hull([...A, ...B]), c[1], op);
    const half: P2[] = [];
    for (let i = 0; i <= 14; i++) { const a = -Math.PI / 4 + (i / 14) * Math.PI; half.push(this.p(x + Math.cos(a) * r, y + Math.sin(a) * r, z)); }
    for (let i = 14; i >= 0; i--) { const a = -Math.PI / 4 + (i / 14) * Math.PI; half.push(this.p(x + Math.cos(a) * r2, y + Math.sin(a) * r2, z + h)); }
    this.poly(half, c[2], op);
    this.poly(B, c[0], op);
    return this;
  }
  /** cilindro acostado sobre el eje y (rodillos del rollo) */
  cylY(x: number, y: number, z: number, r: number, len: number, c: Mat, op = 1) {
    const N = 28, A: P2[] = [], B: P2[] = [];
    for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2; A.push(this.p(x + Math.cos(a) * r, y, z + Math.sin(a) * r)); B.push(this.p(x + Math.cos(a) * r, y + len, z + Math.sin(a) * r)); }
    this.poly(hull([...A, ...B]), c[1], op);
    this.poly(B, c[0], op);
    return this;
  }
  /** figura humana mínima: túnica cónica + hombros + cabeza */
  person(x: number, y: number, z: number, k: number, c: Mat, op = 1, head = C.cream) {
    if (op <= 0.001) return this;
    this.cyl(x, y, z, 0.2 * k, 0.42 * k, c, op, 0.15 * k);
    this.cyl(x, y, z + 0.42 * k, 0.15 * k, 0.12 * k, c, op, 0.11 * k);
    const hp = this.p(x, y, z + 0.66 * k), r = 0.11 * k * this.s;
    this.els.push(<circle key={this.k++} cx={hp[0]} cy={hp[1]} r={r} fill={head} opacity={op} />);
    return this;
  }
  /** extrusión de un perfil en el plano x-z a lo largo de y (tablas de piedra) */
  extrude(profile: [number, number][], y0: number, dd: number, front: string, side: string, back: string, op = 1) {
    const B = profile.map((q) => this.p(q[0], y0, q[1])), F = profile.map((q) => this.p(q[0], y0 + dd, q[1]));
    this.poly(B, back, op);
    for (let i = 0; i < profile.length; i++) { const j = (i + 1) % profile.length; this.poly([F[i], F[j], B[j], B[i]], side, op); }
    this.poly(F, front, op);
    return this;
  }
}

/** Lienzo SVG del tamaño del cuadro para una escena isométrica */
export const IsoSvg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; grano?: boolean; w?: number; h?: number }> = ({ children, style, grano, w, h }) => {
  const vc = useVideoConfig();
  const width = w ?? vc.width, height = h ?? vc.height;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", inset: 0, overflow: "visible", ...style }}>
      <defs>
        <filter id="isoSombra" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9" /></filter>
        {grano && <filter id="isoGrano" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" /><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.09 0" /><feComposite in2="SourceGraphic" operator="in" /></filter>}
      </defs>
      <g>{children}</g>
      {grano && <g filter="url(#isoGrano)">{children}</g>}
    </svg>
  );
};

/** posiciones deterministas en un anillo (multitudes) */
export const anillo = (n: number, rmin: number, rmax: number, seed = 5, evitar?: (p: [number, number]) => boolean) => {
  let s = seed;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const P: [number, number][] = [];
  let tries = 0;
  while (P.length < n && tries < 4000) {
    tries++;
    const a = rnd() * Math.PI * 2, r = rmin + rnd() * (rmax - rmin);
    const p: [number, number] = [Math.cos(a) * r, Math.sin(a) * r];
    if (P.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) > 0.45) && !(evitar && evitar(p))) P.push(p);
  }
  return P.sort((a, b) => a[0] + a[1] - (b[0] + b[1]));
};

/** Pila de láminas por grupos (de abajo hacia arriba), generalización del «libro» del EP. 01.
 *  grupos: [{ n, color, separacion? }] · caer: 0→1 caen en su lugar · elevar[i]: sube el grupo i ·
 *  luz[i]: aclara · apagar[i]: 0→1 hunde en el fondo · grieta: trazo sobre el grupo `grietaEn`.
 *  Devuelve el centro en pantalla de cada grupo (para etiquetas). */
export type GrupoPila = { n: number; color: string; separacion?: number };
export const pila = (I: Iso, grupos: GrupoPila[], o: { caer?: number; elevar?: number[]; luz?: number[]; apagar?: number[]; grieta?: number; grietaEn?: number; ancho?: number; fondo?: number } = {}) => {
  const { caer = 1, elevar = [], luz = [], apagar = [], grieta = 0, grietaEn = -1, ancho = 3.4, fondo = 2.3 } = o;
  const t = 0.16, g = 0.03;
  const total = grupos.reduce((a, x) => a + x.n, 0);
  const centros: [number, number][] = [];
  let z = 0, idx = 0;
  grupos.forEach((gr, gi) => {
    const z0 = z + (elevar[gi] ?? 0) * 0.7;
    let zz = z0;
    for (let i = 0; i < gr.n; i++) {
      const k = Math.max(0, Math.min(1, caer * total * 1.15 - idx));
      let c = mat(gr.color);
      if (luz[gi]) c = [mezcla(c[0], "#FFFFFF", luz[gi] * 0.5), c[1], c[2]];
      if (apagar[gi]) c = c.map((x) => mezcla(x, C.bg, apagar[gi])) as Mat;
      if (k > 0) I.box(0, 0, zz + (1 - k) * 3, ancho, fondo, t, c, Math.min(1, k * 2));
      zz += t + g;
      idx++;
    }
    centros.push(I.p(ancho, fondo / 2, (z0 + zz) / 2));
    if (gi === grietaEn && grieta > 0) {
      const top = zz - g;
      I.line([I.p(0.6, 0, top), I.p(1.4, 0.9, top), I.p(1.1, 1.5, top), I.p(2.2, 2.3, top)], C.text, 4, 1, grieta);
    }
    z = zz + (gr.separacion ?? 0.35);
  });
  return centros;
};

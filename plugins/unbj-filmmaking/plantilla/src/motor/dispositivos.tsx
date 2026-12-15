// Dispositivos (v5 · F1): marcos dibujados en CSS/SVG, sin imágenes con licencia.
// celular · tablet (vertical u horizontal) · laptop · monitor, más la mano que sostiene y el escritorio.
// Cada pantalla se diseña a un ancho fijo en puntos (como el celular a 390): el scroll y los toques
// se dan en esos puntos y aquí se pasan a píxeles según el tamaño al que se dibuje el dispositivo.
import React from "react";
import { Img } from "remotion";
import { C, sombra, mezcla, oscurecer } from "./marca";
import { img } from "./piezas";
import { PantallaUI, UI } from "./ui";

export type TipoDispositivo = "celular" | "tablet" | "laptop" | "monitor";
/** ancho de diseño de la pantalla (puntos) y proporción alto/ancho de la pantalla */
export const DISPOSITIVOS: Record<TipoDispositivo, { ancho: number; prop: number; propH?: number; desc: string }> = {
  celular: { ancho: 390, prop: 844 / 390, desc: "celular con pantalla de 390 pt (captura vertical 1170×2532 o similar)" },
  tablet: { ancho: 820, prop: 1180 / 820, propH: 820 / 1180, desc: "tablet de 820 pt; vertical u horizontal (captura 1640×2360)" },
  laptop: { ancho: 1440, prop: 900 / 1440, desc: "laptop con base; pantalla de 1440 pt (captura 2880×1800)" },
  monitor: { ancho: 1440, prop: 810 / 1440, desc: "monitor con pie; pantalla de 1440 pt (captura 2560×1440)" },
};

export type Toque = { x: number; y: number; at: number };
type Pantalla = {
  src?: string;
  /** pantalla recreada (si no hay captura) */
  ui?: UI;
  /** desplazamiento vertical en puntos de diseño */
  scroll?: number;
  toques?: Toque[];
  t?: number;
  children?: React.ReactNode;
  /** zona de la captura que debe verse (píxeles de la imagen) y medidas de la imagen (las completa validar) */
  foco?: { x: number; y: number; w: number; h: number };
  medidas?: { w: number; h: number };
};

const cl = (v: number) => Math.max(0, Math.min(1, v));
const MARCO = "#151515";

/** posición del recorte (object-position) para que el centro del foco quede lo más al centro posible de una pantalla de proporción prop */
const encuadre = (f: NonNullable<Pantalla["foco"]>, m: NonNullable<Pantalla["medidas"]>, prop: number) => {
  const s = Math.max(1 / m.w, prop / m.h); // pantalla de ancho 1 y alto prop
  const eje = (centro: number, img_: number, caja: number) => (img_ - caja > 1e-4 ? cl((centro - caja / 2) / (img_ - caja)) * 100 : 50);
  return `${eje((f.x + f.w / 2) * s, m.w * s, 1).toFixed(2)}% ${eje((f.y + f.h / 2) * s, m.h * s, prop).toFixed(2)}%`;
};

/** Contenido de la pantalla: captura que se desplaza, toques y lo que se ponga encima (en puntos de diseño). */
const Contenido: React.FC<Pantalla & { w: number; ancho: number; prop: number }> = ({ src, ui, scroll = 0, toques = [], t = 0, children, w, ancho, prop, foco, medidas }) => {
  const k = w / ancho;
  // sin foco: desde arriba, y si la captura es más baja que la pantalla se amplía hasta llenarla (sin franja vacía)
  const ajuste: React.CSSProperties = foco && medidas && !scroll ? { height: "100%", objectPosition: encuadre(foco, medidas, prop) } : { minHeight: "100%", objectPosition: "50% 0" };
  return (
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", background: C.card }}>
      {src && <Img src={img(src)} style={{ width: "100%", display: "block", objectFit: "cover", ...ajuste, transform: `translateY(${(-scroll * k).toFixed(2)}px)` }} />}
      {!src && ui && <div style={{ position: "absolute", left: 0, top: 0, width: ancho, transform: `scale(${k}) translateY(${(-scroll).toFixed(2)}px)`, transformOrigin: "0 0" }}><PantallaUI ui={ui} w={ancho} t={t} /></div>}
      <div style={{ position: "absolute", left: 0, top: 0, width: ancho, transform: `scale(${k})`, transformOrigin: "0 0" }}>
        {children}
        {toques.map((q, i) => {
          const p = cl((t - q.at) / 0.5);
          if (t < q.at - 0.25 || p >= 1) return null;
          const dedo = cl((t - q.at + 0.25) / 0.25);
          return (
            <React.Fragment key={i}>
              {t < q.at + 0.1 && <div style={{ position: "absolute", left: q.x - 30, top: q.y - 30, width: 60, height: 60, borderRadius: 99, background: "rgba(0,0,0,.18)", transform: `scale(${0.6 + 0.4 * dedo})`, opacity: dedo }} />}
              {t >= q.at && <div style={{ position: "absolute", left: q.x - 34, top: q.y - 34, width: 68, height: 68, borderRadius: 99, border: `5px solid ${C.lime}`, transform: `scale(${0.5 + p})`, opacity: 1 - p }} />}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

/** Alto total del dispositivo dibujado a ancho w (para componer). */
export const altoDispositivo = (tipo: TipoDispositivo, w: number, horizontal = false) => {
  if (tipo === "celular") return w * 2.06;
  if (tipo === "tablet") return horizontal ? w * 0.74 : w * 1.36;
  if (tipo === "laptop") return w * 0.86 * 0.63 + w * 0.035;
  return w * 0.6 + w * 0.2;
};

export const Celular: React.FC<Pantalla & { w: number; style?: React.CSSProperties }> = ({ w, style, ...p }) => {
  const h = w * 2.06, b = w * 0.035;
  return (
    <div style={{ position: "absolute", width: w, height: h, borderRadius: w * 0.16, background: MARCO, padding: b, boxSizing: "border-box", boxShadow: `0 ${w * 0.08}px ${w * 0.2}px ${sombra(0.35)}, inset 0 0 0 ${w * 0.008}px #3a3a3a`, ...style }}>
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: w * 0.13, overflow: "hidden" }}>
        <Contenido {...p} w={w - 2 * b} ancho={DISPOSITIVOS.celular.ancho} prop={DISPOSITIVOS.celular.prop} />
        <div style={{ position: "absolute", top: w * 0.03, left: "50%", width: w * 0.3, height: w * 0.085, marginLeft: -w * 0.15, borderRadius: 99, background: "#111" }} />
      </div>
    </div>
  );
};

export const Tablet: React.FC<Pantalla & { w: number; horizontal?: boolean; style?: React.CSSProperties }> = ({ w, horizontal, style, ...p }) => {
  const h = horizontal ? w * 0.74 : w * 1.36, b = w * (horizontal ? 0.03 : 0.04);
  return (
    <div style={{ position: "absolute", width: w, height: h, borderRadius: w * 0.06, background: MARCO, padding: b, boxSizing: "border-box", boxShadow: `0 ${w * 0.06}px ${w * 0.16}px ${sombra(0.3)}, inset 0 0 0 ${w * 0.006}px #3a3a3a`, ...style }}>
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: w * 0.03, overflow: "hidden" }}>
        <Contenido {...p} w={w - 2 * b} ancho={horizontal ? 1180 : DISPOSITIVOS.tablet.ancho} prop={horizontal ? DISPOSITIVOS.tablet.propH! : DISPOSITIVOS.tablet.prop} />
      </div>
    </div>
  );
};

export const Laptop: React.FC<Pantalla & { w: number; style?: React.CSSProperties }> = ({ w, style, ...p }) => {
  const sw = w * 0.86, sh = sw * 0.63, b = w * 0.018;
  const base = mezcla("#d9d6cf", C.bg, 0.25);
  return (
    <div style={{ position: "absolute", width: w, ...style }}>
      <div style={{ width: sw, height: sh, margin: "0 auto", borderRadius: `${w * 0.025}px ${w * 0.025}px ${w * 0.006}px ${w * 0.006}px`, background: MARCO, padding: b, paddingBottom: b * 1.6, boxSizing: "border-box", boxShadow: `inset 0 0 0 ${w * 0.003}px #3a3a3a` }}>
        <div style={{ width: "100%", height: "100%", overflow: "hidden", borderRadius: w * 0.004 }}>
          <Contenido {...p} w={sw - 2 * b} ancho={DISPOSITIVOS.laptop.ancho} prop={DISPOSITIVOS.laptop.prop} />
        </div>
      </div>
      <div style={{ height: w * 0.035, background: `linear-gradient(${base}, ${oscurecer(base, 0.14)})`, borderRadius: `${w * 0.004}px ${w * 0.004}px ${w * 0.04}px ${w * 0.04}px`, boxShadow: `0 ${w * 0.05}px ${w * 0.08}px ${sombra(0.3)}` }}>
        <div style={{ width: w * 0.14, height: w * 0.012, margin: "0 auto", background: oscurecer(base, 0.2), borderRadius: `0 0 ${w * 0.01}px ${w * 0.01}px` }} />
      </div>
    </div>
  );
};

export const Monitor: React.FC<Pantalla & { w: number; style?: React.CSSProperties }> = ({ w, style, ...p }) => {
  const sh = w * 0.6, b = w * 0.016;
  const pie = mezcla("#cfccc4", C.bg, 0.25);
  return (
    <div style={{ position: "absolute", width: w, ...style }}>
      <div style={{ width: w, height: sh, borderRadius: w * 0.016, background: MARCO, padding: b, boxSizing: "border-box", boxShadow: `0 ${w * 0.04}px ${w * 0.1}px ${sombra(0.28)}` }}>
        <div style={{ width: "100%", height: "100%", overflow: "hidden", borderRadius: w * 0.004 }}>
          <Contenido {...p} w={w - 2 * b} ancho={DISPOSITIVOS.monitor.ancho} prop={DISPOSITIVOS.monitor.prop} />
        </div>
      </div>
      <div style={{ width: w * 0.1, height: w * 0.16, margin: "0 auto", background: `linear-gradient(90deg, ${oscurecer(pie, 0.12)}, ${pie}, ${oscurecer(pie, 0.12)})` }} />
      <div style={{ width: w * 0.34, height: w * 0.035, margin: "0 auto", borderRadius: `${w * 0.01}px ${w * 0.01}px ${w * 0.02}px ${w * 0.02}px`, background: `linear-gradient(${pie}, ${oscurecer(pie, 0.15)})`, boxShadow: `0 ${w * 0.02}px ${w * 0.04}px ${sombra(0.25)}` }} />
    </div>
  );
};

/** Cualquier dispositivo por nombre. */
export const Dispositivo: React.FC<Pantalla & { tipo: TipoDispositivo; w: number; horizontal?: boolean; style?: React.CSSProperties }> = ({ tipo, ...p }) =>
  tipo === "tablet" ? <Tablet {...p} /> : tipo === "laptop" ? <Laptop {...p} /> : tipo === "monitor" ? <Monitor {...p} /> : <Celular {...p} />;

// ---------- mano que sostiene el celular (vectorial, tono elegible) ----------
export const TONOS_PIEL: Record<string, { base: string; sombra: string; luz: string; linea: string; una: string }> = {
  claro: { base: "#EBC3A4", sombra: "#D3A281", luz: "#F6D8C1", linea: "#A9765A", una: "#F8E2D3" },
  medio: { base: "#C98C67", sombra: "#A96F4D", luz: "#E0AA86", linea: "#8A5638", una: "#EDC3A6" },
  moreno: { base: "#9A6444", sombra: "#7D4E33", luz: "#B47A57", linea: "#5E3823", una: "#D2A588" },
  oscuro: { base: "#6B4330", sombra: "#553323", luz: "#80543E", linea: "#3B2216", una: "#B48B76" },
};
/**
 * Mano izquierda vista de frente. Se dibuja en dos capas alrededor del celular:
 * "atras" (palma y muñeca) antes del celular, "frente" (pulgar y dedos) después.
 * w = ancho del celular; la mano se coloca respecto a la esquina superior izquierda del celular.
 */
export const ManoSostiene: React.FC<{ capa: "atras" | "frente"; w: number; tono?: string; manga?: string }> = ({ capa, w, tono = "medio", manga = oscurecer(C.lime, 0.22) }) => {
  const P = TONOS_PIEL[tono] ?? TONOS_PIEL.medio;
  // el SVG mide 640×1120 para un celular de 400; el celular ocupa x 100–500 y termina en y≈400
  const k = w / 400;
  const caja: React.CSSProperties = { position: "absolute", left: -100 * k, top: 420 * k, overflow: "visible" };
  const L = { stroke: P.linea, strokeWidth: 4, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  if (capa === "atras")
    return (
      <svg width={640 * k} height={1120 * k} viewBox="0 0 640 1120" style={caja}>
        <path d="M70 330 C 60 220, 150 150, 260 150 L 500 140 C 580 140, 605 210, 596 310 C 586 430, 540 530, 470 600 C 440 660, 430 760, 440 1120 L 200 1120 C 210 800, 190 690, 140 610 C 95 540, 76 430, 70 330 Z" fill={P.base} {...L} />
        <path d="M140 610 C 190 690, 210 800, 200 1120 L 270 1120 C 270 820, 250 700, 215 620 Z" fill={P.sombra} />
        <rect x="150" y="1000" width="340" height="140" rx="36" fill={manga} />
        <rect x="150" y="1000" width="340" height="22" rx="11" fill="rgba(0,0,0,0.15)" />
      </svg>
    );
  const dedos = [{ y: 70, l: 96, g: 60 }, { y: 132, l: 104, g: 62 }, { y: 196, l: 98, g: 60 }, { y: 256, l: 80, g: 54 }];
  return (
    <svg width={640 * k} height={1120 * k} viewBox="0 0 640 1120" style={caja}>
      {dedos.slice().reverse().map((d, i) => {
        const x1 = 588, x0 = x1 - d.l, r = d.g / 2;
        const forma = `M${x1} ${d.y - r} L${x0 + r} ${d.y - r + 3} A${r} ${r - 2} 0 0 0 ${x0 + r} ${d.y + r - 1}`;
        return (
          <g key={i} transform={`rotate(-7 ${x1} ${d.y})`}>
            <path d={`${forma} L${x1} ${d.y + r} Z`} fill={P.base} />
            <path d={`${forma} L${x1 - 14} ${d.y + r - 0.5}`} fill="none" {...L} />
            <path d={`M${x0 + r} ${d.y + r - 12} L${x1} ${d.y + r - 8} L${x1} ${d.y + r} L${x0 + r} ${d.y + r - 1} Z`} fill={P.sombra} opacity={0.7} />
            <path d={`M${x0 + r + 22} ${d.y - r + 12} q -6 ${r - 12} 0 ${2 * r - 24}`} fill="none" stroke={P.linea} strokeWidth={2.5} strokeLinecap="round" opacity={0.55} />
          </g>
        );
      })}
      <path d="M72 420 C 70 330, 110 250, 160 200 C 185 175, 222 168, 240 186 C 258 204, 250 232, 228 252 C 196 282, 176 330, 172 380 C 168 430, 150 470, 120 480 C 92 488, 74 460, 72 420 Z" fill={P.base} {...L} />
      <path d="M72 420 C 70 340, 100 270, 140 225 C 120 290, 112 360, 120 480 C 92 488, 74 460, 72 420 Z" fill={P.sombra} opacity={0.8} />
      <path d="M196 196 C 212 184, 232 186, 238 198 C 244 212, 232 226, 218 230 C 204 232, 190 210, 196 196 Z" fill={P.una} stroke={P.linea} strokeWidth={2} />
      <path d="M150 330 q 14 6 24 2" fill="none" stroke={P.linea} strokeWidth={2.5} strokeLinecap="round" opacity={0.6} />
    </svg>
  );
};

// ---------- escritorio vectorial bajo la laptop o el monitor ----------
/** Superficie de escritorio con planta y taza. y = altura (px) donde apoya el dispositivo. */
export const Escritorio: React.FC<{ y: number; ancho?: number; x?: number }> = ({ y, ancho = 1300, x = (1080 - 1300) / 2 }) => {
  const madera = mezcla("#B07A47", C.bg, 0.15);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: ancho, height: 900, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 60, background: `linear-gradient(${mezcla(madera, "#ffffff", 0.18)}, ${madera})`, borderRadius: 10 }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 60, height: 26, background: oscurecer(madera, 0.25), borderRadius: "0 0 10px 10px" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 86, height: 160, background: `linear-gradient(${sombra(0.18)}, transparent)` }} />
      {/* taza */}
      <svg width={120} height={130} viewBox="0 0 120 130" style={{ position: "absolute", right: 110, top: -118 }}>
        <ellipse cx={52} cy={124} rx={46} ry={6} fill={sombra(0.18)} />
        <path d="M14 22 L90 22 L84 118 Q52 128 20 118 Z" fill={C.card} stroke={oscurecer(C.card, 0.2)} strokeWidth={3} />
        <path d="M88 44 q 28 4 22 30 q -6 22 -26 20" fill="none" stroke={oscurecer(C.card, 0.2)} strokeWidth={9} strokeLinecap="round" />
        <ellipse cx={52} cy={22} rx={38} ry={8} fill={oscurecer("#6B3E1F", 0.1)} />
        <rect x={30} y={60} width={44} height={8} rx={4} fill={C.lime} />
      </svg>
      {/* planta */}
      <svg width={170} height={260} viewBox="0 0 170 260" style={{ position: "absolute", left: 70, top: -250 }}>
        {[[-28, 150], [-8, 175], [12, 160], [30, 140], [-45, 120]].map(([a, l], i) => (
          <path key={i} d={`M85 170 q ${a * 0.6} ${-l * 0.5} ${a} ${-l} q ${-a * 0.9} ${l * 0.35} ${-a} ${l}`} fill={i % 2 ? oscurecer(C.violet, 0.1) : C.violet} />
        ))}
        <path d="M45 170 L125 170 L115 252 Q85 258 55 252 Z" fill={C.lime} />
        <rect x={40} y={162} width={90} height={18} rx={6} fill={oscurecer(C.lime, 0.15)} />
      </svg>
    </div>
  );
};

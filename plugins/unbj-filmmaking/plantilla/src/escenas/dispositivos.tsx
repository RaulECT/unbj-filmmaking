// Escenas de dispositivos (v5 · F1): dispositivo · ecosistema
// Elásticas y por datos; usan el reloj del motor (useEscena), así funcionan con pases, toma y fx.
import React from "react";
import { AbsoluteFill, Easing } from "remotion";
import type { Sfx } from "../motor/linea";
import { resorte, mano } from "../motor/anim";
import { Dispositivo, ManoSostiene, Escritorio, altoDispositivo, TipoDispositivo, Toque, DISPOSITIVOS } from "../motor/dispositivos";
import { PiezaUI, Pieza } from "../motor/ui";
import { sombra } from "../motor/marca";
import { nueva, def } from "./editorial";
import { Cabeza, Velo } from "./cinetico";
import { C, BODY, OSCURO } from "../motor/marca";
import { TextoCinetico } from "../motor/texto";

const cl = (v: number) => Math.max(0, Math.min(1, v));
const io = Easing.inOut(Easing.cubic);
const sal = Easing.bezier(0.16, 1, 0.3, 1);

/** scroll: número de puntos, o { a: puntos, en?: ancla, dura?: s } */
const leerScroll = (s: any, en: (a: any, d: number) => number, t: number) => {
  if (s === undefined || s === null) return 0;
  const o = typeof s === "number" ? { a: s } : s;
  const a = en(o.en, 0.6), d = o.dura ?? 0.9;
  return (o.a ?? 0) * io(cl((t - a) / d));
};
const leerToques = (ts: any[] | undefined, en: (a: any, d: number) => number): Toque[] =>
  (ts ?? []).map((q, i) => ({ x: q.x, y: q.y, at: en(q.en, 0.55 + i * 0.5) }));

/** ancho al que se dibuja cada dispositivo cuando va solo */
const ANCHO_SOLO = (tipo: TipoDispositivo, horizontal: boolean, conMano: boolean) =>
  tipo === "celular" ? (conMano ? 430 : 480) : tipo === "tablet" ? (horizontal ? 920 : 640) : tipo === "laptop" ? 1000 : 920;

// ---------- dispositivo: un dispositivo con su pantalla, scroll, toques y contexto (mano o escritorio) ----------
// { dispositivo: "celular"|"tablet"|"laptop"|"monitor", pantalla | ui, horizontal?, scroll?, toques?: [{x,y,en}], salen?,
//   mano?: true|"claro"|"medio"|"moreno"|"oscuro", escritorio?, titulo?, etiqueta?, anim?,
//   composicion?: arriba|gigante|lado|abajo|detras|inclinado|partido|esquina, fondo?: claro|crema|degradado|puntos|oscuro|acento }
// Si faltan composición y fondo, se eligen solos por el número de escena: escenas seguidas nunca se ven igual.
export const COMPOSICIONES = ["arriba", "gigante", "lado", "abajo", "detras", "inclinado", "partido", "esquina"] as const;
export const FONDOS_DISP = ["claro", "crema", "degradado", "puntos", "oscuro", "acento", "ninguno"] as const;
type Comp = (typeof COMPOSICIONES)[number];
type Fondo = (typeof FONDOS_DISP)[number];
const ROTA_ANGOSTO: Comp[] = ["lado", "inclinado", "detras", "partido", "gigante", "esquina"];
const ROTA_ANCHO: Comp[] = ["inclinado", "abajo", "partido", "gigante"];
const ROTA_FONDO: Fondo[] = ["claro", "degradado", "oscuro", "crema", "acento", "puntos"];
const compAuto = (angosto: boolean, i: number): Comp => (angosto ? ROTA_ANGOSTO : ROTA_ANCHO)[i % (angosto ? ROTA_ANGOSTO.length : ROTA_ANCHO.length)];
/** fondo automático: en "partido" el color va en la franja, así que el fondo queda claro */
export const fondoAuto = (e: any, i: number, comp?: Comp): Fondo => (FONDOS_DISP.includes(e.fondo) ? e.fondo : comp === "partido" ? "claro" : ROTA_FONDO[i % ROTA_FONDO.length]);
/** colores del texto según el fondo */
export const tinta = (f: Fondo) => (f === "oscuro" ? { tx: OSCURO ? C.text : C.bg, ac: C.lime, et: C.lime } : f === "acento" ? { tx: "#FFFFFF", ac: C.ink, et: C.ink } : { tx: C.text, ac: C.lime, et: C.lime });
export const colorFondo = (f: Fondo) => (f === "oscuro" ? C.ink : f === "acento" ? C.lime : f === "crema" ? C.cream : C.bg);
// las luces también se salen del escenario: con porcentajes sobre 1080×1920 se cortaban con un borde recto en 16:9
const LUZ: React.CSSProperties = { position: "absolute", inset: -3060 };
// "ninguno": sin fondo propio, se ve el fondo del look (p. ej. la rejilla de tecno)
export const FondoDisp: React.FC<{ f: Fondo; t: number }> = ({ f, t }) => f === "ninguno" ? null : (
  <AbsoluteFill>
    {/* el color y los puntos se extienden más allá del escenario 1080×1920 (formatos anchos); 3060 = 90 × 34, no corre la trama */}
    <div style={{ position: "absolute", inset: -3060, background: colorFondo(f) }} />
    {f === "degradado" && <div style={{ ...LUZ, background: `radial-gradient(circle 755px at ${3060 + 324 + 86 * Math.sin(t * 0.6)}px ${3060 + 1498}px, ${C.lime}38, transparent), radial-gradient(circle 716px at ${3060 + 918}px ${3060 + 384}px, ${C.violet}30, transparent)` }} />}
    {f === "puntos" && <div style={{ position: "absolute", inset: -3060, backgroundImage: `radial-gradient(${C.line} 2px, transparent 2px)`, backgroundSize: "34px 34px", backgroundPosition: `0 ${-t * 20}px`, opacity: 0.9 }} />}
    {f === "oscuro" && <div style={{ ...LUZ, background: `radial-gradient(ellipse 504px 971px at ${3060 + 648}px ${3060 + 1248}px, ${C.lime}2A, transparent)` }} />}
    {f === "acento" && <div style={{ ...LUZ, background: `radial-gradient(circle 771px at ${3060 + 756}px ${3060 + 576}px, rgba(255,255,255,.18), transparent), radial-gradient(circle 869px at ${3060 + 216}px ${3060 + 1728}px, rgba(0,0,0,.14), transparent)` }} />}
  </AbsoluteFill>
);
/**
 * Título en bloque: eyebrow + texto cinético. escalonado: lo que va fuera de la *cursiva* se escribe chico
 * y la cursiva enorme en su propio renglón (tamaños mezclados, como en un cartel).
 */
export const Bloque: React.FC<{ e: any; t: number; at?: number; tam: number; alinear: "left" | "center" | "right"; style: React.CSSProperties; f?: Fondo; escalonado?: boolean; ancho?: number }> = ({ e, t, at = 0.15, tam, alinear, style, f = "claro", escalonado, ancho = 900 }) => {
  const c = tinta(f as Fondo);
  const tit = String(e.titulo ?? "");
  const m = tit.match(/^(.*?)\*([^*]+)\*(.*)$/);
  const al = alinear === "right" ? "left" : alinear; // TextoCinetico alinea left|center; right se hace con el contenedor
  const eyebrow = e.etiqueta && <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: Math.max(26, Math.min(40, tam * 0.24)), letterSpacing: "0.16em", color: c.et, opacity: cl((t - at) / 0.35), marginBottom: tam * 0.12 }}>{String(e.etiqueta).toUpperCase()}</div>;
  if (escalonado && m) {
    const [, pre, acento, post] = m;
    const grande = tamPara(acento, ancho, 300, 120, 1.05);
    const chico = Math.round(Math.min(tam * 0.62, grande * 0.42));
    return (
      <div style={{ position: "absolute", textAlign: alinear, display: "flex", flexDirection: "column", alignItems: alinear === "right" ? "flex-end" : alinear === "center" ? "center" : "flex-start", ...style }}>
        {eyebrow}
        {pre.trim() && <TextoCinetico texto={pre.trim()} t={t} at={at + 0.06} anim={e.anim ?? "letras"} tam={chico} color={c.tx} acento={c.ac} alinear={al} />}
        <div style={{ marginTop: -grande * 0.08, marginBottom: -grande * 0.06 }}><TextoCinetico texto={`*${acento}*`} t={t} at={at + 0.22} anim={e.anim ?? "letras"} tam={grande} color={c.tx} acento={c.ac} alinear={al} /></div>
        {post.trim() && <TextoCinetico texto={post.trim()} t={t} at={at + 0.36} anim={e.anim ?? "letras"} tam={chico} color={c.tx} acento={c.ac} alinear={al} />}
      </div>
    );
  }
  return (
    <div style={{ position: "absolute", textAlign: alinear, ...style }}>
      {eyebrow}
      <TextoCinetico texto={tit} t={t} at={at + 0.06} anim={e.anim ?? "letras"} tam={tam} color={c.tx} acento={c.ac} alinear={al} style={alinear === "right" ? { textAlign: "right" } : undefined} />
    </div>
  );
};
/** tamaño que llena el ancho: más grande cuanto más corta la palabra más larga */
export const tamPara = (titulo: string, ancho: number, max: number, min = 84, lineas = 2.6) => {
  const limpio = String(titulo ?? "").replace(/[*~]/g, "");
  const larga = Math.max(...limpio.split(/\s+/).map((w) => w.length), 4);
  // que la palabra más larga quepa en el ancho y que el título no pase de ~lineas renglones
  return Math.round(Math.max(min, Math.min(max, ancho / (larga * 0.7), (ancho * lineas) / (limpio.length * 0.54))));
};
/** Pieza que se despega de la pantalla y flota a un lado del dispositivo, con sombra y profundidad. */
const Sale: React.FC<{ q: Pieza & { at: number }; i: number; t: number; caja: { left: number; top: number; w: number; h: number }; src?: string; ancho: number }> = ({ q, i, t, caja, src, ancho }) => {
  const p = resorte(t, q.at, "rebote");
  if (t < q.at - 0.02) return null;
  const f = mano(t, 0.6 * p, "s" + i);
  const der = i % 2 === 0;
  const s = 1.15;
  // de la pantalla hacia afuera: sale del centro del dispositivo y queda medio afuera de su borde
  const x0 = caja.left + caja.w * 0.5 - 180, y0 = caja.top + caja.h * (0.25 + 0.17 * i);
  const x1 = Math.max(40, Math.min(1040 - 380, der ? caja.left + caja.w * 0.62 : caja.left - 220));
  const y1 = Math.max(560, Math.min(1720, caja.top + caja.h * (0.12 + 0.22 * i)));
  const x = x0 + (x1 - x0) * p + f.x, y = y0 + (y1 - y0) * p + f.y;
  const rot = (der ? -1 : 1) * (5 - 2 * i % 3);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(rot * p).toFixed(2)}deg) scale(${(0.55 + 0.45 * p).toFixed(4)})`, transformOrigin: "50% 50%", opacity: cl(p * 3), filter: `drop-shadow(0 ${(34 * p).toFixed(1)}px ${(44 * p).toFixed(1)}px ${sombra(0.3 * p)})` }}>
      <PiezaUI p={q} s={s} t={t} at={q.at} src={src} anchoDiseno={ancho} />
    </div>
  );
};
const Solo = nueva(({ ctx, k }) => {
  const e = ctx.e, t = k.t;
  const tipo: TipoDispositivo = e.dispositivo ?? "celular";
  const horizontal = !!e.horizontal && tipo === "tablet";
  const conMano = !!e.mano && tipo === "celular";
  const tono = typeof e.mano === "string" ? e.mano : "medio";
  const angosto = tipo === "celular" || (tipo === "tablet" && !horizontal);
  let comp: Comp = e.titulo ? ((COMPOSICIONES as readonly string[]).includes(e.composicion) ? e.composicion : e.salen?.length ? (["partido", "inclinado", "arriba"] as Comp[])[ctx.i % 3] : compAuto(angosto, ctx.i)) : "arriba";
  if (!angosto && (comp === "lado" || comp === "detras" || comp === "esquina")) comp = "inclinado";
  // la mano sostiene el celular derecho: con ella solo van composiciones sin giro
  if (conMano && (comp === "lado" || comp === "detras" || comp === "esquina" || comp === "inclinado")) comp = "gigante";
  const f = fondoAuto(e, ctx.i, comp);
  const escritorio = (e.escritorio ?? ((tipo === "laptop" || tipo === "monitor") && comp !== "inclinado" && comp !== "partido")) && tipo !== "celular";
  const titulo = String(e.titulo ?? "");
  const conAcento = /\*[^*]+\*/.test(titulo);
  // tamaño y lugar del dispositivo, giro 3D y texto por composición (escenario 1080×1920)
  let w = ANCHO_SOLO(tipo, horizontal, conMano), left = 0, top = 0;
  let r3 = { rx: 0, ry: 0, rz: 0 };
  let detras = false;
  let texto: { tam: number; alinear: "left" | "center" | "right"; style: React.CSSProperties; escalonado?: boolean; ancho?: number } | null = null;
  const alto = (x: number) => altoDispositivo(tipo, x, horizontal);
  switch (comp) {
    case "lado": {
      // dispositivo grande a la derecha, cortado por el borde; texto enorme apilado a la izquierda
      w = tipo === "celular" ? 560 : 760; left = 1080 - w * 0.78; top = 560;
      const tam = tamPara(titulo, 560, 170, 90, 4);
      texto = { tam, alinear: "left", style: { left: 64, width: 570, top: 820 - tam * 1.2 } };
      r3.rz = 4;
      break;
    }
    case "gigante": {
      // texto que llena el ancho arriba y el dispositivo más grande, saliendo por abajo
      w = angosto ? (tipo === "celular" ? 600 : 820) : Math.min(1180, w * 1.15);
      texto = { tam: tamPara(titulo, 940, 190, 110), alinear: "center", style: { left: 70, right: 70, top: 200 } };
      left = (1080 - w) / 2; top = angosto ? 900 : Math.min(1860 - alto(w), 960);
      break;
    }
    case "abajo": {
      w = angosto ? (tipo === "celular" ? 440 : 600) : Math.min(1120, w * 1.1);
      left = (1080 - w) / 2; top = 300;
      texto = { tam: tamPara(titulo, 900, 150, 96), alinear: "center", style: { left: 80, right: 80, top: top + alto(w) + (escritorio ? 230 : 110) }, escalonado: conAcento };
      break;
    }
    case "detras": {
      // título gigante, una palabra por renglón, detrás del dispositivo que va adelante y a la derecha
      detras = true;
      w = tipo === "celular" ? 470 : 640; left = 1080 - w - 40; top = 640;
      const pals = titulo.replace(/[*~]/g, "").split(/\s+/).filter(Boolean);
      const larga = Math.max(...pals.map((x) => x.length), 3);
      const tam = Math.round(Math.max(150, Math.min(300, 1000 / (larga * 0.62), 1500 / (pals.length * 1.05))));
      // una palabra por renglón, centrado en vertical
      texto = { tam, alinear: "left", style: { left: 50, width: Math.max(...pals.map((x) => x.length)) * tam * 0.62 + 20, top: Math.max(230, 1000 - pals.length * tam * 0.55) } };
      r3 = { rx: 0, ry: -14, rz: -3 };
      break;
    }
    case "inclinado": {
      // dispositivo en perspectiva que gira despacio; título abajo a la izquierda con tamaños mezclados
      w = angosto ? (tipo === "celular" ? 540 : 700) : Math.min(1100, w * 1.12);
      left = angosto ? 1080 - w - 60 : (1080 - w) / 2 + 40; top = angosto ? 280 : 420;
      r3 = { rx: 16, ry: -26 + 8 * Math.min(1, t / Math.max(1, k.dur)), rz: angosto ? 7 : 4 };
      const arriba = top + alto(w) * (angosto ? 0.92 : 1) + 60;
      texto = { tam: tamPara(titulo, 900, 160, 96), alinear: "left", style: { left: 70, right: 70, top: Math.min(arriba, 1400) }, escalonado: conAcento, ancho: 940 };
      break;
    }
    case "partido": {
      // franja de color en diagonal con el título; el dispositivo se monta sobre el corte
      w = angosto ? (tipo === "celular" ? 500 : 660) : Math.min(1080, w * 1.08);
      left = (1080 - w) / 2; top = angosto ? 820 : 900;
      texto = { tam: tamPara(titulo, 920, 170, 100, 2.2), alinear: "center", style: { left: 80, right: 80, top: 220 }, escalonado: conAcento, ancho: 920 };
      r3.rz = angosto ? -4 : 0;
      break;
    }
    case "esquina": {
      // dispositivo arriba a la izquierda, inclinado y cortado; título abajo a la derecha
      w = tipo === "celular" ? 560 : 720; left = -w * 0.16; top = 180;
      r3 = { rx: 0, ry: 12, rz: -9 };
      texto = { tam: tamPara(titulo, 820, 170, 100, 3), alinear: "right", style: { right: 70, width: 900, top: 1260 }, escalonado: conAcento, ancho: 860 };
      break;
    }
    default: {
      const h = alto(w);
      const arriba = e.titulo ? 600 : 360;
      top = conMano ? 720 : Math.max(arriba, Math.min(1840 - h, (arriba + 1840 - h) / 2 + 60));
      left = (1080 - w) / 2 + (conMano ? 30 : 0);
    }
  }
  const h = alto(w);
  if (conMano && comp !== "arriba" && comp !== "esquina") top = Math.max(top, 760);
  const ent = resorte(t, 0.05, "firme");
  const m = mano(t, conMano ? 0.9 : 0.5, "d");
  const scroll = leerScroll(e.scroll, k.en, t);
  const toques = leerToques(e.toques, k.en);
  const salen: (Pieza & { at: number })[] = (e.salen ?? []).slice(0, 4).map((q: Pieza, i: number) => ({ ...q, at: k.en(q.en, 0.7 + i * 0.45) }));
  const giro = (conMano ? -6 + m.r * 2 : m.r * 0.5) + r3.rz + (comp === "lado" ? 6 * (1 - ent) : 0);
  const c = tinta(f);
  const franja = comp === "partido" ? (
    // div y no AbsoluteFill: su width 100% anulaba "right" y la franja quedaba fuera de cuadro (título blanco sobre fondo claro)
    <div style={{ position: "absolute", left: -3060, right: -3060, top: 0, height: 1920, background: f === "acento" ? C.ink : C.lime, clipPath: `polygon(0 0, 100% 0, 100% ${(top + h * 0.28) / 19.2}%, 0 ${(top + h * 0.42) / 19.2}%)`, transform: `translateY(${((1 - resorte(t, 0, "suave")) * -900).toFixed(1)}px)` }} />
  ) : null;
  const bloque = texto && <Bloque e={e} t={t} {...texto} f={comp === "partido" ? (f === "acento" ? "oscuro" : "acento") : f} />;
  return (
    <>
      <FondoDisp f={f} t={t} />
      {franja}
      {detras && bloque}
      {escritorio && <div style={{ transform: `translateY(${(1 - ent) * 400}px)` }}><Escritorio y={top + h - 4} x={left + w / 2 - 650} /></div>}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, perspective: 1800, perspectiveOrigin: `${left + w / 2}px ${top + h / 2}px` }}>
        <div style={{ position: "absolute", left, top, width: w, height: h, transform: `translate(${m.x}px, ${(m.y + (1 - ent) * 1000).toFixed(1)}px) rotateX(${r3.rx}deg) rotateY(${r3.ry.toFixed(2)}deg) rotate(${giro.toFixed(3)}deg)`, transformOrigin: `${w / 2}px ${h * (r3.rx || r3.ry ? 0.5 : 1.4)}px` }}>
          {conMano && <ManoSostiene capa="atras" w={w} tono={tono} />}
          <Dispositivo tipo={tipo} w={w} horizontal={horizontal} src={e.pantalla} foco={e.foco} medidas={e.medidas} ui={e.ui} scroll={scroll} toques={toques} t={t} style={{ left: 0, top: 0 }} />
          {conMano && <ManoSostiene capa="frente" w={w} tono={tono} />}
        </div>
      </div>
      {salen.map((q, i) => <Sale key={i} q={q} i={i} t={t} caja={{ left, top, w, h }} src={e.pantalla} ancho={horizontal ? 1180 : DISPOSITIVOS[tipo].ancho} />)}
      {texto ? (
        <>
          {comp === "gigante" && <Velo hasta={38} color={colorFondo(f)} />}
          {!detras && bloque}
        </>
      ) : (
        <>
          {e.titulo && <Velo hasta={30} color={colorFondo(f)} />}
          <Cabeza e={e} t={t} centro color={c.tx} />
        </>
      )}
    </>
  );
}, { camara: "fijo" });

// ---------- ecosistema: 2–3 dispositivos con la misma marca; la cámara pasa de uno a otro y se abre ----------
// { titulo?, etiqueta?, dispositivos: [{ tipo, pantalla, scroll? }] (2–3), orden?: [índices] }
// Composición fija por tipo: laptop o monitor atrás al centro, tablet a la izquierda, celular a la derecha.
const LUGAR: Record<TipoDispositivo, { x: number; y: number; w: number; r: number; z: number }> = {
  laptop: { x: 130, y: 860, w: 820, r: 0, z: 0 },
  monitor: { x: 150, y: 780, w: 780, r: 0, z: 0 },
  tablet: { x: 60, y: 1060, w: 360, r: -4, z: 1 },
  celular: { x: 770, y: 1110, w: 220, r: 5, z: 2 },
};
const Ecosistema = nueva(({ ctx, k }) => {
  const e = ctx.e, t = k.t;
  const ds: any[] = (e.dispositivos ?? []).slice(0, 3).map((d: any) => ({ ...d, tipo: (d.tipo ?? "celular") as TipoDispositivo }));
  const pos = ds.map((d, i) => {
    const L = LUGAR[d.tipo as TipoDispositivo] ?? LUGAR.celular;
    // si hay dos del mismo tipo, el segundo se corre
    const rep = ds.slice(0, i).filter((x) => x.tipo === d.tipo).length;
    return { ...L, x: L.x + rep * 140, y: L.y + rep * 60 };
  });
  const cx = (i: number) => pos[i].x + pos[i].w / 2;
  const cy = (i: number) => pos[i].y + altoDispositivo(ds[i].tipo, pos[i].w) / 2;
  // planos: cada dispositivo en el orden dado (el más chico primero) y al final el general
  const orden: number[] = e.orden ?? ds.map((_, i) => i).sort((a, b) => pos[b].z - pos[a].z);
  const planos = [...orden.map((i) => ({ x: 540 - cx(i), y: 1150 - cy(i), s: Math.min(1.9, 760 / pos[i].w), foco: i })), { x: 0, y: 40, s: 1, foco: -1 }];
  const tramo = Math.max(0.6, (k.dur - 0.6) / planos.length);
  const idx = Math.min(planos.length - 1, Math.max(0, Math.floor(t / tramo)));
  const u = cl((t - idx * tramo - tramo * 0.55) / (tramo * 0.45));
  const a = planos[idx], b = planos[Math.min(planos.length - 1, idx + 1)];
  const ease = idx + 1 === planos.length - 1 ? sal(u) : io(u);
  const lerp = (p: number, q: number) => p + (q - p) * ease;
  const cam = { x: lerp(a.x, b.x), y: lerp(a.y, b.y), s: lerp(a.s, b.s) };
  const enfocado = u > 0.5 ? b.foco : a.foco;
  const m = mano(t, 0.5, "e");
  const fe = fondoAuto(e, ctx.i);
  return (
    <>
      <FondoDisp f={fe} t={t} />
      <AbsoluteFill style={{ transform: `translate(${(cam.x * cam.s + m.x).toFixed(1)}px, ${(cam.y * cam.s + m.y).toFixed(1)}px) scale(${cam.s.toFixed(4)}) rotate(${m.r.toFixed(3)}deg)`, transformOrigin: "540px 1150px" }}>
        {ds.map((d, i) => ({ d, i })).sort((p, q) => pos[p.i].z - pos[q.i].z).map(({ d, i }) => {
          const p = pos[i];
          const ent = resorte(t, 0.05 + p.z * -0.04 + 0.1, "firme");
          const blur = enfocado === -1 || enfocado === i ? 0 : 6;
          return (
            <div key={i} style={{ filter: blur ? `blur(${blur}px)` : undefined }}>
              <Dispositivo tipo={d.tipo} w={p.w} src={d.pantalla} ui={d.ui} scroll={leerScroll(d.scroll ?? 0, k.en, t)} t={t} style={{ left: p.x, top: p.y, transform: `rotate(${p.r}deg) translateY(${((1 - ent) * 400).toFixed(1)}px)` }} />
            </div>
          );
        })}
      </AbsoluteFill>
      {e.titulo && <Velo hasta={30} color={colorFondo(fe)} />}
      {e.titulo && <Bloque e={e} t={t} f={fe} tam={tamPara(String(e.titulo), 940, 140, 84, 2.2)} alinear="center" style={{ left: 70, right: 70, top: 200 }} />}
    </>
  );
}, { camara: "fijo" });

export const dispositivo = def(Solo, (e) => 2.3 + (e.toques?.length ?? 0) * 0.4 + Math.min(4, e.salen?.length ?? 0) * 0.45, {
  sfx: (e, { en }) => [
    { at: 0.05, f: "whoosh", v: 0.5 },
    ...(e.scroll ? [{ at: en((typeof e.scroll === "object" ? e.scroll.en : undefined), 0.6), f: "scroll", v: 0.5 } as Sfx] : []),
    ...(e.toques ?? []).map((q: any, i: number): Sfx => ({ at: en(q.en, 0.55 + i * 0.5), f: "tap", v: 0.6 })),
    ...(e.salen ?? []).slice(0, 4).map((q: any, i: number): Sfx => ({ at: en(q.en, 0.7 + i * 0.45), f: q.pieza === "notificacion" ? "notificacion" : q.pieza === "diploma" ? "exito" : "pop", v: 0.5 })),
  ],
});
export const ecosistema = def(Ecosistema, (e) => 1.1 + Math.min(3, e.dispositivos?.length ?? 2) * 0.85, {
  sfx: (e, { dur }) => {
    const n = Math.min(3, e.dispositivos?.length ?? 2) + 1, tramo = Math.max(0.6, (dur - 0.6) / n);
    return [{ at: 0.05, f: "whoosh", v: 0.5 }, ...Array.from({ length: n - 1 }, (_, i): Sfx => ({ at: (i + 0.55) * tramo, f: "whoosh", v: 0.35 }))];
  },
});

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
import { C, BODY } from "../motor/marca";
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
// { dispositivo: "celular"|"tablet"|"laptop"|"monitor", pantalla, horizontal?, scroll?, toques?: [{x,y,en}],
//   mano?: true|"claro"|"medio"|"moreno"|"oscuro", escritorio?, titulo?, etiqueta?, anim?,
//   composicion?: "arriba"|"gigante"|"lado"|"abajo" (si falta, se elige según el dispositivo y varía entre escenas) }
export const COMPOSICIONES = ["arriba", "gigante", "lado", "abajo"] as const;
type Comp = (typeof COMPOSICIONES)[number];
/** composición automática: el celular alterna lado/gigante; los anchos alternan abajo/gigante. Determinista (según el inicio de la escena). */
const compAuto = (tipo: TipoDispositivo, horizontal: boolean, o: number): Comp => {
  const par = Math.round(o * 10) % 2 === 0;
  if (tipo === "celular" || (tipo === "tablet" && !horizontal)) return par ? "lado" : "gigante";
  return par ? "abajo" : "gigante";
};
/** Título en bloque: eyebrow + texto cinético, palabras que se reparten en líneas cortas cuando el tamaño es grande. */
const Bloque: React.FC<{ e: any; t: number; at?: number; tam: number; alinear: "left" | "center"; style: React.CSSProperties }> = ({ e, t, at = 0.15, tam, alinear, style }) => (
  <div style={{ position: "absolute", textAlign: alinear, ...style }}>
    {e.etiqueta && <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: Math.max(26, tam * 0.24), letterSpacing: "0.16em", color: C.lime, opacity: cl((t - at) / 0.35), marginBottom: tam * 0.14 }}>{String(e.etiqueta).toUpperCase()}</div>}
    <TextoCinetico texto={e.titulo} t={t} at={at + 0.06} anim={e.anim ?? "letras"} tam={tam} alinear={alinear} />
  </div>
);
/** tamaño que llena el ancho: más grande cuanto más corta la palabra más larga */
const tamPara = (titulo: string, ancho: number, max: number, min = 84, lineas = 2.6) => {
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
  const escritorio = (e.escritorio ?? (tipo === "laptop" || tipo === "monitor")) && tipo !== "celular";
  const comp: Comp = e.titulo ? (COMPOSICIONES.includes(e.composicion) ? e.composicion : e.salen?.length ? "arriba" : compAuto(tipo, horizontal, ctx.o)) : "arriba";
  const angosto = tipo === "celular" || (tipo === "tablet" && !horizontal);
  // tamaño, posición del dispositivo y del texto por composición (escenario 1080×1920)
  let w = ANCHO_SOLO(tipo, horizontal, conMano), left = 0, top = 0;
  let texto: { tam: number; alinear: "left" | "center"; style: React.CSSProperties } | null = null;
  const titulo = String(e.titulo ?? "");
  if (comp === "lado" && angosto) {
    // dispositivo grande a la derecha, cortado por el borde; texto enorme apilado a la izquierda
    w = tipo === "celular" ? 560 : 760;
    left = 1080 - w * 0.78; top = 560;
    const tam = tamPara(titulo, 560, 170, 90, 4);
    texto = { tam, alinear: "left", style: { left: 64, width: 570, top: 820 - tam * 1.2 } };
  } else if (comp === "gigante") {
    // texto que llena el ancho arriba y el dispositivo más grande, saliendo por abajo
    w = angosto ? (tipo === "celular" ? 600 : 820) : Math.min(1180, w * 1.15);
    const tam = tamPara(titulo, 940, 190, 110);
    texto = { tam, alinear: "center", style: { left: 70, right: 70, top: 200 } };
    const h = altoDispositivo(tipo, w, horizontal);
    left = (1080 - w) / 2; top = angosto ? 900 : Math.min(1860 - h, 960);
  } else if (comp === "abajo") {
    // dispositivo arriba y el texto grande debajo
    w = angosto ? (tipo === "celular" ? 440 : 600) : Math.min(1120, w * 1.1);
    const h = altoDispositivo(tipo, w, horizontal);
    left = (1080 - w) / 2; top = 300;
    const tam = tamPara(titulo, 900, 150, 96);
    texto = { tam, alinear: "center", style: { left: 80, right: 80, top: top + h + (escritorio ? 230 : 110) } };
  } else {
    const h = altoDispositivo(tipo, w, horizontal);
    const arriba = e.titulo ? 600 : 360;
    top = conMano ? 720 : Math.max(arriba, Math.min(1840 - h, (arriba + 1840 - h) / 2 + 60));
    left = (1080 - w) / 2 + (conMano ? 30 : 0);
  }
  const h = altoDispositivo(tipo, w, horizontal);
  if (conMano && comp !== "arriba") top = Math.max(top, 760);
  const ent = resorte(t, 0.05, "firme");
  const m = mano(t, conMano ? 0.9 : 0.5, "d");
  const scroll = leerScroll(e.scroll, k.en, t);
  const toques = leerToques(e.toques, k.en);
  const salen: (Pieza & { at: number })[] = (e.salen ?? []).slice(0, 4).map((q: Pieza, i: number) => ({ ...q, at: k.en(q.en, 0.7 + i * 0.45) }));
  const giro = (conMano ? -6 + m.r * 2 : m.r * 0.5) + (comp === "lado" ? 6 * (1 - ent) + 4 : 0);
  return (
    <>
      {escritorio && <div style={{ transform: `translateY(${(1 - ent) * 400}px)` }}><Escritorio y={top + h - 4} x={left + w / 2 - 650} /></div>}
      <div style={{ position: "absolute", left, top, width: w, height: h, transform: `translate(${m.x}px, ${(m.y + (1 - ent) * 1000).toFixed(1)}px) rotate(${giro.toFixed(3)}deg)`, transformOrigin: `${w / 2}px ${h * 1.4}px` }}>
        {conMano && <ManoSostiene capa="atras" w={w} tono={tono} />}
        <Dispositivo tipo={tipo} w={w} horizontal={horizontal} src={e.pantalla} ui={e.ui} scroll={scroll} toques={toques} t={t} style={{ left: 0, top: 0 }} />
        {conMano && <ManoSostiene capa="frente" w={w} tono={tono} />}
      </div>
      {salen.map((q, i) => <Sale key={i} q={q} i={i} t={t} caja={{ left, top, w, h }} src={e.pantalla} ancho={horizontal ? 1180 : DISPOSITIVOS[tipo].ancho} />)}
      {texto ? (
        <>
          {comp === "gigante" && <Velo hasta={38} />}
          <Bloque e={e} t={t} {...texto} />
        </>
      ) : (
        <>
          {e.titulo && <Velo hasta={30} />}
          <Cabeza e={e} t={t} centro />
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
  const idx = Math.min(planos.length - 1, Math.floor(t / tramo));
  const u = cl((t - idx * tramo - tramo * 0.55) / (tramo * 0.45));
  const a = planos[idx], b = planos[Math.min(planos.length - 1, idx + 1)];
  const ease = idx + 1 === planos.length - 1 ? sal(u) : io(u);
  const lerp = (p: number, q: number) => p + (q - p) * ease;
  const cam = { x: lerp(a.x, b.x), y: lerp(a.y, b.y), s: lerp(a.s, b.s) };
  const enfocado = u > 0.5 ? b.foco : a.foco;
  const m = mano(t, 0.5, "e");
  return (
    <>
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
      {e.titulo && <Velo hasta={30} />}
      {e.titulo && <Bloque e={e} t={t} tam={tamPara(String(e.titulo), 940, 140, 84, 2.2)} alinear="center" style={{ left: 70, right: 70, top: 200 }} />}
    </>
  );
}, { camara: "fijo" });

export const dispositivo = def(Solo, (e) => 2.3 + (e.toques?.length ?? 0) * 0.4 + Math.min(4, e.salen?.length ?? 0) * 0.45, {
  sfx: (e, { en }) => [
    { at: 0.05, f: "whoosh", v: 0.5 },
    ...(e.scroll ? [{ at: en((typeof e.scroll === "object" ? e.scroll.en : undefined), 0.6), f: "whoosh", v: 0.25 } as Sfx] : []),
    ...(e.toques ?? []).map((q: any, i: number): Sfx => ({ at: en(q.en, 0.55 + i * 0.5), f: "click", v: 0.6 })),
    ...(e.salen ?? []).slice(0, 4).map((q: any, i: number): Sfx => ({ at: en(q.en, 0.7 + i * 0.45), f: q.pieza === "notificacion" ? "ding" : "pop", v: 0.5 })),
  ],
});
export const ecosistema = def(Ecosistema, (e) => 1.1 + Math.min(3, e.dispositivos?.length ?? 2) * 0.85, {
  sfx: (e, { dur }) => {
    const n = Math.min(3, e.dispositivos?.length ?? 2) + 1, tramo = Math.max(0.6, (dur - 0.6) / n);
    return [{ at: 0.05, f: "whoosh", v: 0.5 }, ...Array.from({ length: n - 1 }, (_, i): Sfx => ({ at: (i + 0.55) * tramo, f: "whoosh", v: 0.35 }))];
  },
});

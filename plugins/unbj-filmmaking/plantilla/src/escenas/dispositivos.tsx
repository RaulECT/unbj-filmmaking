// Escenas de dispositivos (v5 · F1): dispositivo · ecosistema
// Elásticas y por datos; usan el reloj del motor (useEscena), así funcionan con pases, toma y fx.
import React from "react";
import { AbsoluteFill, Easing } from "remotion";
import type { Sfx } from "../motor/linea";
import { resorte, mano } from "../motor/anim";
import { Dispositivo, ManoSostiene, Escritorio, altoDispositivo, TipoDispositivo, Toque } from "../motor/dispositivos";
import { nueva, def } from "./editorial";
import { Cabeza, Velo } from "./cinetico";

const cl = (v: number) => Math.max(0, Math.min(1, v));
const io = Easing.inOut(Easing.cubic);
const sal = Easing.bezier(0.16, 1, 0.3, 1);

/** scroll: número de puntos, o { a: puntos, en?: ancla, dura?: s } */
const leerScroll = (s: any, en: (a: any, d: number) => number, t: number) => {
  if (s === undefined || s === null) return 0;
  const o = typeof s === "number" ? { a: s } : s;
  const a = en(o.en, 0.9), d = o.dura ?? 1.2;
  return (o.a ?? 0) * io(cl((t - a) / d));
};
const leerToques = (ts: any[] | undefined, en: (a: any, d: number) => number): Toque[] =>
  (ts ?? []).map((q, i) => ({ x: q.x, y: q.y, at: en(q.en, 0.7 + i * 0.7) }));

/** ancho al que se dibuja cada dispositivo cuando va solo */
const ANCHO_SOLO = (tipo: TipoDispositivo, horizontal: boolean, conMano: boolean) =>
  tipo === "celular" ? (conMano ? 430 : 480) : tipo === "tablet" ? (horizontal ? 920 : 640) : tipo === "laptop" ? 1000 : 920;

// ---------- dispositivo: un dispositivo con su pantalla, scroll, toques y contexto (mano o escritorio) ----------
// { tipo: "celular"|"tablet"|"laptop"|"monitor", pantalla, horizontal?, scroll?, toques?: [{x,y,en}], mano?: true|"claro"|"medio"|"moreno"|"oscuro", escritorio?, titulo?, etiqueta? }
const Solo = nueva(({ ctx, k }) => {
  const e = ctx.e, t = k.t;
  const tipo: TipoDispositivo = e.tipoDispositivo ?? e.dispositivo ?? "celular";
  const horizontal = !!e.horizontal && tipo === "tablet";
  const conMano = !!e.mano && tipo === "celular";
  const tono = typeof e.mano === "string" ? e.mano : "medio";
  const escritorio = (e.escritorio ?? (tipo === "laptop" || tipo === "monitor")) && tipo !== "celular";
  const w = ANCHO_SOLO(tipo, horizontal, conMano);
  const h = altoDispositivo(tipo, w, horizontal);
  const arriba = e.titulo ? 600 : 360;
  const top = conMano ? 720 : Math.max(arriba, Math.min(1840 - h, (arriba + 1840 - h) / 2 + 60));
  const left = (1080 - w) / 2 + (conMano ? 30 : 0);
  const ent = resorte(t, 0.05, "firme");
  const m = mano(t, conMano ? 0.9 : 0.5, "d");
  const scroll = leerScroll(e.scroll, k.en, t);
  const toques = leerToques(e.toques, k.en);
  const giro = conMano ? -6 + m.r * 2 : m.r * 0.5;
  return (
    <>
      {escritorio && <div style={{ transform: `translateY(${(1 - ent) * 400}px)` }}><Escritorio y={top + h - 4} /></div>}
      <div style={{ position: "absolute", left, top, width: w, height: h, transform: `translate(${m.x}px, ${(m.y + (1 - ent) * 1000).toFixed(1)}px) rotate(${giro.toFixed(3)}deg)`, transformOrigin: `${w / 2}px ${h * 1.4}px` }}>
        {conMano && <ManoSostiene capa="atras" w={w} tono={tono} />}
        <Dispositivo tipo={tipo} w={w} horizontal={horizontal} src={e.pantalla} scroll={scroll} toques={toques} t={t} style={{ left: 0, top: 0 }} />
        {conMano && <ManoSostiene capa="frente" w={w} tono={tono} />}
      </div>
      {e.titulo && <Velo hasta={30} />}
      <Cabeza e={e} t={t} centro />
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
              <Dispositivo tipo={d.tipo} w={p.w} src={d.pantalla} scroll={leerScroll(d.scroll ?? 0, k.en, t)} t={t} style={{ left: p.x, top: p.y, transform: `rotate(${p.r}deg) translateY(${((1 - ent) * 400).toFixed(1)}px)` }} />
            </div>
          );
        })}
      </AbsoluteFill>
      {e.titulo && <Velo hasta={30} />}
      <Cabeza e={e} t={t} centro />
    </>
  );
}, { camara: "fijo" });

export const dispositivo = def(Solo, (e) => 3.2 + (e.toques?.length ?? 0) * 0.5, {
  sfx: (e, { en }) => [
    { at: 0.05, f: "whoosh", v: 0.5 },
    ...(e.scroll ? [{ at: en((typeof e.scroll === "object" ? e.scroll.en : undefined), 0.9), f: "whoosh", v: 0.25 } as Sfx] : []),
    ...(e.toques ?? []).map((q: any, i: number): Sfx => ({ at: en(q.en, 0.7 + i * 0.7), f: "click", v: 0.6 })),
  ],
});
export const ecosistema = def(Ecosistema, (e) => 1.6 + Math.min(3, e.dispositivos?.length ?? 2) * 1.2, {
  sfx: (e, { dur }) => {
    const n = Math.min(3, e.dispositivos?.length ?? 2) + 1, tramo = Math.max(0.6, (dur - 0.6) / n);
    return [{ at: 0.05, f: "whoosh", v: 0.5 }, ...Array.from({ length: n - 1 }, (_, i): Sfx => ({ at: (i + 0.55) * tramo, f: "whoosh", v: 0.35 }))];
  },
});

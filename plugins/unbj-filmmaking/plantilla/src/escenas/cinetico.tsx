// Escenas cinéticas (F6, portadas de la variante E): elásticas y por datos.
// collage · cifras · camino · orbita
// Usan el reloj del motor (useT vía useEscena), así funcionan con pases, toma y fx.
import React from "react";
import { AbsoluteFill, Img, Easing } from "remotion";
import { evolvePath, getLength, getPointAtLength } from "@remotion/paths";
import { C, TITLE, BODY, MARCA, sombra, ITALICA } from "../motor/marca";
import { img } from "../motor/piezas";
import type { Ctx, Sfx } from "../motor/linea";
import { resorte, foco } from "../motor/anim";
import { Odometro, TextoCinetico } from "../motor/texto";
import { nueva, def, em } from "./editorial";

const cl = (v: number) => Math.max(0, Math.min(1, v));
const sal = Easing.out(Easing.cubic);
const io = Easing.inOut(Easing.cubic);

/** Título de escena (eyebrow + título con letras en máscara), arriba en la zona segura. */
export const Cabeza: React.FC<{ e: any; t: number; at?: number; color?: string; centro?: boolean }> = ({ e, t, at = 0.25, color = C.text, centro }) =>
  e.titulo ? (
    <div style={{ position: "absolute", left: 90, right: 90, top: 230, textAlign: centro ? "center" : "left" }}>
      {e.etiqueta && <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 30, letterSpacing: "0.16em", color: C.lime, opacity: cl((t - at) / 0.4), marginBottom: 16 }}>{String(e.etiqueta).toUpperCase()}</div>}
      <TextoCinetico texto={e.titulo} t={t} at={at + 0.08} anim={e.anim ?? "letras"} tam={e.tam ?? 104} color={color} alinear={centro ? "center" : "left"} />
    </div>
  ) : null;
export const Velo: React.FC<{ hasta?: number; color?: string }> = ({ hasta = 34, color = C.bg }) => (
  <AbsoluteFill style={{ left: -3060, right: -3060, background: `linear-gradient(${color} 0%, ${color}EE ${hasta - 12}%, ${color}00 ${hasta}%)`, pointerEvents: "none" }} />
);

// ---------- collage: imágenes en profundidad con dolly, rack focus y sello ----------
// { titulo, etiqueta?, imagenes: [{ archivo, texto? }] (2–6), sello?: "Todas gratuitas", enSello? }
const POS = [
  { x: -270, y: -170, z: 160, r: -7 }, { x: 250, y: -330, z: -200, r: 6 }, { x: -250, y: 300, z: -330, r: 5 },
  { x: 280, y: 160, z: 60, r: -5 }, { x: 10, y: -20, z: -520, r: 2 }, { x: 20, y: 470, z: 300, r: -3 },
];
const Collage = nueva(({ ctx, k }) => {
  const e = ctx.e, t = k.t;
  const ims: any[] = (e.imagenes ?? []).slice(0, 6);
  const camZ = -380 + 610 * sal(cl(t / Math.max(1, k.dur)));
  const plano = -260 + 520 * io(cl((t - 0.3) / Math.max(0.5, k.dur - 0.8)));
  const aSello = k.en(e.enSello, k.dur * 0.55);
  const sello = resorte(t, aSello, "golpe");
  const orden = ims.map((im, i) => ({ im, i, p: POS[i] })).sort((a, b) => a.p.z - b.p.z);
  return (
    <>
      <AbsoluteFill style={{ perspective: 1500, perspectiveOrigin: "50% 58%" }}>
        {orden.map(({ im, i, p }) => {
          const s = resorte(t, 0.12 + i * 0.09, "rebote");
          return (
            <div key={i} style={{ position: "absolute", left: 540 - 190 + p.x, top: 1130 - 120 + p.y, transform: `translateZ(${(p.z + camZ).toFixed(1)}px) rotate(${(p.r * (1 + (1 - s) * 3)).toFixed(2)}deg) scale(${(0.4 + 0.6 * s).toFixed(4)})`, opacity: Math.min(1, s * 2), filter: `blur(${foco(p.z, plano, 0.02, 9).toFixed(2)}px)` }}>
              <div style={{ width: 380, height: 238, padding: 7, borderRadius: 26, background: C.card, boxShadow: `0 30px 70px ${sombra(0.25)}` }}>
                <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 19, overflow: "hidden" }}>
                  <Img src={img(im.archivo)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  {im.texto && <div style={{ position: "absolute", left: 14, bottom: 14, padding: "7px 18px", borderRadius: 99, background: "rgba(255,255,255,.95)", fontFamily: BODY, fontWeight: 700, fontSize: 24, color: "#1a1a1a" }}>{im.texto}</div>}
                </div>
              </div>
            </div>
          );
        })}
      </AbsoluteFill>
      {e.sello && t > aSello && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1520, display: "flex", justifyContent: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "20px 36px", borderRadius: 99, background: C.text, color: C.bg, fontFamily: BODY, fontWeight: 800, fontSize: 40, transform: `scale(${(2.2 - 1.2 * sello).toFixed(4)}) rotate(${(-6 + 2 * (1 - sello)).toFixed(2)}deg)`, opacity: Math.min(1, sello * 3), boxShadow: `0 20px 50px ${sombra(0.3)}` }}>
            <svg width={44} height={44} viewBox="0 0 24 24"><circle cx={12} cy={12} r={12} fill={C.violet} /><path d="M6.5 12.5l3.5 3.5 7.5-8" stroke="#fff" strokeWidth={2.8} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - cl((t - aSello - 0.1) / 0.3)} /></svg>
            {e.sello}
          </div>
        </div>
      )}
      <Velo />
      <Cabeza e={e} t={t} />
    </>
  );
}, { camara: "fijo" });

// ---------- cifras: odómetros con etiqueta y un anillo de progreso opcional ----------
// { titulo, etiqueta?, cifras: [{ valor: "13", texto: "lecciones", en? }] (1–3), anillo?: { valor: 38, texto: "completado", en? } }
const Cifras = nueva(({ ctx, k }) => {
  const e = ctx.e, t = k.t;
  const cs: any[] = (e.cifras ?? []).slice(0, 3);
  const etq: React.CSSProperties = { fontFamily: BODY, fontWeight: 600, fontSize: 34, color: C.muted, marginTop: 6 };
  const an = e.anillo;
  const aA = an ? k.en(an.en, 0.45 + cs.length * 0.3) : 0;
  const ring = an ? (Number(an.valor) / 100) * sal(cl((t - aA) / 0.95)) : 0;
  return (
    <>
      <div style={{ position: "absolute", left: 90, right: 90, top: 640 }}>
        {cs.map((c, i) => {
          const at = k.en(c.en, 0.45 + i * 0.28);
          const d = cl((t - at) / 0.5);
          const tam = i === 0 ? 190 : 150;
          const partes = String(c.valor).match(/\d+|\D+/g) ?? [];
          return (
            <div key={i} style={{ marginTop: i ? 44 : 0, opacity: d, transform: `translateY(${(1 - d) * 40}px)` }}>
              <div style={{ display: "flex", alignItems: "baseline", fontFamily: BODY, fontWeight: 900, color: C.text }}>
                {partes.map((x, j) => /\d/.test(x)
                  ? <Odometro key={j} valor={x} p={cl((t - at) / 1.0) * 1.1} tam={tam} />
                  : <span key={j} style={{ fontFamily: TITLE, fontStyle: ITALICA, fontWeight: 700, fontSize: tam * 0.55, color: C.lime, margin: "0 8px" }}>{x.trim()}</span>)}
              </div>
              {c.texto && <div style={etq}>{c.texto}</div>}
            </div>
          );
        })}
        {an && (
          <div style={{ marginTop: 44, opacity: cl((t - aA) / 0.4), display: "flex", alignItems: "center", gap: 28 }}>
            <svg width={170} height={170} viewBox="0 0 170 170" style={{ transform: "rotate(-90deg)" }}>
              <circle cx={85} cy={85} r={70} fill="none" stroke={C.line} strokeWidth={16} />
              <circle cx={85} cy={85} r={70} fill="none" stroke={C.lime} strokeWidth={16} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ring} />
            </svg>
            <div>
              <div style={{ display: "flex", alignItems: "baseline", fontFamily: BODY, fontWeight: 900, fontSize: 60, color: C.text }}><Odometro valor={String(an.valor)} p={cl((t - aA) / 1.0) * 1.1} tam={96} />%</div>
              {an.texto && <div style={etq}>{an.texto}</div>}
            </div>
          </div>
        )}
      </div>
      <Cabeza e={e} t={t} />
    </>
  );
}, { camara: "fijo" });

// ---------- camino: ruta que se dibuja; un avatar la recorre y la cámara baja con él ----------
// { titulo, etiqueta?, pasos: [{ texto, estado?: "hecho"|"actual"|"siguiente" }] (2–4), avatar?: "JD", aqui?: "aquí vas" }
const Camino = nueva(({ ctx, k }) => {
  const e = ctx.e, t = k.t;
  const ps: any[] = (e.pasos ?? []).slice(0, 4);
  const n = ps.length;
  const ys = ps.map((_, i) => 1180 + i * 540);
  const actual = Math.max(0, ps.findIndex((p) => p.estado === "actual"));
  const llegaA = actual > 0 ? actual : Math.min(1, n - 1);
  const D = ys.slice(0, llegaA + 1).reduce((d, y, i) => i === 0 ? `M 540 700 C 920 800, 920 ${y - 100}, 540 ${y}` : `${d} S ${i % 2 ? 160 : 920} ${y - 100}, 540 ${y}`, "");
  const L = getLength(D);
  const fin = Math.max(1, k.dur - 1.1);
  const p1 = io(cl((t - 0.35) / fin));
  const av = getPointAtLength(D, p1 * L);
  const camY = Math.min(0, 1080 - av.y);
  const ev = evolvePath(p1, D);
  const llega = resorte(t, 0.35 + fin, "rebote");
  return (
    <>
      <AbsoluteFill style={{ transform: `translateY(${camY.toFixed(1)}px)` }}>
        <svg width={1080} height={3200} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <path d={D} fill="none" stroke={C.line} strokeWidth={14} strokeLinecap="round" />
          <path d={D} fill="none" stroke={C.lime} strokeWidth={14} strokeLinecap="round" strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} />
        </svg>
        {ps.map((p, i) => {
          const estado = p.estado ?? (i < actual ? "hecho" : i === actual ? "actual" : "siguiente");
          const ap = cl((t - 0.3 - i * 0.5) / 0.5);
          const col = estado === "hecho" ? C.violet : estado === "actual" ? C.lime : C.card;
          const lado = i % 2 ? -1 : 1;
          return (
            <React.Fragment key={i}>
              <div style={{ position: "absolute", left: 496, top: ys[i] - 44, width: 88, height: 88, borderRadius: 99, background: col, border: `6px solid ${estado === "siguiente" ? C.line : C.bg}`, boxShadow: `0 14px 30px ${sombra(0.2)}`, transform: `scale(${ap})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {estado === "hecho" && <svg width={44} height={44} viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="#fff" strokeWidth={3.2} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>}
              </div>
              <div style={{ position: "absolute", top: ys[i] - 34, [lado > 0 ? "left" : "right"]: 620, padding: "14px 26px", borderRadius: 20, background: C.card, boxShadow: `0 16px 40px ${sombra(0.14)}`, fontFamily: BODY, fontWeight: 700, fontSize: 32, color: estado === "siguiente" ? C.muted : C.text, whiteSpace: "nowrap", opacity: ap, transform: `translateX(${(1 - ap) * 40 * lado}px)` }}>{p.texto}</div>
            </React.Fragment>
          );
        })}
        <div style={{ position: "absolute", left: av.x - 56, top: av.y - 56 }}>
          <div style={{ width: 112, height: 112, borderRadius: 99, background: C.text, color: C.bg, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BODY, fontWeight: 900, fontSize: 40, border: `6px solid ${C.bg}`, boxShadow: `0 16px 34px ${sombra(0.3)}`, transform: `scale(${cl((t - 0.2) / 0.4) * (1 + 0.15 * Math.sin(Math.PI * Math.min(1, llega)))})` }}>{e.avatar ?? "TÚ"}</div>
          {e.aqui !== false && <div style={{ position: "absolute", left: 130, top: 30, fontFamily: TITLE, fontStyle: ITALICA, fontWeight: 700, fontSize: 46, color: C.lime, whiteSpace: "nowrap", opacity: cl((t - 0.4 - fin) / 0.3) }}>· {e.aqui ?? "aquí vas"}</div>}
        </div>
      </AbsoluteFill>
      <Velo />
      <Cabeza e={e} t={t} />
    </>
  );
}, { camara: "fijo" });

// ---------- orbita: cierre oscuro con anillo de imágenes en órbita 3D, URL que se escribe y logo ----------
// { titulo, etiqueta?, imagenes: ["archivo", …] (3–8), url?: "campus.unbj.app", enUrl? }
const Orbita = nueva(({ ctx, k }) => {
  const e = ctx.e, t = k.t;
  const ims: string[] = (e.imagenes ?? []).map((x: any) => (typeof x === "string" ? x : x.archivo)).slice(0, 8);
  const anillo = resorte(t, 0.2, "suave");
  const paso = 360 / Math.max(1, ims.length);
  const url = String(e.url ?? "");
  const aU = k.en(e.enUrl, 1.05);
  const nU = Math.max(0, Math.min(url.length, Math.floor((t - aU - 0.2) / 0.05)));
  const presiona = t > aU + 0.2 + url.length * 0.05 ? 1 - 0.05 * Math.sin(Math.PI * cl((t - aU - 0.2 - url.length * 0.05) / 0.2)) : 1;
  const aL = aU + 0.4 + url.length * 0.05;
  const logo = io(cl((t - aL) / 0.6));
  const dolly = 1.08 - 0.08 * sal(cl(t / Math.max(1, k.dur)));
  return (
    <>
      <AbsoluteFill style={{ transform: `scale(${dolly.toFixed(4)})` }}>
        <AbsoluteFill style={{ perspective: 1700, perspectiveOrigin: "50% 45%" }}>
          <div style={{ position: "absolute", left: 540, top: 1000, transformStyle: "preserve-3d", transform: `rotateX(-10deg) scale(${(0.5 + 0.5 * anillo).toFixed(4)})` }}>
            {ims.map((src, i) => {
              const th = i * paso + t * 32;
              const c = Math.cos((th * Math.PI) / 180) * 0.5 + 0.5;
              return (
                <div key={i} style={{ position: "absolute", left: -170, top: -106, width: 340, height: 212, borderRadius: 18, overflow: "hidden", transform: `rotateY(${th.toFixed(2)}deg) translateZ(470px)`, filter: `brightness(${(0.45 + 0.55 * c).toFixed(3)}) blur(${((1 - c) * 4).toFixed(2)}px)`, boxShadow: "0 20px 50px rgba(0,0,0,.4)", opacity: anillo }}>
                  <Img src={img(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
        {url && (
          <div style={{ position: "absolute", left: 0, right: 0, top: 1330, display: "flex", justifyContent: "center", opacity: cl((t - aU) / 0.3), transform: `translateY(${(1 - cl((t - aU) / 0.4)) * 30}px)` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "22px 40px", borderRadius: 99, background: C.bg, boxShadow: "0 20px 50px rgba(0,0,0,.35)", transform: `scale(${presiona})`, fontFamily: BODY, fontWeight: 800, fontSize: 46, color: C.text, minWidth: 560, justifyContent: "center" }}>
              <svg width={30} height={30} viewBox="0 0 24 24"><rect x={5} y={10} width={14} height={11} rx={2.5} fill={C.lime} /><path d="M8 10V7.5a4 4 0 0 1 8 0V10" stroke={C.lime} strokeWidth={2.4} fill="none" /></svg>
              <span>{url.slice(0, nU)}<span style={{ display: "inline-block", width: 4, height: 46, marginLeft: 4, verticalAlign: "-6px", background: C.lime, opacity: Math.floor(t * 3.75) % 2 || nU < url.length ? 1 : 0 }} /></span>
            </div>
          </div>
        )}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1470, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
          {MARCA.logoBlanco && <Img src={img(MARCA.logoBlanco)} style={{ height: 96, clipPath: `inset(${(1 - logo) * 100}% 0 0 0)`, transform: `translateY(${(1 - logo) * 20}px)` }} />}
          {MARCA.firma && <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 24, letterSpacing: "0.14em", color: C.bg, opacity: cl((t - aL - 0.35) / 0.4) }}>{MARCA.firma.izquierda} <span style={{ color: C.lime }}>·</span> <span style={{ fontFamily: TITLE, fontStyle: ITALICA, letterSpacing: 0, fontSize: 30 }}>{MARCA.firma.derecha}</span></div>}
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse 75% 60% at 50% 48%, transparent 55%, rgba(0,0,0,.5) 100%)" }} />
      <Cabeza e={{ ...e, tam: e.tam ?? 140 }} t={t} at={0.35} color={C.bg} centro />
    </>
  );
}, { camara: "fijo", fondo: () => <AbsoluteFill style={{ background: C.text }}><AbsoluteFill style={{ mixBlendMode: "soft-light", opacity: 0.4, background: `radial-gradient(circle at 50% 52%, ${C.lime} 0%, transparent 55%)` }} /></AbsoluteFill> });

export const collage = def(Collage, (e) => 3.6 + (e.sello ? 0.6 : 0), { sfx: (e, { en, dur }) => [{ at: 0, f: "whoosh", v: 0.5 }, ...(e.sello ? [{ at: en(e.enSello, dur * 0.55), f: "boom", v: 0.5 } as Sfx] : [])] });
export const cifras = def(Cifras, (e) => 2.4 + (e.cifras?.length ?? 1) * 0.4 + (e.anillo ? 0.8 : 0), { sfx: (e, { en }) => (e.cifras ?? []).map((c: any, i: number): Sfx => ({ at: en(c.en, 0.45 + i * 0.28), f: "click", v: 0.5 })) });
export const camino = def(Camino, (e) => 2.6 + (e.pasos?.length ?? 2) * 0.35, { sfx: (_e, { dur }) => [{ at: 0.3, f: "whoosh", v: 0.5 }, { at: Math.max(1, dur - 1.1) + 0.35, f: "pop", v: 0.6 }] });
export const orbita = def(Orbita, (e) => 3.4 + String(e.url ?? "").length * 0.05, { sfx: (e, { en }) => { const a = en(e.enUrl, 1.05); const u = String(e.url ?? "").length; return [{ at: 0.2, f: "whoosh", v: 0.6 }, ...(u ? [{ at: a + 0.2 + u * 0.05, f: "click", v: 0.6 } as Sfx] : []), { at: a + 0.4 + u * 0.05, f: "ding", v: 0.5 }]; } });
export { em };

// Escenas editoriales (portadas del EP. 01): elásticas, sus sub-eventos se anclan a la narración con "en".
// cita · pregunta · ideas · numeral · lista · comparacion · match · hilo · lector · gag-creditos
// Campos comunes: "transicion" ("desenfoque" | "barrido" | "destello" | "zoom" | "papel" | "corte"), "luz" (0–1),
// "camara" ("acercar" | "alejar" | "orbita" | "vertigo" | "atravesar" | "fijo"), "dur" (sin narración).
import React from "react";
import { AbsoluteFill } from "remotion";
import { C, TITLE, BODY, sombra, mezcla, ITALICA } from "../motor/marca";
import type { Ctx, DefEscena, Sfx } from "../motor/linea";
import { Centro } from "../motor/formato";
import { cabe } from "../motor/tiempo";
import { Camara, movimiento } from "../motor/camara";
import { TextoCinetico } from "../motor/texto";
import { PaperBg } from "../motor/piezas";
import { useLinea } from "../motor/linea";
import { useEscena, Cinetico, PantallaInvertida, INV, Tarjeta, TINTA, Fantasma, Trazo, Referencia, Luz, Transicion, sube, baja } from "../motor/kit";

const SAFE = { side: 90, top: 260, bottom: 400 };
/** reparte n sub-eventos a lo largo de la duración (cuando no hay ancla) */
const reparto = (n: number, dur: number, ini = 0.3, fin = 0.8) => (i: number) => ini + (i * Math.max(0.4, dur - ini - fin)) / Math.max(1, n);
export const em = (s: string, col: string = C.lime) => String(s ?? "").split(/(\*[^*]+\*)/g).map((p, i) => (p.startsWith("*") && p.endsWith("*") ? <span key={i} style={{ fontStyle: ITALICA, color: col }}>{p.slice(1, -1)}</span> : p));

/** Escena nueva: fondo (opcional), transición, cámara y contenido en el escenario centrado 1080×1920 */
export function nueva(Cuerpo: React.FC<{ ctx: Ctx; k: ReturnType<typeof useEscena> }>, op: { fondo?: (k: any, e: any) => React.ReactNode; camara?: string } = {}): React.FC<Ctx> {
  return (ctx) => {
    const k = useEscena(ctx);
    const L = useLinea();
    if (k.t < -0.05 || k.t > k.dur + 0.05) return null;
    const e = ctx.e;
    // entre escenas del reel con celular (que vive en la capa global), tapa el celular con el papel de fondo
    const tapa = L.phoneDesde >= 0 && L.phoneDesde < ctx.fin && L.phoneHasta > ctx.o;
    return (
      <Transicion tipo={e.transicion} t={k.t} dur={k.dur}>
        {op.fondo?.(k, e) ?? (tapa ? <PaperBg /> : null)}
        <Luz fuerza={(e.luz ?? 0) * k.sube(0.2, 1.2)} />
        <Camara o={ctx.o} kf={movimiento(e.camara ?? op.camara, k.dur)}>
          <Centro><Cuerpo ctx={ctx} k={k} /></Centro>
        </Camara>
      </Transicion>
    );
  };
}
export const def = (Arriba: React.FC<Ctx>, dur: (e: any) => number, extra: Partial<DefEscena> = {}): DefEscena => ({ dur: (e) => e.dur ?? dur(e), elastica: true, sinSubtitulos: true, Arriba, sfx: () => [{ at: 0, f: "whoosh", v: 0.5 }], ...extra });

// ---------- cita: texto exacto por fragmentos, fuente, subrayado opcional ----------
// { texto: "…" | ["frag 1", "frag 2"], fuente: "Éxodo 40:35 · RVR1960", en?: [ancla por fragmento], subrayar?: ["palabra"], variante?: "tarjeta" | "sangre" }
const frag = (e: any): string[] => (Array.isArray(e.texto) ? e.texto : [e.texto]);
const Cita = nueva(({ ctx, k }) => {
  const e = ctx.e;
  const fs = frag(e);
  const r = reparto(fs.length, k.dur, 0.35, 1.2);
  const ats = fs.map((_, i) => k.en(e.en?.[i], r(i)));
  const total = fs.join(" ").length;
  const tam = e.tam ?? Math.max(44, Math.min(76, 3600 / Math.sqrt(total * 9)));
  const subr = new Set(((e.subrayar ?? []) as string[]).map((s) => s.toLowerCase()));
  const p = k.sube(0.05, 0.9);
  const texto = (color: string) => (
    <div style={{ fontFamily: TITLE, fontSize: tam, lineHeight: 1.18, color }}>
      {fs.map((x, i) => {
        const q = k.sube(ats[i], 0.7);
        return (
          <span key={i} style={{ opacity: 0.18 + 0.82 * q, filter: `blur(${(1 - q) * 3}px)` }}>
            {i === 0 ? "«" : ""}
            {x.split(" ").map((w0, j, arr) => {
              const w = i === fs.length - 1 && j === arr.length - 1 ? w0 + "»" : w0;
              const s = subr.has(w.toLowerCase().replace(/[^\p{L}\d]/gu, ""));
              return <span key={j} style={s ? { backgroundImage: `linear-gradient(${C.lime}, ${C.lime})`, backgroundSize: `${q * 100}% 6px`, backgroundPosition: "0 92%", backgroundRepeat: "no-repeat" } : undefined}>{w} </span>;
            })}
          </span>
        );
      })}
    </div>
  );
  if (e.variante === "sangre")
    return (
      <div style={{ position: "absolute", left: SAFE.side, right: SAFE.side, top: 0, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "center", opacity: p }}>
        {texto(C.text)}
        <Referencia style={{ marginTop: 36 }}>{e.fuente}</Referencia>
      </div>
    );
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 120 }}>
      <div style={{ opacity: p, transform: `translateY(${(1 - p) * 50}px) rotateX(${(1 - p) * 14}deg) scale(${0.95 + 0.05 * p})`, transformOrigin: "50% 100%" }}>
        <Tarjeta ancho={900} pad={76} luz={e.luz ?? 0}>
          {texto(TINTA)}
          <Referencia style={{ marginTop: 40 }} color={mezcla(TINTA, C.lime, 0.6)}>{e.fuente}</Referencia>
        </Tarjeta>
      </div>
    </AbsoluteFill>
  );
}, { camara: "fijo" });

// ---------- pregunta: pantalla invertida, líneas de distintos tamaños ----------
// { lineas: [{ texto, tam?: "s"|"m"|"l"|"xl", cursiva?, en? }], vertigo?: true }
const TAM: Record<string, number> = { s: 30, m: 64, l: 96, xl: 170 };
const Pregunta: React.FC<Ctx> = (ctx) => {
  const k = useEscena(ctx);
  if (k.t < -0.05 || k.t > k.dur + 0.5) return null;
  const e = ctx.e;
  const ls = e.lineas ?? [];
  const r = reparto(ls.length, k.dur, 0.4, 1.0);
  const lineas = ls.map((l: any, i: number) => {
    const tam = TAM[l.tam ?? "m"] ?? 64;
    return { texto: l.texto, at: k.en(l.en, r(i)), tam: Math.min(tam, cabe(l.texto, tam, 900, l.cursiva ? 0.42 : 0.5)), cursiva: l.cursiva, sans: l.tam === "s", color: l.tam === "s" || l.tenue ? INV.tenue : undefined, sep: l.tam === "s" ? 30 : 8 };
  });
  return (
    <PantallaInvertida t={k.t} entra={0} sale={k.dur - 0.4}>
      <Centro>
        <AbsoluteFill style={{ justifyContent: "center", padding: `0 ${SAFE.side}px`, transform: `scale(${e.vertigo ? 1.12 - 0.12 * k.sube(0, k.dur) : 1})` }}>
          <Cinetico t={k.t} color={INV.tinta} lineas={lineas} />
        </AbsoluteFill>
      </Centro>
    </PantallaInvertida>
  );
};

// ---------- ideas: una idea a la vez sobre el acento, con barra de progreso ----------
// { ideas: [{ texto, en? }], etiqueta? }
const Ideas: React.FC<Ctx> = (ctx) => {
  const k = useEscena(ctx);
  if (k.t < -0.05 || k.t > k.dur + 0.05) return null;
  const e = ctx.e;
  const xs = e.ideas ?? [];
  const r = reparto(xs.length, k.dur, 0.2, 0.2);
  const ats = xs.map((x: any, i: number) => k.en(x.en, r(i)));
  const cur = Math.max(0, ats.filter((a: number) => k.t >= a - 0.1).length - 1);
  const x = xs[cur];
  const q = k.sube(ats[cur], 0.5);
  return (
    <Transicion tipo={e.transicion ?? "barrido"} t={k.t} dur={k.dur}>
      <AbsoluteFill style={{ background: C.lime }} />
      <Centro>
        <div style={{ position: "absolute", left: SAFE.side, right: SAFE.side, top: SAFE.top, display: "flex", gap: 10 }}>
          {xs.map((_: any, i: number) => <div key={i} style={{ flex: 1, height: 6, borderRadius: 6, background: i <= cur ? "#fff" : "rgba(255,255,255,.3)" }} />)}
        </div>
        {e.etiqueta && <div style={{ position: "absolute", left: SAFE.side, top: SAFE.top + 40, fontFamily: BODY, fontWeight: 700, fontSize: 26, letterSpacing: "0.2em", textTransform: "uppercase", color: "rgba(255,255,255,.8)" }}>{e.etiqueta} · {String(cur + 1).padStart(2, "0")}</div>}
        <AbsoluteFill style={{ justifyContent: "center", padding: `0 ${SAFE.side}px` }}>
          <div style={{ fontFamily: TITLE, fontSize: cabe(x?.texto ?? "", 104, 2600, 0.5), lineHeight: 1.05, color: "#fff", opacity: q, transform: `translateY(${(1 - q) * 40}px)`, filter: `blur(${(1 - q) * 8}px)` }}>{em(x?.texto, "#fff")}</div>
        </AbsoluteFill>
      </Centro>
    </Transicion>
  );
};

// ---------- numeral: «Capítulo 32» con número fantasma ----------
// { etiqueta: "Capítulo", numero: "32", subtitulo?, en? }
const Numeral = nueva(({ ctx, k }) => {
  const e = ctx.e;
  const a = k.en(e.en, 0.15);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <Fantasma tam={560} style={{ position: "absolute", opacity: k.sube(a, 1.2), transform: `scale(${1.1 - 0.1 * k.sube(a, 2)})` }}>{e.numero}</Fantasma>
      <Cinetico t={k.t} alinear="center" lineas={[
        { texto: e.etiqueta ?? "", at: a, tam: 28, sans: true, color: C.muted },
        { texto: String(e.numero), at: a + 0.35, tam: 230, sep: 0 },
        ...(e.subtitulo ? [{ texto: e.subtitulo, at: k.en(e.enSubtitulo, a + 0.9), tam: 54, cursiva: true, color: C.lime, sep: 10 }] : []),
      ]} />
    </AbsoluteFill>
  );
}, { camara: "acercar" });

// ---------- lista: checklist ✓/✗ que se dibuja con la voz ----------
// { titulo?, items: [{ texto, ok?: true|false, en? }] }
const Lista = nueva(({ ctx, k }) => {
  const e = ctx.e;
  const xs = e.items ?? [];
  const r = reparto(xs.length, k.dur, e.titulo ? 0.8 : 0.3, 0.6);
  return (
    <div style={{ position: "absolute", left: SAFE.side, right: SAFE.side, top: 0, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 38 }}>
      {e.titulo && <div style={{ fontFamily: TITLE, fontSize: cabe(e.titulo, 80, 1800, 0.5), lineHeight: 1.05, color: C.text, opacity: k.sube(0.05, 0.6), marginBottom: 20 }}>{em(e.titulo)}</div>}
      {xs.map((x: any, i: number) => {
        const a = k.en(x.en, r(i));
        const q = k.sube(a, 0.5);
        const ok = x.ok !== false;
        const col = ok ? C.lime : C.warn;
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 30, opacity: 0.15 + 0.85 * q, transform: `translateX(${(1 - q) * 30}px)` }}>
            <div style={{ width: 74, height: 74, borderRadius: 20, border: `3px solid ${col}`, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: q > 0.5 ? `${col}22` : "transparent" }}>
              <Trazo w={40} h={40} p={k.sube(a + 0.15, 0.4)} color={col} grosor={6} d={ok ? "M6 21 L16 31 L34 9" : "M9 9 L31 31 M31 9 L9 31"} />
            </div>
            <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: cabe(x.texto, 56, 1500, 0.5), lineHeight: 1.1, color: C.text, textDecoration: !ok && q > 0.9 ? `line-through ${C.warn}` : undefined }}>{x.texto}</div>
          </div>
        );
      })}
    </div>
  );
}, { camara: "fijo" });

// ---------- comparacion: dos columnas que crecen ----------
// { a: { valor, texto, etiqueta? }, b: { valor, texto, etiqueta? }, en?, enB? }
const Comparacion = nueva(({ ctx, k }) => {
  const e = ctx.e;
  const max = Math.max(e.a?.valor ?? 1, e.b?.valor ?? 1);
  const col = (x: any, a: number, color: string) => {
    const q = k.sube(a, 1.4);
    const h = 900 * (x.valor / max);
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", width: 360, height: 1300 }}>
        <div style={{ fontFamily: TITLE, fontSize: 150, color: C.text, lineHeight: 1 }}>{Math.round(x.valor * q)}</div>
        <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 36, color: C.muted, marginBottom: 30, textAlign: "center" }}>{x.texto}</div>
        <div style={{ width: 300, height: h * q, borderRadius: "24px 24px 0 0", background: color, boxShadow: `0 30px 80px ${sombra(0.2)}` }} />
        {x.etiqueta && <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 26, letterSpacing: "0.16em", textTransform: "uppercase", color: C.text, marginTop: 24 }}>{x.etiqueta}</div>}
      </div>
    );
  };
  const a = k.en(e.en, 0.3), b = k.en(e.enB, Math.min(k.dur * 0.45, a + 1.6));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 220, display: "flex", justifyContent: "center", gap: 80 }}>
      {col(e.a, a, C.line)}
      {col(e.b, b, C.lime)}
    </div>
  );
}, { camara: "fijo" });

// ---------- match: texto A → haz de luz → texto B ----------
// { a: { texto, etiqueta? }, b: { texto, etiqueta? }, enB? }
const Match = nueva(({ ctx, k }) => {
  const e = ctx.e;
  const b = k.en(e.enB, k.dur * 0.5);
  const qa = k.sube(0.1, 0.7), qb = k.sube(b, 0.7), haz = k.sube(b - 0.6, 0.7);
  const bloque = (x: any, q: number, top: number, color: string) => (
    <div style={{ position: "absolute", left: SAFE.side, right: SAFE.side, top, opacity: q, transform: `translateY(${(1 - q) * 30}px)` }}>
      {x?.etiqueta && <Referencia color={color}>{x.etiqueta}</Referencia>}
      <div style={{ fontFamily: TITLE, fontSize: cabe(x?.texto ?? "", 76, 2200, 0.5), lineHeight: 1.1, color: C.text, marginTop: 18 }}>{em(x?.texto)}</div>
    </div>
  );
  return (
    <>
      {bloque(e.a, qa * (1 - 0.55 * qb), 360, C.muted)}
      <div style={{ position: "absolute", left: 540 - 2, top: 820, width: 4, height: 300 * haz, background: C.lime, boxShadow: `0 0 30px ${C.lime}` }} />
      {bloque(e.b, qb, 1150, C.lime)}
    </>
  );
}, { camara: "fijo" });

// ---------- hilo: línea de tiempo con un pulso que viaja hasta un nodo ----------
// { nodos: [{ texto, en? }], destino?: índice (por defecto el último) }
const Hilo = nueva(({ ctx, k }) => {
  const e = ctx.e;
  const ns = e.nodos ?? [];
  const r = reparto(ns.length, k.dur, 0.3, 1.0);
  const ats = ns.map((n: any, i: number) => k.en(n.en, r(i)));
  const dest = e.destino ?? ns.length - 1;
  const y0 = 420, y1 = 1450;
  const yi = (i: number) => y0 + ((y1 - y0) * i) / Math.max(1, ns.length - 1);
  const pulso = k.sube(ats[dest] ?? 0, 1.0);
  return (
    <>
      <div style={{ position: "absolute", left: 200, top: y0, width: 3, height: (y1 - y0) * k.sube(0.1, 1.2), background: C.line }} />
      <div style={{ position: "absolute", left: 200 - 9, top: y0 + (yi(dest) - y0) * pulso - 9, width: 21, height: 21, borderRadius: 21, background: C.lime, boxShadow: `0 0 30px ${C.lime}`, opacity: pulso > 0 && pulso < 1 ? 1 : 0 }} />
      {ns.map((n: any, i: number) => {
        const q = k.sube(ats[i], 0.6);
        const on = i === dest && pulso >= 1;
        return (
          <div key={i} style={{ position: "absolute", left: 200, top: yi(i), display: "flex", alignItems: "center", opacity: 0.2 + 0.8 * q }}>
            <div style={{ width: on ? 36 : 22, height: on ? 36 : 22, marginLeft: on ? -17 : -10, borderRadius: 40, background: on ? C.lime : C.bg, border: `3px solid ${on ? C.lime : C.text}`, boxShadow: on ? `0 0 40px ${C.lime}` : undefined }} />
            <div style={{ marginLeft: 40, fontFamily: on ? TITLE : BODY, fontStyle: on ? "italic" : "normal", fontWeight: on ? 400 : 700, fontSize: on ? 64 : 42, color: on ? C.lime : C.text, maxWidth: 700 }}>{n.texto}</div>
          </div>
        );
      })}
    </>
  );
}, { camara: "fijo" });

// ---------- lector: teléfono con un lector genérico (texto propio) y scroll ----------
// { titulo, parrafos: ["…"], resaltar?: "frase", enResaltar? }
const Lector = nueva(({ ctx, k }) => {
  const e = ctx.e;
  const ps: string[] = e.parrafos ?? [];
  const scroll = k.sube(0.6, Math.max(1, k.dur - 1)) * 260;
  const hr = k.sube(k.en(e.enResaltar, k.dur * 0.6), 0.6);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 640, height: 1240, borderRadius: 72, background: "#111", padding: 18, boxShadow: `0 60px 140px ${sombra(0.35)}`, transform: `rotate(${-4 + 4 * k.sube(0, 1)}deg)` }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 56, background: "#FBF8F2", overflow: "hidden", position: "relative" }}>
          <div style={{ position: "absolute", left: 48, right: 48, top: 110 - scroll }}>
            <div style={{ fontFamily: TITLE, fontSize: 52, color: "#1C1C1C", marginBottom: 30 }}>{e.titulo}</div>
            {ps.map((p, i) => {
              const parts = e.resaltar && p.includes(e.resaltar) ? p.split(e.resaltar) : [p];
              return (
                <p key={i} style={{ fontFamily: TITLE, fontSize: 30, lineHeight: 1.55, color: "#333", margin: "0 0 26px" }}>
                  {parts.length > 1 ? <>{parts[0]}<span style={{ background: `linear-gradient(${C.lime}66, ${C.lime}66) 0 100% / ${hr * 100}% 100% no-repeat` }}>{e.resaltar}</span>{parts[1]}</> : p}
                </p>
              );
            })}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
}, { camara: "orbita" });

// ---------- gag-creditos: créditos que corren → pausa → rebobinado ----------
// { lineas: ["Dirección", "…"], pausa?: ancla o segundos, rebobinar?: segundos }
const GagCreditos = nueva(({ ctx, k }) => {
  const e = ctx.e;
  const ls: string[] = e.lineas ?? [];
  const pausa = k.en(e.pausa, k.dur * 0.55);
  const reb = k.en(e.rebobinar, Math.min(k.dur - 0.6, pausa + 1.2));
  const vel = 220;
  const y = k.t < pausa ? k.t * vel : k.t < reb ? pausa * vel : Math.max(0, pausa * vel * (1 - k.sube(reb, 0.5)));
  const temblor = k.t >= reb && k.t < reb + 0.5 ? Math.sin(k.t * 120) * 4 : 0;
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1700 - y, textAlign: "center", transform: `translateX(${temblor}px)`, filter: k.t >= reb && k.t < reb + 0.5 ? "blur(2px)" : undefined }}>
        {ls.map((l, i) => <div key={i} style={{ fontFamily: i % 2 ? BODY : TITLE, fontWeight: i % 2 ? 700 : 400, fontSize: i % 2 ? 30 : 54, letterSpacing: i % 2 ? "0.16em" : 0, textTransform: i % 2 ? "uppercase" : undefined, color: i % 2 ? C.muted : C.text, marginBottom: i % 2 ? 50 : 6 }}>{l}</div>)}
      </div>
      {k.t >= pausa && k.t < reb && <div style={{ position: "absolute", right: SAFE.side, top: SAFE.top, fontFamily: BODY, fontWeight: 900, fontSize: 40, color: C.text, opacity: 0.5 + 0.5 * Math.sin(k.t * 8) }}>❚❚</div>}
      {k.t >= reb && k.t < reb + 0.6 && <div style={{ position: "absolute", right: SAFE.side, top: SAFE.top, fontFamily: BODY, fontWeight: 900, fontSize: 40, color: C.lime }}>◀◀</div>}
    </>
  );
}, { camara: "fijo" });

// ---------- titular: texto a pantalla completa con tipografía cinética (motor/texto.tsx) ----------
// { texto: "¿Lo dejaste *a medias*?", anim: "letras"|"desenfoque"|"palabras"|"maquina"|"cortada"|"tachar"|"contador"|"eco",
//   eyebrow?, sub?, en?, por? (tachar), enTachar?, fondo?: "claro"|"oscuro"|"acento", tam? }
const FONDOS: Record<string, { bg: string | null; tx: string; ac: string }> = {
  claro: { bg: null, tx: C.text, ac: C.lime },
  oscuro: { bg: INV.fondo, tx: INV.tinta, ac: C.lime },
  acento: { bg: C.lime, tx: "#FFFFFF", ac: C.ink },
};
const Titular = nueva(({ ctx, k }) => {
  const e = ctx.e;
  const f = FONDOS[e.fondo ?? "claro"] ?? FONDOS.claro;
  const at = k.en(e.en, 0.15);
  const largo = String(e.texto ?? "").replace(/[*~]/g, "").length;
  const tam = e.tam ?? (e.anim === "contador" ? 260 : Math.max(76, Math.min(150, 1900 / Math.sqrt(largo * 2.2))));
  const p = k.sube(at, 0.6);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: `0 ${SAFE.side}px 120px` }}>
      {e.eyebrow && <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 30, letterSpacing: "0.16em", color: f.ac, marginBottom: 34, opacity: p, transform: `translateY(${(1 - p) * 16}px)` }}>{String(e.eyebrow).toUpperCase()}</div>}
      <TextoCinetico texto={e.texto ?? ""} t={k.t} at={at + (e.eyebrow ? 0.12 : 0)} anim={e.anim ?? "letras"} tam={tam} color={f.tx} acento={f.ac} por={e.por} enTachar={e.enTachar !== undefined ? k.en(e.enTachar, at + 0.8) : undefined} />
      {e.sub && <div style={{ fontFamily: BODY, fontSize: 40, color: f.tx, opacity: 0.75 * k.sube(at + 0.9, 0.6), marginTop: 40, textAlign: "center" }}>{em(e.sub, f.ac)}</div>}
    </AbsoluteFill>
  );
}, { camara: "fijo", fondo: (_k, e) => { const f = FONDOS[e.fondo ?? "claro"] ?? FONDOS.claro; return f.bg ? <AbsoluteFill style={{ background: f.bg }} /> : undefined; } });

export const titular = def(Titular, (e) => 1.8 + String(e.texto ?? "").length / 18 + (e.anim === "tachar" || e.anim === "cortada" || e.anim === "contador" ? 0.9 : 0), {
  sfx: (e, { en }) => { const at = en(e.en, 0.15); const x: Sfx[] = [{ at, f: e.anim === "maquina" ? "click" : "whoosh", v: 0.5 }]; if (e.anim === "cortada") x.push({ at: at + 0.7, f: "boom", v: 0.5 }); if (e.anim === "tachar") x.push({ at: e.enTachar !== undefined ? en(e.enTachar, at + 0.8) : at + 0.8, f: "pop", v: 0.6 }); return x; },
});
export const cita = def(Cita, (e) => 2 + frag(e).join(" ").length / 16, { sfx: () => [{ at: 0, f: "whoosh", v: 0.5 }] });
export const pregunta = def(Pregunta, (e) => 1.5 + (e.lineas?.length ?? 1) * 0.9, { sfx: () => [{ at: 0, f: "whoosh", v: 0.6 }] });
export const ideas = def(Ideas, (e) => 0.5 + (e.ideas?.length ?? 1) * 1.8, {
  sfx: (e, { en, dur }) => { const r = reparto(e.ideas?.length ?? 1, dur, 0.2, 0.2); return [{ at: 0, f: "whoosh", v: 0.6 }, ...(e.ideas ?? []).slice(1).map((x: any, i: number): Sfx => ({ at: en(x.en, r(i + 1)), f: "pop", v: 0.5 }))]; },
});
export const numeral = def(Numeral, () => 2.6, { sfx: () => [{ at: 0.1, f: "boom", v: 0.5 }] });
export const lista = def(Lista, (e) => 1.5 + (e.items?.length ?? 1) * 1.1, { sfx: (e, { en, dur }) => { const r = reparto(e.items?.length ?? 1, dur, e.titulo ? 0.8 : 0.3, 0.6); return (e.items ?? []).map((x: any, i: number): Sfx => ({ at: en(x.en, r(i)) + 0.15, f: "click", v: 0.6 })); } });
export const comparacion = def(Comparacion, () => 4.5);
export const match = def(Match, () => 4.5, { sfx: (e, { en, dur }) => [{ at: 0, f: "whoosh", v: 0.5 }, { at: en(e.enB, dur * 0.5), f: "ding", v: 0.5 }] });
export const hilo = def(Hilo, (e) => 2 + (e.nodos?.length ?? 1) * 0.9);
export const lector = def(Lector, () => 5);
export const gagCreditos = def(GagCreditos, () => 5, { sinSubtitulos: false, sfx: () => [] });
export { sube, baja };

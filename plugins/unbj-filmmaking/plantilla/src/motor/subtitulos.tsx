// Subtítulos de la narración (tiempos.json → palabras). Se configuran en video.json → subtitulos:
//   { "estilo": "cinetico" | "simple" | "no", "clave": [...], "caja": [...], "alerta": [...], "ocultar": [[a, b], …] }
// Cinético: bloques de 1–3 palabras que aparecen palabra por palabra con la voz. Las palabras "clave" van grandes
// (texto 900, color de acento), los conectores en cursiva de los títulos, las de "caja" dentro de una caja de
// selección con tiradores y las de "alerta" en el color de aviso. Se ocultan solos durante las escenas que ya
// muestran el texto en pantalla (cita, pregunta, ideas…) y en los tramos de "ocultar".
import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { useT } from "./tiempo";
import VIDEO from "../../video.json";
import { C, TITLE, BODY, sombra, ITALICA } from "./marca";
import { useLinea, type DefEscena, type Palabra } from "./linea";
import { useFormato } from "./formato";

export const normPal = (w: string) => w.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9ñ]/g, "");
const CONECTORES = new Set(["de", "la", "el", "los", "las", "del", "en", "y", "a", "que", "un", "una", "por", "para", "con", "se", "lo", "al", "su", "sus", "o", "es", "me", "mi", "nos", "le", "este", "esta", "estos", "estas", "pero", "como", "si", "ya", "e", "u", "ni"]);

type Clase = "caja" | "alerta" | "clave" | "conector" | "normal";
type Pal = Palabra & { c: Clase };
type Bloque = { s: number; e: number; ws: Pal[] };
const GRANDE = (c: Clase) => c === "caja" || c === "alerta" || c === "clave";

/** Bloques de 1–3 palabras: se corta en puntuación, pausas (> 0,35 s), 17 caracteres o junto a palabras grandes. */
export function bloques(palabras: Palabra[], cfg: any = {}): Bloque[] {
  const set = (k: string) => new Set(((cfg[k] ?? []) as string[]).map(normPal));
  const caja = set("caja"), alerta = set("alerta"), clave = set("clave");
  const clase = (w: string): Clase => {
    const k = normPal(w);
    return caja.has(k) ? "caja" : alerta.has(k) ? "alerta" : clave.has(k) ? "clave" : CONECTORES.has(k) ? "conector" : "normal";
  };
  const ws: Pal[] = palabras.map((p) => ({ ...p, c: clase(p.w) }));
  const out: Bloque[] = [];
  let cur: Pal[] = [];
  const cerrar = () => { if (cur.length) { out.push({ s: cur[0].s, e: cur[cur.length - 1].e, ws: cur }); cur = []; } };
  ws.forEach((w, i) => {
    const prev = cur[cur.length - 1];
    if (prev && w.s - prev.e > 0.35) cerrar();
    if (GRANDE(w.c) && cur.some((x) => GRANDE(x.c))) cerrar();
    cur.push(w);
    const sig = ws[i + 1];
    const chars = cur.map((x) => x.w).join(" ").length;
    if (/[.,?!:;]$/.test(w.w) || cur.length >= 3 || chars >= 17 || (GRANDE(w.c) && sig && sig.c !== "conector")) cerrar();
  });
  cerrar();
  // el bloque se queda hasta que empieza el siguiente (máx. 0,6 s después de su última palabra)
  return out.map((b, i) => ({ ...b, e: Math.min(out[i + 1]?.s ?? b.e + 0.6, b.e + 0.6) }));
}

const Tiradores: React.FC = () => (
  <>
    <div style={{ position: "absolute", right: -14, top: -40, width: 2, height: 58, background: C.lime }} />
    <div style={{ position: "absolute", right: -26, top: -52, width: 26, height: 26, borderRadius: 26, background: C.lime }} />
    <div style={{ position: "absolute", left: -14, bottom: -40, width: 2, height: 58, background: C.lime }} />
    <div style={{ position: "absolute", left: -26, bottom: -52, width: 26, height: 26, borderRadius: 26, background: C.lime }} />
  </>
);

const Vista: React.FC<{ w: Pal; t: number; k: number }> = ({ w, t, k }) => {
  const grande = Math.min(132, Math.round(1500 / Math.max(6, w.w.length))) * k;
  const p = Math.min(1, Math.max(0, (t - w.s + 0.03) / 0.14));
  const anim: React.CSSProperties = { opacity: p, transform: `translateY(${(1 - p) * 18}px) scale(${0.92 + 0.08 * p})`, filter: p < 1 ? `blur(${(1 - p) * 6}px)` : undefined, display: "inline-block" };
  const sh = `0 4px 30px ${sombra(0.35)}`;
  if (w.c === "caja") {
    const box = Math.min(1, Math.max(0, (t - w.s) / 0.22));
    return (
      <span style={{ ...anim, position: "relative", padding: "2px 26px 8px", margin: "10px 0" }}>
        <span style={{ position: "absolute", inset: 0, background: C.card, clipPath: `inset(0 ${(1 - box) * 100}% 0 0)`, boxShadow: `0 20px 60px ${sombra(0.25)}` }} />
        {box > 0.6 && <Tiradores />}
        <span style={{ position: "relative", fontFamily: BODY, fontWeight: 900, fontSize: Math.min(120 * k, grande), letterSpacing: "-0.035em", color: C.accentDark }}>{w.w}</span>
      </span>
    );
  }
  if (w.c === "clave" || w.c === "alerta")
    return <span style={{ ...anim, fontFamily: BODY, fontWeight: 900, fontSize: grande, letterSpacing: "-0.035em", lineHeight: 1.02, color: w.c === "alerta" ? C.warn : C.lime, textShadow: sh }}>{w.w}</span>;
  if (w.c === "conector") return <span style={{ ...anim, fontFamily: TITLE, fontStyle: ITALICA, fontSize: 78 * k, color: C.text, textShadow: sh }}>{w.w}</span>;
  return <span style={{ ...anim, fontFamily: BODY, fontWeight: 700, fontSize: 76 * k, letterSpacing: "-0.025em", color: C.text, textShadow: sh }}>{w.w}</span>;
};

/** líneas: una palabra grande va sola en su línea */
const lineas = (ws: Pal[]) => {
  const out: Pal[][] = [];
  let cur: Pal[] = [];
  ws.forEach((w) => {
    if (GRANDE(w.c)) { if (cur.length) out.push(cur); out.push([w]); cur = []; }
    else cur.push(w);
  });
  if (cur.length) out.push(cur);
  return out;
};

const CFG = ((VIDEO as any).subtitulos ?? {}) as any;
let CACHE: Bloque[] | null = null;

/** Tramos donde no hay subtítulos: "ocultar" de video.json y las escenas que declaran sinSubtitulos. */
export function tramosOcultos(L: ReturnType<typeof useLinea>, defs: Record<string, DefEscena>): [number, number][] {
  const r: [number, number][] = [...((CFG.ocultar ?? []) as [number, number][])];
  for (const it of L.items) {
    const d = defs[it.e.tipo];
    const sin = it.e.subtitulos === false || (it.e.subtitulos !== true && (typeof d.sinSubtitulos === "function" ? d.sinSubtitulos(it.e) : d.sinSubtitulos));
    if (sin) r.push([it.o, it.fin]);
  }
  return r;
}

export const SubtitulosNarracion: React.FC<{ defs: Record<string, DefEscena> }> = ({ defs }) => {
  const L = useLinea();
  const { fps, height, width } = useVideoConfig();
  const f = useFormato();
  const t = useT();
  const estilo = CFG.estilo ?? "cinetico";
  if (!L.palabras.length || estilo === "no") return null;
  CACHE ??= bloques(L.palabras, CFG);
  if (tramosOcultos(L, defs).some(([a, b]) => t >= a && t < b)) return null;
  const b = CACHE.find((x) => t >= x.s - 0.04 && t < x.e);
  if (!b) return null;
  const out = Math.min(1, (b.e - t) / 0.12);
  const k = f === "horizontal" ? 0.62 : f === "cuadrado" ? 0.8 : 1;
  const abajo = f === "vertical" ? height * 0.17 : height * 0.1;
  if (estilo === "simple")
    return (
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: abajo }}>
        <div style={{ maxWidth: width * 0.84, textAlign: "center", opacity: out, fontFamily: BODY, fontWeight: 700, fontSize: 58 * k, lineHeight: 1.15, color: C.text, textShadow: `0 3px 20px ${sombra(0.35)}` }}>
          {b.ws.map((w, i) => <span key={i} style={{ opacity: t >= w.s ? 1 : 0.35, color: GRANDE(w.c) ? C.lime : undefined }}>{w.w} </span>)}
        </div>
      </AbsoluteFill>
    );
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: abajo }}>
      <div style={{ textAlign: "center", maxWidth: width * 0.9, opacity: out, display: "flex", flexDirection: "column", alignItems: "center" }}>
        {lineas(b.ws).map((ln, i) => (
          <div key={i} style={{ lineHeight: 1.08, whiteSpace: "nowrap" }}>
            {ln.map((w, j) => (
              <React.Fragment key={j}>
                <Vista w={w} t={t} k={k} />
                {j < ln.length - 1 ? <span style={{ display: "inline-block", width: 18 * k }} /> : null}
              </React.Fragment>
            ))}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

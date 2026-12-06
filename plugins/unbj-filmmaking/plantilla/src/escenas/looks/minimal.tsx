// Escenas de firma del look "minimal" (Editorial minimalista): página de revista, cortes secos, solo se mueven las máscaras.
// portada · indice · cierre "revista" (en final.tsx con variante: "revista")
import React from "react";
import { AbsoluteFill, Img, Easing } from "remotion";
import { C, TITLE, BODY, MARCA, OSCURO } from "../../motor/marca";
import type { Sfx } from "../../motor/linea";
import { useT } from "../../motor/tiempo";
import { Celular } from "../../motor/dispositivos";
import { img } from "../../motor/piezas";
import { Centro } from "../../motor/formato";
import { nueva, def } from "../editorial";

const cl = (v: number) => Math.max(0, Math.min(1, v));
const sal = Easing.bezier(0.16, 1, 0.3, 1);
const sube = (t: number, at: number, d = 0.55) => sal(cl((t - at) / d));
const M = 64;
const archivoDe = (p: any) => (typeof p === "string" ? p : p?.archivo);

/** "Encuentra *tu* curso" → trozos con marca de énfasis */
const partes = (s: string) => String(s ?? "").split(/(\*[^*]+\*)/g).filter(Boolean).map((p) => ({ txt: p.replace(/\*/g, ""), em: p.startsWith("*") }));
/** Título de revista: mayúsculas pesadas; la palabra en *énfasis* va en rojo con subrayado. Entra por renglón con máscara. */
const TituloRevista: React.FC<{ texto: string; t: number; at: number; tam: number; ancho: number }> = ({ texto, t, at, tam, ancho }) => {
  // renglones aproximados por ancho (Archivo Black ≈ 0,62 em por letra en mayúsculas)
  const pal: { s: string; em: boolean }[] = [];
  partes(texto).forEach((p) => p.txt.split(/\s+/).filter(Boolean).forEach((w) => pal.push({ s: w, em: p.em })));
  const lineas: (typeof pal)[] = [[]];
  let largo = 0;
  for (const w of pal) {
    const l = (w.s.length + 1) * tam * 0.66;
    if (largo + l > ancho && lineas[lineas.length - 1].length) { lineas.push([]); largo = 0; }
    lineas[lineas.length - 1].push(w);
    largo += l;
  }
  return (
    <div>
      {lineas.map((ln, i) => (
        <div key={i} style={{ overflow: "hidden", paddingBottom: tam * 0.12 }}>
          <div style={{ transform: `translateY(${(1 - sube(t, at + i * 0.14)) * 115}%)`, fontFamily: TITLE, fontSize: tam, lineHeight: 0.98, color: C.text, textTransform: "uppercase", letterSpacing: -tam * 0.03 }}>
            {ln.map((w, j) => (
              <span key={j} style={w.em ? { color: C.lime, textDecoration: "underline", textDecorationThickness: "0.09em", textUnderlineOffset: "0.1em" } : undefined}>{w.s}{j < ln.length - 1 ? " " : ""}</span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};
const tamTitulo = (s: string, max: number, min: number) => Math.round(Math.max(min, Math.min(max, 1500 / Math.sqrt(String(s).replace(/\*/g, "").length * 1.6))));

// ---------- portada: número de sección gigante en contorno, título en mayúsculas, columna de texto y figura ----------
// { titulo: "Encuentra *tu* curso", texto?: "Cursos breves y gratuitos…", numero?: "02", pantalla?: "pantallas/x.png", pie?: "FIG. 1 — CATÁLOGO", etiqueta? }
const Portada = nueva(({ ctx, k }) => {
  const e = ctx.e;
  const t = k.t;
  const num = String(e.numero ?? String(ctx.i + 1).padStart(2, "0"));
  const con = !!e.pantalla;
  const tam = tamTitulo(e.titulo ?? "", 96, 64);
  const pw = 430;
  const rev = sube(t, 0.5, 0.7);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: M, top: 250, fontFamily: TITLE, fontSize: 250, lineHeight: 0.8, color: "transparent", WebkitTextStroke: `2px ${C.text}`, opacity: t > 0.05 ? 1 : 0 }}>{num}</div>
      {e.etiqueta && <div style={{ position: "absolute", left: M, top: 470, fontFamily: BODY, fontWeight: 600, fontSize: 24, letterSpacing: 4, color: C.lime, opacity: t > 0.15 ? 1 : 0 }}>{String(e.etiqueta).toUpperCase()}</div>}
      <div style={{ position: "absolute", left: M, top: 520, width: 1080 - M * 2 }}>
        <TituloRevista texto={e.titulo ?? ""} t={t} at={0.15} tam={tam} ancho={1080 - M * 2} />
      </div>
      {e.texto && (
        <div style={{ position: "absolute", left: M, top: con ? 900 : 860, width: con ? 440 : 760, fontFamily: BODY, fontSize: 30, lineHeight: 1.45, color: C.muted, opacity: t > 0.6 ? 1 : 0 }}>{e.texto}</div>
      )}
      {con && (
        <>
          <div style={{ position: "absolute", left: 1080 - pw - 50, top: 900, width: pw, height: pw * 2.06, clipPath: `inset(${(1 - rev) * 100}% 0 0 0)` }}>
            <Celular w={pw} src={archivoDe(e.pantalla)} scroll={(e.scroll ?? 260) * cl((t - 1) / 2)} t={t} />
          </div>
          <div style={{ position: "absolute", left: 1080 - pw - 50, top: 860, fontFamily: BODY, fontSize: 20, letterSpacing: 2, color: C.muted, opacity: t > 0.5 ? 1 : 0 }}>{String(e.pie ?? `FIG. ${num} — ${e.etiqueta ?? ""}`).toUpperCase()}</div>
        </>
      )}
    </AbsoluteFill>
  );
});
export const portada = def(Portada, () => 3.2, { sfx: () => [{ at: 0, f: "papel", v: 0.5 }, { at: 0.5, f: "tap", v: 0.35 }] });

// ---------- índice: lista numerada como sumario de revista, cada renglón con su regla ----------
// { titulo: "En este *número*", items: ["Liderazgo", "Música", "Enseñanza bíblica"] }
const Indice = nueva(({ ctx, k }) => {
  const e = ctx.e;
  const t = k.t;
  const items = ((e.items ?? []) as string[]).slice(0, 6);
  const tam = tamTitulo(e.titulo ?? "", 110, 70);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: M, top: 300, width: 1080 - M * 2 }}>
        <TituloRevista texto={e.titulo ?? ""} t={t} at={0.1} tam={tam} ancho={1080 - M * 2} />
      </div>
      {items.map((it, i) => {
        const at = 0.7 + i * 0.32;
        const p = sube(t, at, 0.5);
        return (
          <div key={i} style={{ position: "absolute", left: M, right: M, top: 760 + i * 150, height: 150 }}>
            <div style={{ position: "absolute", left: 0, top: 0, height: 1.5, width: `${p * 100}%`, background: C.text }} />
            <div style={{ position: "absolute", left: 0, top: 34, overflow: "hidden", display: "flex", gap: 40, alignItems: "baseline" }}>
              <span style={{ fontFamily: BODY, fontWeight: 600, fontSize: 30, color: C.lime, transform: `translateY(${(1 - p) * 110}%)`, display: "inline-block" }}>{String(i + 1).padStart(2, "0")}</span>
              <span style={{ fontFamily: TITLE, fontSize: 64, color: C.text, textTransform: "uppercase", letterSpacing: -1.5, transform: `translateY(${(1 - p) * 110}%)`, display: "inline-block" }}>{it}</span>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
});
export const indice = def(Indice, (e) => 1.6 + Math.min(6, (e.items ?? []).length) * 0.32 + 0.9, {
  sfx: (e) => [{ at: 0, f: "papel", v: 0.45 }, ...((e.items ?? []) as string[]).slice(0, 6).map((_, i): Sfx => ({ at: 0.7 + i * 0.32, f: "tap", v: 0.3 }))],
});

// ---------- cierre "revista": INSCRÍBETE en mayúsculas, la palabra en énfasis enorme en rojo, regla y logo ----------
export const CierreRevista: React.FC<{ o: number; e: any }> = ({ o: f, e }) => {
  const t = useT();
  if (t < f - 0.4) return null;
  const u = t - f;
  const ps = partes(e.titulo ?? "Inscríbete *gratis*");
  const pre = ps.filter((p) => !p.em).map((p) => p.txt.trim()).join(" ");
  const em = ps.find((p) => p.em)?.txt ?? "";
  const logo = OSCURO ? MARCA.logoBlanco : MARCA.logo;
  // Archivo Black en mayúsculas ≈ 0,76 em por letra; ancho útil 1080 − 2 × 64
  const tPre = Math.min(150, (1080 - M * 2) / Math.max(4, pre.length * 0.76));
  const tEm = Math.min(230, (1080 - M * 2) / Math.max(3, em.length * 0.76));
  return (
    <AbsoluteFill style={{ background: C.bg, clipPath: `inset(${(1 - sube(t, f - 0.35, 0.45)) * 100}% 0 0 0)` }}>
      <Centro>
        <AbsoluteFill style={{ padding: `0 ${M}px`, justifyContent: "center" }}>
          <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 26, letterSpacing: 4, color: C.lime, marginBottom: 34, opacity: u > 0.1 ? 1 : 0 }}>{String(e.etiqueta ?? "INSCRIPCIONES ABIERTAS").toUpperCase()}</div>
          <div style={{ overflow: "hidden" }}><div style={{ transform: `translateY(${(1 - sube(t, f, 0.5)) * 115}%)`, fontFamily: TITLE, fontSize: tPre, lineHeight: 0.95, color: C.text, textTransform: "uppercase", letterSpacing: -tPre * 0.035 }}>{pre}</div></div>
          {em && <div style={{ overflow: "hidden", paddingBottom: 20 }}><div style={{ transform: `translateY(${(1 - sube(t, f + 0.15, 0.5)) * 115}%)`, fontFamily: TITLE, fontSize: tEm, lineHeight: 1, color: C.lime, textTransform: "uppercase", letterSpacing: -tEm * 0.035 }}>{em}</div></div>}
          <div style={{ height: 1.5, background: C.text, width: `${sube(t, f + 0.5, 0.6) * 100}%`, margin: "40px 0 46px" }} />
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", opacity: u > 0.75 ? 1 : 0 }}>
            <Img src={img(logo)} style={{ height: 120, width: "auto" }} />
            <span style={{ fontFamily: BODY, fontWeight: 600, fontSize: 30, letterSpacing: 2, color: C.text }}>{String(e.sitio ?? MARCA.sitio).toUpperCase()}</span>
          </div>
        </AbsoluteFill>
      </Centro>
    </AbsoluteFill>
  );
};

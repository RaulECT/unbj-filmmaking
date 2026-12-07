// Escenas de firma del look "cine" (Cinematográfico): todo entra lento, desde el desenfoque, con luz dorada.
// capitulo · plano · cierre "cine" (en final.tsx con variante: "cine")
import React from "react";
import { AbsoluteFill, Img, Easing } from "remotion";
import { C, TITLE, BODY, MARCA, OSCURO } from "../../motor/marca";
import { useT } from "../../motor/tiempo";
import { Celular } from "../../motor/dispositivos";
import { img } from "../../motor/piezas";
import { Centro, useFormato } from "../../motor/formato";
import { nueva, def } from "../editorial";

const cl = (v: number) => Math.max(0, Math.min(1, v));
const out = Easing.out(Easing.cubic);
const archivoDe = (p: any) => (typeof p === "string" ? p : p?.archivo);
/** "Tu ministerio, *mejor preparado*" → { pre: "Tu ministerio,", em: "mejor preparado" } */
const dividir = (s: string) => {
  const m = String(s ?? "").match(/^(.*?)\*([^*]+)\*(.*)$/);
  return m ? { pre: (m[1] + " " + m[3]).trim(), em: m[2] } : { pre: String(s ?? ""), em: "" };
};
/** entra desde el desenfoque y la opacidad, con el espaciado que se cierra */
const aparece = (u: number, d = 1.1) => ({ opacity: cl(u / (d * 0.8)), filter: `blur(${((1 - out(cl(u / d))) * 14).toFixed(1)}px)` });
const Sobre: React.FC<{ texto: string; u: number; tam?: number }> = ({ texto, u, tam = 26 }) => (
  <div style={{ fontFamily: BODY, fontWeight: 300, fontSize: tam, letterSpacing: tam * 0.5, color: C.lime, opacity: cl(u / 0.8), textTransform: "uppercase" }}>{texto}</div>
);
const tamDe = (s: string, max: number, k: number) => Math.round(Math.min(max, k / Math.max(6, s.length)));

// ---------- capitulo: cartela de capítulo, línea en versalitas y la frase en cursiva dorada ----------
// { titulo: "Tu ministerio, *mejor preparado*", capitulo?: "Capítulo I" }
const Capitulo = nueva(({ ctx, k }) => {
  const e = ctx.e;
  const t = k.t;
  const { pre, em } = dividir(e.titulo);
  const t1 = tamDe(pre, 112, 1500), t2 = tamDe(em, 132, 1500);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", textAlign: "center", padding: "0 70px", color: C.text }}>
      <Sobre texto={e.capitulo ?? `Capítulo ${["I", "II", "III", "IV", "V", "VI", "VII", "VIII"][ctx.i] ?? ctx.i + 1}`} u={t - 0.1} />
      <div style={{ width: 120 * out(cl((t - 0.3) / 1.2)), height: 1.5, background: C.lime, margin: "34px 0 40px", opacity: 0.7 }} />
      {pre && <div style={{ fontFamily: TITLE, fontWeight: 500, fontSize: t1, lineHeight: 1.05, textTransform: "uppercase", letterSpacing: 4 + 6 * (1 - out(cl((t - 0.2) / 2.2))), ...aparece(t - 0.2) }}>{pre}</div>}
      {em && <div style={{ fontFamily: TITLE, fontStyle: "italic", fontWeight: 500, fontSize: t2, lineHeight: 1.1, color: C.lime, ...aparece(t - 0.75) }}>{em}</div>}
    </AbsoluteFill>
  );
});
export const capitulo = def(Capitulo, () => 3.4, { sfx: () => [{ at: 0, f: "whoosh", v: 0.35 }, { at: 0.75, f: "ding", v: 0.25 }] });

// ---------- plano: el celular inclinado en penumbra, se ilumina y desliza; sobretítulo y frase en cursiva ----------
// { pantalla: "pantallas/x.png", titulo: "Aprende *a tu ritmo*", etiqueta?: "En tus manos", scroll? }
const Plano = nueva(({ ctx, k }) => {
  const e = ctx.e;
  const t = k.t;
  const ancho = useFormato() === "horizontal";
  const pw = ancho ? 380 : 440;
  const tit = String(e.titulo ?? "").replace(/\*/g, "");
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: ancho ? -640 : 60, right: ancho ? 520 : 60, top: ancho ? 960 : 340, textAlign: ancho ? "left" : "center", color: C.text }}>
        {e.etiqueta && <Sobre texto={e.etiqueta} u={t} tam={24} />}
        <div style={{ marginTop: 22, fontFamily: TITLE, fontStyle: "italic", fontWeight: 500, fontSize: tamDe(tit, 100, 1700), lineHeight: 1.05, ...aparece(t - 0.3, 1) }}>{tit}</div>
      </div>
      <div style={{ position: "absolute", left: ancho ? 660 : 540 - pw / 2, top: ancho ? 690 : 720, width: pw, transform: `scale(${1 + 0.06 * t / 3.6}) rotate(-4deg)`,
        filter: `drop-shadow(-30px 40px 60px rgba(0,0,0,.8)) brightness(${0.55 + 0.45 * out(cl(t / 1.6))})`, opacity: cl(t / 0.6) }}>
        <Celular w={pw} src={archivoDe(e.pantalla)} scroll={(e.scroll ?? 260) * out(cl((t - 0.6) / 2.2))} t={t} />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(120deg, ${C.lime}40, transparent 40%)`, mixBlendMode: "screen", borderRadius: pw * 0.14 }} />
      </div>
    </AbsoluteFill>
  );
});
export const plano = def(Plano, () => 3.6, { sfx: () => [{ at: 0, f: "whoosh", v: 0.4 }] });

// ---------- cierre "cine": halo dorado, el logo sale del desenfoque y la invitación espaciada ----------
export const CierreCine: React.FC<{ o: number; e: any }> = ({ o: f, e }) => {
  const t = useT();
  if (t < f - 0.5) return null;
  const u = t - f;
  const logo = OSCURO ? MARCA.logoBlanco : MARCA.logo;
  const tit = String(e.titulo ?? "Inscríbete *gratis*").replace(/\*/g, "");
  return (
    <AbsoluteFill style={{ background: C.bg, opacity: cl((u + 0.5) / 0.5) }}>
      <Centro>
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", textAlign: "center" }}>
          <div style={{ position: "absolute", width: 900, height: 900, borderRadius: 900, background: `radial-gradient(circle, ${C.lime}55, transparent 60%)`, opacity: cl(u / 1.2), transform: `scale(${0.6 + 0.4 * out(cl(u / 2))})` }} />
          <Img src={img(logo)} style={{ height: 210, width: "auto", ...aparece(u - 0.2, 1.2) }} />
          <div style={{ fontFamily: BODY, fontWeight: 300, fontSize: 32, letterSpacing: 14, color: C.lime, marginTop: 70, opacity: cl((u - 0.9) / 0.8), textTransform: "uppercase" }}>{tit}</div>
          <div style={{ fontFamily: TITLE, fontStyle: "italic", fontSize: 40, color: C.text, marginTop: 26, opacity: 0.8 * cl((u - 1.4) / 0.8) }}>{e.sitio ?? MARCA.sitio}</div>
        </AbsoluteFill>
      </Centro>
    </AbsoluteFill>
  );
};

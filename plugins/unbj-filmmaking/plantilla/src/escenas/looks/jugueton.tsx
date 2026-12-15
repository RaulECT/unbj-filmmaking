// Escenas de firma del look "jugueton" (Juguetón / colorido): todo rebota con resortes, palabras en stickers e íconos clay.
// stickers · tarjetas · cierre "fiesta" (en final.tsx con variante: "fiesta")
import React from "react";
import { AbsoluteFill, Img, spring, random, staticFile } from "remotion";
import { C, TITLE, BODY, MARCA } from "../../motor/marca";
import type { Sfx } from "../../motor/linea";
import { useT } from "../../motor/tiempo";
import { TextoCinetico } from "../../motor/texto";
import { img } from "../../motor/piezas";
import { Centro } from "../../motor/formato";
import { nueva, def } from "../editorial";

const cl = (v: number) => Math.max(0, Math.min(1, v));
const salto = (t: number, at: number, d = 9) => spring({ frame: (t - at) * 30, fps: 30, config: { damping: d, mass: 0.7, stiffness: 160 } });
const icono = (n: string) => staticFile(`modelos/iconos/${n}-color.png`);
const COLORES = () => [C.lime, C.violet, "#2EC4B6", "#FF8A3D"];

/** etiqueta de color con borde blanco y sombra dura */
export const Sticker: React.FC<{ children: React.ReactNode; color: string; rot: number; k: number; texto?: string; style?: React.CSSProperties }> = ({ children, color, rot, k, texto = "#FFFFFF", style }) => (
  <div style={{ display: "inline-block", background: color, color: texto, border: "8px solid #FFFFFF", borderRadius: 36, padding: "6px 34px 14px", transform: `rotate(${rot}deg) scale(${k})`,
    boxShadow: `0 14px 0 ${C.text}22, 0 24px 40px rgba(0,0,0,.16)`, ...style }}>{children}</div>
);

// ---------- stickers: título con palabras en sticker e íconos 3D clay que rebotan alrededor ----------
// { titulo: "¡Tu ministerio, *mejor* preparado!", iconos?: ["star", "heart", "rocket"] }
const POS_ICO = [{ x: 90, y: 300 }, { x: 780, y: 360 }, { x: 700, y: 1380 }, { x: 110, y: 1430 }];
const Stickers = nueva(({ ctx, k }) => {
  const e = ctx.e;
  const t = k.t;
  const tit = String(e.titulo ?? "");
  const tam = Math.max(96, Math.min(150, 1800 / Math.sqrt(tit.length * 2.2)));
  const icos = ((e.iconos ?? ["star", "heart", "rocket"]) as string[]).slice(0, 4);
  return (
    <AbsoluteFill style={{ justifyContent: "center" }}>
      {icos.map((n, i) => (
        <Img key={n + i} src={icono(n)} style={{ position: "absolute", width: 230, left: POS_ICO[i].x, top: POS_ICO[i].y, transform: `scale(${salto(t, 0.7 + i * 0.14, 8)}) translateY(${Math.sin(t * 3 + i * 1.3) * 18}px) rotate(${Math.sin(t * 2 + i) * 8}deg)` }} />
      ))}
      <div style={{ padding: "0 80px", transform: `rotate(${-2 + 2 * salto(t, 0.05)}deg)` }}>
        <TextoCinetico texto={tit} t={t} at={0.1} anim={e.anim ?? "palabras"} tam={tam} color={C.text} acento={C.lime} />
      </div>
    </AbsoluteFill>
  );
});
export const stickers = def(Stickers, () => 3, {
  sfx: (e) => [{ at: 0.1, f: "whoosh-corto", v: 0.5 }, ...((e.iconos ?? ["star", "heart", "rocket"]) as string[]).slice(0, 4).map((_, i): Sfx => ({ at: 0.7 + i * 0.14, f: "pop", v: 0.55 }))],
});

// ---------- tarjetas: título en sticker y tarjetas de colores con ícono que caen rebotando ----------
// { titulo: "¡Elige tu curso!", items: [{ icono: "music", texto: "Música" }, …] (2 a 4) }
const Tarjetas = nueva(({ ctx, k }) => {
  const e = ctx.e;
  const t = k.t;
  const items = ((e.items ?? []) as { icono?: string; texto: string }[]).slice(0, 4);
  const cols = COLORES();
  const tit = String(e.titulo ?? "").replace(/\*/g, "");
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 260, left: 0, right: 0, textAlign: "center" }}>
        <Sticker color={C.violet} rot={3} k={salto(t, 0.1)} style={{ fontFamily: TITLE, fontWeight: 700, fontSize: Math.min(84, 1500 / Math.max(8, tit.length)) }}>{tit}</Sticker>
      </div>
      {items.map((it, i) => {
        const q = salto(t, 0.5 + i * 0.22, 8);
        const col = i % 2, fila = Math.floor(i / 2);
        const x = items.length <= 2 ? 540 - 210 : col === 0 ? 100 : 560;
        const y = items.length <= 2 ? 560 + i * 520 : 600 + fila * 520;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: 420, height: 460, borderRadius: 48, background: cols[i % cols.length], border: "8px solid #FFFFFF",
            boxShadow: `0 16px 0 ${C.text}22`, transform: `translateY(${(1 - q) * -900}px) rotate(${(i % 2 ? 4 : -4) + Math.sin(t * 2 + i) * 1.5}deg)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20 }}>
            {it.icono && <Img src={icono(it.icono)} style={{ width: 220, transform: `translateY(${Math.sin(t * 3 + i) * 10}px)` }} />}
            <div style={{ fontFamily: TITLE, fontWeight: 700, fontSize: Math.min(60, 700 / Math.max(6, it.texto.length)), color: "#FFFFFF", textAlign: "center", padding: "0 20px", textShadow: `0 4px 0 ${C.text}33` }}>{it.texto}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
});
export const tarjetas = def(Tarjetas, (e) => 2.2 + Math.min(4, (e.items ?? []).length) * 0.22 + 0.6, {
  sfx: (e) => [{ at: 0.1, f: "pop", v: 0.5 }, ...((e.items ?? []) as any[]).slice(0, 4).map((_, i): Sfx => ({ at: 0.6 + i * 0.22, f: "pop", v: 0.45 }))],
});

// ---------- cierre "fiesta": estallido de confeti, logo en sticker blanco y el título ----------
export const CierreFiesta: React.FC<{ o: number; e: any }> = ({ o: f, e }) => {
  const t = useT();
  if (t < f - 0.4) return null;
  const u = t - f;
  const cols = [C.lime, C.violet, "#2EC4B6", "#FFD43B", "#FFFFFF"];
  const tit = String(e.titulo ?? "¡Inscríbete gratis!");
  const r = 2400 * cl((u + 0.35) / 0.5);
  return (
    <AbsoluteFill style={{ clipPath: `circle(${r}px at 50% 50%)`, background: C.lime }}>
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,.25) 3px, transparent 3px)", backgroundSize: "44px 44px" }} />
      <Centro>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          {Array.from({ length: 34 }).map((_, i) => {
            const a = random(`a${i}`) * Math.PI * 2, v = 400 + random(`v${i}`) * 750;
            const p = 1 - Math.pow(1 - cl(u / 1.2), 3);
            const x = Math.cos(a) * v * p, y = Math.sin(a) * v * p + 300 * u * u;
            return <div key={i} style={{ position: "absolute", left: 540 + x, top: 900 + y, width: 34, height: i % 2 ? 34 : 18, background: cols[i % cols.length], borderRadius: i % 3 ? 20 : 4, transform: `rotate(${u * 400 + i * 30}deg)`, opacity: u > 0 ? 1 : 0 }} />;
          })}
          <Sticker color="#FFFFFF" rot={-3} k={salto(t, f + 0.05, 7)}><Img src={img(MARCA.logo)} style={{ height: 150, width: "auto", margin: "20px 10px 10px", display: "block" }} /></Sticker>
          <div style={{ marginTop: 60, padding: "0 70px", textAlign: "center", fontFamily: TITLE, fontWeight: 700, fontSize: Math.min(130, 1700 / Math.max(8, tit.length)), lineHeight: 1.05, color: "#FFFFFF", transform: `scale(${salto(t, f + 0.4, 7)})`, textShadow: `0 8px 0 ${C.text}33` }}>{tit.replace(/\*/g, "")}</div>
          {(e.sitio ?? MARCA.sitio) && <div style={{ marginTop: 40, fontFamily: BODY, fontWeight: 800, fontSize: 40, color: C.text, background: "#FFFFFF", padding: "14px 36px", borderRadius: 99, transform: `scale(${salto(t, f + 0.9, 8)})` }}>{e.sitio ?? MARCA.sitio}</div>}
        </AbsoluteFill>
      </Centro>
    </AbsoluteFill>
  );
};

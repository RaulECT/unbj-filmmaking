// Escenas de firma del look "tecno" (Oscuro tecnológico). Funcionan en cualquier look, pero están pensadas para este.
// terminal · holograma · cierre "consola" (en final.tsx se elige con variante: "consola")
import React from "react";
import { AbsoluteFill, Img, spring } from "remotion";
import { C, TITLE, BODY, MARCA, OSCURO } from "../../motor/marca";
import type { Sfx } from "../../motor/linea";
import { useT } from "../../motor/tiempo";
import { TextoCinetico } from "../../motor/texto";
import { Celular } from "../../motor/dispositivos";
import { img } from "../../motor/piezas";
import { Centro, useCentro } from "../../motor/formato";
import { nueva, def } from "../editorial";

const cl = (v: number) => Math.max(0, Math.min(1, v));
const MONO = BODY; // en el look tecno el texto es JetBrains Mono
const Cursor: React.FC<{ t: number; h: number }> = ({ t, h }) => (
  <span style={{ display: "inline-block", width: h * 0.5, height: h, marginLeft: 6, verticalAlign: `-${h * 0.15}px`, background: C.lime, opacity: Math.floor(t * 2.6) % 2 === 0 ? 1 : 0 }} />
);
const archivoDe = (p: any) => (typeof p === "string" ? p : p?.archivo);

/** tiempos de las líneas de la terminal: los comandos ($) se escriben, las salidas aparecen de golpe */
const tiemposTerminal = (lineas: string[]) => {
  let at = 0.35;
  return lineas.map((l) => {
    const cmd = l.startsWith("$");
    const d = cmd ? Math.max(0.35, l.length * 0.04) : 0.12;
    const r = { at, d, cmd };
    at += d + (cmd ? 0.25 : 0.18);
    return r;
  });
};
const finTerminal = (lineas: string[]) => { const t = tiemposTerminal(lineas); const u = t[t.length - 1]; return u ? u.at + u.d + 0.2 : 0.4; };

// ---------- terminal: ventana de consola que escribe comandos y debajo aparece el título con glitch ----------
// { lineas: ["$ campus --cursos", "42 cursos encontrados", "$ inscribir --gratis"], titulo: "Tu ministerio, *mejor* preparado", etiqueta? }
const Terminal = nueva(({ ctx, k }) => {
  const e = ctx.e;
  const t = k.t;
  const lineas = ((e.lineas ?? []) as string[]).slice(0, 5);
  const ts = tiemposTerminal(lineas);
  const fin = finTerminal(lineas);
  const p = spring({ frame: t * 30, fps: 30, config: { damping: 16, mass: 0.7 } });
  const tit = String(e.titulo ?? "");
  const tam = Math.max(84, Math.min(132, 1700 / Math.sqrt(tit.length * 2.4)));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 90, right: 90, top: 330, borderRadius: 22, background: `${C.card}EE`, border: `2px solid ${C.line}`, boxShadow: `0 0 60px ${C.lime}22, 0 40px 80px rgba(0,0,0,.5)`,
        transform: `translateY(${(1 - p) * 120}px) scale(${0.94 + 0.06 * p})`, opacity: cl(p * 1.6), overflow: "hidden" }}>
        <div style={{ height: 64, display: "flex", alignItems: "center", gap: 14, padding: "0 26px", borderBottom: `2px solid ${C.line}` }}>
          {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <span key={c} style={{ width: 18, height: 18, borderRadius: 99, background: c, opacity: 0.85 }} />)}
          <span style={{ marginLeft: 16, fontFamily: MONO, fontSize: 24, color: C.muted }}>{e.etiqueta ?? `${MARCA.sitio || MARCA.nombre} — zsh`}</span>
        </div>
        <div style={{ padding: "34px 40px 40px", fontFamily: MONO, fontSize: 36, lineHeight: 1.6, minHeight: 300 }}>
          {lineas.map((l, i) => {
            const z = ts[i];
            if (t < z.at) return null;
            const txt = z.cmd ? l.slice(0, Math.round(cl((t - z.at) / z.d) * l.length)) : l;
            const escribiendo = z.cmd && t < z.at + z.d + 0.25;
            return (
              <div key={i} style={{ color: z.cmd ? C.text : C.lime, whiteSpace: "pre-wrap" }}>
                {z.cmd ? <><span style={{ color: C.violet }}>$</span>{txt.slice(1)}</> : <span>{"› "}{txt}</span>}
                {escribiendo && <Cursor t={t} h={36} />}
              </div>
            );
          })}
          {t > fin && t < fin + 2 && <Cursor t={t} h={36} />}
        </div>
      </div>
      {tit && (
        <div style={{ position: "absolute", left: 90, right: 90, top: 1060 }}>
          <TextoCinetico texto={tit} t={t} at={fin} anim="glitch" tam={tam} alinear="left" color={C.text} acento={C.lime} />
        </div>
      )}
    </AbsoluteFill>
  );
});
export const terminal = def(Terminal, (e) => finTerminal(e.lineas ?? []) + 1.9, {
  sfx: (e) => {
    const ts = tiemposTerminal(e.lineas ?? []);
    const x: Sfx[] = [{ at: 0, f: "whoosh-corto", v: 0.5 }];
    ts.forEach((z) => x.push(z.cmd ? { at: z.at, f: "teclado", v: 0.45 } : { at: z.at, f: "tap", v: 0.4 }));
    if (e.titulo) x.push({ at: finTerminal(e.lineas ?? []), f: "glitch", v: 0.55 });
    return x;
  },
});

// ---------- holograma: celular flotando sobre la rejilla con línea de escaneo y chips de neón que aparecen ----------
// { pantalla: "pantallas/x.png", titulo: "Encuentra *tu* curso", etiqueta?: "CATÁLOGO", chips?: ["▲ Nuevo curso", "progreso 68%"], scroll? }
const POS_CHIPS = [{ x: 70, y: 1180 }, { x: 560, y: 1520 }, { x: 600, y: 860 }];
const Holograma = nueva(({ ctx, k }) => {
  const e = ctx.e;
  const t = k.t;
  const p = spring({ frame: t * 30, fps: 30, config: { damping: 14, mass: 0.8 } });
  const pw = 500;
  const scan = ((t * 0.55) % 1) * 100;
  const chips = ((e.chips ?? []) as string[]).slice(0, 3);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 90, top: 250, fontFamily: MONO, fontSize: 30, color: C.lime, letterSpacing: 2, opacity: cl(t / 0.3) }}>
        [ {String(ctx.i + 1).padStart(2, "0")} ] {String(e.etiqueta ?? "").toUpperCase()}
      </div>
      <div style={{ position: "absolute", left: 90, right: 90, top: 300 }}>
        <TextoCinetico texto={String(e.titulo ?? "")} t={t} at={0.2} anim="glitch" tam={e.tam ?? 92} alinear="left" color={C.text} acento={C.lime} />
      </div>
      <div style={{ position: "absolute", left: 540 - pw / 2, top: 640, width: pw, height: pw * 2.06,
        transform: `perspective(1600px) rotateY(${-20 + 12 * cl(t / 3)}deg) rotateX(8deg) translateY(${(1 - p) * 520 + 10 * Math.sin(t * 1.6)}px)`, filter: `drop-shadow(0 0 40px ${C.lime}55)` }}>
        <Celular w={pw} src={archivoDe(e.pantalla)} scroll={(e.scroll ?? 320) * cl((t - 0.7) / 2)} t={t} />
        <div style={{ position: "absolute", left: 0, right: 0, top: `${scan}%`, height: 6, background: C.lime, boxShadow: `0 0 30px 8px ${C.lime}`, opacity: 0.6, mixBlendMode: "screen" }} />
      </div>
      {chips.map((c, i) => {
        const q = spring({ frame: (t - 0.8 - i * 0.45) * 30, fps: 30, config: { damping: 12 } });
        const pos = POS_CHIPS[i];
        return (
          <div key={i} style={{ position: "absolute", left: pos.x, top: pos.y, transform: `scale(${q})`, transformOrigin: "0 50%", fontFamily: MONO, fontSize: 32, color: C.lime, padding: "18px 26px",
            border: `2px solid ${C.lime}`, borderRadius: 12, background: `${C.bg}D0`, boxShadow: `0 0 30px ${C.lime}66, inset 0 0 20px ${C.lime}22`, whiteSpace: "nowrap" }}>{c}</div>
        );
      })}
    </AbsoluteFill>
  );
});
export const holograma = def(Holograma, (e) => 3.4 + 0.45 * Math.max(0, (e.chips ?? []).length - 1), {
  sfx: (e) => [{ at: 0, f: "whoosh", v: 0.55 }, { at: 0.2, f: "glitch", v: 0.4 }, ...((e.chips ?? []) as string[]).slice(0, 3).map((_, i) => ({ at: 0.8 + i * 0.45, f: "notificacion" as const, v: 0.4 }))],
});

// ---------- cierre "consola": logo con glitch, comando que se escribe y el sitio ----------
export const CierreConsola: React.FC<{ o: number; e: any }> = ({ o: f, e }) => {
  const t = useT();
  const c = useCentro();
  if (t < f - 0.4) return null;
  const u = t - f;
  const cmd = String(e.comando ?? "inscribete --gratis");
  const typed = cmd.slice(0, Math.round(cl((u - 0.9) / Math.max(0.4, cmd.length * 0.045)) * cmd.length));
  const g = cl(1 - (u - 0.1) / 0.6);
  const fr = Math.floor(t * 30);
  const rnd = (i: number) => { const x = Math.sin(fr * 12.9898 + i * 78.233) * 43758.5453; return x - Math.floor(x); };
  const logo = OSCURO ? MARCA.logoBlanco : MARCA.logo;
  const r = 2400 * cl((u + 0.35) / 0.5) * Math.max(1, c.width / 1080);
  return (
    <AbsoluteFill style={{ clipPath: `circle(${r}px at 50% 50%)`, background: C.bg }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 42%, ${C.violet}40, transparent 50%)` }} />
      <Centro>
        <AbsoluteFill style={{ alignItems: "center" }}>
          {e.titulo && (
            <div style={{ position: "absolute", top: 380, left: 80, right: 80 }}>
              <TextoCinetico texto={String(e.titulo)} t={t} at={f + 0.2} anim="glitch" tam={110} color={C.text} acento={C.lime} />
            </div>
          )}
          <div style={{ position: "absolute", top: 760, opacity: u > 0.1 ? (g > 0 && rnd(1) < 0.25 ? 0.2 : 1) : 0, transform: `translateX(${(rnd(2) - 0.5) * 60 * g}px)` }}>
            <Img src={img(logo)} style={{ height: 200, width: "auto", filter: g > 0 ? `drop-shadow(${8 * g}px 0 0 ${C.lime}) drop-shadow(${-8 * g}px 0 0 ${C.violet})` : undefined }} />
          </div>
          <div style={{ position: "absolute", top: 1100, fontFamily: MONO, fontSize: 52, color: C.lime, whiteSpace: "nowrap", opacity: cl((u - 0.7) / 0.2) }}>
            <span style={{ color: C.violet }}>$ </span>{typed}<Cursor t={t} h={52} />
          </div>
          <div style={{ position: "absolute", top: 1220, fontFamily: MONO, fontSize: 34, color: C.muted, letterSpacing: 2, opacity: cl((u - 1.8) / 0.3) }}>{e.sitio ?? MARCA.sitio}</div>
        </AbsoluteFill>
      </Centro>
    </AbsoluteFill>
  );
};

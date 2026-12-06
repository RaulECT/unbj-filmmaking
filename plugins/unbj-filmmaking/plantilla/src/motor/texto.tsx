// Tipografía cinética (F4). Todo se calcula del reloj del motor (useT), sin GSAP:
// así funciona dentro de los pases (cada copia del pase lleva su propio reloj) y en cuadros sueltos.
// Presets ("anim"): letras · desenfoque · palabras · maquina · cortada · tachar · contador · eco
// Texto con *cursiva de acento* y ~tachado~ (solo en "tachar").
import React from "react";
import { Easing } from "remotion";
import { C, TITLE, BODY, ITALICA, brillo, subraya, sticker, STICKER } from "./marca";
import { resorte } from "./anim";
import CAT from "./textos.json";

export const ANIMS = CAT as Record<string, { desc: string }>;
const cl = (v: number) => Math.max(0, Math.min(1, v));
const sal = Easing.bezier(0.16, 1, 0.3, 1);

type Trozo = { s: string; cur: boolean; tach: boolean };
/** parte "Lo dejaste *a medias*" en palabras con marca de cursiva / tachado */
export const trozos = (s: string): Trozo[][] => {
  const out: Trozo[][] = [];
  let prev = "";
  String(s ?? "").split(/(\*[^*]+\*|~[^~]+~)/g).filter(Boolean).forEach((p) => {
    const cur = p.startsWith("*"), tach = p.startsWith("~");
    const txt = cur || tach ? p.slice(1, -1) : p;
    txt.split(/(\s+)/).forEach((w, i) => {
      if (!w.trim()) return;
      const pegada = i === 0 && out.length && !/^\s/.test(txt) && !/\s$/.test(prev);
      if (pegada) out[out.length - 1].push({ s: w, cur, tach }); else out.push([{ s: w, cur, tach }]);
    });
    prev = p;
  });
  return out;
};

type P = { texto: string; t: number; at?: number; anim?: string; tam?: number; color?: string; acento?: string; alinear?: "left" | "center"; por?: string; enTachar?: number; style?: React.CSSProperties };

/** Texto cinético. t y at en segundos (mismo reloj). Legible: cada palabra queda quieta ≥ 0,4 s antes de salir. */
export const TextoCinetico: React.FC<P> = ({ texto, t, at = 0.15, anim = "letras", tam = 120, color = C.text, acento = C.lime, alinear = "center", por, enTachar, style }) => {
  const pal = trozos(texto);
  const base: React.CSSProperties = { fontFamily: TITLE, fontWeight: 700, fontSize: tam, lineHeight: 1.05, letterSpacing: -tam * 0.015, color, textAlign: alinear, ...style };
  const col = (w: Trozo) => (w.cur ? (STICKER ? sticker(acento) : { fontStyle: ITALICA, color: acento, textShadow: brillo(acento), ...subraya(acento) }) : {});
  /** por letra: con sticker la etiqueta envuelve la palabra y las letras no llevan estilo propio */
  const colLetra = (w: Trozo) => (STICKER ? {} : col(w));
  const colPalabra = (w: Trozo[]) => (STICKER && w.some((x) => x.cur) ? sticker(acento) : {});
  let n = 0; // índice global de letra (stagger)

  if (anim === "maquina") {
    const chars: { ch: string; t: Trozo }[] = [];
    pal.forEach((w, j) => { w.forEach((x) => x.s.split("").forEach((ch) => chars.push({ ch, t: x }))); if (j < pal.length - 1) chars.push({ ch: " ", t: w[w.length - 1] }); });
    const k = Math.floor(cl((t - at) / Math.max(0.3, chars.length * 0.045)) * chars.length);
    const tm = Math.min(tam, 900 / Math.max(1, chars.length * 0.5));
    return (
      <div style={{ ...base, fontSize: tm, whiteSpace: "nowrap" }}>
        {chars.slice(0, k).map((c, i) => <span key={i} style={col(c.t)}>{c.ch}</span>)}
        <span style={{ display: "inline-block", width: tm * 0.06, height: tm * 0.9, marginLeft: tm * 0.05, verticalAlign: "-0.1em", background: acento, opacity: Math.floor(t * 2.2) % 2 === 0 || k < chars.length ? 1 : 0 }} />
      </div>
    );
  }

  if (anim === "cortada") {
    // la frase entra entera y se parte en dos por la mitad (horizontal): la mitad de abajo cae y se desliza
    const p = sal(cl((t - at) / 0.45));
    const corte = cl((t - at - 0.7) / 0.35);
    const ce = sal(corte);
    const frase = pal.map((w, j) => <React.Fragment key={j}>{w.map((x, q) => <span key={q} style={col(x)}>{x.s}</span>)}{j < pal.length - 1 ? " " : ""}</React.Fragment>);
    const mitad = (clip: string, dy: number, dx: number, rot: number) => (
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, clipPath: clip, WebkitClipPath: clip, transform: `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) rotate(${rot.toFixed(3)}deg)` }}>{frase}</div>
    );
    return (
      <div style={{ ...base, position: "relative", opacity: p, transform: `translateY(${(1 - p) * 40}px)` }}>
        <div style={{ visibility: "hidden" }}>{frase}</div>
        {mitad("polygon(0 0, 100% 0, 100% 52%, 0 48%)", -ce * 10, -ce * 18, -ce * 1.5)}
        {mitad("polygon(0 48%, 100% 52%, 100% 100%, 0 100%)", ce * 70, ce * 60, ce * 4)}
        {corte > 0 && corte < 1 && <div style={{ position: "absolute", left: "-5%", right: "-5%", top: "50%", height: 4, background: acento, opacity: 1 - corte, transform: "rotate(0.4deg)" }} />}
      </div>
    );
  }

  if (anim === "glitch") {
    // la frase llega partida en franjas que se desplazan, con separación de color (acento / secundario), y se asienta
    const u = t - at;
    const g = cl(1 - u / 0.7);
    const fr = Math.floor(t * 30);
    const rnd = (i: number) => { const x = Math.sin(fr * 12.9898 + i * 78.233) * 43758.5453; return x - Math.floor(x); };
    const frase = pal.map((w, j) => <React.Fragment key={j}>{w.map((x, q) => <span key={q} style={col(x)}>{x.s}</span>)}{j < pal.length - 1 ? " " : ""}</React.Fragment>);
    if (u < 0) return <div style={{ ...base, visibility: "hidden" }}>{frase}</div>;
    const capa = (dx: number, color: string | undefined, clip?: string) => (
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, transform: `translateX(${dx.toFixed(1)}px)`, clipPath: clip, WebkitClipPath: clip, ...(color ? { color, mixBlendMode: "screen" as const, opacity: 0.8 } : {}) }}>{frase}</div>
    );
    return (
      <div style={{ ...base, position: "relative", opacity: g > 0 && rnd(9) < 0.18 ? 0.35 : 1 }}>
        <div style={{ visibility: g > 0 ? "hidden" : "visible" }}>{frase}</div>
        {g > 0 && <>
          {capa(-14 * g, acento)}
          {capa(14 * g, C.violet)}
          {[0, 1, 2, 3].map((i) => { const a = Math.floor(rnd(i) * 80); return <React.Fragment key={i}>{capa((rnd(i + 4) - 0.5) * 90 * g, undefined, `inset(${a}% 0 ${Math.max(0, 100 - a - 8 - rnd(i + 8) * 20)}% 0)`)}</React.Fragment>; })}
          {capa(0, undefined, `inset(0 0 0 0)`)}
        </>}
      </div>
    );
  }

  if (anim === "contador") {
    const m = String(texto).match(/^([^\d]*)([\d.,]+)(.*)$/);
    const [, pre = "", num = texto, suf = ""] = m ?? [];
    const p = cl((t - at) / 1.2);
    return <div style={{ ...base, fontFamily: BODY, fontWeight: 900 }}>{pre}<Odometro valor={num} p={p} tam={tam} color={acento} />{suf && <span style={{ fontSize: tam * 0.45, marginLeft: tam * 0.08 }}>{suf}</span>}</div>;
  }

  return (
    <div style={base}>
      {pal.map((w, j) => {
        if (anim === "palabras") {
          const r = resorte(t, at + j * 0.14, "rebote");
          return <span key={j} style={{ display: "inline-block", marginRight: "0.25em", transform: `translateY(${(1 - r) * 60}px) scale(${0.6 + 0.4 * r})`, opacity: cl(r * 2) }}>{w.map((x, q) => <span key={q} style={col(x)}>{x.s}</span>)}</span>;
        }
        if (anim === "tachar" && w.some((x) => x.tach)) {
          const a = enTachar ?? at + 0.8;
          const p = sal(cl((t - a) / 0.35));
          return (
            <span key={j} style={{ position: "relative", display: "inline-block", marginRight: "0.25em" }}>
              <span style={{ opacity: 1 - 0.55 * p }}>{w.map((x) => x.s).join("")}</span>
              <span style={{ position: "absolute", left: "-4%", top: "54%", height: tam * 0.07, width: `${108 * p}%`, background: acento, transform: "rotate(-3deg)", transformOrigin: "left" }} />
            </span>
          );
        }
        // por letra: letras (máscara), desenfoque, eco
        return (
          <span key={j} style={{ display: "inline-block", marginRight: "0.25em", overflow: (anim === "letras" || anim === "tachar") && !STICKER ? "hidden" : undefined, verticalAlign: "top", paddingBottom: "0.08em", ...colPalabra(w) }}>
            {w.flatMap((x) => x.s.split("").map((ch) => ({ ch, x }))).map(({ ch, x }, c) => {
              const p = sal(cl((t - at - (n++) * 0.022) / 0.55));
              const cs = colLetra(x);
              if (anim === "desenfoque")
                return <span key={c} style={{ display: "inline-block", opacity: p, filter: p < 0.98 ? `blur(${((1 - p) * 14).toFixed(1)}px)` : undefined, transform: `translateX(${(1 - p) * 30}px)`, ...cs }}>{ch}</span>;
              if (anim === "eco")
                return (
                  <span key={c} style={{ display: "inline-block", position: "relative", opacity: p, ...cs }}>
                    {[3, 2, 1].map((e) => <span key={e} style={{ position: "absolute", left: 0, top: 0, opacity: 0.18 * (1 - p) * (4 - e), transform: `translateY(${e * 22 * (1 - p)}px)` }}>{ch}</span>)}
                    <span style={{ display: "inline-block", transform: `translateY(${(1 - p) * 40}px)` }}>{ch}</span>
                  </span>
                );
              return <span key={c} style={{ display: "inline-block", transform: `translateY(${(1 - p) * 115}%) rotate(${(1 - p) * 6}deg)`, ...cs }}>{ch}</span>;
            })}
          </span>
        );
      })}
      {anim === "tachar" && por && (() => { const q = sal(cl((t - (enTachar ?? at + 0.8) - 0.35) / 0.45)); return <div style={{ fontStyle: ITALICA, color: acento, marginTop: tam * 0.1, opacity: q, transform: `translateY(${(1 - q) * 30}px) rotate(${-3 * q}deg)` }}>{por}</div>; })()}
    </div>
  );
};
/** Odómetro: cada dígito rueda hasta su valor (más vueltas en las unidades). p: 0→1. */
export const Odometro: React.FC<{ valor: string; p: number; tam: number; color?: string; fuente?: string }> = ({ valor, p, tam, color = C.text, fuente = BODY }) => (
  <span style={{ display: "inline-flex", fontFamily: fuente, fontWeight: 900, fontSize: tam, lineHeight: 1, color, letterSpacing: -tam * 0.04, verticalAlign: "bottom" }}>
    {valor.split("").map((ch, i) => {
      if (!/\d/.test(ch)) return <span key={i}>{ch}</span>;
      const d = Number(ch), vueltas = valor.length - i;
      const pos = (d + 10 * vueltas) * Easing.out(Easing.cubic)(cl(p - i * 0.06));
      return (
        <span key={i} style={{ display: "inline-block", height: tam, overflow: "hidden", position: "relative", width: "0.62em" }}>
          <span style={{ position: "absolute", left: 0, right: 0, top: 0, transform: `translateY(${-(pos % 10) * tam}px)`, textAlign: "center" }}>
            {Array.from({ length: 11 }, (_, k) => <span key={k} style={{ display: "block", height: tam }}>{k % 10}</span>)}
          </span>
        </span>
      );
    })}
  </span>
);

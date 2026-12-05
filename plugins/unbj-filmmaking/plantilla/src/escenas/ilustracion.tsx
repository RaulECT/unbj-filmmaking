// Escena ilustracion (v5 · F3): ilustración 3D por datos con modelos CC0 recoloreados con la marca.
// { titulo?, etiqueta?, entorno?: escritorio|sala|aula|biblioteca|podcast|plataforma, elementos?: [{ objeto|personaje, pose?, x?, z?, giro?, escala?, sobre?, color? }],
//   personaje?: "mujer-a" | { personaje, pose, x, z, giro }, pose?, iconos?: ["rocket", …] (máx. 3), iconoVariante?: color|clay,
//   camara?: orbita|fija|acercar, acabado?: flat|clay|low-poly (si falta, el de marca.json), fondo?, composicion?: arriba|abajo|gigante }
// Sin el módulo 3D instalado se dibujan los íconos 3D (PNG) en grande con el título.
import React from "react";
import { Img, staticFile } from "remotion";
import type { Sfx } from "../motor/linea";
import { resorte } from "../motor/anim";
import { ACABADO } from "../motor/marca";
import { Escena3D, HAY_3D, Elemento } from "../motor/tres";
import { nueva, def } from "./editorial";
import { Bloque, tamPara, FondoDisp, fondoAuto } from "./dispositivos";

const cl = (v: number) => Math.max(0, Math.min(1, v));
const ICONO_ENTORNO: Record<string, string[]> = { escritorio: ["notebook", "computer"], sala: ["heart", "chat-bubble"], aula: ["bulb", "pencil"], biblioteca: ["notebook", "bookmark"], podcast: ["mic", "headphone"], plataforma: ["star", "rocket"] };
const COMPS = ["arriba", "abajo", "gigante"] as const;

const Icono: React.FC<{ n: string; variante: string; t: number; at: number; x: number; y: number; tam: number; i: number }> = ({ n, variante, t, at, x, y, tam, i }) => {
  const p = resorte(t, at, "rebote");
  const flota = Math.sin(t * 1.6 + i * 2.1) * 14;
  const gira = Math.sin(t * 1.1 + i) * 6;
  return <Img src={staticFile(`modelos/iconos/${n}-${variante}.png`)} style={{ position: "absolute", left: x - tam / 2, top: y - tam / 2 + flota, width: tam, height: tam, transform: `scale(${p.toFixed(4)}) rotate(${gira.toFixed(2)}deg)`, opacity: cl(p * 2), filter: "drop-shadow(0 24px 30px rgba(0,0,0,.18))" }} />;
};

const Ilustracion = nueva(({ ctx, k }) => {
  const e = ctx.e, t = k.t;
  const ac = (["flat", "clay", "low-poly"].includes(e.acabado) ? e.acabado : ACABADO) as "flat" | "clay" | "low-poly";
  const comp = e.titulo ? ((COMPS as readonly string[]).includes(e.composicion) ? e.composicion : COMPS[ctx.i % 3]) : "arriba";
  const f = fondoAuto(e, ctx.i);
  const titulo = String(e.titulo ?? "");
  const per: Elemento | null = e.personaje ? (typeof e.personaje === "string" ? { personaje: e.personaje, pose: e.pose } : e.personaje) : null;
  const iconos: string[] = (e.iconos ?? (HAY_3D ? [] : ICONO_ENTORNO[e.entorno ?? "plataforma"] ?? ["star"])).slice(0, 3);
  const variante = e.iconoVariante ?? "color";
  // lienzo 3D y texto por composición
  const lz = comp === "abajo" ? { top: 160, h: 1180 } : comp === "gigante" ? { top: 760, h: 1120 } : { top: 600, h: 1240 };
  const texto = comp === "abajo"
    ? { tam: tamPara(titulo, 920, 160, 96), alinear: "center" as const, style: { left: 80, right: 80, top: 1360 }, escalonado: /\*/.test(titulo), ancho: 920 }
    : comp === "gigante" ? { tam: tamPara(titulo, 940, 190, 110), alinear: "center" as const, style: { left: 70, right: 70, top: 200 } }
      : { tam: tamPara(titulo, 920, 140, 90, 2.2), alinear: "center" as const, style: { left: 80, right: 80, top: 220 } };
  const ent = resorte(t, 0.05, "firme");
  const cx = 540, cy = lz.top + lz.h * 0.5;
  const sinModulo = !HAY_3D;
  const pos = sinModulo
    ? [{ x: cx, y: cy, tam: 560 }, { x: cx - 300, y: cy + 260, tam: 300 }, { x: cx + 310, y: cy - 250, tam: 280 }]
    : [{ x: 190, y: lz.top + 170, tam: 230 }, { x: 900, y: lz.top + 260, tam: 210 }, { x: 870, y: lz.top + lz.h - 220, tam: 200 }];
  return (
    <>
      <FondoDisp f={f} t={t} />
      {!sinModulo && (
        <div style={{ position: "absolute", left: 0, top: lz.top, width: 1080, height: lz.h, opacity: cl(ent * 2), transform: `translateY(${((1 - ent) * 260).toFixed(1)}px) scale(${(0.9 + 0.1 * ent).toFixed(4)})` }}>
          <Escena3D w={1080} h={lz.h} t={t} dur={k.dur} acabado={ac} entorno={e.entorno} elementos={e.elementos ?? []} personaje={per} camara={e.camara ?? "orbita"} />
        </div>
      )}
      {iconos.map((n, i) => <Icono key={i} n={n} variante={variante} t={t} at={0.35 + i * 0.18} i={i} {...pos[i]} />)}
      {e.titulo && <Bloque e={e} t={t} f={f} {...texto} />}
    </>
  );
}, { camara: "fijo" });

export const ilustracion = def(Ilustracion, () => 3.2, {
  sfx: (e) => [{ at: 0.05, f: "whoosh", v: 0.5 }, ...((e.iconos ?? []).slice(0, 3).map((_: string, i: number): Sfx => ({ at: 0.35 + i * 0.18, f: "pop", v: 0.45 })))],
});

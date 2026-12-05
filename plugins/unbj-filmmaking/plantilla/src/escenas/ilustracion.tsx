// Escena ilustracion (v5 · F3): ilustración 3D por datos con modelos CC0 recoloreados con la marca.
// { titulo?, etiqueta?, entorno?: escritorio|sala|aula|biblioteca|podcast|plataforma, elementos?: [{ objeto|personaje, pose?, x?, z?, giro?, escala?, sobre?, color? }],
//   personaje?: "mujer-a" | { personaje, pose, x, z, giro }, pose?, iconos?: ["rocket", …] (máx. 3), iconoVariante?: color|clay,
//   camara?: orbita|fija|acercar, vector?: true (fuerza la versión vectorial), acabado?: flat|clay|low-poly (si falta, el de marca.json), fondo?, composicion?: arriba|abajo|gigante }
// Sin el módulo 3D instalado se dibuja el mismo entorno en vectorial (motor/iso-piezas.tsx).
import React from "react";
import { Img, staticFile } from "remotion";
import type { Sfx } from "../motor/linea";
import { resorte } from "../motor/anim";
import { ACABADO } from "../motor/marca";
import { Escena3D, HAY_3D, Elemento } from "../motor/tres";
import { nueva, def } from "./editorial";
import { Bloque, tamPara, FondoDisp, fondoAuto } from "./dispositivos";
import { Iso, IsoSvg } from "../motor/iso";
import { entornoVector, lookDe, Pose } from "../motor/iso-piezas";

const POSE_VECTOR: Record<string, Pose> = { saluda: "saluda", sentado: "sentado", salta: "celebra", si: "celebra", corre: "celebra" };
/** ilustración vectorial (sin módulo 3D, o con "vector": true): mismo entorno, dibujado con el kit isométrico */
const Vector: React.FC<{ e: any; t: number; q: number; ac: "flat" | "clay" | "low-poly"; top: number; h: number }> = ({ e, t, q, ac, top, h }) => {
  const I = new Iso([540, top + h * 0.56], Math.min(100, h / 10.5), { acabado: ac });
  const per = typeof e.personaje === "string" ? { personaje: e.personaje, pose: e.pose } : e.personaje;
  const nPer = (e.elementos ?? []).filter((x: any) => x.personaje).length + (per ? 1 : 0);
  entornoVector(I, e.entorno ?? "plataforma", { t, q, pose: POSE_VECTOR[per?.pose ?? e.pose ?? ""], personas: nPer || 2, look: per?.personaje ? lookDe(per.personaje) : undefined });
  return <IsoSvg w={1080} h={1920} grano={ac === "clay"}>{I.els}</IsoSvg>;
};

const cl = (v: number) => Math.max(0, Math.min(1, v));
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
  const iconos: string[] = (e.iconos ?? []).slice(0, 3);
  const variante = e.iconoVariante ?? "color";
  // lienzo 3D y texto por composición
  const lz = comp === "abajo" ? { top: 160, h: 1180 } : comp === "gigante" ? { top: 760, h: 1120 } : { top: 600, h: 1240 };
  const texto = comp === "abajo"
    ? { tam: tamPara(titulo, 920, 160, 96), alinear: "center" as const, style: { left: 80, right: 80, top: 1360 }, escalonado: /\*/.test(titulo), ancho: 920 }
    : comp === "gigante" ? { tam: tamPara(titulo, 940, 190, 110), alinear: "center" as const, style: { left: 70, right: 70, top: 200 } }
      : { tam: tamPara(titulo, 920, 140, 90, 2.2), alinear: "center" as const, style: { left: 80, right: 80, top: 220 } };
  const ent = resorte(t, 0.05, "firme");
  const sinModulo = !HAY_3D || !!e.vector;
  const pos = [{ x: 190, y: lz.top + 170, tam: 230 }, { x: 900, y: lz.top + 260, tam: 210 }, { x: 870, y: lz.top + lz.h - 220, tam: 200 }];
  return (
    <>
      <FondoDisp f={f} t={t} />
      {!sinModulo && (
        <div style={{ position: "absolute", left: 0, top: lz.top, width: 1080, height: lz.h, opacity: cl(ent * 2), transform: `translateY(${((1 - ent) * 260).toFixed(1)}px) scale(${(0.9 + 0.1 * ent).toFixed(4)})` }}>
          <Escena3D w={1080} h={lz.h} t={t} dur={k.dur} acabado={ac} entorno={e.entorno} elementos={e.elementos ?? []} personaje={per} camara={e.camara ?? "orbita"} />
        </div>
      )}
      {sinModulo && <Vector e={e} t={t} q={ent} ac={ac} top={lz.top} h={lz.h} />}
      {iconos.map((n, i) => <Icono key={i} n={n} variante={variante} t={t} at={0.35 + i * 0.18} i={i} {...pos[i]} />)}
      {e.titulo && <Bloque e={e} t={t} f={f} {...texto} />}
    </>
  );
}, { camara: "fijo" });

export const ilustracion = def(Ilustracion, () => 3.2, {
  sfx: (e) => [{ at: 0.05, f: "whoosh", v: 0.5 }, ...((e.iconos ?? []).slice(0, 3).map((_: string, i: number): Sfx => ({ at: 0.35 + i * 0.18, f: "pop", v: 0.45 })))],
});

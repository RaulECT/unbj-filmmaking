// Escena ilustracion (v5 · F3): ilustración 3D por datos con modelos CC0 recoloreados con la marca.
// { titulo?, etiqueta?, entorno?: escritorio|sala|aula|biblioteca|podcast|plataforma, elementos?: [{ objeto|personaje, pose?, x?, z?, giro?, escala?, sobre?, color? }],
//   personaje?: "mujer-a" | { personaje, pose, x, z, giro }, pose?, iconos?: ["rocket", …] (máx. 3), iconoVariante?: color|clay, iconoColor?: marca|original,
//   camara?: orbita|fija|acercar, vector?: true (fuerza la versión vectorial), acabado?: flat|clay|low-poly (si falta, el de marca.json), fondo?, composicion?: arriba|abajo|gigante }
// Sin el módulo 3D instalado se dibuja el mismo entorno en vectorial (motor/iso-piezas.tsx).
import React from "react";
import { Img, staticFile } from "remotion";
import type { Sfx } from "../motor/linea";
import { resorte } from "../motor/anim";
import { ACABADO, C } from "../motor/marca";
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

/** geometría en pantalla de la plataforma (centro y semiejes), para anclar los íconos a la escena */
type Plat = { cx: number; cy: number; rx: number; ry: number };
/** posición de un ícono en su órbita alrededor de la escena: profundidad -1 (atrás) a 1 (adelante) */
const ANGULOS: Record<number, number[]> = { 1: [235], 2: [205, 335], 3: [195, 268, 345] };
const orbita = (i: number, n: number, t: number, P: Plat) => {
  // arco de atrás y a los lados (nunca por delante del centro) con un vaivén lento
  const base = (ANGULOS[Math.min(3, Math.max(1, n))][i] ?? 270) * (Math.PI / 180);
  const a = base + Math.sin(t * 0.55 + i * 1.7) * 0.16;
  const prof = Math.sin(a);
  return { x: P.cx + Math.cos(a) * P.rx * 1.05, y: P.cy - P.ry * 1.55 + prof * P.ry * 0.75 + Math.sin(t * 1.7 + i * 2.1) * 10, prof, sx: P.cx + Math.cos(a) * P.rx * 0.9, sy: P.cy + prof * P.ry * 0.82 };
};
/** ícono 3D: con color de marca (gris + tinte) o el original; más chico y desenfocado cuando pasa por detrás */
const Icono: React.FC<{ n: string; variante: string; t: number; at: number; i: number; total: number; P: Plat; tam: number; tinte?: string }> = ({ n, variante, t, at, i, total, P, tam, tinte }) => {
  const p = resorte(t, at, "rebote");
  const o = orbita(i, total, t, P);
  const esc = (0.88 + 0.12 * (o.prof + 1) / 2) * p;
  const gira = Math.sin(t * 1.1 + i) * 8;
  const src = staticFile(`modelos/iconos/${n}-${variante}.png`);
  const blur = o.prof < -0.2 ? (-o.prof - 0.2) * 3 : 0;
  return (
    <div style={{ position: "absolute", left: o.x - tam / 2, top: o.y - tam / 2, width: tam, height: tam, transform: `scale(${esc.toFixed(4)}) rotate(${gira.toFixed(2)}deg)`, opacity: cl(p * 2) * (o.prof < 0 ? 0.92 : 1), filter: `${blur ? `blur(${blur.toFixed(2)}px) ` : ""}drop-shadow(0 18px 22px rgba(0,0,0,.16))`, isolation: "isolate" }}>
      <Img src={src} style={{ width: "100%", height: "100%", filter: tinte ? "grayscale(1) contrast(1.15) brightness(1.1)" : undefined }} />
      {tinte && <div style={{ position: "absolute", inset: 0, background: tinte, mixBlendMode: "color", WebkitMaskImage: `url(${src})`, maskImage: `url(${src})`, WebkitMaskSize: "100% 100%", maskSize: "100% 100%" }} />}
    </div>
  );
};
/** sombra del ícono sobre la plataforma: lo «amarra» a la escena */
const SombraIcono: React.FC<{ t: number; at: number; i: number; total: number; P: Plat; tam: number }> = ({ t, at, i, total, P, tam }) => {
  const p = resorte(t, at, "rebote"), o = orbita(i, total, t, P);
  const w = tam * (0.5 + 0.2 * (o.prof + 1) / 2) * p;
  return <div style={{ position: "absolute", left: o.sx - w / 2, top: o.sy - w * 0.14, width: w, height: w * 0.28, borderRadius: "50%", background: "rgba(0,0,0,.13)", filter: "blur(10px)", opacity: cl(p * 2) }} />;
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
  // plataforma en pantalla (medida en los cuadros: 3D y vectorial)
  const P: Plat = sinModulo ? { cx: 540, cy: lz.top + lz.h * 0.56, rx: 450, ry: 255 } : { cx: 540, cy: lz.top + lz.h * 0.6, rx: 400, ry: 150 };
  const tinte = (i: number) => (e.iconoColor === "original" ? undefined : [C.lime, C.violet, C.lime][i % 3]);
  const tamI = iconos.length > 2 ? 190 : 220;
  const icono = (i: number) => <Icono key={i} n={iconos[i]} variante={variante} t={t} at={0.35 + i * 0.18} i={i} total={iconos.length} P={P} tam={tamI} tinte={tinte(i)} />;
  const atras = iconos.map((_, i) => i).filter((i) => orbita(i, iconos.length, t, P).prof < 0);
  const adelante = iconos.map((_, i) => i).filter((i) => orbita(i, iconos.length, t, P).prof >= 0);
  return (
    <>
      <FondoDisp f={f} t={t} />
      {atras.map(icono)}
      {!sinModulo && (
        <div style={{ position: "absolute", left: 0, top: lz.top, width: 1080, height: lz.h, opacity: cl(ent * 2), transform: `translateY(${((1 - ent) * 260).toFixed(1)}px) scale(${(0.9 + 0.1 * ent).toFixed(4)})` }}>
          <Escena3D w={1080} h={lz.h} t={t} dur={k.dur} acabado={ac} entorno={e.entorno} elementos={e.elementos ?? []} personaje={per} camara={e.camara ?? "orbita"} />
        </div>
      )}
      {sinModulo && <Vector e={e} t={t} q={ent} ac={ac} top={lz.top} h={lz.h} />}
      {iconos.map((_, i) => <SombraIcono key={i} t={t} at={0.35 + i * 0.18} i={i} total={iconos.length} P={P} tam={tamI} />)}
      {adelante.map(icono)}
      {e.titulo && <Bloque e={e} t={t} f={f} {...texto} />}
    </>
  );
}, { camara: "fijo" });

export const ilustracion = def(Ilustracion, () => 3.2, {
  sfx: (e) => [{ at: 0.05, f: "whoosh", v: 0.5 }, ...((e.iconos ?? []).slice(0, 3).map((_: string, i: number): Sfx => ({ at: 0.35 + i * 0.18, f: "pop", v: 0.45 })))],
});

import type React from "react";
// La marca sale de marca.json (en la raíz del proyecto), mezclada con el look de video.json (motor/look.mjs).
// Los colores que no se den se derivan de los principales.
import M0 from "../../marca.json";
import { TITULOS, TEXTO } from "../fuentes";

// @ts-ignore (módulo JS compartido con los scripts)
import { rgb as rgbJs, mezcla as mezclaJs, toHex as toHexJs, marcaEfectiva, lookDe, idLook } from "./look.mjs";
import VIDEO from "../../video.json";

/** Color de marca.json a [r, g, b]: acepta #RGB, #RRGGBB y hsl(h s% l%) / hsl(h, s%, l%). */
export const rgb: (h: string) => number[] = rgbJs;
const hex = rgb;
const toHex: (c: number[]) => string = toHexJs;
export const mezcla: (a: string, b: string, p: number) => string = mezclaJs;
export const oscurecer = (a: string, p: number) => mezcla(a, "#000000", p);

const m = marcaEfectiva(M0, VIDEO) as any;
/** colores normalizados a #RRGGBB (los derivados agregan transparencia como sufijo: `${C.lime}26`) */
const c: Record<string, string> = Object.fromEntries(Object.entries(m.colores).map(([k, v]) => [k, typeof v === "string" && !/^rgba/.test(v) ? toHex(rgb(v)) : v])) as any;
/** luminancia relativa (WCAG) */
export const luminancia = (col: string) => {
  const [R, G, B] = rgb(col).map((x) => { const y = x / 255; return y <= 0.03928 ? y / 12.92 : ((y + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
};
export const contraste = (a: string, b: string) => { const [x, y] = [luminancia(a), luminancia(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
/** estilo oscuro: sale solo del color de fondo (o de marca.json → estilo: "claro" | "oscuro") */
export const OSCURO = m.estilo ? m.estilo === "oscuro" : luminancia(c.fondo) < 0.18;
const d = m.derivados ?? {};
const [r, g, b] = OSCURO ? [0, 0, 0] : hex(c.texto);
/** sombra con el color del texto (en el original, rgba(28,28,28,a)); en estilo oscuro, negra */
export const sombra = (a: number) => `rgba(${r},${g},${b},${a})`;
// en estilo oscuro los derivados se aclaran hacia el blanco en vez de oscurecerse
const claro = (a: string, p: number) => mezcla(a, "#FFFFFF", p);

export const C = {
  bg: c.fondo,
  paper2: c.papel ?? mezcla(c.fondo, "#FFFFFF", OSCURO ? 0.05 : 0.45),
  cream: c.crema ?? mezcla(c.fondo, "#FFFFFF", OSCURO ? 0.04 : 0.1),
  card: c.tarjeta ?? (OSCURO ? claro(c.fondo, 0.09) : "#FFFFFF"),
  line: c.linea ?? (OSCURO ? claro(c.fondo, 0.14) : oscurecer(c.fondo, 0.14)),
  text: c.texto,
  /** superficie «oscura» de la marca (botones, cintas, fondo oscuro, marco del celular): el texto en claro; en estilo oscuro, más honda que el fondo */
  ink: OSCURO ? oscurecer(c.fondo, 0.45) : c.texto,
  muted: c.tenue ?? mezcla(c.texto, c.fondo, 0.45),
  lime: c.acento, // acento principal (el nombre viene del motor de editor-video-ia)
  accentDark: c.acentoOscuro ?? oscurecer(c.acento, 0.22),
  violet: c.secundario, // acento secundario (éxito, completado)
  warn: c.aviso ?? "#A66A20",
  // caras de los bloques isométricos
  losaSur: d.losaSur ?? (OSCURO ? oscurecer(c.fondo, 0.3) : oscurecer(c.fondo, 0.09)),
  losaOeste: d.losaOeste ?? (OSCURO ? oscurecer(c.fondo, 0.15) : oscurecer(c.fondo, 0.05)),
  fichaSur: d.fichaSur ?? (OSCURO ? oscurecer(claro(c.fondo, 0.09), 0.3) : oscurecer(c.fondo, 0.11)),
  fichaOeste: d.fichaOeste ?? (OSCURO ? oscurecer(claro(c.fondo, 0.09), 0.14) : oscurecer(c.fondo, 0.04)),
  secSur: d.secundarioSur ?? oscurecer(c.secundario, 0.22),
  secOeste: d.secundarioOeste ?? oscurecer(c.secundario, 0.11),
  acOeste: d.acentoOeste ?? oscurecer(c.acento, 0.11),
  vacioOeste: d.vacioOeste ?? oscurecer(c.tarjeta ?? (OSCURO ? claro(c.fondo, 0.09) : "#FFFFFF"), 0.15),
  sombraCierre: d.sombraCierre ?? "rgba(0,0,0,.4)",
};

export const TITLE = TITULOS;
export const BODY = TEXTO;
/** Acabado de las ilustraciones (v5): flat · clay · low-poly. Por defecto clay. */
export const ACABADO = (["flat", "clay", "low-poly"].includes((m as any).acabado) ? (m as any).acabado : "clay") as "flat" | "clay" | "low-poly";
export const MARCA = {
  nombre: m.nombre as string,
  logo: m.logo as string,
  logoBlanco: (m.logoBlanco ?? m.logo) as string,
  sitio: (m.sitio ?? "") as string,
  firma: (m.firma ?? null) as null | { izquierda: string; derecha: string },
};

/** Look activo (video.json → "look"; ver motor/look.mjs) */
export const LOOK = lookDe(VIDEO) as { nombre: string; familia?: string; enfasis?: "cursiva" | "brillo" | "subrayado" | "sticker"; fondo?: string; [k: string]: any };
export const ID_LOOK = idLook(VIDEO) as string;
/** cómo se destaca la *palabra*: en cursiva (por defecto) o derecha con brillo (looks que lo piden) */
export const ITALICA = (LOOK.enfasis && LOOK.enfasis !== "cursiva" ? "normal" : "italic") as "normal" | "italic";
/** subrayado grueso del color de acento (looks con énfasis "subrayado") */
export const subraya = (color: string): React.CSSProperties => (LOOK.enfasis === "subrayado" ? { textDecoration: "underline", textDecorationColor: color, textDecorationThickness: "0.09em", textUnderlineOffset: "0.12em" } : {});
export const brillo = (color: string) => (LOOK.enfasis === "brillo" ? `0 0 28px ${color}AA, 0 0 8px ${color}77` : undefined);
/** sticker: la palabra va en una etiqueta de color con borde blanco, algo girada (looks con énfasis "sticker"; se aplica a la palabra entera) */
export const STICKER = LOOK.enfasis === "sticker";
export const sticker = (color: string): React.CSSProperties => (STICKER ? { display: "inline-block", background: color, color: "#FFFFFF", padding: "0.02em 0.28em 0.1em", borderRadius: "0.28em", boxShadow: "0 0 0 0.07em #FFFFFF, 0 0.1em 0 rgba(0,0,0,.12)", transform: "rotate(-3deg)", margin: "0 0.08em" } : {});

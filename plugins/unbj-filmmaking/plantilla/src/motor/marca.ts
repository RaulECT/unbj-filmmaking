// La marca sale de marca.json (en la raíz del proyecto). Los colores que no se den se derivan de los principales.
import M from "../../marca.json";
import { TITULOS, TEXTO } from "../fuentes";

/** Color de marca.json a [r, g, b]: acepta #RGB, #RRGGBB y hsl(h s% l%) / hsl(h, s%, l%). */
export const rgb = (h: string): number[] => {
  const v = String(h).trim();
  const m = v.match(/^hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%/i);
  if (m) {
    const H = Number(m[1]) / 360, S = Number(m[2]) / 100, Lu = Number(m[3]) / 100;
    const q = Lu < 0.5 ? Lu * (1 + S) : Lu + S - Lu * S, p = 2 * Lu - q;
    const f = (t: number) => {
      t = (t + 1) % 1;
      return 255 * (t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p);
    };
    return [f(H + 1 / 3), f(H), f(H - 1 / 3)];
  }
  let s = v.replace("#", "");
  if (s.length === 3) s = s.split("").map((x) => x + x).join("");
  return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16));
};
const hex = rgb;
const toHex = (c: number[]) => "#" + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("").toUpperCase();
export const mezcla = (a: string, b: string, p: number) => {
  const x = hex(a);
  const y = hex(b);
  return toHex(x.map((v, i) => v + (y[i] - v) * p));
};
export const oscurecer = (a: string, p: number) => mezcla(a, "#000000", p);

const m = M as any;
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

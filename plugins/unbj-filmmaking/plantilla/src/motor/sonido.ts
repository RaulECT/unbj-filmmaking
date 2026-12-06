// Diseño sonoro automático (v5). Se aplica sobre la línea ya armada:
//  · por escena: "sonido": false la deja muda; "sonido": { "ambiente": "aula" } pone un ambiente solo en esa escena.
//  · por video (video.json → "sonido"): { "auto": true } activa la capa automática:
//      - riser antes de cada golpe (boom/impacto), para que el golpe se anticipe;
//      - variación de whooshes (corto / normal / largo) para que las transiciones no suenen iguales;
//      - ambiente de fondo en bucle ("ambiente": "aula" | "oficina" | "exterior"), muy bajo y con ducking.
//    "risers": false o "variar": false apagan esas partes. Sin "sonido" el audio es el de la v4, idéntico.
import type { Linea, Sfx } from "./linea";

export const SONIDOS = {
  transicion: ["whoosh", "whoosh-corto", "whoosh-largo", "riser", "caida", "glitch"],
  golpe: ["boom", "impacto"],
  interfaz: ["click", "tap", "tecla", "teclado", "scroll", "notificacion", "pop", "ding", "exito"],
  objeto: ["papel", "campana"],
  ambiente: ["ambiente-aula", "ambiente-oficina", "ambiente-exterior"],
} as const;
export type NombreSonido = (typeof SONIDOS)[keyof typeof SONIDOS][number];

/** duración de cada archivo (s): la secuencia de audio dura lo que el sonido (por defecto 1 s, como en la v4) */
export const DURACION: Partial<Record<string, number>> = { riser: 1.6, caida: 1, "whoosh-largo": 1, teclado: 1.2, campana: 1.6, notificacion: 0.8, exito: 0.75 };
export const AMBIENTES = ["aula", "oficina", "exterior"] as const;

type Cfg = { auto?: boolean; risers?: boolean; variar?: boolean; ambiente?: string | false; nivelAmbiente?: number };

const r6 = (x: number) => Math.round(x * 1e6) / 1e6;
const ambiente = (L: Linea, nombre: string, desde: number, hasta: number, nivel = 0.5) => {
  if (!(AMBIENTES as readonly string[]).includes(nombre)) return;
  L.audio.push({ archivo: `sfx/ambiente-${nombre}.wav`, desde: r6(desde), hasta: r6(hasta), nivel, tipo: "ambiente", bucle: true });
};

export function disenarSonido(L: Linea, cfg: Cfg | boolean | undefined): Linea {
  // 1) por escena
  for (const it of L.items) {
    const s = it.e?.sonido;
    if (s === false) L.sfx = L.sfx.filter((x) => x.at < it.o || x.at >= it.fin);
    else if (s && typeof s === "object" && s.ambiente) ambiente(L, s.ambiente, it.o, it.fin, s.nivel ?? 0.5);
  }
  const c: Cfg = cfg === true ? { auto: true } : cfg || {};
  if (!c.auto) return L;

  // 2) whooshes variados: el de entrada de cada escena rota entre tres largos, según la duración de la escena
  if (c.variar !== false) {
    L.items.forEach((it, i) => {
      const w = L.sfx.find((x) => x.f === "whoosh" && Math.abs(x.at - it.o) < 0.2);
      if (!w) return;
      const largo = it.fin - it.o;
      w.f = largo > 4 && i % 3 === 2 ? "whoosh-largo" : i % 3 === 1 ? "whoosh-corto" : "whoosh";
    });
  }
  // 3) risers que terminan justo en cada golpe (sin encimarse ni empezar antes del video)
  if (c.risers !== false) {
    const golpes = L.sfx.filter((x) => x.f === "boom" || x.f === "impacto").map((x) => x.at).sort((a, b) => a - b);
    let ultimo = -Infinity;
    for (const g of golpes) {
      const at = r6(g - 1.55);
      if (at < 0.3 || at - ultimo < 2.2) continue;
      L.sfx.push({ at, f: "riser", v: 0.55, d: DURACION.riser });
      ultimo = at;
    }
  }
  // 4) ambiente de todo el video
  if (c.ambiente) ambiente(L, c.ambiente, 0, L.total, c.nivelAmbiente ?? 0.5);

  for (const s of L.sfx) if (s.d === undefined && DURACION[s.f]) s.d = DURACION[s.f];
  L.sfx.sort((a, b) => a.at - b.at);
  return L;
}

/** lista legible de los sonidos de una escena (para el guion) */
export const sonidosDe = (L: Linea, o: number, fin: number) => L.sfx.filter((s: Sfx) => s.at >= o && s.at < fin).map((s) => s.f);

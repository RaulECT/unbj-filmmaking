// Estilo "cinetico" (opcional, "estilo": "cinetico" en video.json): rellena pase, toma y fx de las escenas
// que no los declaran, rotando el catálogo para que haya variedad. Lo declarado en una escena siempre manda.
// Lo usan el motor (Video.tsx) y los scripts (guion, storyboard), así ambos muestran lo mismo.
const PASES = ["zoom-atraves", "barrido", "tinta", "iris", "empuje", "cubo", "tramado", "destello"];
const TOMAS = ["acercar", "lateral", "orbita", "grua", "alejar", "enfoque"];
const GOLPES = new Set(["golpe-barrido", "golpe-circulo", "titular", "numeral", "pregunta"]);
const SIN = new Set(["persona"]);

export function aplicarEstilo(video) {
  const esc = video?.escenas ?? [];
  if (video?.estilo !== "cinetico") return esc;
  let ip = 0, it = 0;
  return esc.map((e, i) => {
    if (SIN.has(e.tipo)) return e;
    const x = { ...e };
    const ult = i === esc.length - 1;
    if (x.pase === undefined && !ult && !SIN.has(esc[i + 1]?.tipo) && i % 2 === 0) x.pase = PASES[ip++ % PASES.length];
    if (x.toma === undefined) x.toma = GOLPES.has(e.tipo) ? { mov: "fijo", mano: 0.5 } : { mov: TOMAS[it++ % TOMAS.length], mano: 0.4 };
    if (x.fx === undefined) x.fx = ult ? ["grano", "vineta", "particulas"] : ["grano"];
    return x;
  });
}

// Looks (v6): el estilo visual del video, independiente del contenido. video.json → "look" (por defecto "editorial-iso",
// el del reel de Campus UNBJ, idéntico a la v5). Un look decide:
//  · colores y fuentes de inicio (la marca los puede imponer con marca.json → "usarMarca": { "colores": true, "fuentes": true });
//  · valores por defecto de cada tipo de escena ("defectos"), p. ej. la animación del titular o la variante del cierre;
//  · un catálogo que rellena pase, toma y fx de las escenas que no los declaran (rotando, para que haya variedad);
//  · el diseño sonoro automático, si video.json no trae "sonido".
// Lo declarado en una escena o en video.json siempre manda. Lo usan el motor (Video.tsx, marca.ts) y los scripts,
// así el guion, el storyboard, la validación y el render ven lo mismo. "estilo": "cinetico" (v4) sigue funcionando.

// ── color (también lo usa marca.ts) ──
/** Color a [r, g, b]: acepta #RGB, #RRGGBB y hsl(h s% l%) / hsl(h, s%, l%). */
export const rgb = (h) => {
  const v = String(h).trim();
  const m = v.match(/^hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%/i);
  if (m) {
    const H = Number(m[1]) / 360, S = Number(m[2]) / 100, Lu = Number(m[3]) / 100;
    const q = Lu < 0.5 ? Lu * (1 + S) : Lu + S - Lu * S, p = 2 * Lu - q;
    const f = (t) => {
      t = (t + 1) % 1;
      return 255 * (t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p);
    };
    return [f(H + 1 / 3), f(H), f(H - 1 / 3)];
  }
  let s = v.replace("#", "");
  if (s.length === 3) s = s.split("").map((x) => x + x).join("");
  return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16));
};
export const toHex = (c) => "#" + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("").toUpperCase();
export const mezcla = (a, b, p) => {
  const x = rgb(a), y = rgb(b);
  return toHex(x.map((v, i) => v + (y[i] - v) * p));
};

// ── catálogos de relleno ──
const CATALOGOS = {
  // el estilo cinético de la v4 (idéntico): pase cada dos escenas, toma en mano, grano y cierre con partículas
  cinetico: {
    pases: ["zoom-atraves", "barrido", "tinta", "iris", "empuje", "cubo", "tramado", "destello"],
    tomas: ["acercar", "lateral", "orbita", "grua", "alejar", "enfoque"],
    mano: 0.4, manoGolpe: 0.5,
    fx: ["grano"], fxUltimo: ["grano", "vineta", "particulas"],
  },
  // noche: cámara lenta, poca mano, grano y viñeta siempre, foco de luz al cierre
  noche: {
    pases: ["destello", "zoom-atraves", "iris"], cada: 3,
    tomas: ["acercar", "enfoque", "alejar"],
    mano: 0.15, manoGolpe: 0.2,
    fx: ["grano", "vineta"], fxUltimo: ["grano", "vineta", "foco", "particulas"],
  },
  // bloques: cortes gráficos (barridos y empujes), sin cámara en mano
  bloques: {
    pases: ["barrido", "empuje", "cubo", "tramado"],
    fx: [], fxUltimo: ["confeti"],
  },
  // ilustrado: la cámara recorre los entornos (órbita y grúa) y los pases son suaves
  ilustrado: {
    pases: ["iris", "zoom-atraves"], cada: 3,
    tomas: ["orbita", "grua", "acercar"],
    mano: 0, manoGolpe: 0,
    fx: [], fxUltimo: ["particulas"],
  },
  // tecno: cortes con destello y tramado, cámara casi quieta
  tecno: {
    pases: ["destello", "tramado", "zoom-atraves"],
    tomas: ["acercar", "enfoque"],
    mano: 0.1, manoGolpe: 0.15,
    fx: ["grano"], fxUltimo: ["grano", "particulas"],
  },
};
// minimal: cortes secos, cámara quieta, sin efectos
CATALOGOS.minimal = { fx: [] };
// juguetón: pases redondos y de empuje, sin cámara en mano; confeti al cierre
CATALOGOS.jugueton = { pases: ["iris", "empuje", "cubo"], fx: [], fxUltimo: [] };
// cine: fundidos lentos (a negro o cruzados) cada escena, cámara que se acerca despacio sin mano, grano siempre
CATALOGOS.cine = { pases: ["fundido", "apagado"], cada: 1, tomas: ["acercar"], mano: 0, manoGolpe: 0, fx: ["grano"], fxUltimo: ["grano", "particulas"] };
const GOLPES = new Set(["golpe-barrido", "golpe-circulo", "titular", "numeral", "pregunta"]);
const SIN = new Set(["persona"]);

// ── looks ──
// colores: ausente → los de la marca; { derivar: "noche" } → versión oscura de la marca; objeto → paleta propia del look.
export const LOOKS = {
  "editorial-iso": {
    nombre: "Campus UNBJ · clásico", familia: "unbj",
    desc: "Papel claro, títulos serif con una palabra en cursiva de color, cámara isométrica y celular con pantallas reales.",
  },
  "unbj-cinetico": {
    nombre: "Campus UNBJ · cinético", familia: "unbj", catalogo: "cinetico",
    desc: "La misma identidad con energía: pases entre escenas, cámara en mano, letras que se cortan y cierre editorial.",
    defectos: { titular: { anim: "cortada" }, cierre: { variante: "editorial" } },
    sonido: { auto: true },
  },
  "unbj-noche": {
    nombre: "Campus UNBJ · noche", familia: "unbj", catalogo: "noche", colores: { derivar: "noche" },
    desc: "La identidad en oscuro: fondo carbón vino, títulos crema, rojo encendido, grano, viñeta y foco de luz.",
    defectos: { titular: { anim: "desenfoque" }, dispositivo: { fondo: "claro" }, cierre: { variante: "marca" } },
    sonido: { auto: true, ambiente: "oficina" },
  },
  "unbj-bloques": {
    nombre: "Campus UNBJ · bloques de color", familia: "unbj", catalogo: "bloques",
    desc: "Composiciones de póster: titulares sobre color a sangre, franjas partidas, puntos y cortes gráficos.",
    defectos: { titular: { anim: "palabras", fondo: "acento" }, dispositivo: { composicion: "partido" }, cierre: { variante: "editorial" } },
    sonido: { auto: true, variar: true },
  },
  "unbj-ilustrado": {
    nombre: "Campus UNBJ · ilustrado clay", familia: "unbj", catalogo: "ilustrado", acabado: "clay",
    desc: "Entornos ilustrados en 3D clay con personas e íconos, dispositivos sobre escritorios y cierre con navegador.",
    defectos: { dispositivo: { composicion: "detras" }, cierre: { variante: "navegador" } },
    sonido: { auto: true, ambiente: "aula" },
  },
};
// ── otros looks (familia "otros"): paleta y fuentes propias; la marca puede imponer las suyas con "usarMarca" ──
Object.assign(LOOKS, {
  tecno: {
    nombre: "Oscuro tecnológico", familia: "otros", catalogo: "tecno", enfasis: "brillo", fondo: "rejilla", oscuro: true, acabado: "low-poly",
    desc: "Fondo negro azulado con rejilla en perspectiva, neón cian y violeta, texto de consola, glitch y escaneo.",
    colores: { fondo: "#06080F", papel: "#0B1020", crema: "#0A0E1A", tarjeta: "#0F1628", linea: "#1E2A48", texto: "#EAF6FF", tenue: "#8A9BB8", acento: "#5CF2FF", acentoOscuro: "#22B5C9", secundario: "#9B6BFF", aviso: "#FFB547" },
    fuentes: { titulos: "Space Grotesk", texto: "JetBrains Mono" },
    defectos: { titular: { anim: "glitch" }, dispositivo: { fondo: "ninguno" }, cierre: { variante: "consola" } },
    equivalencias: { gancho: "terminal", dispositivo: "holograma" },
    sonido: { auto: true, ambiente: "oficina" },
    musica: ["silent_descent", "discover"], // ids de audio/catalogo.json (Mixkit, se descargan por proyecto con permiso)
  },
});
Object.assign(LOOKS, {
  minimal: {
    nombre: "Editorial minimalista", familia: "otros", catalogo: "minimal", enfasis: "subrayado", fondo: "margenes", acabado: "flat",
    desc: "Página de revista: papel blanco roto, tinta negra, un rojo, tipografía pesada en mayúsculas, números de sección gigantes y cortes secos.",
    colores: { fondo: "#F4F2EC", papel: "#F7F5F0", crema: "#ECE9E1", tarjeta: "#FFFFFF", linea: "#1A1A1A", texto: "#111111", tenue: "#6E6E6E", acento: "#D2342B", acentoOscuro: "#A8261F", secundario: "#111111", aviso: "#A66A20" },
    fuentes: { titulos: "Archivo Black", texto: "Inter" },
    defectos: { titular: { anim: "letras" }, dispositivo: { fondo: "ninguno", composicion: "lado" }, cierre: { variante: "revista" } },
    equivalencias: { gancho: "portada", lista: "indice" },
    sonido: { auto: true, variar: false, risers: false },
    musica: ["discover", "vastness"],
  },
});
Object.assign(LOOKS, {
  jugueton: {
    nombre: "Juguetón / colorido", familia: "otros", catalogo: "jugueton", enfasis: "sticker", fondo: "formas", acabado: "clay",
    desc: "Colores vivos que cambian por escena, manchas que se mueven, palabras en stickers, íconos 3D clay que rebotan y confeti.",
    colores: { fondo: "#FFF4D6", papel: "#FFFFFF", crema: "#FFF8E6", tarjeta: "#FFFFFF", linea: "#1B153033", texto: "#1B1530", tenue: "#4A4360", acento: "#FF4F98", acentoOscuro: "#D93277", secundario: "#3D5AFE", aviso: "#FF8A3D" },
    fuentes: { titulos: "Fredoka", texto: "Nunito" },
    defectos: { titular: { anim: "palabras" }, dispositivo: { fondo: "ninguno", composicion: "arriba" }, cierre: { variante: "fiesta" } },
    equivalencias: { gancho: "stickers", lista: "tarjetas" },
    sonido: { auto: true, risers: false },
    musica: ["discover"],
  },
});
Object.assign(LOOKS, {
  cine: {
    nombre: "Cinematográfico", familia: "otros", catalogo: "cine", enfasis: "cursiva", fondo: "cine", oscuro: true, acabado: "clay",
    desc: "Barras de cine, negro cálido con un haz de luz y polvo dorado, serif clásica con cursiva en oro, cartelas de capítulo, fundidos lentos y grano.",
    colores: { fondo: "#0B0907", papel: "#14100C", crema: "#110D0A", tarjeta: "#1A1510", linea: "#3A2F22", texto: "#F3E9DA", tenue: "#A89A85", acento: "#E8C58A", acentoOscuro: "#B8935A", secundario: "#C9A46B", aviso: "#E8A35A" },
    fuentes: { titulos: "Cormorant Garamond", texto: "Inter" },
    defectos: { titular: { anim: "desenfoque" }, dispositivo: { fondo: "ninguno", composicion: "lado" }, cierre: { variante: "cine" } },
    equivalencias: { gancho: "capitulo", dispositivo: "plano" },
    sonido: { auto: true, variar: false },
    musica: ["vastness", "silent_descent"],
  },
});
export const LOOK_DEFECTO = "editorial-iso";

/** id del look de un video (estilo "cinetico" de la v4 = clásico con el catálogo cinético) */
export const idLook = (video) => (video?.look && LOOKS[video.look] ? video.look : LOOK_DEFECTO);
export const lookDe = (video) => {
  const L = LOOKS[idLook(video)];
  if (!video?.look && video?.estilo === "cinetico") return { ...L, catalogo: "cinetico" };
  return L;
};

/** versión oscura de una paleta clara (look "noche"): fondo carbón teñido del acento, texto crema, acentos encendidos */
const noche = (c) => {
  const base = mezcla(c.texto ?? "#1C1C1C", "#000000", 0.45);
  return {
    fondo: mezcla(base, c.acento, 0.06),
    texto: mezcla(c.fondo ?? "#EEEEEE", "#FFFFFF", 0.25),
    acento: mezcla(c.acento, "#FFFFFF", 0.22),
    secundario: mezcla(c.secundario ?? c.acento, "#FFFFFF", 0.4),
    aviso: mezcla(c.aviso ?? "#A66A20", "#FFFFFF", 0.3),
  };
};

/** marca.json tal como la ve el motor con el look aplicado */
export function marcaEfectiva(marca, video) {
  const L = lookDe(video);
  const usar = marca?.usarMarca ?? {};
  const m = { ...marca };
  if (L.colores?.derivar === "noche" && !usar.colores) {
    m.colores = noche(marca.colores ?? {});
    delete m.derivados; // las caras isométricas claras no sirven en oscuro: se derivan solas
    m.estilo = "oscuro";
  } else if (L.colores && !L.colores.derivar && !usar.colores) {
    m.colores = { ...L.colores };
    delete m.derivados;
    m.estilo = L.oscuro ? "oscuro" : "claro";
  }
  if (L.fuentes && !usar.fuentes) m.fuentes = { ...L.fuentes };
  if (L.acabado && !marca?.acabado) m.acabado = L.acabado;
  return m;
}

/** sonido del video: el de video.json manda; si no hay, el del look */
export const sonidoDe = (video) => (video?.sonido !== undefined ? video.sonido : lookDe(video).sonido);

/** escenas con el look aplicado: defectos por tipo y catálogo de pase/toma/fx. Lo declarado en la escena manda. */
export function aplicarLook(video) {
  const esc = video?.escenas ?? [];
  const L = lookDe(video);
  const def = L.defectos ?? {};
  const cat = CATALOGOS[L.catalogo];
  if (!cat && !Object.keys(def).length) return esc;
  let ip = 0, it = 0;
  return esc.map((e, i) => {
    if (SIN.has(e.tipo)) return e;
    const x = { ...(def[e.tipo] ?? {}), ...e };
    if (!cat) return x;
    const ult = i === esc.length - 1;
    if (cat.pases && x.pase === undefined && !ult && !SIN.has(esc[i + 1]?.tipo) && i % (cat.cada ?? 2) === 0) x.pase = cat.pases[ip++ % cat.pases.length];
    if (cat.tomas && x.toma === undefined) x.toma = GOLPES.has(e.tipo) ? { mov: "fijo", mano: cat.manoGolpe } : { mov: cat.tomas[it++ % cat.tomas.length], mano: cat.mano };
    if (cat.fx && x.fx === undefined) {
      const f = ult ? cat.fxUltimo ?? cat.fx : cat.fx;
      if (f.length) x.fx = f;
    }
    return x;
  });
}

// ── estructuras (v6): cada paso neutral de estructuras/*.json se vuelve una escena concreta según el look ──
export const EQUIVALENCIAS_BASE = { gancho: "titular", dispositivo: "dispositivo", lista: "lista", dato: "numeral", frase: "titular", cita: "cita", cierre: "cierre" };
/** tipo de escena que usa un look para un paso de estructura */
export const escenaDePaso = (idL, paso) => (LOOKS[idL]?.equivalencias ?? {})[paso] ?? EQUIVALENCIAS_BASE[paso] ?? paso;

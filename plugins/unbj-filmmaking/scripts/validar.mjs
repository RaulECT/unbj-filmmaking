// Revisa video.json y marca.json antes de renderizar. Completa solo el "alto" de cada pantalla.
// Uso: node validar.mjs <carpeta del video>
import fs from "node:fs";
import path from "node:path";
import { PLUGIN, proyecto, leer, escribir, medidas, DUR, anclar, durEscena, ESCENAS_ELASTICAS, seg, rgb, contraste, PASES, leerPase, parecido, TOMAS, leerToma, ANIMS, FXS, leerFx } from "./comun.mjs";
import { LOOKS, aplicarLook, marcaEfectiva } from "../plantilla/src/motor/look.mjs";

const dir = proyecto(process.argv[2]);
const pub = path.join(dir, "public");
const video = leer(path.join(dir, "video.json"));
// la marca tal como la verá el motor con el look (colores y fuentes del look, salvo "usarMarca")
const marca = fs.existsSync(path.join(dir, "marca.json")) ? marcaEfectiva(leer(path.join(dir, "marca.json")), video) : null;
const errores = [];
const avisos = [];
const existe = (f, donde) => {
  if (!f) return errores.push(`${donde}: falta la imagen.`);
  if (!fs.existsSync(path.join(pub, f))) errores.push(`${donde}: no encuentro la imagen "${f}" en public/.`);
};
// dispositivos (v5): proporción alto/ancho esperada de la captura
const DISPOS = ["celular", "tablet", "laptop", "monitor"];
const TONOS = ["claro", "medio", "moreno", "oscuro"];
const ACABADOS = ["flat", "clay", "low-poly"];
const PROP = { celular: [844 / 390, "1170×2532"], tablet: [1180 / 820, "1640×2360"], tabletH: [820 / 1180, "2360×1640"], laptop: [900 / 1440, "2880×1800"], monitor: [810 / 1440, "2560×1440"] };
const propCaptura = (f, tp, horizontal, donde) => {
  const ruta = path.join(pub, f);
  if (!fs.existsSync(ruta)) return;
  const m = medidas(ruta);
  if (!m) return errores.push(`${donde}: "${f}" debe ser PNG o JPG.`);
  const [esperada, ej] = PROP[tp === "tablet" && horizontal ? "tabletH" : tp];
  const real = m.h / m.w;
  // las capturas con scroll son más altas que la pantalla: solo se avisa si son más anchas de lo esperado o de otro tipo de dispositivo
  if (real < esperada * 0.85) avisos.push(`${donde}: la captura (${m.w}×${m.h}) parece de otro dispositivo; para ${tp}${horizontal ? " horizontal" : ""} se recomienda ${ej} (o más alta si hay scroll).`);
  else if (tp !== "celular" && real > 1.5 && esperada < 1) avisos.push(`${donde}: la captura (${m.w}×${m.h}) es vertical; para ${tp} se recomienda ${ej}.`);
};
// UI recreada (v5 · F2)
const COMPS = ["arriba", "gigante", "lado", "abajo", "detras", "inclinado", "partido", "esquina"];
const FONDOS_D = ["claro", "crema", "degradado", "puntos", "oscuro", "acento", "ninguno"];
const PLANTILLAS = ["inicio", "lista-cursos", "detalle", "reproductor", "progreso", "perfil", "checkout", "chat"];
const PIEZAS = ["notificacion", "tarjeta", "progreso", "anillo", "boton", "chip", "diploma", "recorte"];
const validarUI = (ui, d) => {
  if (!PLANTILLAS.includes(ui?.plantilla)) return errores.push(`${d}: plantilla de ui «${ui?.plantilla}» no existe. ¿Quisiste decir «${parecido(String(ui?.plantilla ?? ""), PLANTILLAS)}»? (${PLANTILLAS.join(", ")})`);
  for (const it of ui.items ?? []) if (it?.imagen) existe(it.imagen, `${d} → ui`);
  if (ui.imagen) existe(ui.imagen, `${d} → ui`);
  if (ui.plantilla === "chat" && !(ui.mensajes ?? []).length) errores.push(`${d}: la plantilla chat lleva "mensajes": [{ de: "yo"|"otro", texto }].`);
  if (["inicio", "lista-cursos", "checkout"].includes(ui.plantilla) && !(ui.items ?? []).length) avisos.push(`${d}: la plantilla ${ui.plantilla} se ve vacía sin "items".`);
};
const largo = (txt, max, donde) => {
  const limpio = String(txt ?? "").replace(/\*/g, "");
  if (!limpio) errores.push(`${donde}: falta el texto.`);
  else if (limpio.length > max) avisos.push(`${donde}: "${limpio}" tiene ${limpio.length} letras (recomendado ≤ ${max}); puede verse apretado.`);
};
const pantalla = (p, donde) => {
  if (!p) return errores.push(`${donde}: falta la pantalla del celular.`);
  if (typeof p === "string") p = { archivo: p }; // "pantallas/x.png" o { archivo, alto? }
  existe(p.archivo, donde);
  const f = path.join(pub, p.archivo ?? "");
  if (fs.existsSync(f)) {
    const m = medidas(f);
    if (!m) return errores.push(`${donde}: "${p.archivo}" debe ser PNG o JPG.`);
    const alto = Math.round((m.h * 390) / m.w);
    // alto en puntos de diseño (ancho 390). Si ya viene (p. ej. medido en Pencil), se respeta: recalcularlo
    // desde los píxeles redondea distinto y corre la pantalla 1–2 px.
    if (!p.alto) p.alto = alto;
    else if (Math.abs(p.alto - alto) / alto > 0.02) avisos.push(`${donde}: "alto" (${p.alto}) no coincide con la imagen (≈${alto}); revisa que sea la captura correcta.`);
    if (m.w < 780) avisos.push(`${donde}: "${p.archivo}" mide ${m.w}px de ancho; se verá borrosa (ideal 1170px).`);
  }
};

// pases entre escenas ("pase" en la escena que sale; ver references/transiciones.md)
{
  const esc = video.escenas ?? [];
  let previo = null;
  esc.forEach((e, i) => {
    const x = leerPase(e.pase);
    const d = `Escena ${i + 1} (${e.tipo}) → pase`;
    if (!x) { previo = null; return; }
    if (!PASES[x.tipo]) { errores.push(`${d}: «${x.tipo}» no existe. ¿Quisiste decir «${parecido(x.tipo, Object.keys(PASES))}»? (${Object.keys(PASES).join(", ")})`); return; }
    if (i === esc.length - 1) avisos.push(`${d}: la última escena no tiene a dónde pasar; se ignora.`);
    if (e.tipo === "persona" || esc[i + 1]?.tipo === "persona") avisos.push(`${d}: no se aplica junto a una escena con persona a cámara (su video lleva el audio).`);
    if (x.dur !== undefined && (x.dur < 0.2 || x.dur > 1.2)) avisos.push(`${d}: dura ${x.dur} s; lo recomendable es 0,2–1,2 s.`);
    for (const k of ["desde", "hacia"]) if (x[k] !== undefined && !(Array.isArray(x[k]) && x[k].length === 2 && x[k].every((v) => typeof v === "number" && v >= 0 && v <= 1)))
      errores.push(`${d}: "${k}" va como [x, y] en fracción del cuadro (0–1), p. ej. [0.5, 0.4].`);
    if (previo === x.tipo) avisos.push(`${d}: repite «${x.tipo}» de la escena anterior; varía salvo que sea intencional.`);
    previo = x.tipo;
  });
}
if (video.look !== undefined && !LOOKS[video.look]) errores.push(`El look "${video.look}" no existe. Opciones: ${Object.keys(LOOKS).join(", ")}${parecido(video.look, Object.keys(LOOKS)) ? ` (¿quisiste decir "${parecido(video.look, Object.keys(LOOKS))}"?)` : ""}.`);
{
  const huecos = [...new Set(JSON.stringify(video).match(/\{\{[^}]*\}\}/g) ?? [])];
  if (huecos.length) errores.push(`Quedan ${huecos.length} huecos por llenar en video.json: ${huecos.slice(0, 4).join(", ")}${huecos.length > 4 ? "…" : ""}`);
  const EST = fs.readdirSync(path.join(PLUGIN, "estructuras")).filter((f) => f.endsWith(".json")).map((f) => f.replace(/\.json$/, ""));
  if (video.estructura !== undefined && !EST.includes(video.estructura)) avisos.push(`La estructura "${video.estructura}" no existe (${EST.join(", ")}); es solo informativa.`);
}
if (video.look !== undefined && video.estilo !== undefined) avisos.push(`Con "look" no hace falta "estilo": el look ya decide pases, tomas y fx.`);
if (video.estilo !== undefined && !["cinetico"].includes(video.estilo)) errores.push(`"estilo" solo puede ser "cinetico" (o no ponerlo, para el estilo del reel original).`);
// cámara por datos ("toma"; ver references/camara-cine.md)
{
  const esc = video.escenas ?? [];
  let previo = null;
  esc.forEach((e, i) => {
    const x = leerToma(e.toma);
    const d = `Escena ${i + 1} (${e.tipo}) → toma`;
    if (!x) { previo = null; return; }
    if (!TOMAS[x.mov]) { errores.push(`${d}: «${x.mov}» no existe. ¿Quisiste decir «${parecido(x.mov, Object.keys(TOMAS))}»? (${Object.keys(TOMAS).join(", ")})`); return; }
    if (x.mano !== undefined && !(typeof x.mano === "number" && x.mano >= 0 && x.mano <= 2)) errores.push(`${d}: "mano" es un número de 0 a 2 (0,4–0,8 es lo habitual).`);
    if (x.fuerza !== undefined && !(typeof x.fuerza === "number" && x.fuerza > 0 && x.fuerza <= 2)) errores.push(`${d}: "fuerza" es un número de 0 a 2.`);
    if (x.sacudidas !== undefined && !Array.isArray(x.sacudidas)) errores.push(`${d}: "sacudidas" es una lista de segundos o frases de la narración.`);
    if ((x.sacudidas?.length ?? 0) > 2) avisos.push(`${d}: más de 2 sacudidas cansan la vista; resérvalas para los golpes.`);
    if (x.dir && !["izq", "der", "arriba", "abajo"].includes(x.dir)) errores.push(`${d}: "dir" es izq, der, arriba o abajo.`);
    if (e.tipo === "persona" && x.mov !== "fijo") avisos.push(`${d}: mover el cuadro sobre una persona a cámara puede marear; usa solo "mano" suave.`);
    if (previo && previo === x.mov && x.mov !== "fijo") avisos.push(`${d}: repite «${x.mov}» de la escena anterior; varía salvo que sea intencional.`);
    previo = x.mov;
  });
}
// efectos por escena ("fx"; ver references/fx.md)
(video.escenas ?? []).forEach((e, i) => {
  const l = leerFx(e.fx);
  const d = `Escena ${i + 1} (${e.tipo}) → fx`;
  l.forEach((f) => {
    if (!f?.tipo || !FXS[f.tipo]) { errores.push(`${d}: «${f?.tipo}» no existe. ¿Quisiste decir «${parecido(String(f?.tipo ?? ""), Object.keys(FXS))}»? (${Object.keys(FXS).join(", ")})`); return; }
    for (const k of ["x", "y"]) if (f[k] !== undefined && !(typeof f[k] === "number" && f[k] >= 0 && f[k] <= 1)) errores.push(`${d} ${f.tipo}: "${k}" es una fracción del cuadro (0–1).`);
    if (f.fuerza !== undefined && !(f.fuerza > 0 && f.fuerza <= 2)) errores.push(`${d} ${f.tipo}: "fuerza" va de 0 a 2.`);
  });
  if (l.length > 3) avisos.push(`${d}: más de 3 efectos a la vez ensucian la imagen.`);
  if (e.tipo === "persona" && l.some((f) => ["confeti", "particulas"].includes(f.tipo))) avisos.push(`${d}: confeti o partículas sobre la cara distraen; úsalos en otra escena.`);
});
// Sonido (v5): video.json → "sonido": { auto, ambiente, risers, variar } y por escena "sonido": false | { ambiente }
{
  const AMB = ["aula", "oficina", "exterior"];
  const amb = (v, d) => { if (v && !AMB.includes(v)) errores.push(`${d}: ambiente «${v}» no existe. ¿Quisiste decir «${parecido(String(v), AMB)}»? (${AMB.join(", ")})`); };
  const so = video.sonido;
  if (so !== undefined && so !== true && so !== false && typeof so !== "object") errores.push(`"sonido" va como true o { "auto": true, "ambiente": "aula" }.`);
  if (so && typeof so === "object") { amb(so.ambiente, '"sonido"'); for (const k of Object.keys(so)) if (!["auto", "ambiente", "risers", "variar", "nivelAmbiente"].includes(k)) avisos.push(`"sonido": no conozco «${k}» (auto, ambiente, risers, variar, nivelAmbiente).`); }
  (video.escenas ?? []).forEach((e, i) => { const s = e.sonido; if (s && typeof s === "object") amb(s.ambiente, `Escena ${i + 1} (${e.tipo}) → sonido`); else if (s !== undefined && s !== false) errores.push(`Escena ${i + 1} (${e.tipo}): "sonido" va como false (muda) o { "ambiente": "aula" }.`); });
}
if ((video.escenas ?? []).filter((e) => leerFx(e.fx).some((f) => f.tipo === "confeti")).length > 1) avisos.push("Hay confeti en más de una escena; resérvalo para el logro principal.");
if (!marca) errores.push("Falta marca.json.");
else {
  for (const k of ["fondo", "texto", "acento", "secundario"]) if (!rgb(marca.colores?.[k] ?? "")) errores.push(`marca.json: el color "${k}" debe ser #RRGGBB o hsl(h s% l%).`);
  existe(marca.logo, "marca.json → logo");
  if (marca.acabado && !ACABADOS.includes(marca.acabado)) errores.push(`marca.json: "acabado" es ${ACABADOS.join(", ")}. ¿Quisiste decir «${parecido(marca.acabado, ACABADOS)}»?`);
  if (marca.logoBlanco) existe(marca.logoBlanco, "marca.json → logoBlanco");
}
// citas.md: texto exacto de cada cita, para comprobar que no se copió mal (ver references/citas.md)
const CITAS = fs.existsSync(path.join(dir, "citas.md")) ? fs.readFileSync(path.join(dir, "citas.md"), "utf8") : null;
const plano = (s) => String(s).normalize("NFC").replace(/[«»"“”*]/g, "").replace(/\s+/g, " ").trim();
const TRANS = new Set(["desenfoque", "barrido", "destello", "zoom", "papel", "corte"]);
const CAMS = new Set(["acercar", "alejar", "orbita", "vertigo", "atravesar", "fijo"]);
const PRESETS = new Set(["pila", "multitud", "caja-cotas", "balanza", "losas", "recinto"]);
function validarNueva(e, d) {
  if (e.transicion && !TRANS.has(e.transicion)) errores.push(`${d}: transición «${e.transicion}» no existe (${[...TRANS].join(", ")}).`);
  if (e.camara && !CAMS.has(e.camara)) errores.push(`${d}: cámara «${e.camara}» no existe (${[...CAMS].join(", ")}).`);
  const lista = (k, min = 1) => { if (!Array.isArray(e[k]) || e[k].length < min) errores.push(`${d}: falta "${k}" (lista).`); };
  switch (e.tipo) {
    case "cita": {
      const t = Array.isArray(e.texto) ? e.texto.join(" ") : e.texto;
      if (!t) errores.push(`${d}: falta "texto".`);
      if (!e.fuente) errores.push(`${d}: toda cita lleva "fuente" (libro, capítulo:versículo y versión, o autor y obra).`);
      if (t && CITAS === null) avisos.push(`${d}: no hay citas.md; anota ahí el texto exacto y su fuente para verificarlo.`);
      else if (t && !plano(CITAS).includes(plano(t))) avisos.push(`${d}: el texto no coincide con citas.md. Revísalo letra por letra contra la fuente.`);
      break;
    }
    case "pregunta": lista("lineas"); (e.lineas ?? []).forEach((l, j) => l.tam && !["s", "m", "l", "xl"].includes(l.tam) && errores.push(`${d} → línea ${j + 1}: tam es s, m, l o xl.`)); break;
    case "ideas": lista("ideas"); (e.ideas ?? []).forEach((x, j) => largo(x.texto, 60, `${d} → idea ${j + 1}`)); break;
    case "numeral": if (e.numero === undefined) errores.push(`${d}: falta "numero".`); break;
    case "lista": lista("items"); if ((e.items ?? []).length > 6) avisos.push(`${d}: más de 6 puntos se lee como presentación; divide la lista.`); break;
    case "comparacion": if (!(e.a?.valor >= 0 && e.b?.valor >= 0)) errores.push(`${d}: "a" y "b" llevan "valor" numérico.`); break;
    case "match": if (!e.a?.texto || !e.b?.texto) errores.push(`${d}: "a" y "b" llevan "texto".`); break;
    case "hilo": lista("nodos", 2); break;
    case "lector": lista("parrafos"); break;
    case "iso": if (!PRESETS.has(e.preset)) errores.push(`${d}: "preset" es uno de ${[...PRESETS].join(", ")}.`); if (e.imagen) existe(e.imagen.archivo, `${d} → imagen`); break;
    case "gag-creditos": lista("lineas"); break;
    case "collage": lista("imagenes", 2); if ((e.imagenes ?? []).length > 6) avisos.push(`${d}: se usan las 6 primeras imágenes.`); (e.imagenes ?? []).forEach((x, j) => existe(x?.archivo, `${d} → imagen ${j + 1}`)); if (e.sello) largo(e.sello, 24, `${d} → sello`); break;
    case "cifras": lista("cifras"); if ((e.cifras ?? []).length > 3) avisos.push(`${d}: se usan las 3 primeras cifras.`); (e.cifras ?? []).forEach((c, j) => !/\d/.test(String(c?.valor ?? "")) && errores.push(`${d} → cifra ${j + 1}: "valor" lleva un número ("13", "3h").`)); if (e.anillo && !(e.anillo.valor >= 0 && e.anillo.valor <= 100)) errores.push(`${d}: "anillo.valor" es un porcentaje de 0 a 100.`); break;
    case "camino": lista("pasos", 2); if ((e.pasos ?? []).length > 4) avisos.push(`${d}: se usan los 4 primeros pasos.`); (e.pasos ?? []).forEach((x, j) => { largo(x?.texto, 26, `${d} → paso ${j + 1}`); if (x?.estado && !["hecho", "actual", "siguiente"].includes(x.estado)) errores.push(`${d} → paso ${j + 1}: "estado" es hecho, actual o siguiente.`); }); break;
    case "orbita": lista("imagenes", 3); (e.imagenes ?? []).forEach((x, j) => existe(typeof x === "string" ? x : x?.archivo, `${d} → imagen ${j + 1}`)); if (e.url) largo(e.url, 22, `${d} → url`); break;
    case "dispositivo": {
      const tp = e.dispositivo ?? "celular";
      if (!DISPOS.includes(tp)) { errores.push(`${d}: dispositivo «${tp}» no existe. ¿Quisiste decir «${parecido(tp, DISPOS)}»? (${DISPOS.join(", ")})`); break; }
      if (!e.pantalla && !e.ui) errores.push(`${d}: falta "pantalla" (captura del ${tp}) o "ui" (pantalla recreada).`); else if (e.pantalla) { existe(e.pantalla, `${d} → pantalla`); propCaptura(e.pantalla, tp, !!e.horizontal, d); }
      if (e.ui && !e.pantalla) validarUI(e.ui, d);
      if (e.foco) {
        const m = e.pantalla && fs.existsSync(path.join(pub, e.pantalla)) ? medidas(path.join(pub, e.pantalla)) : null;
        if (!(e.foco.x >= 0 && e.foco.y >= 0 && e.foco.w > 0 && e.foco.h > 0)) errores.push(`${d}: "foco" lleva { x, y, w, h } en píxeles de la captura.`);
        else if (m) {
          e.medidas = { w: m.w, h: m.h }; // el motor las necesita para encuadrar
          if (e.foco.x + e.foco.w > m.w || e.foco.y + e.foco.h > m.h) avisos.push(`${d}: el "foco" se sale de la captura (${m.w}×${m.h}).`);
        }
        if (e.scroll) avisos.push(`${d}: con "scroll" el "foco" deja de aplicarse al desplazar; usa uno de los dos.`);
      }
      if ((tp === "laptop" || tp === "monitor" || (tp === "tablet" && e.horizontal)) && ["lado", "detras", "esquina"].includes(e.composicion)) avisos.push(`${d}: en un dispositivo ancho «${e.composicion}» se dibuja como «inclinado»; para variar usa gigante, abajo o partido.`);
      if ((e.salen ?? []).length > 4) avisos.push(`${d}: se usan las 4 primeras piezas de "salen".`);
      (e.salen ?? []).forEach((q, j) => {
        const dd = `${d} → sale ${j + 1}`;
        if (!PIEZAS.includes(q?.pieza)) return errores.push(`${dd}: pieza «${q?.pieza}» no existe. ¿Quisiste decir «${parecido(String(q?.pieza ?? ""), PIEZAS)}»? (${PIEZAS.join(", ")})`);
        if (q.pieza === "recorte" && (!e.pantalla || !(q.recorte?.w > 0 && q.recorte?.h > 0))) errores.push(`${dd}: el recorte necesita "pantalla" y "recorte": { x, y, w, h } en puntos de la pantalla.`);
        if (["progreso", "anillo"].includes(q.pieza) && !(q.valor >= 0 && q.valor <= 100)) errores.push(`${dd}: "valor" es un porcentaje de 0 a 100.`);
        if (["notificacion", "boton", "chip"].includes(q.pieza)) largo(q.titulo ?? q.texto, 32, dd);
      });
      if (e.composicion && !COMPS.includes(e.composicion)) errores.push(`${d}: composición «${e.composicion}» no existe. ¿Quisiste decir «${parecido(e.composicion, COMPS)}»? (${COMPS.join(", ")})`);
      if (e.fondo && !FONDOS_D.includes(e.fondo)) errores.push(`${d}: fondo «${e.fondo}» no existe. ¿Quisiste decir «${parecido(e.fondo, FONDOS_D)}»? (${FONDOS_D.join(", ")})`);
      if (e.mano && tp !== "celular") avisos.push(`${d}: la mano solo se dibuja con el celular.`);
      if (typeof e.mano === "string" && !TONOS.includes(e.mano)) errores.push(`${d}: tono de mano «${e.mano}» no existe (${TONOS.join(", ")}).`);
      (e.toques ?? []).forEach((q, j) => { if (!(q?.x >= 0 && q?.y >= 0)) errores.push(`${d} → toque ${j + 1}: lleva "x" y "y" en puntos de la pantalla.`); });
      break;
    }
    case "ecosistema": {
      lista("dispositivos", 2);
      if ((e.dispositivos ?? []).length > 3) avisos.push(`${d}: se usan los 3 primeros dispositivos.`);
      (e.dispositivos ?? []).forEach((x, j) => { const tp = x?.tipo ?? "celular"; if (!DISPOS.includes(tp)) errores.push(`${d} → dispositivo ${j + 1}: «${tp}» no existe. ¿Quisiste decir «${parecido(tp, DISPOS)}»?`); if (!x?.pantalla && !x?.ui) errores.push(`${d} → dispositivo ${j + 1}: falta "pantalla" o "ui".`); else if (!x.pantalla) validarUI(x.ui, `${d} → dispositivo ${j + 1}`); else { existe(x.pantalla, `${d} → dispositivo ${j + 1}`); propCaptura(x.pantalla, tp, false, `${d} → dispositivo ${j + 1}`); } });
      break;
    }
    case "terminal": {
      const ls = e.lineas ?? [];
      if (!Array.isArray(ls) || !ls.length) errores.push(`${d}: pon "lineas" (los comandos empiezan con "$", p. ej. "$ campus --cursos").`);
      else { if (ls.length > 5) avisos.push(`${d}: se usan las 5 primeras líneas.`); ls.forEach((l, j) => { if (String(l).length > 34) avisos.push(`${d} → línea ${j + 1}: más de 34 letras, se partirá en dos renglones.`); }); }
      if (e.titulo) largo(String(e.titulo).replace(/\*/g, ""), 48, d);
      break;
    }
    case "stickers":
    case "tarjetas": {
      const ICOS = Object.keys(JSON.parse(fs.readFileSync(path.join(PLUGIN, "modelos", "catalogo.json"), "utf8")).iconos);
      if (!e.titulo) errores.push(`${d}: falta "titulo".`);
      const ics = e.tipo === "stickers" ? (e.iconos ?? []) : (e.items ?? []).map((x) => x?.icono).filter(Boolean);
      ics.forEach((n) => { if (!ICOS.includes(n)) errores.push(`${d}: ícono «${n}» no existe. ¿Quisiste decir «${parecido(n, ICOS)}»?`); });
      if (e.tipo === "tarjetas") {
        const its = e.items ?? [];
        if (its.length < 2) errores.push(`${d}: pon de 2 a 4 "items" ({ "icono": "music", "texto": "Música" }).`);
        if (its.length > 4) avisos.push(`${d}: se usan las 4 primeras tarjetas.`);
        its.forEach((x, j) => { if (!x?.texto) errores.push(`${d} → tarjeta ${j + 1}: falta "texto".`); else if (x.texto.length > 18) avisos.push(`${d} → tarjeta ${j + 1}: texto largo, se verá chico.`); });
      } else if ((e.iconos ?? []).length > 4) avisos.push(`${d}: se usan los 4 primeros íconos.`);
      break;
    }
    case "capitulo": {
      if (!e.titulo) errores.push(`${d}: falta "titulo".`);
      else { largo(String(e.titulo).replace(/\*/g, ""), 40, d); if (!/\*[^*]+\*/.test(e.titulo)) avisos.push(`${d}: marca con *asteriscos* la frase que va en cursiva dorada.`); }
      break;
    }
    case "plano": {
      if (!e.titulo) errores.push(`${d}: falta "titulo".`);
      else largo(String(e.titulo).replace(/\*/g, ""), 30, d);
      if (!e.pantalla) errores.push(`${d}: falta "pantalla".`); else pantalla(e.pantalla, d);
      break;
    }
    case "portada": {
      if (!e.titulo) errores.push(`${d}: falta "titulo".`);
      else largo(String(e.titulo).replace(/\*/g, ""), 40, d);
      if (e.pantalla) existe(typeof e.pantalla === "string" ? e.pantalla : e.pantalla.archivo, d);
      if (e.texto && String(e.texto).length > (e.pantalla ? 110 : 180)) avisos.push(`${d}: "texto" largo; acórtalo a una o dos frases.`);
      break;
    }
    case "indice": {
      if (!e.titulo) errores.push(`${d}: falta "titulo".`);
      if (!(e.items ?? []).length) errores.push(`${d}: pon "items" (2 a 6 renglones).`);
      if ((e.items ?? []).length > 6) avisos.push(`${d}: se usan los 6 primeros renglones.`);
      (e.items ?? []).forEach((x, j) => { if (String(x).length > 22) avisos.push(`${d} → renglón ${j + 1}: más de 22 letras, puede no caber.`); });
      break;
    }
    case "holograma": {
      if (!e.pantalla) errores.push(`${d}: falta "pantalla".`);
      else existe(typeof e.pantalla === "string" ? e.pantalla : e.pantalla.archivo, d);
      if (!e.titulo) errores.push(`${d}: falta "titulo".`);
      if ((e.chips ?? []).length > 3) avisos.push(`${d}: se usan los 3 primeros chips.`);
      (e.chips ?? []).forEach((c, j) => { if (String(c).length > 24) avisos.push(`${d} → chip ${j + 1}: más de 24 letras, puede salirse.`); });
      break;
    }
    case "ilustracion": {
      const CATM = JSON.parse(fs.readFileSync(path.join(PLUGIN, "modelos", "catalogo.json"), "utf8"));
      const OBJS = Object.keys(CATM.objetos), PERS = Object.keys(CATM.personajes), ICOS = Object.keys(CATM.iconos);
      const ENT = ["escritorio", "sala", "aula", "biblioteca", "podcast", "plataforma"];
      const POS = ["quieto", "respira", "camina", "corre", "salta", "sentado", "agacha", "recoge", "si", "no", "sostiene", "saluda"];
      const hay3d = fs.existsSync(path.join(dir, "src", "motor", "3d.tsx"));
      if (!hay3d) avisos.push(`${d}: el módulo 3D no está instalado; se dibuja la versión vectorial del entorno (sin modelos 3D). Para la ilustración completa: bash instalar.sh --3d (Windows: instalar.ps1 -3D) y vuelve a preparar el video.`);
      if (e.entorno && !ENT.includes(e.entorno)) errores.push(`${d}: entorno «${e.entorno}» no existe. ¿Quisiste decir «${parecido(e.entorno, ENT)}»? (${ENT.join(", ")})`);
      if (e.acabado && !ACABADOS.includes(e.acabado)) errores.push(`${d}: acabado «${e.acabado}» no existe (${ACABADOS.join(", ")}).`);
      if (e.camara && !["orbita", "fija", "acercar"].includes(e.camara)) errores.push(`${d}: cámara «${e.camara}» no existe (orbita, fija, acercar).`);
      if (e.composicion && !["arriba", "abajo", "gigante"].includes(e.composicion)) errores.push(`${d}: composición «${e.composicion}» no existe (arriba, abajo, gigante).`);
      if (e.fondo && !FONDOS_D.includes(e.fondo)) errores.push(`${d}: fondo «${e.fondo}» no existe (${FONDOS_D.join(", ")}).`);
      const per = typeof e.personaje === "string" ? { personaje: e.personaje, pose: e.pose } : e.personaje;
      const els = [...(e.elementos ?? []), ...(per ? [per] : [])];
      els.forEach((x, j) => {
        const dd = `${d} → elemento ${j + 1}`;
        if (x?.personaje) { if (!PERS.includes(x.personaje)) errores.push(`${dd}: personaje «${x.personaje}» no existe. ¿Quisiste decir «${parecido(x.personaje, PERS)}»? (${PERS.join(", ")})`); if (x.pose && !POS.includes(x.pose)) errores.push(`${dd}: pose «${x.pose}» no existe. ¿Quisiste decir «${parecido(x.pose, POS)}»? (${POS.join(", ")})`); }
        else if (x?.objeto) { if (!OBJS.includes(x.objeto)) errores.push(`${dd}: objeto «${x.objeto}» no existe. ¿Quisiste decir «${parecido(x.objeto, OBJS)}»?`); }
        else errores.push(`${dd}: lleva "objeto" o "personaje".`);
      });
      if (!e.entorno && !els.length && !(e.iconos ?? []).length) errores.push(`${d}: pon un "entorno", "elementos", un "personaje" o "iconos".`);
      if ((e.iconos ?? []).length > 3) avisos.push(`${d}: se usan los 3 primeros íconos.`);
      (e.iconos ?? []).forEach((n) => { if (!ICOS.includes(n)) errores.push(`${d}: ícono «${n}» no existe. ¿Quisiste decir «${parecido(n, ICOS)}»?`); });
      break;
    }
    case "titular": {
      const tx = String(e.texto ?? "");
      if (!tx.trim()) { errores.push(`${d}: falta "texto".`); break; }
      const an = e.anim ?? "letras";
      if (!ANIMS[an]) { errores.push(`${d}: anim «${an}» no existe. ¿Quisiste decir «${parecido(an, Object.keys(ANIMS))}»? (${Object.keys(ANIMS).join(", ")})`); break; }
      if (e.fondo && !["claro", "oscuro", "acento"].includes(e.fondo)) errores.push(`${d}: "fondo" es claro, oscuro o acento.`);
      const plano = tx.replace(/[*~]/g, "");
      largo(plano, an === "contador" ? 12 : 48, d);
      if (an === "tachar" && !/~[^~]+~/.test(tx)) errores.push(`${d}: con anim "tachar" marca la palabra a tachar con ~así~ (y "por" para la que la reemplaza).`);
      if (an === "contador" && !/\d/.test(tx)) errores.push(`${d}: con anim "contador" el texto lleva una cifra ("38%", "+1200").`);
      // legibilidad: la animación debe terminar y dejar el texto quieto al menos 0,4 s
      const fin = an === "maquina" ? plano.length * 0.045 : an === "palabras" ? plano.split(/\s+/).length * 0.14 + 0.5 : an === "contador" ? 1.3 : an === "cortada" ? 1.1 : an === "glitch" ? 0.8 : an === "tachar" ? 1.6 : plano.length * 0.022 + 0.6;
      const dur = durEscena(e);
      if (dur - 0.15 - fin < 0.4) avisos.push(`${d}: con ${dur.toFixed(1).replace(".", ",")} s el texto queda quieto menos de 0,4 s; alarga la escena o acorta el texto.`);
      break;
    }
  }
}
const PROPIAS = new Set(fs.existsSync(path.join(dir, "escenas-propias")) ? fs.readdirSync(path.join(dir, "escenas-propias")).filter((f) => f.endsWith(".tsx")).map((f) => f.replace(/\.tsx$/, "")) : []);
const esc = video.escenas ?? [];
if (!esc.length) errores.push("video.json no tiene escenas.");
esc.forEach((e, i) => {
  const d = `Escena ${i + 1} (${e.tipo})`;
  if (PROPIAS.has(e.tipo)) return;
  if (!(e.tipo in DUR) && !ESCENAS_ELASTICAS.has(e.tipo) && e.tipo !== "persona" && e.tipo !== "captura") return errores.push(`${d}: tipo desconocido.`);
  if (ESCENAS_ELASTICAS.has(e.tipo)) return validarNueva(e, d);
  if (e.titulo !== undefined && e.tipo !== "cierre") largo(e.titulo, 30, `${d} → título`);
  if (e.etiqueta !== undefined) largo(e.etiqueta, 26, `${d} → etiqueta`);
  if (e.titulo && !/\*[^*]+\*/.test(e.titulo)) avisos.push(`${d}: el título no tiene palabra en *cursiva*; el estilo siempre resalta una.`);
  switch (e.tipo) {
    case "gancho":
      if (!Array.isArray(e.pregunta) || e.pregunta.length !== 3) errores.push(`${d}: "pregunta" lleva 3 partes.`);
      if (!Array.isArray(e.palabras) || e.palabras.length < 2 || e.palabras.length > 4) errores.push(`${d}: "palabras" lleva de 2 a 4.`);
      largo(e.remate, 9, `${d} → remate`);
      break;
    case "plataforma":
      pantalla(e.pantalla, d);
      (e.portadas ?? []).forEach((p, j) => existe(p.archivo, `${d} → portada ${j + 1}`));
      if ((e.portadas ?? []).length !== 6) avisos.push(`${d}: van mejor 6 portadas (hay ${(e.portadas ?? []).length}).`);
      break;
    case "catalogo":
      pantalla(e.pantalla, d);
      if (e.hoja) pantalla(e.hoja, `${d} → hoja`);
      if (!e.categorias?.length) errores.push(`${d}: faltan categorías.`);
      (e.categorias ?? []).forEach((c) => largo(c, 16, `${d} → categoría`));
      break;
    case "avance":
      pantalla(e.pantalla, d);
      if (!e.cifras?.length) errores.push(`${d}: faltan cifras.`);
      break;
    case "reproductor":
      pantalla(e.pantalla, d);
      existe(e.portada, `${d} → portada`);
      break;
    case "ruta":
      if (e.modulos?.length !== 3) errores.push(`${d}: "modulos" lleva 3.`);
      break;
    case "descargas":
      pantalla(e.pantalla, d);
      existe(e.archivo?.portada, `${d} → archivo.portada`);
      break;
    case "diploma":
      if (e.pantalla) pantalla(e.pantalla, d);
      existe(e.imagen, `${d} → imagen`);
      break;
    case "cierre": {
      const VAR = ["navegador", "maqueta", "editorial", "marca", "consola", "revista", "fiesta", "cine"];
      if (e.variante !== undefined && !VAR.includes(e.variante)) errores.push(`${d}: variante «${e.variante}» no existe. ¿Quisiste decir «${parecido(e.variante, VAR)}»? (${VAR.join(", ")})`);
      if (e.pantalla) pantalla(e.pantalla, d);
      (e.portadas ?? []).forEach((p, j) => existe(p, `${d} → portada ${j + 1}`));
      if (i !== esc.length - 1) avisos.push(`${d}: el cierre suele ir al final.`);
      break;
    }
    case "captura": {
      existe(e.imagen, d);
      const f = path.join(pub, e.imagen ?? "");
      const m = fs.existsSync(f) ? medidas(f) : null;
      if (m) {
        const dentro = (r, que) => r && (r.x < 0 || r.y < 0 || r.x + (r.w ?? 0) > m.w || r.y + (r.h ?? 0) > m.h) && errores.push(`${d}: ${que} se sale de la imagen (${m.w}×${m.h}).`);
        dentro(e.recorte, "el recorte");
        dentro(e.foco, "el foco");
        dentro(e.clic, "el clic");
      }
      if (e.video) existe(e.video.archivo, `${d} → video`);
      break;
    }
    case "persona":
      {
        const cj = fs.existsSync(path.join(dir, "camara.json")) ? leer(path.join(dir, "camara.json")) : null;
        const arch = Array.isArray(cj) ? "camara.mp4" : cj?.archivo ?? "camara.mp4";
        if (!fs.existsSync(path.join(pub, arch))) errores.push(`${d}: falta la grabación public/${arch} (se prepara con camara.py).`);
      }
      if (!(e.hasta > e.desde)) errores.push(`${d}: "hasta" debe ser mayor que "desde".`);
      break;
  }
});
const ph = esc.filter((e) => ["plataforma", "catalogo", "avance", "reproductor", "descargas", "diploma"].includes(e.tipo));
if (esc.some((e) => e.tipo === "ruta" || e.tipo === "reproductor") && !ph.length) avisos.push("Hay escenas que usan el celular, pero ninguna le pone pantalla.");
if (video.musica && !fs.existsSync(path.resolve(dir, video.musica)) && !fs.existsSync(path.join(PLUGIN, "musica", video.musica))) errores.push(`No encuentro la música "${video.musica}".`);

escribir(path.join(dir, "video.json"), video);
// colores y contraste (WCAG): texto sobre fondo ≥ 4,5; acento sobre fondo ≥ 3 (títulos grandes)
{
  const mj = fs.existsSync(path.join(dir, "marca.json")) ? JSON.parse(fs.readFileSync(path.join(dir, "marca.json"), "utf8")) : null;
  const col = mj?.colores ?? {};
  for (const [k, c] of Object.entries(col)) if (typeof c === "string" && !/^rgba/.test(c) && !rgb(c)) errores.push(`marca.json → colores.${k}: «${c}» no es un color (#RRGGBB o hsl(h s% l%)).`);
  const ok = (c) => typeof c === "string" && rgb(c);
  if (ok(col.texto) && ok(col.fondo) && contraste(col.texto, col.fondo) < 4.5) avisos.push(`Contraste bajo entre texto y fondo (${contraste(col.texto, col.fondo).toFixed(1)}:1; mínimo 4,5:1).`);
  if (ok(col.acento) && ok(col.fondo) && contraste(col.acento, col.fondo) < 3) avisos.push(`El acento casi no se distingue del fondo (${contraste(col.acento, col.fondo).toFixed(1)}:1; mínimo 3:1 para títulos).`);
  if (ok(col.acento) && (video.escenas ?? []).some((e) => e.tipo === "ideas") && contraste("#FFFFFF", col.acento) < 3) avisos.push(`Las escenas "ideas" ponen texto blanco sobre el acento y se lee poco (${contraste("#FFFFFF", col.acento).toFixed(1)}:1). Usa un acento más oscuro o cambia a "cita"/"pregunta".`);
  for (const [i, f] of (video.fondos ?? []).entries()) {
    if (!ok(f.color)) { errores.push(`fondos[${i + 1}]: «${f.color}» no es un color.`); continue; }
    if (ok(col.texto) && contraste(col.texto, f.color) < 4.5) avisos.push(`fondos[${i + 1}] (${f.color}): contraste bajo con el texto (${contraste(col.texto, f.color).toFixed(1)}:1).`);
  }
}
const ts = anclar(dir, aplicarLook(video));
errores.push(...ts.errores);
if (ts.narracion && !fs.existsSync(path.join(pub, ts.narracion.archivo))) errores.push(`Falta la narración public/${ts.narracion.archivo} (se prepara con narracion.py).`);
ts.forEach((t, i) => {
  const e = esc[i];
  if (!t.anclada && !ts.narracion) return;
  const fija = !(ESCENAS_ELASTICAS.has(e.tipo)) && e.tipo !== "persona";
  const d = durEscena(e);
  if (fija && t.dur < d - 0.05) avisos.push(`Escena ${i + 1} (${e.tipo}): su tramo dura ${t.dur.toFixed(1)} s y su animación ${d} s; se cortará antes de terminar.`);
});
console.log(`Duración: ${seg(ts.at(-1)?.hasta ?? 0)} · ${esc.length} escenas`);
// v6.1.1: el cierre hereda sitio y firma de la marca; si el video es de otro evento, la persona debe confirmarlos
{
  const ci = (video.escenas ?? []).find((e) => e.tipo === "cierre");
  if (ci && marca) {
    const de = [];
    if (ci.sitio === undefined && marca.sitio) de.push(`sitio «${marca.sitio}»`);
    if (marca.firma) de.push(`pie «${marca.firma.izquierda} · ${marca.firma.derecha}»`);
    if (de.length) avisos.push(`cierre: mostrará ${de.join(" y ")} de la marca. Confírmalo con la persona en la tabla de textos; si no corresponde, pon "sitio": "" en el cierre (quita el botón) o "firma": null en marca.json.`);
  }
}
avisos.forEach((a) => console.log(`⚠️  ${a}`));
errores.forEach((a) => console.log(`❌ ${a}`));
if (errores.length) process.exit(1);
console.log("✅ Todo en orden para renderizar.");

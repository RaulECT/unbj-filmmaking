// Descripción de cada escena (qué se ve, animación, transición, sonido). La usan guion.mjs y storyboard.mjs.
import path from "node:path";
import { PASES, leerPase, leerToma, textoToma, ANIMS, leerFx, textoFx } from "./comun.mjs";
export const cur = (s) => String(s ?? "").replace(/\*([^*]+)\*/g, "_$1_");
export const DESC = {
  gancho: (e) => ({
    texto: `${e.pregunta.join(" ")} → ${e.prefijo} [${e.palabras.join(" / ")}] → ${e.remate} ${e.subremate ?? ""}`,
    ve: "Tres golpes tipográficos sobre papel; aparece el logo",
    anim: "Palabras suben desde máscara; píldora de color con palabras que giran; remate se rellena de izquierda a derecha",
    tr: "La cámara atraviesa el texto (zoom ×6)",
    sfx: "pop ×3, whoosh, click por palabra, boom, whoosh",
  }),
  plataforma: (e) => ({
    ve: `Celular cae sobre una losa isométrica con ${e.portadas?.length ?? 0} portadas como bloques`,
    anim: "Bloques caen y crecen; la pantalla hace scroll; la cámara gira de isométrico a frontal; las portadas se elevan" + (e.insignia ? `; insignia «${e.insignia}»` : ""),
    tr: "Giro de cámara 3D",
    sfx: "pop por portada, whoosh",
  }),
  catalogo: (e) => ({
    ve: `Celular girado a la izquierda (pantalla ${e.pantalla.archivo}); chips: ${e.categorias.join(", ")}`,
    anim: `Chips entran desde la derecha y flotan; ${e.toque ? "toque en la pantalla, " : ""}${e.hoja ? "sube una hoja inferior, " : ""}se selecciona «${e.categorias[e.seleccion ?? 0]}»`,
    tr: "Pantalla entra empujando (push)",
    sfx: "whoosh, pops, click, pop",
  }),
  "golpe-barrido": (e) => ({ texto: `${e.linea1} ${e.linea2}`, ve: "Panel de color a cuadro completo", anim: "Texto sube desde máscara", tr: "Barrido de derecha a izquierda con inclinación", sfx: "whoosh, pop, whoosh" }),
  avance: (e) => ({
    ve: "Tres cifras a la izquierda, celular a la derecha",
    anim: `Contadores suben: ${e.cifras.map((c) => (c.tipo === "duracion" ? `${Math.floor(c.minutos / 60)} h ${c.minutos % 60} ${c.texto}` : `${c.valor}${c.tipo === "porcentaje" ? "%" : ""} ${c.texto}`)).join(" · ")}`,
    tr: e.toque ? "Acercamiento macro al botón que se toca" : "—",
    sfx: "pops, ding, whoosh, click",
  }),
  reproductor: (e) => ({ ve: `El video (${e.portada}) sale del celular`, anim: `Se agranda con controles; chip «${e.chip ?? ""}»; avanza ${e.desde ?? ""} / ${e.total ?? ""}`, tr: "Push de pantalla", sfx: "whoosh ×2" }),
  ruta: (e) => ({ ve: "Escalera isométrica de 3 módulos", anim: `Bloques crecen; la marca «${e.iniciales ?? ""}» salta al módulo actual; lista: ${e.modulos.map((m) => m.texto).join(" · ")}`, tr: "El celular sale volando a la izquierda", sfx: "whoosh, pops, ding" }),
  "golpe-circulo": (e) => ({ texto: `${e.linea1} ${e.linea2}`, ve: "Círculo de tinta a cuadro completo", anim: "Texto sube; la segunda línea se tacha", tr: "El círculo se abre y se cierra sobre la tarjeta siguiente", sfx: "whoosh, click, whoosh" }),
  descargas: (e) => ({ ve: `Tarjetas «${e.aviso?.titulo ?? ""}» y «${e.archivo.titulo}»`, anim: `Ícono de wifi se apaga y se tacha; barra de descarga llega a 100% → «${e.listo ?? "Descargada"}»`, tr: "Cámara se inclina sobre la mesa", sfx: "whoosh, click, ding" }),
  diploma: (e) => ({ ve: `Confeti y ${e.imagen}`, anim: "El diploma se levanta desde el plano; insignia con check", tr: "Empuje lento de cámara", sfx: "whoosh, boom, whoosh, pop" }),
  captura: (e) => ({
    ve: `Ventana con ${path.basename(e.imagen)}${e.video ? " (con video)" : ""}${e.chat ? ` y chat: ${e.chat.mensajes.map((m) => `«${m.texto.split("\n")[0]}»`).join(" → ")}` : ""}`,
    anim: [e.foco ? "acercamiento y resaltado del foco" : "vista completa", e.clic ? "cursor y clic" : "", e.escribir ? `se teclea «${e.escribir.texto}»` : "", e.ocultar?.length ? `${e.ocultar.length} zona(s) ocultas` : ""].filter(Boolean).join("; "),
    tr: "Fundido entre capturas; la cámara viaja de un foco al siguiente",
    sfx: [e.clic ? "click" : "", e.escribir ? "teclas" : "", e.chat ? "pops" : ""].filter(Boolean).join(", ") || "whoosh suave",
  }),
  persona: (e) => ({ ve: `Persona a cámara (camara.mp4, ${e.desde}–${e.hasta} s)`, anim: "Subtítulos palabra por palabra" + (e.resaltar?.length ? `; resaltadas: ${e.resaltar.join(", ")}` : ""), tr: "Cortina que abre y cierra", sfx: "whoosh" }),
  cierre: (e) => ({
    texto: `${e.etiqueta ?? ""} · ${cur(e.titulo)}`,
    ve: { marca: "Fondo de acento; logo y nombre de la marca", navegador: "Fondo de acento; el celular abre el sitio", maqueta: "Fondo oscuro; maqueta isométrica de portadas", editorial: "Papel con cintas de texto y botón", consola: "Fondo oscuro; logo con glitch y comando que se escribe", revista: "Papel; INSCRÍBETE en mayúsculas, palabra en rojo, regla y logo", cine: "Negro con halo dorado; el logo sale del desenfoque y la invitación espaciada", fiesta: "Fondo de acento con confeti; logo en sticker y título" }[e.variante ?? "navegador"],
    anim: "Se escribe la dirección, aparece el logo y la firma",
    tr: "Círculo/cortina que tapa la escena anterior",
    sfx: "whoosh, pops, clicks de teclado, ding, pop",
  }),
  cita: (e) => ({ texto: `«${(Array.isArray(e.texto) ? e.texto : [e.texto]).join(" ")}» — ${e.fuente ?? "(sin fuente)"}`, ve: e.variante === "sangre" ? "Cita a sangre sobre el fondo" : "Tarjeta de papel con la cita", anim: "El texto se ilumina por fragmentos con la voz" + (e.subrayar ? `; se subraya ${e.subrayar.join(", ")}` : ""), tr: e.transicion ?? "desenfoque", sfx: "whoosh" }),
  pregunta: (e) => ({ texto: (e.lineas ?? []).map((l) => l.texto).join(" "), ve: "Pantalla invertida a sangre", anim: "Cortinilla desde abajo; líneas de distintos tamaños entran con la voz" + (e.vertigo ? "; vértigo" : ""), tr: "Cortinilla", sfx: "whoosh" }),
  ideas: (e) => ({ texto: (e.ideas ?? []).map((x) => x.texto).join(" · "), ve: "Una idea a la vez sobre el color de acento, con barra de progreso", anim: "Cada idea sube desenfocada", tr: e.transicion ?? "barrido", sfx: "whoosh, pop por idea" }),
  numeral: (e) => ({ texto: `${e.etiqueta ?? ""} ${e.numero} ${e.subtitulo ?? ""}`, ve: "Número enorme con contorno fantasma detrás", anim: "Entra la etiqueta, luego el número; la cámara se acerca", tr: e.transicion ?? "desenfoque", sfx: "boom" }),
  lista: (e) => ({ texto: `${e.titulo ? e.titulo + ": " : ""}${(e.items ?? []).map((x) => `${x.ok === false ? "✗" : "✓"} ${x.texto}`).join(" · ")}`, ve: "Lista con casillas", anim: "Cada punto entra y su ✓/✗ se dibuja con la voz", tr: e.transicion ?? "desenfoque", sfx: "click por punto" }),
  comparacion: (e) => ({ texto: `${e.a?.valor} ${e.a?.texto} vs ${e.b?.valor} ${e.b?.texto}`, ve: "Dos columnas", anim: "Las columnas crecen y los números cuentan", tr: e.transicion ?? "desenfoque", sfx: "whoosh" }),
  match: (e) => ({ texto: `${e.a?.texto} → ${e.b?.texto}`, ve: "Texto A arriba, texto B abajo", anim: "Un haz de luz une A con B", tr: e.transicion ?? "desenfoque", sfx: "whoosh, ding" }),
  hilo: (e) => ({ texto: (e.nodos ?? []).map((n) => n.texto).join(" → "), ve: "Línea de tiempo vertical", anim: "Un pulso viaja hasta el nodo destacado", tr: e.transicion ?? "desenfoque", sfx: "whoosh" }),
  collage: (e) => ({ texto: `${e.etiqueta ? e.etiqueta + " — " : ""}${cur(e.titulo ?? "")}${e.sello ? ` · sello «${e.sello}»` : ""}`, ve: `Collage de ${(e.imagenes ?? []).length} imágenes en profundidad`, anim: "Entran con resorte; la cámara avanza y el foco pasa del fondo al frente" + (e.sello ? "; cae el sello" : ""), tr: e.transicion ?? "desenfoque", sfx: e.sello ? "whoosh + boom" : "whoosh" }),
  cifras: (e) => ({ texto: `${e.etiqueta ? e.etiqueta + " — " : ""}${cur(e.titulo ?? "")} · ${(e.cifras ?? []).map((c) => `${c.valor} ${c.texto ?? ""}`.trim()).join(" · ")}${e.anillo ? ` · ${e.anillo.valor}% ${e.anillo.texto ?? ""}` : ""}`, ve: "Cifras grandes" + (e.anillo ? " y anillo de progreso" : ""), anim: "Las cifras ruedan como odómetro" + (e.anillo ? "; el anillo se dibuja" : ""), tr: e.transicion ?? "desenfoque", sfx: "click por cifra" }),
  camino: (e) => ({ texto: `${e.etiqueta ? e.etiqueta + " — " : ""}${cur(e.titulo ?? "")} · ${(e.pasos ?? []).map((p) => p.texto).join(" → ")}`, ve: "Camino con pasos y avatar " + (e.avatar ?? "TÚ"), anim: "El camino se dibuja, el avatar lo recorre y la cámara baja con él", tr: e.transicion ?? "desenfoque", sfx: "whoosh + pop" }),
  orbita: (e) => ({ texto: `${cur(e.titulo ?? "")}${e.url ? ` · ${e.url}` : ""}`, ve: `Fondo oscuro con ${(e.imagenes ?? []).length} imágenes en órbita 3D, logo y firma`, anim: "El anillo gira" + (e.url ? "; la URL se escribe y se presiona" : "") + "; aparece el logo", tr: e.transicion ?? "desenfoque", sfx: "whoosh + click + ding" }),
  dispositivo: (e) => ({ texto: `${e.etiqueta ? e.etiqueta + " — " : ""}${cur(e.titulo ?? "")}`, ve: `${e.dispositivo ?? "celular"}${e.horizontal ? " horizontal" : ""} con ${e.pantalla ?? (e.ui ? `UI recreada «${e.ui.plantilla}»` : "(sin pantalla)")}${e.mano ? ", sostenido por una mano" : ""}${e.escritorio || e.dispositivo === "laptop" || e.dispositivo === "monitor" ? ", sobre un escritorio" : ""}`, anim: "Entra con resorte" + (e.scroll ? "; la pantalla se desplaza" : "") + (e.toques?.length ? `; ${e.toques.length} toque(s)` : "") + (e.salen?.length ? `; salen de la pantalla: ${e.salen.map((q) => q.pieza + (q.titulo || q.texto ? ` «${q.titulo ?? q.texto}»` : "")).join(", ")}` : ""), tr: e.transicion ?? "desenfoque", sfx: "whoosh" + (e.scroll ? " + scroll" : "") + (e.toques?.length ? " + tap" : "") + ((e.salen ?? []).some((q) => q.pieza === "notificacion") ? " + notificación" : (e.salen ?? []).length ? " + pop" : "") + (e.sonido === false ? " (muda)" : "") }),
  ecosistema: (e) => ({ texto: `${e.etiqueta ? e.etiqueta + " — " : ""}${cur(e.titulo ?? "")}`, ve: `Ecosistema: ${(e.dispositivos ?? []).map((d) => d.tipo ?? "celular").join(", ")} con la misma marca`, anim: "La cámara pasa de un dispositivo a otro con cambio de foco y se abre al plano general", tr: e.transicion ?? "desenfoque", sfx: "whoosh por plano" }),
  ilustracion: (e) => ({ texto: `${e.etiqueta ? e.etiqueta + " — " : ""}${cur(e.titulo ?? "")}`, ve: `Ilustración 3D${e.entorno ? ` (${e.entorno})` : ""}${e.personaje ? ` con ${typeof e.personaje === "string" ? e.personaje : e.personaje.personaje}${e.pose || e.personaje?.pose ? ` (${e.pose ?? e.personaje.pose})` : ""}` : ""}${(e.elementos ?? []).length ? ` + ${e.elementos.map((x) => x.objeto ?? x.personaje).join(", ")}` : ""}${(e.iconos ?? []).length ? `; íconos ${e.iconos.join(", ")}` : ""} · acabado ${e.acabado ?? "de la marca"}`, anim: `Sube la plataforma; cámara ${e.camara ?? "orbita"}` + ((e.iconos ?? []).length ? "; los íconos flotan" : ""), tr: e.transicion ?? "desenfoque", sfx: "whoosh" + ((e.iconos ?? []).length ? " + pop" : "") }),
  terminal: (e) => ({ texto: `${(e.lineas ?? []).join(" ⏎ ")}${e.titulo ? ` → ${cur(e.titulo)}` : ""}`, ve: "Ventana de consola sobre la rejilla", anim: "Se escriben los comandos, aparecen las salidas y el título entra con glitch", tr: e.transicion ?? "desenfoque", sfx: "teclado + tap + glitch" }),
  capitulo: (e) => ({ texto: `${e.capitulo ?? "Capítulo"} · ${cur(e.titulo ?? "")}`, ve: "Cartela de capítulo entre barras de cine, con luz y polvo dorado", anim: "Las líneas salen del desenfoque y el espaciado se cierra", tr: e.transicion ?? "fundido", sfx: "whoosh suave + ding" }),
  plano: (e) => ({ texto: `${e.etiqueta ? e.etiqueta + " — " : ""}${cur(e.titulo ?? "")}`, ve: "Celular inclinado en penumbra con reflejo dorado", anim: "El celular se ilumina y la pantalla se desliza; acercamiento lento", tr: e.transicion ?? "fundido", sfx: "whoosh suave" }),
  stickers: (e) => ({ texto: cur(e.titulo ?? ""), ve: `Título con palabras en sticker${(e.iconos ?? []).length ? `; íconos ${e.iconos.join(", ")}` : ""}`, anim: "Las palabras rebotan y los íconos clay saltan alrededor", tr: e.transicion ?? "desenfoque", sfx: "whoosh + pops" }),
  tarjetas: (e) => ({ texto: `${cur(e.titulo ?? "")} · ${(e.items ?? []).map((x) => x.texto).join(" / ")}`, ve: "Título en sticker y tarjetas de colores con ícono", anim: "Las tarjetas caen rebotando una tras otra", tr: e.transicion ?? "desenfoque", sfx: "pops" }),
  portada: (e) => ({ texto: `${e.numero ?? ""} ${cur(e.titulo ?? "")}${e.texto ? ` · ${e.texto}` : ""}`, ve: `Página de revista: número de sección en contorno, título en mayúsculas${e.pantalla ? " y figura con el celular" : ""}`, anim: "Los renglones suben por máscara; la figura se descubre de arriba abajo", tr: e.transicion ?? "corte", sfx: "papel + tap" }),
  indice: (e) => ({ texto: `${cur(e.titulo ?? "")} · ${(e.items ?? []).join(" / ")}`, ve: "Sumario de revista numerado con reglas finas", anim: "Cada renglón entra con su regla", tr: e.transicion ?? "corte", sfx: "papel + taps" }),
  holograma: (e) => ({ texto: `${e.etiqueta ? e.etiqueta + " — " : ""}${cur(e.titulo ?? "")}${(e.chips ?? []).length ? ` · chips: ${e.chips.join(", ")}` : ""}`, ve: "Celular flotando sobre la rejilla con línea de escaneo y brillo de neón", anim: "Sube el celular, se desplaza la pantalla y aparecen los chips", tr: e.transicion ?? "desenfoque", sfx: "whoosh + glitch + notificación" }),
  titular: (e) => ({ texto: cur(String(e.texto ?? "").replace(/~/g, "")) + (e.por ? ` → «${e.por}»` : ""), ve: `Texto a pantalla completa${e.fondo && e.fondo !== "claro" ? ` sobre fondo ${e.fondo}` : ""}${e.eyebrow ? ` con antetítulo «${e.eyebrow}»` : ""}`, anim: `Texto cinético: ${e.anim ?? "letras"} (${ANIMS[e.anim ?? "letras"]?.desc ?? "?"})`, tr: e.transicion ?? "desenfoque", sfx: e.anim === "cortada" ? "whoosh + boom" : e.anim === "tachar" ? "whoosh + pop" : e.anim === "maquina" ? "click" : "whoosh" }),
  lector: (e) => ({ texto: e.titulo ?? "", ve: "Teléfono con un lector de texto", anim: "Scroll; se resalta " + (e.resaltar ? `«${e.resaltar}»` : "—"), tr: e.transicion ?? "desenfoque", sfx: "whoosh" }),
  iso: (e) => ({ texto: [e.titulo, e.texto].filter(Boolean).join(" — "), ve: `Ilustración isométrica (${e.preset})`, anim: "Los volúmenes se levantan; la cámara orbita", tr: e.transicion ?? "desenfoque", sfx: "whoosh, pop" }),
  "gag-creditos": (e) => ({ texto: (e.lineas ?? []).slice(0, 2).join(" / ") + "…", ve: "Créditos finales", anim: "Corren, se pausan y se rebobinan", tr: "corte", sfx: "(los del audio del proyecto)" }),
};

const NUMERADAS = ["catalogo", "avance", "reproductor", "ruta", "descargas", "diploma", "captura"];
/** Una fila por escena: número de sección, texto en pantalla y descripción. */
export function filas(esc) {
  let n = 0;
  return esc.map((e, i) => {
    const d = (DESC[e.tipo] ?? ((x) => ({ texto: x.texto ?? x.titulo ?? "", ve: `Escena propia «${x.tipo}»`, anim: x.descripcion ?? "—", tr: x.transicion ?? "—", sfx: "—" })))(e);
    const numerada = NUMERADAS.includes(e.tipo);
    if (numerada && !(e.tipo === "ruta" && esc[i - 1]?.tipo === "reproductor") && e.numero !== "igual") n++;
    const texto = d.texto ?? (e.tipo === "cierre" && e.variante === "marca" ? cur(e.titulo ?? "") : null) ?? `${numerada ? String(n).padStart(2, "0") + " · " : ""}${e.etiqueta ?? ""} — ${cur(e.titulo)}${e.texto ? ` · ${e.texto.replace(/\*/g, "")}` : ""}`;
    const ps = leerPase(e.pase);
    const pase = ps && PASES[ps.tipo] && i < esc.length - 1 ? `${ps.tipo} (${String(ps.dur ?? PASES[ps.tipo].dur).replace(".", ",")} s)` : null;
    return { ...d, texto, pase, toma: textoToma(leerToma(e.toma)), fx: textoFx(leerFx(e.fx)), seccion: numerada ? String(n).padStart(2, "0") : null };
  });
}

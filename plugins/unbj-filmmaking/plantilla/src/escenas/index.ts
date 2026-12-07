// Catálogo de escenas. El "tipo" de cada escena en video.json es una de estas claves.
import { DefEscena } from "../motor/linea";
import { gancho, golpeBarrido, golpeCirculo } from "./ganchos";
import { plataforma } from "./plataforma";
import { catalogo } from "./catalogo";
import { avance } from "./avance";
import { reproductor, ruta } from "./lecciones";
import { descargas, diploma, cierre } from "./final";
import { persona } from "./persona";
import { captura } from "./captura";
import { cita, pregunta, ideas, numeral, lista, comparacion, match, hilo, lector, gagCreditos, titular } from "./editorial";
import { iso } from "./iso";
import { collage, cifras, camino, orbita } from "./cinetico";
import { dispositivo, ecosistema } from "./dispositivos";
import { ilustracion } from "./ilustracion";
import { terminal, holograma } from "./looks/tecno";
import { portada, indice } from "./looks/minimal";
import { stickers, tarjetas } from "./looks/jugueton";
import { capitulo, plano } from "./looks/cine";
import { PROPIAS } from "./propias";

export const ESCENAS: Record<string, DefEscena> = {
  gancho,
  plataforma,
  catalogo,
  "golpe-barrido": golpeBarrido,
  avance,
  reproductor,
  ruta,
  "golpe-circulo": golpeCirculo,
  descargas,
  diploma,
  persona,
  captura,
  cierre,
  // escenas nuevas (elásticas, para videos narrados y reels)
  cita,
  // escenas de firma de los looks (v6)
  terminal,
  holograma,
  portada,
  indice,
  stickers,
  tarjetas,
  capitulo,
  plano,
  pregunta,
  ideas,
  numeral,
  lista,
  comparacion,
  match,
  hilo,
  lector,
  iso,
  titular,
  collage,
  cifras,
  camino,
  orbita,
  // dispositivos (v5)
  dispositivo,
  ecosistema,
  ilustracion,
  "gag-creditos": gagCreditos,
  // escenas a medida del proyecto (solo con aprobación previa; ver references/kit.md)
  ...PROPIAS,
};

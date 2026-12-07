// Arma el video a partir de video.json. No hace falta editar este archivo: todo se decide en video.json y marca.json.
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useVideoConfig, useCurrentFrame, getInputProps } from "remotion";
import VIDEO from "../video.json";
import { disenarSonido } from "./motor/sonido";
import TIEMPOS from "../tiempos.json";
import { C } from "./motor/marca";
import { armar, LineaCtx } from "./motor/linea";
import { armarPases, Pases } from "./motor/transiciones";
import { Tomas } from "./motor/toma";
// @ts-ignore (módulo JS compartido con los scripts)
import { aplicarLook, sonidoDe } from "./motor/look.mjs";
import { FxEscenas } from "./motor/fx";
import { Escenario, useFormato } from "./motor/formato";
import { PaperBg, BigNums, World, Phone, Caption, BadgeV, Sounds, Barras } from "./motor/piezas";
import { ESCENAS } from "./escenas";
import { Ventana } from "./escenas/captura";
import { SubtitulosNarracion } from "./motor/subtitulos";

export const LINEA = disenarSonido(armarPases(armar(aplicarLook(VIDEO), ESCENAS, TIEMPOS as any)) as ReturnType<typeof armar>, sonidoDe(VIDEO));

/** Envolvente de la voz (0 = silencio, 1 = hablando) con rampas suaves: la usan la música y los ambientes para bajar. */
export const enVoz = (t: number, tramos: [number, number][], antes = 0.3, despues = 0.5) => {
  let k = 0;
  for (const [a, b] of tramos) {
    if (t < a - antes) break;
    k = Math.max(k, interpolate(t, [a - antes, a, b, b + despues], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
    if (k >= 1) break;
  }
  return k;
};
// tramos con voz unidos (huecos < 0,6 s no suben la música)
const VOZ: [number, number][] = LINEA.voz.reduce((acc: [number, number][], [a, b]) => {
  const u = acc[acc.length - 1];
  if (u && a - u[1] < 0.6) u[1] = b;
  else acc.push([a, b]);
  return acc;
}, []);

const Narracion: React.FC = () => {
  const n = LINEA.narracion;
  if (!n) return null;
  return <Audio src={staticFile(n.archivo)} volume={(VIDEO as any).narracion?.volumen ?? 1} />;
};

// Audio del proyecto (video.json → audio): efectos, ambientes y música por secciones. Niveles relativos a la voz:
// con narración la música baja −7 dB y los ambientes −3 dB mientras se habla; "corte" termina seco (gags);
// "silencios" apagan todo salvo la voz.
const AudioProyecto: React.FC = () => {
  const { fps } = useVideoConfig();
  const L = LINEA;
  const sil = (t: number) => L.silencios.reduce((k, [a, b]) => Math.min(k, 1 - interpolate(t, [a - 0.25, a, b, b + 0.25], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })), 1);
  return (
    <>
      {L.audio.map((p, i) => {
        const desde = Math.round(p.desde * fps);
        if (p.tipo === "efecto") return <Sequence key={i} from={desde} layout="none"><Audio src={staticFile(p.archivo)} volume={p.nivel} /></Sequence>;
        const hasta = p.hasta ?? L.total;
        const dur = Math.max(1, Math.round((hasta - p.desde) * fps));
        const fadeIn = p.tipo === "musica" ? 1.2 : 1.5, fadeOut = p.corte ? 0.04 : p.tipo === "musica" ? 1.6 : 1.5;
        const vol = (f: number) => {
          const tl = f / fps, t = p.desde + tl;
          const fade = interpolate(tl, [0, fadeIn, hasta - p.desde - fadeOut, hasta - p.desde], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const duck = L.narracion ? 1 - (p.tipo === "musica" ? 0.55 : 0.3) * enVoz(t, VOZ) : 1;
          return p.nivel * fade * duck * sil(t);
        };
        const audio = <Audio src={staticFile(p.archivo)} startFrom={Math.round((p.retomar ?? 0) * fps)} loop={p.bucle} volume={vol} />;
        return <Sequence key={i} from={desde} durationInFrames={dur} layout="none">{audio}</Sequence>;
      })}
    </>
  );
};

// Música (render.mjs la copia a public/musica.<ext>): entra y sale suave y baja (ducking) en las escenas con persona a cámara.
const MUSICA = (VIDEO as any).musica ? `musica${String((VIDEO as any).musica).match(/\.[a-z0-9]+$/i)?.[0]?.toLowerCase() ?? ".mp3"}` : null;
const Musica: React.FC = () => {
  const { fps } = useVideoConfig();
  const L = LINEA;
  const voz = L.items.filter((it) => it.e.tipo === "persona");
  const base = (VIDEO as any).volumenMusica ?? (voz.length || L.narracion ? 0.12 : 0.47);
  if (!MUSICA) return null;
  return (
    <Audio
      src={staticFile(MUSICA)}
      volume={(f) => {
        const t = f / fps;
        const fade = interpolate(t, [0, 0.5, L.total - 1.6, L.total], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const duck = voz.reduce((k, it) => Math.min(k, 1 - 0.7 * interpolate(t, [it.o - 0.3, it.o, it.fin, it.fin + 0.4], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })), 1);
        // con narración: −7 dB (×0,45) mientras se habla
        const nar = L.narracion ? 1 - 0.55 * enVoz(t, VOZ) : 1;
        return base * fade * duck * nar;
      }}
    />
  );
};

/** Capas visuales (sin audio ni subtítulos): durante un pase se dibujan dos veces con otro reloj. */
const Imagen: React.FC = () => {
  const f = useFormato();
  const L = LINEA;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Tomas L={L}>
      <PaperBg />
      <Escenario>
        <BigNums />
        <World>
          {L.items.map((it) => {
            const M = ESCENAS[it.e.tipo].Mundo;
            return M ? <M key={it.i} {...it} /> : null;
          })}
          <Phone />
        </World>
        {L.items.map((it) => {
          const K = ESCENAS[it.e.tipo].Capa;
          return K ? <K key={it.i} {...it} /> : null;
        })}
        {f !== "horizontal" && L.caps.map((c) => <Caption key={c.from} {...c} />)}
        {L.badges.map((b) => <BadgeV key={b.from} {...b} />)}
      </Escenario>
      <Ventana />
      {f === "horizontal" && L.caps.map((c) => <Caption key={c.from} {...c} />)}
      {L.items.map((it) => {
        const A = ESCENAS[it.e.tipo].Arriba;
        return A ? <A key={it.i} {...it} /> : null;
      })}
      </Tomas>
      <FxEscenas L={L} />
    </AbsoluteFill>
  );
};

// número de escena en una esquina: solo en la vista previa (render.mjs --vista-previa pasa { numeros: true }),
// para que la persona pida cambios por número. Nunca aparece en el render final.
const NumeroEscena: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!(getInputProps() as any)?.numeros) return null;
  const t = f / fps;
  const it = LINEA.items.find((x) => t >= x.o && t < x.fin) ?? LINEA.items.at(-1);
  if (!it) return null;
  return (
    <div style={{ position: "absolute", top: 28, right: 28, minWidth: 74, height: 74, padding: "0 18px", borderRadius: 37, background: "rgba(0,0,0,.72)",
      color: "#fff", font: "700 40px/74px system-ui, sans-serif", textAlign: "center", zIndex: 99 }}>{it.i + 1}</div>
  );
};

const Capas: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg }}>
    <Pases capa={() => <Imagen />} />
    <Barras />
    <NumeroEscena />
    <SubtitulosNarracion defs={ESCENAS} />
    <Sounds list={LINEA.sfx} />
    <Narracion />
    <AudioProyecto />
    <Musica />
  </AbsoluteFill>
);

export const Video: React.FC = () => (
  <LineaCtx.Provider value={LINEA}>
    <Capas />
  </LineaCtx.Provider>
);

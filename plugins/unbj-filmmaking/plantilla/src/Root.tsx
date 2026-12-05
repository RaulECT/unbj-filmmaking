import React from "react";
import { AbsoluteFill, Composition, Img, staticFile } from "remotion";
import { Video, LINEA } from "./Video";
import { FORMATOS } from "./motor/formato";
import { Escena3D, Elemento } from "./motor/tres";
import { ACABADO, C } from "./motor/marca";

export const FPS = 30;

// Hoja del storyboard (scripts/storyboard.mjs): los fotogramas en cuadrícula, sin depender de ffmpeg.
type HojaProps = { imgs: string[]; w: number; h: number; cols: number };
const Hoja: React.FC<HojaProps> = ({ imgs, w, h, cols }) => (
  <AbsoluteFill style={{ background: "#fff", display: "flex", flexWrap: "wrap", alignContent: "flex-start" }}>
    {imgs.map((f) => <Img key={f} src={staticFile(f)} style={{ width: w, height: h, display: "block" }} />)}
  </AbsoluteFill>
);

// Imagen fija 3D (scripts/ilustrar.mjs): portadas e ilustraciones sueltas, sin Pencil.
type IlusProps = { w: number; h: number; entorno?: string; elementos?: Elemento[]; personaje?: Elemento | null; acabado?: string; fondo?: string; t?: number };
const Ilus: React.FC<IlusProps> = ({ w, h, entorno, elementos, personaje, acabado, fondo, t = 1.2 }) => (
  <AbsoluteFill style={{ background: fondo === "transparente" ? "transparent" : fondo ?? C.cream }}>
    <Escena3D w={w} h={h} t={t} dur={4} acabado={(acabado ?? ACABADO) as any} entorno={entorno} elementos={elementos} personaje={personaje ?? null} camara="fija" />
  </AbsoluteFill>
);

// Una composición por formato: Vertical (9:16), Retrato (4:5), Cuadrado (1:1), Horizontal (16:9).
export const Root = () => (
  <>
    {Object.values(FORMATOS).map((f) => (
      <React.Fragment key={f.id}>
        <Composition id={f.id} component={Video} durationInFrames={Math.ceil(LINEA.total * FPS)} fps={FPS} width={f.w} height={f.h} />
      </React.Fragment>
    ))}
    <Composition id="Ilustracion" component={Ilus as any} durationInFrames={1} fps={FPS} width={1600} height={1000}
      defaultProps={{ w: 1600, h: 1000 } as IlusProps} calculateMetadata={({ props }: { props: IlusProps }) => ({ width: props.w, height: props.h })} />
    <Composition id="Hoja" component={Hoja as any} durationInFrames={1} fps={FPS} width={1080} height={1920}
      defaultProps={{ imgs: [], w: 540, h: 960, cols: 6 } as HojaProps}
      calculateMetadata={({ props }: { props: HojaProps }) => ({ width: props.w * props.cols, height: props.h * Math.max(1, Math.ceil(props.imgs.length / props.cols)) })} />
  </>
);

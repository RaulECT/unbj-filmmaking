// Efectos (FX) deterministas. F2: fuga de luz WebGL (la usan los pases "zoom-atraves" y "destello").
// El shader se inspira en el bloque light-leak del catálogo de Hyperframes (HeyGen, Apache 2.0).
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { C, OSCURO } from "./marca";
import { useT } from "./tiempo";
import { enTramo, type Linea } from "./linea";
import FXCAT from "./fx.json";

const LEAK = `precision highp float; varying vec2 v; uniform float p; uniform float tt; uniform float asp;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){ vec2 q=vec2(v.x*asp, v.y); vec2 lp=vec2((1.15+.25*sin(tt*.7))*asp,-.15); float d=length(q-lp);
  float leak=clamp(exp(-d*1.9)*p*1.8,0.,1.); vec3 warm=mix(vec3(1.,.45,.12),vec3(1.,.88,.7),d*.7);
  float flare=exp(-abs(v.y-(-.2+v.x*.35))*14.)*leak*.45; vec3 c=aces(warm*leak*2.2+vec3(1.,.8,.5)*flare);
  float n=fract(sin(dot(v*1000.,vec2(12.9898,78.233)))*43758.5453); gl_FragColor=vec4(c+(n-.5)/255., clamp(leak*1.1+flare+(n-.5)/255.,0.,1.)); }`;

/** Fuga de luz cálida sumada encima (modo screen). p: intensidad 0–1; t: segundos (la hace derivar). */
export const Fuga: React.FC<{ p: number; t: number }> = ({ p, t }) => {
  const { width, height } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const gl = useRef<{ g: WebGLRenderingContext; prog: WebGLProgram } | null>(null);
  useLayoutEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    if (!gl.current) {
      const g = cv.getContext("webgl", { preserveDrawingBuffer: true, premultipliedAlpha: false });
      if (!g) return; // sin WebGL: se omite el efecto (el render sigue)
      const sh = (src: string, ty: number) => { const s = g.createShader(ty)!; g.shaderSource(s, src); g.compileShader(s); return s; };
      const prog = g.createProgram()!;
      g.attachShader(prog, sh("attribute vec2 a; varying vec2 v; void main(){v=a*.5+.5; v.y=1.-v.y; gl_Position=vec4(a,0,1);}", g.VERTEX_SHADER));
      g.attachShader(prog, sh(LEAK, g.FRAGMENT_SHADER));
      g.linkProgram(prog);
      const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
      gl.current = { g, prog };
    }
    const { g, prog } = gl.current;
    g.viewport(0, 0, cv.width, cv.height);
    g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
    if (p < 0.001) return;
    g.useProgram(prog);
    const a = g.getAttribLocation(prog, "a"); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    g.uniform1f(g.getUniformLocation(prog, "p"), p); g.uniform1f(g.getUniformLocation(prog, "tt"), t);
    g.uniform1f(g.getUniformLocation(prog, "asp"), width / height / (1080 / 1920));
    g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
  });
  return <canvas ref={ref} width={width} height={height} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", mixBlendMode: "screen", pointerEvents: "none" }} />;
};

// ---------- F5: efectos por escena ("fx" en video.json; ver references/fx.md) ----------
// Todos deterministas: ruido con semilla por cuadro, partículas con hash, sin Math.random ni relojes.

export const FXS = FXCAT as Record<string, { desc: string }>;
const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const cl = (v: number) => Math.max(0, Math.min(1, v));

export const Grano: React.FC<{ semilla: number; opacity?: number }> = ({ semilla, opacity = 0.09 }) => (
  <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: OSCURO ? "screen" : "multiply", opacity }}>
    <svg width="100%" height="100%">
      <filter id={`gr${semilla}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={semilla} /><feColorMatrix type="saturate" values="0" /></filter>
      <rect width="100%" height="100%" filter={`url(#gr${semilla})`} />
    </svg>
  </AbsoluteFill>
);
export const Vineta: React.FC<{ fuerza?: number }> = ({ fuerza = 0.35 }) => (
  <AbsoluteFill style={{ pointerEvents: "none", background: `radial-gradient(ellipse 75% 60% at 50% 48%, transparent 55%, rgba(20,10,5,${fuerza}) 100%)` }} />
);
export const FocoLuz: React.FC<{ fuerza: number; x?: number; y?: number; color?: string }> = ({ fuerza, x = 0.5, y = 0.4, color = "#fff" }) => (
  <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "soft-light", opacity: fuerza, background: `radial-gradient(circle at ${x * 100}% ${y * 100}%, ${color} 0%, transparent 55%)` }} />
);
/** Confeti con gravedad. x, y en px del cuadro. */
export const Confeti: React.FC<{ t: number; at: number; n?: number; x: number; y: number; colores?: string[] }> = ({ t, at, n = 70, x, y, colores = [C.lime, C.violet, C.text, "#E9B949"] }) => {
  const dt = t - at;
  if (dt < 0 || dt > 2.6) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: n }, (_, i) => {
        const a = rnd(i, 1) * Math.PI * 2, v = 700 + rnd(i, 2) * 1100;
        const px = x + Math.cos(a) * v * dt * 0.9, py = y + Math.sin(a) * v * dt * 0.7 - 400 * dt + 1400 * dt * dt;
        const s = 12 + rnd(i, 3) * 16, rot = dt * (300 + rnd(i, 4) * 700);
        return <div key={i} style={{ position: "absolute", left: px, top: py, width: s, height: s * (0.4 + rnd(i, 5) * 0.5), background: colores[i % colores.length], transform: `rotate(${rot}deg) rotateX(${rot * 1.3}deg)`, opacity: Math.min(1, (2.6 - dt) * 1.5), borderRadius: i % 3 === 0 ? 99 : 2 }} />;
      })}
    </AbsoluteFill>
  );
};
/** Partículas de polvo / luz que suben despacio. */
export const Particulas: React.FC<{ t: number; w: number; h: number; n?: number; color?: string; o?: number }> = ({ t, w, h, n = 40, color, o = 1 }) => (
  <AbsoluteFill style={{ pointerEvents: "none", opacity: o }}>
    {Array.from({ length: n }, (_, i) => {
      const vel = 30 + rnd(i, 1) * 70, s = 3 + rnd(i, 2) * 7;
      const py = (((rnd(i, 3) * (h + 100)) - t * vel) % (h + 100) + (h + 100)) % (h + 100) - 50;
      const px = rnd(i, 4) * w + Math.sin(t * (0.4 + rnd(i, 5)) + i) * 24;
      return <div key={i} style={{ position: "absolute", left: px, top: py, width: s, height: s, borderRadius: 99, background: color ?? (OSCURO ? "#fff" : C.lime), opacity: 0.15 + 0.35 * rnd(i, 6), filter: s > 7 ? "blur(1.5px)" : undefined }} />;
    })}
  </AbsoluteFill>
);

type FxItem = { tipo: string; en?: number | string; fuerza?: number; x?: number; y?: number; n?: number; color?: string };
export const leerFx = (x: any): FxItem[] => (Array.isArray(x) ? x : x ? [x] : []).map((f: any) => (typeof f === "string" ? { tipo: f } : f)).filter((f: any) => f?.tipo);

/** Capa de FX de la escena activa (encima de la toma; no se escala con la cámara). */
export const FxEscenas: React.FC<{ L: Linea }> = ({ L }) => {
  const lista = React.useMemo(() => L.items.map((it) => ({ o: it.o, fin: it.fin, fx: leerFx(it.e.fx), en: enTramo(L.palabras, it.o, it.fin) })), [L]);
  const t = useT();
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  if (!lista.some((x) => x.fx.length)) return null;
  const it = lista.find((x) => t >= x.o && t < x.fin) ?? lista[lista.length - 1];
  if (!it?.fx.length) return null;
  const tl = t - it.o, dur = it.fin - it.o;
  const borde = cl(Math.min(tl, dur - tl) / 0.25); // entra y sale suave en los cortes
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {it.fx.map((f, i) => {
        const k = f.fuerza ?? 1;
        switch (f.tipo) {
          case "grano": return <Grano key={i} semilla={(frame % 97) + 1} opacity={0.09 * k} />;
          case "vineta": return <Vineta key={i} fuerza={0.35 * k * borde} />;
          case "foco": return <FocoLuz key={i} fuerza={0.55 * k * borde} x={f.x} y={f.y} color={f.color} />;
          case "confeti": return <Confeti key={i} t={tl} at={it.en(f.en, dur * 0.4)} n={f.n} x={(f.x ?? 0.5) * w} y={(f.y ?? 0.45) * h} />;
          case "particulas": return <Particulas key={i} t={t} w={w} h={h} n={f.n} color={f.color} o={borde * k} />;
          case "fuga": { const a = it.en(f.en, 0); const p = Math.sin(Math.PI * cl((tl - a) / Math.max(0.6, Math.min(2.4, dur - a)))); return <Fuga key={i} p={0.55 * k * p} t={t} />; }
          default: return null;
        }
      })}
    </AbsoluteFill>
  );
};

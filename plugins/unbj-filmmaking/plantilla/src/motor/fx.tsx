// Efectos (FX) deterministas. F2: fuga de luz WebGL (la usan los pases "zoom-atraves" y "destello").
// El shader se inspira en el bloque light-leak del catálogo de Hyperframes (HeyGen, Apache 2.0).
import React, { useLayoutEffect, useRef } from "react";
import { useVideoConfig } from "remotion";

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

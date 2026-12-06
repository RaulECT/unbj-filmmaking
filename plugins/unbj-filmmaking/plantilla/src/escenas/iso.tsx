// Escena "iso": ilustración isométrica animada con presets (kit en motor/iso.tsx, ver references/isometrico.md).
// { tipo: "iso", preset: "pila" | "multitud" | "caja-cotas" | "balanza" | "losas" | "recinto", titulo?, texto?, ... }
// Los sub-eventos ("en") se anclan a la narración como en las escenas editoriales.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, TITLE, BODY, mezcla } from "../motor/marca";
import type { Ctx, DefEscena } from "../motor/linea";
import { Centro } from "../motor/formato";
import { cabe } from "../motor/tiempo";
import { Camara, movimiento } from "../motor/camara";
import { useEscena, Cinetico, Luz, Transicion } from "../motor/kit";
import { Iso, IsoSvg, mat, MATS, pila, anillo } from "../motor/iso";

type K = ReturnType<typeof useEscena>;
type Etq = { x: number; y: number; texto: string; q: number; color?: string };

function dibujar(e: any, k: K, I: Iso): Etq[] {
  const etq: Etq[] = [];
  const col = (c?: string) => c ?? C.lime;
  switch (e.preset) {
    case "pila": {
      const gs = (e.grupos ?? [{ n: 6 }]).map((g: any, i: number) => ({ n: g.n ?? 4, color: g.color ?? (i % 2 ? C.violet : mezcla(C.card, C.bg, 0.3)), separacion: g.separacion }));
      const sel = (o: any) => (o ? { i: o.grupo - 1, q: k.sube(k.en(o.en, k.dur * 0.5), 0.8) } : null);
      const el = sel(e.elevar), ap = sel(e.apagar), gr = sel(e.grieta);
      const elevar: number[] = [], apagar: number[] = [];
      if (el) elevar[el.i] = el.q;
      if (ap) apagar[ap.i] = ap.q * 0.7;
      const cs = pila(I, gs, { caer: k.sube(0.1, Math.min(2, k.dur * 0.4)), elevar, apagar, grieta: gr?.q ?? 0, grietaEn: gr?.i ?? -1 });
      (e.grupos ?? []).forEach((g: any, i: number) => g.etiqueta && etq.push({ x: cs[i][0] + 40, y: cs[i][1], texto: g.etiqueta, q: k.sube(k.en(g.en, 0.8 + i * 0.4), 0.5) }));
      break;
    }
    case "multitud": {
      const n = e.personas ?? 28;
      const P = anillo(n, 1.6, 4.2, 7);
      const c0 = k.sube(0.1, 0.8);
      const atras = P.filter((p) => p[0] + p[1] < 0), adelante = P.filter((p) => p[0] + p[1] >= 0);
      const persona = (p: [number, number], i: number) => I.person(p[0], p[1], 0, 1.1, mat(i % 5 === 0 ? C.violet : mezcla(C.card, C.text, 0.25)), k.sube(0.3 + (i / n) * Math.min(2, k.dur * 0.4), 0.4));
      I.box(-5, -5, -0.2, 10, 10, 0.2, MATS.suelo, c0);
      atras.forEach((p, i) => persona(p, i));
      if (e.centro === "cilindro") I.cyl(0, 0, 0, 0.7, 1.6 * c0, mat(col(e.color)));
      else I.box(-0.6, -0.6, 0, 1.2, 1.2, 1.4 * c0, mat(col(e.color)));
      adelante.forEach((p, i) => persona(p, i + atras.length));
      if (e.etiqueta) { const p = I.p(0, 0, 1.8); etq.push({ x: p[0] - 60, y: p[1] - 50, texto: e.etiqueta, q: k.sube(k.en(e.en, 1.2), 0.5) }); }
      break;
    }
    case "caja-cotas": {
      const [w, d, h] = [e.ancho ?? 2.5, e.fondo ?? 1.5, e.alto ?? 1.5];
      const s = 3.2 / Math.max(w, d, h);
      const [W, D, H] = [w * s, d * s, h * s];
      const q = k.sube(0.2, 1.2);
      I.box(-W / 2 - 0.8, -D / 2 - 0.8, -0.15, W + 1.6, D + 1.6, 0.15, MATS.suelo, k.sube(0, 0.5));
      I.box(-W / 2, -D / 2, 0, W, D, H * q, mat(col(e.color)));
      const cotas: string[] = e.cotas ?? [];
      const lq = (i: number) => k.sube(k.en(e.en?.[i], 1.4 + i * 0.6), 0.7);
      const L = [
        [I.p(-W / 2, D / 2 + 0.35, 0), I.p(W / 2, D / 2 + 0.35, 0)],
        [I.p(W / 2 + 0.35, -D / 2, 0), I.p(W / 2 + 0.35, D / 2, 0)],
        [I.p(-W / 2 - 0.25, D / 2 + 0.25, 0), I.p(-W / 2 - 0.25, D / 2 + 0.25, H)],
      ];
      cotas.slice(0, 3).forEach((t, i) => {
        I.line(L[i], C.text, 3, 1, lq(i));
        const m = [(L[i][0][0] + L[i][1][0]) / 2, (L[i][0][1] + L[i][1][1]) / 2];
        etq.push({ x: m[0] + (i === 2 ? -230 : 10), y: m[1] + (i === 2 ? -20 : 20), texto: t, q: lq(i) });
      });
      break;
    }
    case "balanza": {
      // el brazo va sobre la diagonal de pantalla (1, −1) para que «nivelado» se vea horizontal
      const nivel = k.sube(k.en(e.nivelar, k.dur * 0.6), 1.2);
      const inc = (e.inclinacion ?? 0.55) * (1 - nivel);
      const c0 = k.sube(0.1, 0.8);
      I.box(-0.6, -0.6, 0, 1.2, 1.2, 0.2, MATS.tarjeta, c0);
      I.box(-0.12, -0.12, 0.2, 0.24, 0.24, 2.4 * c0, MATS.texto, c0);
      const L0 = 2.4;
      const extremo = (sgn: number): [number, number, number] => [sgn * L0 * 0.707, -sgn * L0 * 0.707, 2.6 + sgn * inc];
      const A = extremo(-1), B = extremo(1);
      I.line([I.p(...A), I.p(...B)], C.text, 8, c0);
      const plato = (P: [number, number, number], color: string) => {
        I.line([I.p(P[0], P[1], P[2]), I.p(P[0], P[1], P[2] - 0.9)], C.muted, 2, c0);
        I.cyl(P[0], P[1], P[2] - 1.0, 0.7, 0.12, mat(color), c0, 0.8);
      };
      plato(A, mezcla(C.card, C.bg, 0.2));
      plato(B, col(e.color));
      if (e.izquierda) { const p = I.p(A[0], A[1], A[2] - 1.0); etq.push({ x: p[0] - 120, y: p[1] + 40, texto: e.izquierda, q: k.sube(0.8, 0.5) }); }
      if (e.derecha) { const p = I.p(B[0], B[1], B[2] - 1.0); etq.push({ x: p[0] - 60, y: p[1] + 40, texto: e.derecha, q: k.sube(1.1, 0.5), color: C.lime }); }
      break;
    }
    case "losas": {
      const n = e.n ?? (e.etiquetas?.length || 4);
      const apagar = new Set<number>((e.apagar ?? []).map((x: number) => x - 1));
      const ap = k.sube(k.en(e.enApagar, k.dur * 0.6), 0.8);
      for (let i = n - 1; i >= 0; i--) {
        const q = k.sube(0.15 + i * 0.25, 0.5);
        let c = mat(i % 2 ? C.violet : col(e.color));
        if (apagar.has(i)) c = c.map((x) => mezcla(x, C.bg, 0.7 * ap)) as any;
        I.box(i * 1.3 - n * 0.65, -1, (1 - q) * 2, 1.0, 2.2, 0.35, c, Math.min(1, q * 2));
        const lbl = e.etiquetas?.[i];
        if (lbl) { const p = I.p(i * 1.3 - n * 0.65 + 0.5, 1.2, 0.35); etq.push({ x: p[0] - 40, y: p[1] + 30, texto: lbl, q }); }
      }
      break;
    }
    case "recinto": {
      const b = k.sube(0.1, Math.min(2.5, k.dur * 0.5));
      const st = (i: number, n = 6) => Math.max(0, Math.min(1, b * n - i));
      const [W, D] = [e.ancho ?? 6, e.fondo ?? 3.5];
      const muro = mat(mezcla(C.card, C.bg, 0.15));
      I.box(-W / 2 - 0.4, -D / 2 - 0.4, -0.25, W + 0.8, D + 0.8, 0.25, MATS.suelo);
      I.box(-W / 2, -D / 2, 0, W, 0.06, 0.45 * st(0), muro);
      I.box(-W / 2, -D / 2, 0, 0.06, D, 0.45 * st(1), muro);
      I.box(W * 0.12, -0.6, 0, W * 0.3, 1.2, 0.9 * st(3), mat(col(e.color)));
      I.box(-W * 0.3, -0.25, 0, 0.5, 0.5, 0.35 * st(2), MATS.secundario);
      I.box(-W / 2, D / 2 - 0.06, 0, W, 0.06, 0.45 * st(4), muro);
      I.box(W / 2 - 0.06, -D / 2, 0, 0.06, D, 0.45 * st(5), muro);
      if (e.etiqueta) { const p = I.p(W * 0.27, 0, 1.0); etq.push({ x: p[0] - 50, y: p[1] - 70, texto: e.etiqueta, q: k.sube(k.en(e.en, 2), 0.5) }); }
      break;
    }
  }
  return etq;
}

const IsoArriba: React.FC<Ctx> = (ctx) => {
  const k = useEscena(ctx);
  if (k.t < -0.05 || k.t > k.dur + 0.05) return null;
  const e = ctx.e;
  const I = new Iso([540, e.titulo ? 1120 : 1000], e.escala ?? 70);
  const etq = dibujar(e, k, I);
  const titulo = e.titulo ? [{ texto: e.titulo, at: k.en(e.enTitulo, 0.2), tam: cabe(e.titulo, 84, 1800, 0.5) }] : [];
  const texto = e.texto ? [{ texto: e.texto, at: k.en(e.enTexto, 0.6), tam: 40, cursiva: true, color: C.lime, sep: 16 }] : [];
  return (
    <Transicion tipo={e.transicion} t={k.t} dur={k.dur}>
      <Luz fuerza={(e.luz ?? 0) * k.sube(0.5, 1.5)} />
      <Camara o={ctx.o} kf={movimiento(e.camara ?? "orbita", k.dur)}>
        <Centro>
          <IsoSvg>{I.els}</IsoSvg>
          {e.imagen && <Img src={staticFile(e.imagen.archivo)} style={{ position: "absolute", left: e.imagen.x ?? 390, top: e.imagen.y ?? 820, width: e.imagen.ancho ?? 300, opacity: k.sube(k.en(e.imagen.en, 1), 0.6) }} />}
          {etq.map((l, i) => (
            <div key={i} style={{ position: "absolute", left: l.x, top: l.y, opacity: l.q, transform: `translateY(${(1 - l.q) * 12}px)`, fontFamily: BODY, fontWeight: 700, fontSize: 28, letterSpacing: "0.08em", textTransform: "uppercase", color: l.color ?? C.text, whiteSpace: "nowrap" }}>{l.texto}</div>
          ))}
        </Centro>
      </Camara>
      {(titulo.length || texto.length) ? (
        <Centro>
          <div style={{ position: "absolute", left: 90, right: 90, top: 300 }}>
            <Cinetico t={k.t} lineas={[...titulo, ...texto]} />
          </div>
        </Centro>
      ) : null}
    </Transicion>
  );
};

export const iso: DefEscena = {
  dur: (e) => e.dur ?? 6,
  elastica: true,
  sinSubtitulos: (e) => !!e.titulo,
  Arriba: IsoArriba,
  sfx: (e) => [{ at: 0, f: "whoosh", v: 0.5 }, { at: 0.4, f: "pop", v: 0.4 }],
};
export { AbsoluteFill, TITLE };

# Escenas propias (solo con aprobación)

Si ninguna escena ni preset cuenta lo que hace falta, puedes proponer una escena a medida. **Flujo obligatorio:**
1. Descríbela a la persona en 2–3 líneas (qué se ve, cómo se mueve, por qué ninguna escena existente sirve).
2. Con su sí, escribe `<carpeta>/escenas-propias/<nombre>.tsx`, corre `preparar.mjs --carpeta` y renderiza **un fotograma de prueba** (`npx remotion still … --frame=`). Muéstraselo.
3. Solo con su aprobación del fotograma, termina la animación. Úsala en `video.json` con `"tipo": "<nombre>"`.

No edites `src/` del proyecto: `preparar.mjs` lo regenera.

```tsx
import React from "react";
import type { Ctx, DefEscena } from "../../motor/linea";
import { C } from "../../motor/marca";
import { Centro } from "../../motor/formato";
import { Camara, movimiento } from "../../motor/camara";
import { useEscena, Cinetico, Transicion } from "../../motor/kit";
import { Iso, IsoSvg, mat } from "../../motor/iso";

const Arriba: React.FC<Ctx> = (ctx) => {
  const k = useEscena(ctx);              // k.t (s locales), k.dur, k.en("frase" | 2 | "50%", porDefecto), k.sube(at, dur)
  if (k.t < 0 || k.t > k.dur) return null;
  const I = new Iso([540, 1050], 70);
  I.box(-1, -1, 0, 2, 2, 1.5 * k.sube(0.2, 1), mat(C.lime));
  return (
    <Transicion tipo={ctx.e.transicion} t={k.t} dur={k.dur}>
      <Camara o={ctx.o} kf={movimiento("orbita", k.dur)}><Centro><IsoSvg>{I.els}</IsoSvg></Centro></Camara>
      <Centro><div style={{ position: "absolute", left: 90, top: 300 }}><Cinetico t={k.t} lineas={[{ texto: ctx.e.titulo, at: k.en(ctx.e.en, 0.3), tam: 84 }]} /></div></Centro>
    </Transicion>
  );
};
const escena: DefEscena = { dur: (e) => e.dur ?? 5, elastica: true, sinSubtitulos: true, Arriba, sfx: () => [{ at: 0, f: "whoosh", v: 0.5 }] };
export default escena;
```

**Kit** (`src/motor/`):
- `kit.tsx`: `useEscena`, `sube`/`baja`, `Cinetico` (líneas con jerarquía), `PantallaInvertida`, `Tarjeta` + `TINTA`, `Fantasma` (numeral), `Trazo` (SVG que se dibuja), `Referencia`, `Luz`, `Transicion`, `conCursiva`.
- `camara.tsx`: `Camara` con keyframes (`{ t, z, rx, ry, rz, x, y, p, cut, ease }`), `movimiento(tipo, dur)`, `Capa3D`.
- `iso.tsx`: ver `isometrico.md`.
- `marca.ts`: `C` (colores), `TITLE`/`BODY` (fuentes), `mezcla`, `oscurecer`, `OSCURO`.

Diseña en el lienzo de 1080×1920 dentro de `<Centro>`: se adapta solo a 4:5, 1:1 y 16:9. Texto dentro de x 90–990 e y 260–1520.

## Animación avanzada: `motor/anim.tsx`

El motor junta varias herramientas, y cada una tiene su papel:

- **Cuándo pasa algo:** lo deciden `k.en`, `k.sube` y `ramp`, que siguen el ritmo de la escena y la narración.
- **Cómo se mueve:**
  - GSAP mueve las letras y los trazos;
  - `resorte` y `useMotion` dan la física (rebotes);
  - `mano` y `sacudida` mueven la cámara.

```tsx
import { useGsap, SplitText, resorte, useMotion, Mano, sacudida, foco, BlurDir, velocidad } from "../../motor/anim";

// GSAP: timeline local de la escena, colocado en ctx.o; los selectores se limitan a la ref.
const ref = useGsap(ctx.o, ({ tl, q }) => {
  const letras = new SplitText(q(".titulo"), { type: "chars", mask: "chars" }).chars;
  tl.from(letras, { yPercent: 110, stagger: 0.02, duration: 0.5, ease: "expo.out" }, k.en(ctx.e.en, 0.3));
});
// Física: 0→1 con resorte desde un segundo local ("suave" | "firme" | "rebote" | "golpe").
const s = resorte(k.t, 1.2, "golpe");
// Motion: animación en pausa cuyo tiempo fija el cuadro (nunca la reproduzcas con su propio reloj).
const caja = useMotion<HTMLDivElement>({ scaleX: [0, 1] }, { type: "spring", stiffness: 260, damping: 14 }, k.t, 1.0);
// Cámara: <Mano t={k.t} extra={sacudida(k.t, 1.2, 16)}>…</Mano>; rack focus: filter: `blur(${foco(z, plano)}px)`.
// Desenfoque de movimiento: <BlurDir id="unico" x={velocidad(curva, p, 1 / (dur * 30)) * 1080 * 0.6}>…</BlurDir>.
```

**Reglas**

- **Sin reloj propio.** Nada de `setTimeout`, `requestAnimationFrame`, animaciones o transiciones CSS, ni Motion o GSAP reproduciéndose solos. Todo sale del cuadro actual.
- **Sin `@remotion/motion-blur` sobre fondos con degradados.** Acumula copias de la imagen y deja bandas. Para el desenfoque de movimiento, usa `BlurDir`.
- **Legibilidad.** Cada palabra debe quedarse al menos 0,4 s quieta y legible antes de cambiar. El efecto acompaña al ritmo, no lo sustituye.

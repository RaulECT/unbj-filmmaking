// UI recreada (v5 · F2): componentes con la marca y pantallas por datos para cuando no hay captura.
// Todo se mide en puntos de diseño del dispositivo (390 celular, 820/1180 tablet, 1440 escritorio)
// y se anima con el reloj de la escena (t), así funciona en pases y cuadros sueltos.
// Plantillas: inicio · lista-cursos · detalle · reproductor · progreso · perfil · checkout · chat
import React from "react";
import { Img, Easing } from "remotion";
import { C, TITLE, BODY, MARCA, sombra, mezcla, ITALICA } from "./marca";
import { img } from "./piezas";
import { resorte } from "./anim";

const cl = (v: number) => Math.max(0, Math.min(1, v));
const sal = Easing.bezier(0.16, 1, 0.3, 1);
export const em = (s: string, col: string = C.lime) =>
  String(s ?? "").split(/(\*[^*]+\*)/g).map((p, i) => (p.startsWith("*") && p.endsWith("*") ? <span key={i} style={{ fontStyle: ITALICA, color: col }}>{p.slice(1, -1)}</span> : p));

/** entrada escalonada: sube y aparece */
const Entra: React.FC<{ t: number; at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ t, at, children, style }) => {
  const p = resorte(t, at, "firme");
  return <div style={{ opacity: cl(p * 1.6), transform: `translateY(${((1 - p) * 26).toFixed(2)}px)`, ...style }}>{children}</div>;
};

// ---------- piezas ----------
export const Boton: React.FC<{ texto: string; variante?: "lleno" | "borde" | "oscuro"; s?: number; style?: React.CSSProperties }> = ({ texto, variante = "lleno", s = 1, style }) => (
  <div style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", padding: `${12 * s}px ${24 * s}px`, borderRadius: 99, fontFamily: BODY, fontWeight: 800, fontSize: 16 * s, whiteSpace: "nowrap",
    background: variante === "lleno" ? C.lime : variante === "oscuro" ? C.text : "transparent", color: variante === "borde" ? C.text : variante === "oscuro" ? C.bg : "#fff",
    border: variante === "borde" ? `${2 * s}px solid ${C.line}` : "none", ...style }}>{texto}</div>
);
export const Chip: React.FC<{ texto: string; activo?: boolean; s?: number }> = ({ texto, activo, s = 1 }) => (
  <div style={{ display: "inline-flex", padding: `${7 * s}px ${14 * s}px`, borderRadius: 99, fontFamily: BODY, fontWeight: 700, fontSize: 13 * s, whiteSpace: "nowrap", background: activo ? C.text : C.card, color: activo ? C.bg : C.text, border: `1px solid ${activo ? C.text : C.line}` }}>{texto}</div>
);
export const Progreso: React.FC<{ valor: number; p?: number; alto?: number; color?: string }> = ({ valor, p = 1, alto = 8, color }) => (
  <div style={{ height: alto, borderRadius: 99, background: C.line, overflow: "hidden" }}>
    <div style={{ width: `${cl(valor / 100) * 100 * p}%`, height: "100%", borderRadius: 99, background: color ?? (valor >= 100 ? C.violet : C.lime) }} />
  </div>
);
export const Anillo: React.FC<{ valor: number; p?: number; tam?: number; grosor?: number; texto?: string }> = ({ valor, p = 1, tam = 120, grosor = 12, texto }) => {
  const r = (tam - grosor) / 2, L = 2 * Math.PI * r, v = cl(valor / 100) * p;
  return (
    <div style={{ position: "relative", width: tam, height: tam }}>
      <svg width={tam} height={tam} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={tam / 2} cy={tam / 2} r={r} fill="none" stroke={C.line} strokeWidth={grosor} />
        <circle cx={tam / 2} cy={tam / 2} r={r} fill="none" stroke={valor >= 100 ? C.violet : C.lime} strokeWidth={grosor} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - v)} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: BODY, fontWeight: 900, fontSize: tam * 0.26, color: C.text }}>
        {Math.round(valor * p)}%
        {texto && <span style={{ fontSize: tam * 0.1, fontWeight: 600, color: C.muted }}>{texto}</span>}
      </div>
    </div>
  );
};
const Portada: React.FC<{ src?: string; radio?: number; prop?: string; texto?: string }> = ({ src, radio = 14, prop = "16/10", texto }) =>
  src ? <Img src={img(src)} style={{ width: "100%", aspectRatio: prop, objectFit: "cover", display: "block", borderRadius: radio }} />
    : <div style={{ width: "100%", aspectRatio: prop, borderRadius: radio, background: `linear-gradient(135deg, ${mezcla(C.lime, C.bg, 0.55)}, ${mezcla(C.violet, C.bg, 0.6)})`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: TITLE, fontStyle: ITALICA, fontWeight: 700, fontSize: 28, color: C.text }}>{texto?.slice(0, 1)}</div>;

export type Item = { titulo?: string; texto?: string; imagen?: string; progreso?: number; precio?: string; valor?: string };
export const TarjetaCurso: React.FC<{ item: Item; s?: number; p?: number }> = ({ item, s = 1, p = 1 }) => (
  <div style={{ background: C.card, borderRadius: 18 * s, overflow: "hidden", boxShadow: `0 ${6 * s}px ${18 * s}px ${sombra(0.08)}`, fontFamily: BODY }}>
    <Portada src={item.imagen} radio={0} texto={item.titulo} />
    <div style={{ padding: `${12 * s}px ${14 * s}px ${14 * s}px` }}>
      <div style={{ fontFamily: TITLE, fontWeight: 700, fontSize: 18 * s, lineHeight: 1.15, color: C.text }}>{item.titulo}</div>
      {item.texto && <div style={{ fontSize: 12.5 * s, color: C.muted, marginTop: 4 * s }}>{item.texto}</div>}
      {item.progreso !== undefined && <div style={{ marginTop: 10 * s }}><Progreso valor={item.progreso} p={p} alto={6 * s} /></div>}
    </div>
  </div>
);
export const Notificacion: React.FC<{ titulo: string; texto?: string; s?: number }> = ({ titulo, texto, s = 1 }) => (
  <div style={{ display: "flex", gap: 14 * s, alignItems: "center", background: C.card, borderRadius: 22 * s, padding: `${14 * s}px ${18 * s}px`, fontFamily: BODY, width: 340 * s, boxSizing: "border-box" }}>
    <div style={{ width: 46 * s, height: 46 * s, borderRadius: 13 * s, background: C.lime, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg width={26 * s} height={26 * s} viewBox="0 0 24 24"><path d="M12 3a6 6 0 0 0-6 6v4l-2 3h16l-2-3V9a6 6 0 0 0-6-6zm-2 15a2 2 0 0 0 4 0" fill="#fff" /></svg>
    </div>
    <div style={{ minWidth: 0 }}>
      <div style={{ fontWeight: 800, fontSize: 16 * s, color: C.text }}>{titulo}</div>
      {texto && <div style={{ fontSize: 13.5 * s, color: C.muted, marginTop: 2 * s }}>{texto}</div>}
    </div>
  </div>
);
export const Busqueda: React.FC<{ texto: string; t: number; at?: number; s?: number }> = ({ texto, t, at = 0.4, s = 1 }) => {
  const n = Math.max(0, Math.min(texto.length, Math.floor((t - at) / 0.05)));
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 * s, padding: `${12 * s}px ${16 * s}px`, borderRadius: 14 * s, background: C.card, border: `1px solid ${C.line}`, fontFamily: BODY, fontSize: 15 * s, color: n ? C.text : C.muted }}>
      <svg width={18 * s} height={18 * s} viewBox="0 0 24 24"><circle cx={10.5} cy={10.5} r={6.5} stroke={C.muted} strokeWidth={2.4} fill="none" /><path d="M15.5 15.5L20 20" stroke={C.muted} strokeWidth={2.4} strokeLinecap="round" /></svg>
      <span>{n ? texto.slice(0, n) : "Buscar…"}{t > at && n < texto.length + 1 && <span style={{ display: "inline-block", width: 2 * s, height: 17 * s, marginLeft: 2, verticalAlign: "-3px", background: C.lime }} />}</span>
    </div>
  );
};
export const Reproductor: React.FC<{ imagen?: string; titulo?: string; t: number; s?: number }> = ({ imagen, titulo, t, s = 1 }) => {
  const p = cl((t - 0.6) / 4);
  return (
    <div style={{ position: "relative", borderRadius: 16 * s, overflow: "hidden", background: "#111" }}>
      <div style={{ opacity: 0.85 }}><Portada src={imagen} radio={0} prop="16/9" texto={titulo} /></div>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: 58 * s, height: 58 * s, borderRadius: 99, background: "rgba(255,255,255,.92)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 - 0.15 * cl((t - 0.4) / 0.15) + 0.15 * cl((t - 0.55) / 0.2)})`, opacity: 1 - cl((t - 0.7) / 0.3) }}>
          <svg width={24 * s} height={24 * s} viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill={C.text} /></svg>
        </div>
      </div>
      <div style={{ position: "absolute", left: 12 * s, right: 12 * s, bottom: 10 * s }}><Progreso valor={100} p={p} alto={4 * s} color={C.lime} /></div>
    </div>
  );
};
export const Diploma: React.FC<{ nombre?: string; curso?: string; s?: number }> = ({ nombre = "Tu nombre", curso = "Curso", s = 1 }) => (
  <div style={{ background: C.card, border: `${3 * s}px solid ${C.lime}`, borderRadius: 10 * s, padding: `${22 * s}px ${20 * s}px`, textAlign: "center", fontFamily: BODY, boxShadow: `0 ${8 * s}px ${24 * s}px ${sombra(0.12)}` }}>
    {MARCA.logo && <Img src={img(MARCA.logo)} style={{ height: 26 * s }} />}
    <div style={{ fontSize: 10 * s, letterSpacing: "0.2em", color: C.muted, marginTop: 8 * s }}>CONSTANCIA</div>
    <div style={{ fontFamily: TITLE, fontStyle: ITALICA, fontWeight: 700, fontSize: 26 * s, color: C.text, marginTop: 6 * s }}>{nombre}</div>
    <div style={{ fontSize: 12 * s, color: C.muted, marginTop: 4 * s }}>{curso}</div>
  </div>
);

/** barra superior: logo y nombre; en pantallas anchas, enlaces y botón */
const Barra: React.FC<{ w: number; boton?: string; enlaces?: string[] }> = ({ w, boton, enlaces }) => {
  const ancho = w >= 800;
  return (
    <div style={{ height: ancho ? 64 : 56, display: "flex", alignItems: "center", gap: 14, padding: `0 ${ancho ? 36 : 18}px`, background: C.card, borderBottom: `1px solid ${C.line}`, fontFamily: BODY, marginTop: ancho ? 0 : 44 }}>
      {MARCA.logo && <Img src={img(MARCA.logo)} style={{ height: ancho ? 30 : 26 }} />}
      <b style={{ fontSize: ancho ? 15 : 13, letterSpacing: "0.12em", color: C.text }}>{String(MARCA.nombre ?? "").toUpperCase()}</b>
      <div style={{ flex: 1 }} />
      {ancho && (enlaces ?? []).map((x) => <span key={x} style={{ fontSize: 14, color: C.muted }}>{x}</span>)}
      {ancho && boton ? <Boton texto={boton} s={0.85} /> : !ancho && <svg width={22} height={22} viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16" stroke={C.text} strokeWidth={2.2} strokeLinecap="round" /></svg>}
    </div>
  );
};
const cols = (w: number) => (w >= 1200 ? 3 : w >= 800 ? 2 : 1);
const Pad: React.FC<{ w: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ w, children, style }) => <div style={{ padding: `${w >= 800 ? 36 : 20}px ${w >= 1200 ? 56 : w >= 800 ? 36 : 18}px`, ...style }}>{children}</div>;
const Eyebrow: React.FC<{ s?: string }> = ({ s }) => (s ? <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 12, letterSpacing: "0.18em", color: C.lime, marginBottom: 6 }}>{s.toUpperCase()}</div> : null);
const H: React.FC<{ s?: string; tam: number }> = ({ s, tam }) => (s ? <div style={{ fontFamily: TITLE, fontWeight: 700, fontSize: tam, lineHeight: 1.08, color: C.text }}>{em(s)}</div> : null);

// ---------- plantillas ----------
export type UI = {
  plantilla: string;
  etiqueta?: string; titulo?: string; texto?: string; boton?: string; imagen?: string;
  busqueda?: string; chips?: string[]; items?: Item[]; lecciones?: string[]; datos?: Item[];
  valor?: number; nombre?: string; total?: string; enlaces?: string[];
  mensajes?: { de?: "yo" | "otro"; texto: string }[];
};
export const PLANTILLAS: Record<string, { desc: string }> = {
  inicio: { desc: "portada: encabezado con título y botón, y cuadrícula de cursos" },
  "lista-cursos": { desc: "catálogo: búsqueda que se escribe, filtros y lista de cursos" },
  detalle: { desc: "un curso: portada, datos, botón y temario" },
  reproductor: { desc: "lección en video que se reproduce, con la lista de lecciones" },
  progreso: { desc: "avance: anillo que se llena y barras por curso" },
  perfil: { desc: "perfil: nombre, cifras y diplomas" },
  checkout: { desc: "pago o inscripción: resumen, total y botón" },
  chat: { desc: "conversación: los mensajes aparecen uno a uno" },
};

export const PantallaUI: React.FC<{ ui: UI; w: number; t: number }> = ({ ui, w, t }) => {
  const n = cols(w), ancho = w >= 800;
  const items = ui.items ?? [];
  const fondo: React.CSSProperties = { width: w, minHeight: 2400, background: C.bg, fontFamily: BODY };
  const llena = (at: number) => sal(cl((t - at) / 0.9));
  const grid = (xs: Item[], at: number, c = n) => (
    <div style={{ display: "grid", gridTemplateColumns: `repeat(${c}, 1fr)`, gap: ancho ? 22 : 14 }}>
      {xs.map((it, i) => <Entra key={i} t={t} at={at + i * 0.07}><TarjetaCurso item={it} s={ancho ? 1.1 : 1} p={llena(at + 0.4 + i * 0.07)} /></Entra>)}
    </div>
  );
  switch (ui.plantilla) {
    case "lista-cursos":
      return (
        <div style={fondo}>
          <Barra w={w} boton={ui.boton} enlaces={ui.enlaces} />
          <Pad w={w}>
            <Entra t={t} at={0.1}><Eyebrow s={ui.etiqueta} /><H s={ui.titulo} tam={ancho ? 40 : 28} /></Entra>
            {ui.busqueda !== undefined && <Entra t={t} at={0.2} style={{ marginTop: 14 }}><Busqueda texto={ui.busqueda} t={t} at={0.5} /></Entra>}
            {ui.chips && <Entra t={t} at={0.28} style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>{ui.chips.map((c, i) => <Chip key={c} texto={c} activo={i === 0} />)}</Entra>}
            <div style={{ marginTop: 18 }}>
              {n === 1 ? items.map((it, i) => (
                <Entra key={i} t={t} at={0.35 + i * 0.08} style={{ display: "flex", gap: 12, alignItems: "center", background: C.card, borderRadius: 16, padding: 10, marginBottom: 10 }}>
                  <div style={{ width: 92, flexShrink: 0 }}><Portada src={it.imagen} radio={10} texto={it.titulo} prop="1/1" /></div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: TITLE, fontWeight: 700, fontSize: 17, color: C.text }}>{it.titulo}</div>
                    {it.texto && <div style={{ fontSize: 12.5, color: C.muted, marginTop: 3 }}>{it.texto}</div>}
                    {it.progreso !== undefined && <div style={{ marginTop: 8 }}><Progreso valor={it.progreso} p={llena(0.7 + i * 0.08)} alto={5} /></div>}
                  </div>
                </Entra>
              )) : grid(items, 0.35)}
            </div>
          </Pad>
        </div>
      );
    case "detalle":
      return (
        <div style={fondo}>
          <Barra w={w} boton={ui.boton} enlaces={ui.enlaces} />
          <Pad w={w} style={ancho ? { display: "grid", gridTemplateColumns: "1.1fr 1fr", gap: 36 } : {}}>
            <Entra t={t} at={0.1}><Portada src={ui.imagen} radio={18} texto={ui.titulo} /></Entra>
            <div style={{ marginTop: ancho ? 0 : 16 }}>
              <Entra t={t} at={0.2}><Eyebrow s={ui.etiqueta} /><H s={ui.titulo} tam={ancho ? 42 : 28} />{ui.texto && <div style={{ fontSize: ancho ? 16 : 14, color: C.muted, marginTop: 8, lineHeight: 1.45 }}>{ui.texto}</div>}</Entra>
              {ui.datos && <Entra t={t} at={0.3} style={{ display: "flex", gap: 22, marginTop: 14 }}>{ui.datos.map((d, i) => <div key={i}><div style={{ fontWeight: 900, fontSize: 22, color: C.text }}>{d.valor}</div><div style={{ fontSize: 12, color: C.muted }}>{d.texto ?? d.titulo}</div></div>)}</Entra>}
              {ui.boton && <Entra t={t} at={0.4} style={{ marginTop: 16 }}><Boton texto={ui.boton} style={{ width: "100%", boxSizing: "border-box" }} /></Entra>}
              {(ui.lecciones ?? []).map((l, i) => (
                <Entra key={i} t={t} at={0.5 + i * 0.07} style={{ display: "flex", gap: 12, alignItems: "center", padding: "12px 4px", borderBottom: `1px solid ${C.line}`, fontSize: 15, color: C.text }}>
                  <div style={{ width: 28, height: 28, borderRadius: 99, background: i === 0 ? C.lime : C.card, border: `1px solid ${C.line}`, color: i === 0 ? "#fff" : C.muted, fontWeight: 800, fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>{l}
                </Entra>
              ))}
            </div>
          </Pad>
        </div>
      );
    case "reproductor":
      return (
        <div style={fondo}>
          <Barra w={w} enlaces={ui.enlaces} />
          <Pad w={w} style={ancho ? { display: "grid", gridTemplateColumns: "1.7fr 1fr", gap: 28 } : {}}>
            <div>
              <Entra t={t} at={0.05}><Reproductor imagen={ui.imagen} titulo={ui.titulo} t={t} s={ancho ? 1.3 : 1} /></Entra>
              <Entra t={t} at={0.15} style={{ marginTop: 14 }}><Eyebrow s={ui.etiqueta} /><H s={ui.titulo} tam={ancho ? 32 : 22} /></Entra>
            </div>
            <div style={{ marginTop: ancho ? 0 : 12 }}>
              {(ui.lecciones ?? []).map((l, i) => (
                <Entra key={i} t={t} at={0.3 + i * 0.07} style={{ display: "flex", gap: 10, alignItems: "center", padding: "11px 12px", marginBottom: 8, borderRadius: 12, background: i === 0 ? mezcla(C.lime, C.card, 0.85) : C.card, fontSize: 14, fontWeight: i === 0 ? 800 : 500, color: C.text }}>
                  <svg width={18} height={18} viewBox="0 0 24 24">{i === 0 ? <path d="M8 5v14l11-7z" fill={C.lime} /> : <circle cx={12} cy={12} r={8} stroke={C.line} strokeWidth={2.4} fill="none" />}</svg>{l}
                </Entra>
              ))}
            </div>
          </Pad>
        </div>
      );
    case "progreso":
      return (
        <div style={fondo}>
          <Barra w={w} enlaces={ui.enlaces} />
          <Pad w={w}>
            <Entra t={t} at={0.1}><Eyebrow s={ui.etiqueta} /><H s={ui.titulo} tam={ancho ? 40 : 28} /></Entra>
            <Entra t={t} at={0.2} style={{ display: "flex", justifyContent: "center", margin: "22px 0", background: C.card, borderRadius: 22, padding: 22 }}><Anillo valor={ui.valor ?? 0} p={llena(0.4)} tam={ancho ? 180 : 150} grosor={ancho ? 16 : 14} texto={ui.texto ?? "completado"} /></Entra>
            {items.map((it, i) => (
              <Entra key={i} t={t} at={0.35 + i * 0.08} style={{ background: C.card, borderRadius: 14, padding: "12px 14px", marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 8 }}><span>{it.titulo}</span><span style={{ color: C.muted }}>{Math.round((it.progreso ?? 0) * llena(0.6 + i * 0.08))}%</span></div>
                <Progreso valor={it.progreso ?? 0} p={llena(0.6 + i * 0.08)} />
              </Entra>
            ))}
          </Pad>
        </div>
      );
    case "perfil":
      return (
        <div style={fondo}>
          <Barra w={w} enlaces={ui.enlaces} />
          <Pad w={w} style={{ textAlign: "center" }}>
            <Entra t={t} at={0.1}>
              <div style={{ width: 96, height: 96, borderRadius: 99, margin: "0 auto", background: ui.imagen ? undefined : C.text, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", color: C.bg, fontFamily: TITLE, fontWeight: 700, fontSize: 40, border: `4px solid ${C.lime}` }}>
                {ui.imagen ? <Img src={img(ui.imagen)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : String(ui.nombre ?? "?").slice(0, 1)}
              </div>
              <div style={{ fontFamily: TITLE, fontWeight: 700, fontSize: 26, color: C.text, marginTop: 10 }}>{ui.nombre}</div>
              {ui.texto && <div style={{ fontSize: 14, color: C.muted }}>{ui.texto}</div>}
            </Entra>
            {ui.datos && <Entra t={t} at={0.25} style={{ display: "flex", justifyContent: "center", gap: 12, marginTop: 18 }}>{ui.datos.map((d, i) => <div key={i} style={{ flex: 1, maxWidth: 140, background: C.card, borderRadius: 14, padding: "12px 6px" }}><div style={{ fontWeight: 900, fontSize: 24, color: C.text }}>{d.valor}</div><div style={{ fontSize: 12, color: C.muted }}>{d.texto ?? d.titulo}</div></div>)}</Entra>}
            <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.max(1, n)}, 1fr)`, gap: 14, marginTop: 18, textAlign: "center" }}>
              {items.map((it, i) => <Entra key={i} t={t} at={0.4 + i * 0.1}><Diploma nombre={ui.nombre} curso={it.titulo} /></Entra>)}
            </div>
          </Pad>
        </div>
      );
    case "checkout":
      return (
        <div style={fondo}>
          <Barra w={w} enlaces={ui.enlaces} />
          <Pad w={w} style={{ maxWidth: ancho ? 560 : undefined, margin: ancho ? "0 auto" : undefined }}>
            <Entra t={t} at={0.1}><Eyebrow s={ui.etiqueta} /><H s={ui.titulo} tam={ancho ? 36 : 28} /></Entra>
            <Entra t={t} at={0.2} style={{ background: C.card, borderRadius: 18, padding: 16, marginTop: 16 }}>
              {items.map((it, i) => (
                <div key={i} style={{ display: "flex", gap: 12, alignItems: "center", padding: "10px 0", borderBottom: i < items.length - 1 ? `1px solid ${C.line}` : "none" }}>
                  <div style={{ width: 54 }}><Portada src={it.imagen} radio={8} prop="1/1" texto={it.titulo} /></div>
                  <div style={{ flex: 1, fontSize: 15, fontWeight: 700, color: C.text }}>{it.titulo}</div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: C.text }}>{it.precio}</div>
                </div>
              ))}
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12, fontSize: 18, fontWeight: 900, color: C.text }}><span>Total</span><span style={{ color: C.lime }}>{ui.total}</span></div>
            </Entra>
            {ui.boton && <Entra t={t} at={0.35} style={{ marginTop: 16 }}><Boton texto={ui.boton} s={1.15} style={{ width: "100%", boxSizing: "border-box" }} /></Entra>}
            {ui.texto && <Entra t={t} at={0.45} style={{ marginTop: 10, textAlign: "center", fontSize: 12.5, color: C.muted }}>{ui.texto}</Entra>}
          </Pad>
        </div>
      );
    case "chat": {
      const ms = ui.mensajes ?? [];
      return (
        <div style={fondo}>
          <Barra w={w} enlaces={ui.enlaces} />
          <Pad w={w} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {ui.titulo && <Entra t={t} at={0.05} style={{ textAlign: "center", fontSize: 12, color: C.muted, fontWeight: 700, letterSpacing: "0.1em" }}>{ui.titulo.toUpperCase()}</Entra>}
            {ms.map((m, i) => {
              const at = 0.3 + i * 0.55, yo = m.de === "yo";
              const escribiendo = t > at - 0.45 && t < at && !yo;
              return (
                <React.Fragment key={i}>
                  {escribiendo && <div style={{ alignSelf: "flex-start", background: C.card, borderRadius: 18, padding: "12px 16px", display: "flex", gap: 5 }}>{[0, 1, 2].map((d) => <div key={d} style={{ width: 7, height: 7, borderRadius: 9, background: C.muted, opacity: 0.4 + 0.6 * Math.abs(Math.sin((t * 6) + d)) }} />)}</div>}
                  {t >= at && <Entra t={t} at={at} style={{ alignSelf: yo ? "flex-end" : "flex-start", maxWidth: "78%", background: yo ? C.lime : C.card, color: yo ? "#fff" : C.text, borderRadius: 18, borderBottomRightRadius: yo ? 4 : 18, borderBottomLeftRadius: yo ? 18 : 4, padding: "11px 15px", fontSize: ancho ? 17 : 15, lineHeight: 1.35 }}>{m.texto}</Entra>}
                </React.Fragment>
              );
            })}
          </Pad>
        </div>
      );
    }
    case "inicio":
    default:
      return (
        <div style={fondo}>
          <Barra w={w} boton={ui.boton} enlaces={ui.enlaces} />
          <Pad w={w}>
            <Entra t={t} at={0.1}><Eyebrow s={ui.etiqueta} /><H s={ui.titulo} tam={w >= 1200 ? 58 : ancho ? 46 : 32} />{ui.texto && <div style={{ fontSize: ancho ? 17 : 14, color: C.muted, marginTop: 8, maxWidth: 620 }}>{ui.texto}</div>}</Entra>
            {ui.boton && !ancho && <Entra t={t} at={0.2} style={{ marginTop: 14 }}><Boton texto={ui.boton} /></Entra>}
            <div style={{ marginTop: ancho ? 28 : 20 }}>{grid(items, 0.3, Math.max(n, ancho ? n : 2))}</div>
          </Pad>
        </div>
      );
  }
};

// ---------- piezas que salen de la pantalla ----------
export const PIEZAS = ["notificacion", "tarjeta", "progreso", "anillo", "boton", "chip", "diploma", "recorte"] as const;
export type Pieza = { pieza: string; titulo?: string; texto?: string; imagen?: string; valor?: number; recorte?: { x: number; y: number; w: number; h: number }; en?: any };
/** Dibuja la pieza en píxeles de pantalla (s = escala). src/ancho de la captura para los recortes. */
export const PiezaUI: React.FC<{ p: Pieza; s: number; t: number; at: number; src?: string; anchoDiseno?: number }> = ({ p, s, t, at, src, anchoDiseno = 390 }) => {
  const llena = sal(cl((t - at - 0.3) / 0.9));
  const caja = (w: number, ch: React.ReactNode, pad = 18) => <div style={{ width: w * s, background: C.card, borderRadius: 24 * s, padding: pad * s, boxSizing: "border-box", fontFamily: BODY }}>{ch}</div>;
  switch (p.pieza) {
    case "notificacion": return <Notificacion titulo={p.titulo ?? p.texto ?? ""} texto={p.titulo ? p.texto : undefined} s={s * 1.15} />;
    case "tarjeta": return <div style={{ width: 330 * s }}><TarjetaCurso item={{ titulo: p.titulo, texto: p.texto, imagen: p.imagen, progreso: p.valor }} s={s * 1.2} p={llena} /></div>;
    case "progreso": return caja(380, <><div style={{ fontWeight: 800, fontSize: 20 * s, color: C.text }}>{p.titulo ?? "Tu avance"}</div><div style={{ display: "flex", alignItems: "center", gap: 14 * s, marginTop: 12 * s }}><div style={{ flex: 1 }}><Progreso valor={p.valor ?? 0} p={llena} alto={14 * s} /></div><b style={{ fontSize: 24 * s, color: C.text }}>{Math.round((p.valor ?? 0) * llena)}%</b></div></>);
    case "anillo": return caja(240, <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}><Anillo valor={p.valor ?? 0} p={llena} tam={170 * s} grosor={16 * s} texto={p.texto} />{p.titulo && <div style={{ fontWeight: 800, fontSize: 18 * s, marginTop: 8 * s, color: C.text }}>{p.titulo}</div>}</div>);
    case "boton": return <Boton texto={p.texto ?? p.titulo ?? ""} s={s * 1.6} style={{ boxShadow: `0 ${10 * s}px ${30 * s}px ${sombra(0.25)}` }} />;
    case "chip": return <div style={{ transform: `scale(${s * 1.6})`, transformOrigin: "0 0" }}><Chip texto={p.texto ?? p.titulo ?? ""} activo /></div>;
    case "diploma": return <div style={{ width: 300 * s }}><Diploma nombre={p.titulo} curso={p.texto} s={s * 1.3} /></div>;
    case "recorte": {
      const r = p.recorte ?? { x: 0, y: 0, w: 200, h: 100 };
      const k = s * 1.25;
      return (
        <div style={{ width: r.w * k, height: r.h * k, overflow: "hidden", borderRadius: 18 * s, background: C.card }}>
          {src && <Img src={img(src)} style={{ width: anchoDiseno * k, display: "block", transform: `translate(${-r.x * k}px, ${-r.y * k}px)` }} />}
        </div>
      );
    }
    default: return null;
  }
};

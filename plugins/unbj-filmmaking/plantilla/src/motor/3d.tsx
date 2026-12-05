// Ilustración 3D (v5 · F3, módulo opcional --3d): modelos CC0 de modelos/ recoloreados con la marca,
// en tres acabados (flat · clay · low-poly) resueltos con material y luz. Determinista: la animación de
// los personajes y la cámara salen del reloj de la escena (t), nunca del tiempo real.
// Este archivo solo se usa si el módulo está instalado (preparar.mjs elige motor/tres.ts).
import React, { useEffect, useMemo, useState } from "react";
import { delayRender, continueRender, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import * as SkeletonUtils from "three/examples/jsm/utils/SkeletonUtils.js";
import { C, mezcla, oscurecer } from "./marca";
import CATALOGO from "../../public/modelos/catalogo.json";

import type { ThreeElements } from "@react-three/fiber";
// eslint-disable-next-line @typescript-eslint/no-namespace
declare module "react" { namespace JSX { interface IntrinsicElements extends ThreeElements {} } }

export const HAY_3D = true;
export type Acabado = "flat" | "clay" | "low-poly";
const CAT = CATALOGO as { objetos: Record<string, { archivo: string }>; personajes: Record<string, { archivo: string }> };

/** poses de los personajes: nombre en español → animación del modelo */
export const POSES: Record<string, string> = {
  quieto: "static", respira: "idle", camina: "walk", corre: "sprint", salta: "jump", sentado: "sit", agacha: "crouch",
  recoge: "pick-up", si: "emote-yes", no: "emote-no", sostiene: "holding-both", saluda: "interact-right",
};

// ---------- colores de la marca por nombre de material ----------
const colorMaterial = (nombre: string): string | null => {
  const madera = mezcla("#B47C4A", C.bg, 0.12);
  const m: [string, string][] = [
    ["carpetDarker", C.accentDark], ["carpetBlue", C.violet], ["carpetWhite", C.cream], ["carpet", C.lime],
    ["woodDark", oscurecer(madera, 0.22)], ["wood", madera], ["metalDark", C.text], ["metalMedium", mezcla(C.text, C.bg, 0.4)],
    ["metal", mezcla(C.card, C.line, 0.3)], ["plant", mezcla("#4E9A6B", C.violet, 0.25)], ["lamp", "#FFE7A8"], ["glass", mezcla("#CFE6EC", C.bg, 0.2)], ["fur", "#9C6B45"],
  ];
  for (const [k, c] of m) if (nombre.startsWith(k)) return c;
  return null;
};
const gradiente = (() => { const d = new Uint8Array([90, 170, 255]); const tx = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); tx.minFilter = tx.magFilter = THREE.NearestFilter; tx.needsUpdate = true; return tx; })();
const material = (ac: Acabado, color: THREE.Color, map?: THREE.Texture | null) =>
  ac === "flat" ? new THREE.MeshToonMaterial({ color, map: map ?? null, gradientMap: gradiente })
    : ac === "clay" ? new THREE.MeshStandardMaterial({ color, map: map ?? null, roughness: 0.95, metalness: 0 })
      : new THREE.MeshStandardMaterial({ color, map: map ?? null, roughness: 0.6, metalness: 0, flatShading: true });
const vestir = (obj: THREE.Object3D, ac: Acabado, color?: string) => {
  obj.traverse((o: any) => {
    if (!o.isMesh) return;
    o.castShadow = o.receiveShadow = true;
    const ms = Array.isArray(o.material) ? o.material : [o.material];
    const nuevos = ms.map((m: any) => {
      const pedido = color && /^carpet|^wood$/.test(String(m.name)) ? color : null;
      const c = m.map ? new THREE.Color("#ffffff") : new THREE.Color(pedido ?? colorMaterial(String(m.name ?? "")) ?? `#${(m.color?.getHex?.() ?? 0xdddddd).toString(16).padStart(6, "0")}`);
      return material(ac, c, m.map);
    });
    o.material = Array.isArray(o.material) ? nuevos : nuevos[0];
  });
  return obj;
};

// ---------- carga de modelos (con delayRender) ----------
const CACHE = new Map<string, any>();
const useModelos = (archivos: string[]) => {
  const clave = archivos.slice().sort().join("|");
  const faltan = () => archivos.filter((f) => !CACHE.has(f));
  const [listo, setListo] = useState(() => faltan().length === 0);
  const [h] = useState(() => (faltan().length ? delayRender(`modelos 3D: ${clave}`, { timeoutInMilliseconds: 60000 }) : null));
  useEffect(() => {
    const fs = faltan();
    if (!fs.length) return;
    const L = new GLTFLoader();
    Promise.all(fs.map((f) => L.loadAsync(staticFile(`modelos/${f}`)).then((g) => CACHE.set(f, g)))).then(() => { setListo(true); if (h !== null) continueRender(h); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave]);
  return listo;
};

// ---------- composición: entornos listos y elementos sueltos ----------
/** elemento de la escena: un objeto o un personaje del catálogo; x/z en metros (centro), giro en grados; sobre: índice o nombre del objeto en el que se apoya */
export type Elemento = { objeto?: string; personaje?: string; pose?: string; x?: number; z?: number; giro?: number; escala?: number; sobre?: string | number; color?: string };
export const ENTORNOS: Record<string, { desc: string; elementos: Elemento[]; personaje?: Elemento }> = {
  escritorio: { desc: "escritorio con laptop, libros, lámpara, silla, planta y librero", personaje: { x: 0.62, z: 0.42, giro: -35 }, elementos: [
    { objeto: "tapete-redondo", x: 0, z: 0.15 }, { objeto: "escritorio", x: 0, z: 0 }, { objeto: "silla-oficina", x: 0, z: 0.42, giro: 180 },
    { objeto: "laptop", x: 0.03, z: -0.02, sobre: "escritorio" }, { objeto: "libros", x: -0.25, z: -0.12, sobre: "escritorio" }, { objeto: "lampara-mesa", x: 0.28, z: -0.13, sobre: "escritorio" },
    { objeto: "planta", x: -0.62, z: -0.1 }, { objeto: "librero", x: 0.62, z: -0.25 } ] },
  sala: { desc: "sala con sofá, mesa de centro, lámpara, planta y tapete", personaje: { x: 0.55, z: 0.55, giro: -25 }, elementos: [
    { objeto: "tapete", x: 0, z: 0.15 }, { objeto: "sofa", x: 0, z: -0.3 }, { objeto: "mesa-centro", x: 0, z: 0.25 }, { objeto: "cojin", x: -0.25, z: -0.3, sobre: "sofa" },
    { objeto: "libros", x: 0.1, z: 0.25, sobre: "mesa-centro" }, { objeto: "lampara-pie", x: -0.72, z: -0.35 }, { objeto: "planta", x: 0.72, z: -0.35 } ] },
  aula: { desc: "aula con mesas, sillas y pantalla al frente", personaje: { x: 0, z: -0.95, giro: 0 }, elementos: [
    { objeto: "mesa-lateral", x: 0, z: -1.35 }, { objeto: "television", x: 0, z: -1.38, sobre: "mesa-lateral" },
    { objeto: "mesa", x: -0.55, z: -0.25 }, { objeto: "silla", x: -0.55, z: 0.07, giro: 180 }, { objeto: "mesa", x: 0.55, z: -0.25 }, { objeto: "silla", x: 0.55, z: 0.07, giro: 180 },
    { objeto: "mesa", x: -0.55, z: 0.6 }, { objeto: "silla", x: -0.55, z: 0.92, giro: 180 }, { objeto: "mesa", x: 0.55, z: 0.6 }, { objeto: "silla", x: 0.55, z: 0.92, giro: 180 },
    { objeto: "libros", x: -0.5, z: -0.25, sobre: 2 }, { objeto: "laptop", x: 0.55, z: 0.6, sobre: 8 } ] },
  biblioteca: { desc: "rincón de lectura con libreros, sillón y lámpara", personaje: { x: 0.25, z: 0.35, giro: -20 }, elementos: [
    { objeto: "tapete-redondo", x: 0, z: 0.2 }, { objeto: "librero-ancho", x: -0.45, z: -0.55 }, { objeto: "librero", x: 0.25, z: -0.55 }, { objeto: "librero-cerrado", x: 0.7, z: -0.55 },
    { objeto: "sillon", x: -0.4, z: 0.25, giro: 30 }, { objeto: "lampara-pie", x: -0.85, z: 0.0 }, { objeto: "mesa-lateral", x: 0.55, z: 0.3, giro: -90 }, { objeto: "libros", x: 0.55, z: 0.3, sobre: "mesa-lateral" } ] },
  podcast: { desc: "mesa redonda de grabación con monitor, radio y bocinas", personaje: { x: -0.45, z: 0.35, giro: 40 }, elementos: [
    { objeto: "tapete-cuadrado", x: 0, z: 0 }, { objeto: "mesa-redonda", x: 0, z: 0 }, { objeto: "monitor", x: 0, z: -0.15, sobre: "mesa-redonda" }, { objeto: "radio", x: 0.15, z: 0.12, sobre: "mesa-redonda" },
    { objeto: "silla-oficina", x: 0.5, z: 0.35, giro: -140 }, { objeto: "bocina", x: -0.65, z: -0.4 }, { objeto: "bocina", x: 0.65, z: -0.4 }, { objeto: "planta", x: 0.75, z: 0.45 } ] },
  plataforma: { desc: "plataforma vacía: solo los elementos que se pidan", elementos: [] },
};
const ALTO_PERSONA = 0.58; // metros: proporción con los muebles (el escritorio mide 0,38)

const archivoDe = (el: Elemento) => (el.personaje ? CAT.personajes[el.personaje]?.archivo : el.objeto ? CAT.objetos[el.objeto]?.archivo : undefined);

/** arma la escena: entorno + elementos + personaje(s); devuelve el grupo, los mezcladores y el radio */
const armar = (entorno: string | undefined, extra: Elemento[], personaje: Elemento | null, ac: Acabado) => {
  const base = ENTORNOS[entorno ?? "plataforma"] ?? ENTORNOS.plataforma;
  const els: Elemento[] = [...base.elementos, ...extra];
  if (personaje) els.push({ ...base.personaje, ...personaje });
  const g = new THREE.Group();
  const puestos: { el: Elemento; o: THREE.Object3D; caja: THREE.Box3 }[] = [];
  const mezcladores: { mixer: THREE.AnimationMixer; clip: THREE.AnimationClip }[] = [];
  for (const el of els) {
    const f = archivoDe(el);
    const gl = f ? CACHE.get(f) : null;
    if (!gl) continue;
    const crudo: THREE.Object3D = el.personaje ? SkeletonUtils.clone(gl.scene) : gl.scene.clone(true);
    vestir(crudo, ac, el.color);
    // centrar: la base del modelo en el piso y su centro en el origen
    const caja0 = new THREE.Box3().setFromObject(crudo);
    const c0 = caja0.getCenter(new THREE.Vector3());
    crudo.position.sub(new THREE.Vector3(c0.x, caja0.min.y, c0.z));
    const o = new THREE.Group(); o.add(crudo);
    let esc = el.escala ?? 1;
    if (el.personaje) esc *= ALTO_PERSONA / Math.max(0.01, caja0.max.y - caja0.min.y);
    o.scale.setScalar(esc);
    let y = 0;
    if (el.sobre !== undefined) {
      const ref = typeof el.sobre === "number" ? puestos[el.sobre] : puestos.slice().reverse().find((p) => p.el.objeto === el.sobre);
      if (ref) y = ref.caja.max.y;
    }
    o.position.set(el.x ?? 0, y, el.z ?? 0);
    o.rotation.y = ((el.giro ?? 0) * Math.PI) / 180;
    g.add(o);
    o.updateMatrixWorld(true);
    puestos.push({ el, o, caja: new THREE.Box3().setFromObject(o) });
    if (el.personaje) {
      const nombre = POSES[el.pose ?? "respira"] ?? el.pose ?? "idle";
      const clip = gl.animations.find((a: any) => a.name === nombre) ?? gl.animations.find((a: any) => a.name === "idle") ?? gl.animations[0];
      if (clip) { const mixer = new THREE.AnimationMixer(crudo); mixer.clipAction(clip).play(); mezcladores.push({ mixer, clip }); }
    }
  }
  const caja = new THREE.Box3().setFromObject(g);
  const centro = caja.getCenter(new THREE.Vector3());
  g.position.set(-centro.x, 0, -centro.z);
  const tam = caja.getSize(new THREE.Vector3());
  const radio = Math.max(0.6, Math.hypot(tam.x, tam.z) / 2);
  return { g, mezcladores, radio, alto: tam.y };
};

export type Camara3D = "orbita" | "fija" | "acercar";
const Rig: React.FC<{ t: number; dur: number; radio: number; alto: number; camara: Camara3D; aspecto: number }> = ({ t, dur, radio, alto, camara, aspecto }) => {
  const { camera } = useThree();
  const u = Math.min(1, t / Math.max(0.5, dur));
  const a = camara === "fija" ? -0.55 : camara === "acercar" ? -0.55 + 0.12 * u : -0.95 + 0.75 * u;
  const fov = 30, elev = 0.62;
  // distancia que encuadra el radio de la escena (más lejos si el lienzo es angosto)
  const d = ((radio * 1.55) / Math.tan((fov * Math.PI) / 360)) / Math.min(1, aspecto * 1.1) / (aspecto > 1.2 ? 1.35 : 1) * (camara === "acercar" ? 1.08 - 0.16 * u : 1);
  camera.position.set(Math.sin(a) * d * Math.cos(elev), alto * 0.35 + d * Math.sin(elev), Math.cos(a) * d * Math.cos(elev));
  camera.lookAt(0, alto * 0.3, 0);
  (camera as THREE.PerspectiveCamera).fov = fov;
  camera.updateProjectionMatrix();
  return null;
};

export type Props3D = { w: number; h: number; t: number; dur: number; acabado: Acabado; entorno?: string; elementos?: Elemento[]; personaje?: Elemento | null; camara?: Camara3D; base?: boolean };
/** Escena 3D por datos. Devuelve un lienzo transparente de w×h. */
export const Escena3D: React.FC<Props3D> = ({ w, h, t, dur, acabado: ac, entorno, elementos = [], personaje = null, camara = "orbita", base = true }) => {
  const todos = [...(ENTORNOS[entorno ?? "plataforma"]?.elementos ?? []), ...elementos, ...(personaje ? [personaje] : [])];
  const archivos = [...new Set(todos.map(archivoDe).filter(Boolean) as string[])];
  const listo = useModelos(archivos);
  const clave = JSON.stringify([entorno, elementos, personaje, ac]);
  const esc = useMemo(() => (listo ? armar(entorno, elementos, personaje, ac) : null), [listo, clave]);
  const r = (esc?.radio ?? 1) * 1.12;
  const piso = mezcla(C.cream, "#FFFFFF", 0.55);
  // luces y plataforma armadas con three.js directo (sin tipos JSX de three)
  const extras = useMemo(() => {
    const g = new THREE.Group();
    if (ac === "flat") { g.add(new THREE.AmbientLight(0xffffff, 1.15)); const d = new THREE.DirectionalLight(0xffffff, 1.35); d.position.set(3, 6, 4); g.add(d); }
    else {
      g.add(new THREE.HemisphereLight("#fff8ef", "#d9cfc2", ac === "clay" ? 1.3 : 0.9));
      const d = new THREE.DirectionalLight(0xffffff, ac === "clay" ? 1.6 : 2.2);
      d.position.set(3, 7, 4); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); d.shadow.radius = ac === "clay" ? 8 : 2; d.shadow.bias = -0.0004;
      Object.assign(d.shadow.camera, { left: -r * 1.5, right: r * 1.5, top: r * 1.5, bottom: -r * 1.5 }); d.shadow.camera.updateProjectionMatrix();
      g.add(d);
    }
    if (base) {
      const borde = new THREE.MeshStandardMaterial({ color: C.lime, roughness: 0.9, flatShading: ac === "low-poly" });
      const cara = ac === "flat" ? new THREE.MeshToonMaterial({ color: piso, gradientMap: gradiente }) : new THREE.MeshStandardMaterial({ color: piso, roughness: 1 });
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.93, 0.16 * r, ac === "low-poly" ? 10 : 72), [borde, cara, borde]);
      m.position.y = -0.08 * r; m.receiveShadow = true; g.add(m);
    }
    return g;
  }, [ac, r, base, piso]);
  if (!esc) return null;
  for (const m of esc.mezcladores) m.mixer.setTime(t % m.clip.duration);
  return (
    <ThreeCanvas width={w} height={h} shadows={ac !== "flat"} camera={{ fov: 30, near: 0.05, far: 60 }} gl={{ preserveDrawingBuffer: true, antialias: true }} style={{ background: "transparent" }}>
      <Rig t={t} dur={dur} radio={esc.radio} alto={esc.alto} camara={camara} aspecto={w / h} />
      <primitive object={extras} />
      <primitive object={esc.g} />
    </ThreeCanvas>
  );
};

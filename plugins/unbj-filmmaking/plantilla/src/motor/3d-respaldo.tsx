// Respaldo sin el módulo 3D: mismas exportaciones que motor/3d.tsx, sin three.js.
// La escena ilustracion usa entonces íconos 3D (PNG) y el título; validar.mjs avisa.
import React from "react";
export const HAY_3D = false;
export type Acabado = "flat" | "clay" | "low-poly";
export type Camara3D = "orbita" | "fija" | "acercar";
export type Elemento = { objeto?: string; personaje?: string; pose?: string; x?: number; z?: number; giro?: number; escala?: number; sobre?: string | number; color?: string };
export type Props3D = { w: number; h: number; t: number; dur: number; acabado: Acabado; entorno?: string; elementos?: Elemento[]; personaje?: Elemento | null; camara?: Camara3D; base?: boolean };
export const Escena3D: React.FC<Props3D> = () => null;

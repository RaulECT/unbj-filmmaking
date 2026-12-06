// Audio de terceros (Mixkit) por proyecto. El plugin solo trae metadatos (audio/catalogo.json).
// Uso:
//   node audio.mjs catalogo                    → lista todo lo disponible y para qué sirve
//   node audio.mjs listar <carpeta>            → qué pide video.json → audio, con tamaños (no descarga)
//   node audio.mjs descargar <carpeta>         → SOLO con permiso explícito de la persona: baja a public/audio/
//                                                 y escribe LICENCIAS.md en el proyecto
import fs from "node:fs";
import path from "node:path";
import { PLUGIN, proyecto, leer, fallo } from "./comun.mjs";

const CAT = leer(path.join(PLUGIN, "audio", "catalogo.json"));
const [cmd, carpeta] = process.argv.slice(2);

export function pedidos(v) {
  const a = v.audio ?? {};
  const ids = new Map();
  for (const x of [...(a.efectos ?? []), ...(a.ambientes ?? [])]) if (x.id) ids.set(x.id, "efecto");
  for (const x of a.musica ?? []) if (x.id) ids.set(x.id, "musica");
  return [...ids].map(([id, tipo]) => {
    const meta = (tipo === "musica" ? CAT.musica : CAT.efectos)[id] ?? CAT.efectos[id] ?? CAT.musica[id];
    return { id, tipo: CAT.musica[id] ? "musica" : "efecto", meta };
  });
}
export const archivoLocal = (dir, id) => {
  const d = path.join(dir, "public", "audio");
  if (!fs.existsSync(d)) return null;
  const f = fs.readdirSync(d).find((x) => x.replace(/\.[^.]+$/, "") === id);
  return f ? `audio/${f}` : null;
};
const kb = (n) => (n ? `${(n / 1024 / 1024).toFixed(1)} MB` : "¿?");
async function tam(url) {
  try { const r = await fetch(url, { method: "HEAD" }); return r.ok ? Number(r.headers.get("content-length")) : 0; } catch { return 0; }
}

if (cmd === "catalogo") {
  console.log("Efectos:");
  for (const [k, x] of Object.entries(CAT.efectos)) console.log(`  ${k.padEnd(16)} ${x.uso}`);
  console.log("Música:");
  for (const [k, x] of Object.entries(CAT.musica)) console.log(`  ${k.padEnd(16)} ${x.uso}`);
} else if (cmd === "listar" || cmd === "descargar") {
  const dir = proyecto(carpeta);
  const v = leer(path.join(dir, "video.json"));
  const ps = pedidos(v);
  const malos = ps.filter((p) => !p.meta);
  if (malos.length) fallo(`No están en el catálogo: ${malos.map((p) => p.id).join(", ")} (node audio.mjs catalogo)`);
  if (!ps.length) { console.log("video.json no pide audio de terceros (audio.efectos / ambientes / musica con «id»)."); process.exit(0); }
  let total = 0;
  for (const p of ps) {
    const t = await tam(p.meta.url);
    total += t;
    const ya = archivoLocal(dir, p.id);
    console.log(`  ${p.tipo === "musica" ? "♪" : "·"} ${p.id.padEnd(16)} «${p.meta.nombre}» (Mixkit ${p.meta.mixkit}) ${kb(t)}${ya ? "  ✓ ya está" : ""}`);
  }
  console.log(`Total: ${kb(total)} desde assets.mixkit.co`);
  if (cmd === "descargar") {
    const out = path.join(dir, "public", "audio");
    fs.mkdirSync(out, { recursive: true });
    for (const p of ps) {
      if (archivoLocal(dir, p.id)) continue;
      let ok = false;
      for (const url of [p.meta.url, p.meta.alterna].filter(Boolean)) {
        const r = await fetch(url).catch(() => null);
        if (!r?.ok) continue;
        fs.writeFileSync(path.join(out, p.id + path.extname(new URL(url).pathname)), Buffer.from(await r.arrayBuffer()));
        ok = true;
        break;
      }
      console.log(`${ok ? "✅" : "❌"} ${p.id}`);
    }
    const fecha = new Date().toISOString().slice(0, 10);
    const filas = ps.map((p) => `| ${p.id} | ${p.tipo === "musica" ? "Música" : "Efecto"} | ${p.meta.mixkit} | ${p.meta.nombre} |`).join("\n");
    fs.writeFileSync(path.join(dir, "LICENCIAS.md"), `# Audio de terceros\n\nDescargado de **Mixkit** (assets.mixkit.co) el ${fecha}.\n\n- **Efectos:** ${CAT.licencias.efecto}\n- **Música:** ${CAT.licencias.musica}\n\n| Archivo | Tipo | ID Mixkit | Nombre original |\n|---|---|---|---|\n${filas}\n`);
    console.log(`✅ ${path.join(dir, "LICENCIAS.md")}`);
  }
} else if (cmd) fallo("Uso: node audio.mjs catalogo | listar <carpeta> | descargar <carpeta>");

// Registra un largo ya PROGRAMADO en YouTube Studio (subido/programado por Studio con Playwright/Chrome).
// Anota la fila en programacion-largos-subidos.csv, largos-miniatura-pendiente.csv y CALENDARIO-YOUTUBE.md.
// No mueve archivos: los largos programados siguen en salida/ hasta publicarse (ver README §9).
//
//   node plantilla/largo-programado.mjs <slug> --fecha=2027-04-24 --hora=08:00 --id=<videoId> [--mini=si|no] [--tema="..."] [--n=<n>]
//
// --mini (por defecto si) es si se le cargo miniatura propia en la subida (limite diario).
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const flag = (n, d) => (args.find((a) => a.startsWith(`--${n}=`)) || "").slice(n.length + 3) || d;
const slug = args.find((a) => !a.startsWith("--"));
const fecha = flag("fecha", "");
const hora = flag("hora", "");
const id = flag("id", "");
const mini = flag("mini", "si");
const tema = flag("tema", "Largos del dataset (4/día)");
if (!slug || !/^\d{4}-\d{2}-\d{2}$/.test(fecha) || !/^\d{2}:\d{2}$/.test(hora) || !/^[\w-]{11}$/.test(id)) {
  console.error('uso: node plantilla/largo-programado.mjs <slug> --fecha=YYYY-MM-DD --hora=HH:MM --id=<11 chars> [--mini=si|no] [--tema="..."]');
  process.exit(1);
}

// --- programacion-largos-subidos.csv (n;slug;fecha;hora;id) ---
const P = join(ROOT, "programacion-largos-subidos.csv");
const ptxt = readFileSync(P, "utf8");
const nl = ptxt.includes("\r\n") ? "\r\n" : "\n";
const pfilas = ptxt.replace(/\r/g, "").split("\n").filter(Boolean);
const phead = pfilas[0].split(";");
const ya = pfilas.slice(1).find((l) => l.split(";")[1] === slug);
if (ya) {
  const c = ya.split(";");
  if (c[4] === id) {
    console.log(`· ${slug} ya estaba registrado con el mismo ID (n ${c[0]})`);
  } else {
    console.error(`✗ ${slug} ya esta en programacion-largos-subidos.csv con otro ID: ${ya}`);
    process.exit(1);
  }
} else {
  const maxN = Math.max(0, ...pfilas.slice(1).map((l) => parseInt(l.split(";")[0], 10) || 0));
  const n = flag("n", String(maxN + 1));
  const row = [n, slug, fecha, hora, id].join(";");
  writeFileSync(P, ptxt.replace(/\s*$/, nl) + row + nl, "utf8");
  console.log(`✓ programacion-largos-subidos.csv: ${row}`);
}

// --- largos-miniatura-pendiente.csv (slug;id_largo;fecha_programada;hora;miniatura) ---
const M = join(ROOT, "largos-miniatura-pendiente.csv");
const mtxt = readFileSync(M, "utf8");
const mnl = mtxt.includes("\r\n") ? "\r\n" : "\n";
const mfilas = mtxt.replace(/\r/g, "").split("\n").filter(Boolean);
const mi = mfilas.findIndex((l) => l.startsWith(slug + ";"));
const mrow = [slug, id, fecha, hora, mini].join(";");
if (mi >= 0) {
  mfilas[mi] = mrow;
  writeFileSync(M, mfilas.join(mnl) + mnl, "utf8");
  console.log(`✓ largos-miniatura-pendiente.csv (actualizado): ${mrow}`);
} else {
  writeFileSync(M, mtxt.replace(/\s*$/, mnl) + mrow + mnl, "utf8");
  console.log(`✓ largos-miniatura-pendiente.csv: ${mrow}`);
}

// --- CALENDARIO-YOUTUBE.md (tabla al final, filas ordenadas por fecha/hora) ---
const C = join(ROOT, "CALENDARIO-YOUTUBE.md");
const ctxt = readFileSync(C, "utf8");
const cnl = ctxt.includes("\r\n") ? "\r\n" : "\n";
if (ctxt.includes(`| ${slug} | ${id} |`)) {
  console.log(`· CALENDARIO-YOUTUBE.md ya tiene ${slug} ${id}`);
} else {
  const linea = `| ${fecha} | ${hora} | ${tema} | ${slug} | ${id} | programado |`;
  writeFileSync(C, ctxt.replace(/\s*$/, cnl) + linea + cnl, "utf8");
  console.log(`✓ CALENDARIO-YOUTUBE.md: ${linea}`);
}

// --- vinculos.csv + BITACORA-VINCULOS.md (solo el largo; corto pendiente) ---
const v = spawnSync(
  "node",
  [
    join(ROOT, "plantilla", "vincular.mjs"),
    slug,
    `--largo=${id}`,
    "--largo-en-corto=pendiente",
    "--corto-en-largo=pendiente",
    `--nota=Largo programado ${fecha}`,
  ],
  { stdio: "inherit", cwd: ROOT }
);
if (v.status !== 0) console.warn("⚠ no se pudo actualizar vinculos.csv con vincular.mjs");
console.log("Recorda: node plantilla/generar-videos-youtube-para-app.py (y mover los archivos solo al publicarse).");
console.log("Y al cerrar la tanda: node plantilla/make-exercise.mjs --checklist y node plantilla/make-informacion.mjs");

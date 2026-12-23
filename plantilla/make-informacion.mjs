#!/usr/bin/env node
// Genera informacion.html (buscador visual autocontenido) a partir de CHECKLIST.md y los CSV de vínculos.
// Uso (desde la raíz VidesoEjercicios/):  node plantilla/make-informacion.mjs
// Antes conviene regenerar el checklist:  node plantilla/make-exercise.mjs --checklist
// Ver «informacion.html» en plantilla/README.md.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const rd = (f) => (fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), "utf8").replace(/^﻿/, "") : "");

// --- CSV (separador ;, campos opcionalmente entre comillas) ---
function parseCsv(text) {
  const rows = []; let row = [], f = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ";") { row.push(f); f = ""; }
    else if (c === "\n") { row.push(f.replace(/\r$/, "")); rows.push(row); row = []; f = ""; }
    else f += c;
  }
  if (f || row.length) { row.push(f.replace(/\r$/, "")); rows.push(row); }
  const [h, ...r] = rows.filter((x) => x.length > 1 || x[0]);
  return r.map((x) => Object.fromEntries(h.map((k, i) => [k, x[i] ?? ""])));
}
const csv = (f) => parseCsv(rd(f));

// --- fuentes auxiliares ---
const vinc = new Map(csv("vinculos.csv").map((r) => [r.slug, r]));
const cortos = new Map(csv("cortos-subidos.csv").map((r) => [r.slug, r]));
const prog = new Map(csv("programacion-largos-subidos.csv").map((r) => [r.slug, r]));
const pend = new Map(csv("largos-miniatura-pendiente.csv").map((r) => [r.slug, r]));
const meta = new Map(); // nombre -> {clave, grupo, zona}
for (const [f, g, z] of [["ejercicios/ejercicios.csv", "grupo_principal", "zonas"], ["ejercicios/maquinas.csv", "zona", "musculos_principales"], ["ejercicios/dataset.csv", "grupo_muscular", "zona"]])
  for (const r of csv(f)) meta.set((r.nombre || "").toLowerCase(), { clave: r.clave, grupo: r[g] || "", zona: r[z] || "" });

// --- CHECKLIST.md ---
const lines = rd("CHECKLIST.md").split("\n");
const secciones = [{ re: /^# Checklist/, nombre: "Ejercicios" }, { re: /^## 🏋️/, nombre: "Máquinas" }, { re: /^## 📚/, nombre: "Dataset" }];
let sec = null;
const out = [];
const ok = (s) => s.includes("✅");
const mdLink = (s) => { const m = s.match(/\[[^\]]*\]\(([^)]+)\)/); return m ? m[1] : ""; };
const cell = (s) => s.trim();
for (const ln of lines) {
  const s = secciones.find((x) => x.re.test(ln)); if (s) { sec = s.nombre; continue; }
  if (!ln.startsWith("| ") || /^\| (#|-)/.test(ln) || ln.startsWith("|---")) continue;
  const c = ln.split("|").slice(1, -1).map(cell);
  if (c.length === 19) {
    // fila pendiente (sin render): solo # nombre implemento, los ⬜ y la nota
    out.push({ sec, n: c[0], nombre: c[1], impl: c[2], render: false, notas: c[c.length - 1], pendiente: true });
    continue;
  }
  if (c.length !== 22) continue;
  const arch = mdLink(c[11]), yt = mdLink(c[8]);
  const base = (arch || yt).split("/").pop() || "";
  const slug = base.replace(/\.(mp4|youtube\.txt)$/, "") || (meta.get(c[1].toLowerCase()) || {}).clave || "";
  out.push({
    sec, n: c[0], nombre: c[1], impl: c[2], slug,
    ficha: ok(c[3]), voz: ok(c[4]), comp: ok(c[5]), check: ok(c[6]), render: ok(c[7]), desc: ok(c[8]), mini: ok(c[9]),
    dur: c[10] === "—" ? "" : c[10], archivo: arch, nombreEn: ok(c[12]), revisado: ok(c[13]), subido: ok(c[14]),
    tiktok: c[15].includes("✅") ? "ok" : c[15].includes("📝") ? "borrador" : c[15].includes("↻") ? "resubir" : "no",
    corto: ok(c[16]), cortoArchivo: mdLink(c[16]), cortoSubido: ok(c[17]), cortoMini: ok(c[18]), cortoVinc: ok(c[19]),
    fecha: c[20] === "—" ? "" : c[20], notas: c[21],
  });
}
// Enriquecer
for (const r of out) {
  const m = meta.get(r.nombre.toLowerCase()) || {};
  if (!r.slug && m.clave) r.slug = m.clave;
  r.grupo = m.grupo || ""; r.zona = m.zona || "";
  const v = vinc.get(r.slug) || {}, k = cortos.get(r.slug) || {}, p = prog.get(r.slug) || {}, pm = pend.get(r.slug) || {};
  r.idLargo = v.id_largo || p.id || pm.id_largo || "";
  r.idCorto = v.id_corto || ((k.url || "").match(/youtu\.be\/([\w-]+)/) || [])[1] || "";
  r.progLargo = p.fecha ? `${p.fecha} ${p.hora}` : pm.fecha_programada ? `${pm.fecha_programada} ${pm.hora}` : "";
  r.cortoFecha = k.fecha || ""; r.cortoLista = k.lista || "";
  r.largoMini = pm.miniatura ? pm.miniatura === "si" : r.idLargo ? true : false;
  const f = [];
  if (!r.pendiente) {
    if (!r.render) f.push("render"); if (!r.mini) f.push("miniatura"); if (!r.desc) f.push("descripción");
    if (!r.idLargo) f.push("largo en YouTube"); else if (pm.miniatura === "no") f.push("miniatura del largo");
    if (!r.corto) f.push("corto"); else if (!r.idCorto) f.push("corto en YouTube");
    if (r.tiktok === "no") f.push("TikTok");
  } else f.push("ficha", "render", "YouTube", "TikTok");
  r.falta = f; r.sinTodo = r.pendiente;
}

// --- Clases follow-along 16:9 y videos largos 16:9 (Clases/LISTA.md y videos-largos/LISTA.md, autogenerados) ---
function mdTable(file, primera) {
  const o = [];
  for (const ln of rd(file).split("\n")) {
    if (!ln.startsWith("| ")) continue;
    const c = ln.split("|").slice(1, -1).map((x) => x.trim());
    if (c[0] === primera || /^[-: ]+$/.test(c[0])) continue;
    o.push(c);
  }
  return o;
}
const busca16 = (carpeta, slug, ext) => [`${carpeta}/salida/${slug}${ext}`, `${carpeta}/salida/subidos/${slug}${ext}`, `${carpeta}/salida/subidos/EnYoutube/${slug}${ext}`].find((f) => fs.existsSync(path.join(ROOT, f))) || "";
const fuente16 = (carpeta, slug) => { try { return JSON.parse(rd(`${carpeta}/fichas/${slug}.json`)).fuente || {}; } catch { return {}; } };
const hrefYt = (s) => { const u = mdLink(s); return (u.match(/(?:youtu\.be\/|[?&]v=)([\w-]+)/) || [])[1] || ""; };
function fila16(sec, tipo, c, carpeta) {
  const slug = c[1].replace(/`/g, ""), fte = fuente16(carpeta, slug), link = mdLink(c[2]);
  const r = {
    sec, tipo, n: "", nombre: c[0], impl: "", slug,
    ficha: true, voz: c[4] === "✅", vozDudas: /voz:.*dudosas|voz sin control/.test(c[12] || ""), comp: false, check: c[5] === "✅",
    render: c[6] === "✅", renderStale: /desactualizado/.test(c[6]),
    desc: tipo === "largo16" ? !!busca16(carpeta, slug, ".youtube.txt") : c[8] === "✅",
    mini: c[7] === "✅", dur: c[9] === "-" ? "" : c[9], archivo: busca16(carpeta, slug, ".mp4"),
    nombreEn: true, revisado: c[10] === "✅", subido: tipo === "largo16" ? !!hrefYt(c[8]) : false,
    tiktok: "no", corto: false, cortoArchivo: "", cortoSubido: false, cortoMini: false, cortoVinc: false,
    fecha: c[11] === "-" ? "" : c[11], notas: c[12] || "",
    grupo: "", zona: fte.canal || "",
    idLargo: tipo === "largo16" ? hrefYt(c[8]) : "", idCorto: "", progLargo: "",
    cortoFecha: "", cortoLista: "", largoMini: c[7] === "✅",
    originalUrl: link, originalCanal: fte.canal || "", originalTitulo: fte.titulo || "",
    detalle: tipo === "largo16" ? `${c[3]} capítulos` : `${c[3]} ejercicios`,
  };
  const f = [];
  if (!r.voz) f.push("voz"); if (!r.check) f.push("check");
  if (r.renderStale) f.push("render desactualizado"); else if (!r.render) f.push("render");
  if (!r.mini) f.push("miniatura"); if (!r.desc) f.push("texto de YouTube");
  if (tipo === "largo16" && !r.idLargo) f.push("YouTube");
  if (!r.revisado) f.push("revisado");
  r.falta = f; r.sinTodo = false;
  return r;
}
const filasClases = mdTable("Clases/LISTA.md", "Clase").filter((c) => c.length >= 13).map((c) => fila16("Clases", "clase", c, "Clases"));
const filasLargos16 = mdTable("videos-largos/LISTA.md", "Video").filter((c) => c.length >= 13).map((c) => fila16("Videos largos", "largo16", c, "videos-largos"));
out.push(...filasClases, ...filasLargos16);

const stats = {};
for (const s of ["Ejercicios", "Máquinas", "Dataset"]) {
  const a = out.filter((r) => r.sec === s);
  stats[s] = { total: a.length, bars: [["Renderizados", a.filter((r) => r.render).length], ["Largo en YouTube", a.filter((r) => r.idLargo).length], ["Corto en YouTube", a.filter((r) => r.idCorto).length], ["En TikTok", a.filter((r) => r.tiktok === "ok" || r.tiktok === "borrador").length]] };
}
for (const [s, etiquetaRender] of [["Clases", "Renderizadas"], ["Videos largos", "Renderizados"]]) {
  const a = out.filter((r) => r.sec === s);
  const bars = [[etiquetaRender, a.filter((r) => r.render).length], ["Con voz", a.filter((r) => r.voz).length], ["Check ok", a.filter((r) => r.check).length], ["Miniatura", a.filter((r) => r.mini).length], ["Texto YouTube", a.filter((r) => r.desc).length]];
  if (s === "Videos largos") bars.push(["En YouTube", a.filter((r) => r.idLargo).length]);
  bars.push(["Revisados", a.filter((r) => r.revisado).length]);
  stats[s] = { total: a.length, bars };
}
const gen = new Date().toISOString().slice(0, 16).replace("T", " ");
const json = JSON.stringify({ gen, stats, rows: out }).replace(/</g, "\u003c");
const tpl = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "informacion.template.html"), "utf8");
fs.writeFileSync(path.join(ROOT, "informacion.html"), tpl.replace("/*__DATA__*/null", json));
console.log(`informacion.html: ${out.length} filas`, stats);

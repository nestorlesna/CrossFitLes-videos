// One command per exercise: ejercicios/<slug>.json → videos/<slug>/ → salida/<slug>.mp4 + CHECKLIST.md
//
//   node plantilla/make-exercise.mjs <slug>            crea/actualiza proyecto, voz, index.html, check y snapshots
//   node plantilla/make-exercise.mjs <slug> --render   además renderiza y copia a salida/<slug>.mp4
//   node plantilla/make-exercise.mjs --checklist       solo regenera CHECKLIST.md (+ salida/<slug>.youtube.txt)
//   node plantilla/make-exercise.mjs <slug> --miniatura  solo regenera salida/<slug>.miniatura.png (miniatura de YouTube)
//   node plantilla/make-exercise.mjs <slug> --corto     video corto sin voz (2–3 repeticiones, música + título): salida/<archivo>.corto.mp4
//   node plantilla/make-exercise.mjs <slug> --info     muestra la fila de ejercicios/ejercicios.csv, maquinas.csv o dataset.csv (datos para la ficha)
//
//   node plantilla/make-exercise.mjs --pronunciacion <palabra|slug> [--como "grafía"]  prueba de pronunciación → videos/_pronunciacion/
//
// Flags: --force-tts (regenera la voz aunque el texto no cambió) · --no-check · --no-snapshot
//        --prefijo=OC (con --render: el video sale como salida/OC_<slug>.mp4; sin prefijo, salida/<slug>.mp4)
//        --motor piper|chatterbox (motor de la voz; por defecto el de plantilla/voz.json)
//        --tomas N (tomas por oración que Whisper prueba si algo no se entiende; def. 6)
//        --no-whisper (sin control de voz: SOLO para pruebas, nunca para publicar)
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildIndex, collectShots } from "./build-index.mjs";
import { avisoDudas, duracionWav, informarDudas, verificarVoz } from "./verificar-voz.mjs";
import { comandoMezcla, comandoTTS, configMotor, creditoVoz, motorVoz, oraciones, textoVoz } from "./voz.mjs";
// Paquete de HyperFrames para npx: HF_PKG=hyperframes@0.8.171 fija una versión (si el "latest" del registro todavía no se puede bajar).
const HF = process.env.HF_PKG || "hyperframes";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");
const ENGINE = join(ROOT, ".claude", "skills", "media-use", "audio", "scripts", "audio.mjs");
const args = process.argv.slice(2);
const has = (f) => args.includes(f);
const CON_VALOR = ["--motor", "--tomas", "--pronunciacion", "--como"];
const opt = (f) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : (args.find((a) => a.startsWith(`${f}=`)) || "").slice(f.length + 1) || null; };
const slug = args.find((a, i) => !a.startsWith("--") && !CON_VALOR.includes(args[i - 1]));
// Motor de la voz de Daniela (plantilla/voz.json, voz.mjs): piper o chatterbox.
const MOTOR = motorVoz(args, slug && !has("--pronunciacion") ? join(ROOT, "videos", slug) : null);
const VOZ = configMotor(MOTOR);
// Prefijo opcional del .mp4 (lo pide el usuario según la herramienta que genera: OC_ = opencode, etc.).
const PREFIJO = (args.find((a) => a.startsWith("--prefijo=")) || "").slice(10).replace(/[^A-Za-z0-9_-]/g, "").replace(/_+$/, ""); // guion bajo interno permitido (OC_2); el final lo agrega mp4Name
const mp4Name = (s) => `${PREFIJO ? `${PREFIJO}_` : ""}${s}.mp4`;

const sh = (cmd, cwd, inherit = true) => {
  console.log(`$ ${cmd}`);
  const r = spawnSync(cmd, { cwd, shell: true, stdio: inherit ? "inherit" : "pipe", encoding: "utf8" });
  return r;
};
const statusPath = (dir) => join(dir, ".pipeline.json");
const readStatus = (dir) => (existsSync(statusPath(dir)) ? JSON.parse(readFileSync(statusPath(dir), "utf8")) : {});
const writeStatus = (dir, patch) => writeFileSync(statusPath(dir), JSON.stringify({ ...readStatus(dir), ...patch }, null, 2));
const today = () => new Date().toISOString().slice(0, 10);

// Lista maestra de ejercicios (export de la app del box): ejercicios/ejercicios.csv, ";" con comillas, UTF-8 con BOM.
// El orden de las filas es el orden en que se van a hacer los videos.
// readCsv("maquinas.csv"): lista de videos de máquinas de gimnasio (sale de maquinas_gimnasio.xlsx, una fila por video).
// readCsv("dataset.csv"): ejercicios del dataset externo que faltan (sale de plantilla/dataset-import.mjs, no editar a mano).
export function readCsv(name = "ejercicios.csv") {
  const file = join(ROOT, "ejercicios", name);
  if (!existsSync(file)) return [];
  const t = readFileSync(file, "utf8").replace(/^﻿/, "");
  const rows = [];
  let row = [], f = "", q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) {
      if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c;
    } else if (c === '"') q = true;
    else if (c === ";") { row.push(f); f = ""; }
    else if (c === "\n") { row.push(f.replace(/\r$/, "")); rows.push(row); row = []; f = ""; }
    else f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  const [head, ...data] = rows;
  return data.filter((r) => r.length > 1 && r[0]).map((r) => Object.fromEntries(head.map((k, i) => [k, (r[i] || "").trim()])));
}

// Huella de lo que se ve/escucha en el video: cambiar youtube, miniatura, notas o revisado no obliga a re-renderizar.
export function contentHash(spec) {
  const { youtube, miniatura, notas, revisado, ...rest } = spec;
  return createHash("sha1").update(JSON.stringify(rest)).digest("hex").slice(0, 12);
}

// Los videos ya publicados el profe los mueve a mano a salida/subidos/ (o subidos/ en la raíz).
// outPath busca cada archivo de salida ahí también, para no perderlo del CHECKLIST ni duplicarlo al regenerarlo.
// También cuentan sus subcarpetas (ej. salida/subidos/viejos/).
const SUBIDOS = [join(ROOT, "salida", "subidos"), join(ROOT, "subidos")];
const subidosDirs = () => SUBIDOS.filter((d) => existsSync(d)).flatMap((d) => [d,
  ...readdirSync(d, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => join(d, e.name))]);
const subidoPath = (file) => subidosDirs().map((d) => join(d, file)).find((f) => existsSync(f)) || null;
// cortos-subidos.csv (slug;fecha;url;lista): registro de los cortos publicados en YouTube.
// Estado en TikTok por slug, leído de «Registro de subidas» de SUBIR-A-TIKTOK.md (la última columna es la nota):
// ↻ re-subir (hay versión nueva) · 📝 borrador (subido a TikTok sin programar; se programa más adelante) · ⬜ en el plan, sin subir · ✅ programado/publicado.
function tiktokLog() {
  const f = join(ROOT, "SUBIR-A-TIKTOK.md");
  const o = {};
  if (!existsSync(f)) return o;
  const rank = { "↻ re-subir": 4, "📝 borrador": 3, "⬜ plan": 2, "✅": 1 };
  for (const l of readFileSync(f, "utf8").split(String.fromCharCode(10))) {
    if (!/^\| 20\d\d-/.test(l)) continue;
    const c = l.split("|").map((x) => x.trim());
    if (c.length < 10) continue;
    const nota = c[c.length - 2];
    const st = /RE-SUBIR/.test(nota) ? "↻ re-subir" : /BORRADOR/.test(nota) ? "📝 borrador" : /sin subir/.test(nota) ? "⬜ plan" : "✅";
    if (!o[c[2]] || rank[st] > rank[o[c[2]]]) o[c[2]] = st;
  }
  return o;
}
function cortosSubidosLog() {
  const f = join(ROOT, "cortos-subidos.csv");
  if (!existsSync(f)) return {};
  const o = {};
  for (const l of readFileSync(f, "utf8").replace(/\r/g, "").split("\n").slice(1)) { const c = l.split(";"); if (c[0] && c[2]) o[c[0]] = c[2]; }
  return o;
}
// miniatura propia del corto en YouTube (columna 6 de cortos-subidos.csv) y vínculo corto↔largo (vinculos.csv)
function cortoExtras(slug) {
  const leer = (n) => { const f = join(ROOT, n); return existsSync(f) ? readFileSync(f, "utf8").split(String.fromCharCode(10)).map((l) => l.trim()).filter(Boolean).slice(1).map((l) => l.split(";")) : []; };
  const mini = (leer("cortos-subidos.csv").find((c) => c[0] === slug) || [])[5] || "";
  const v = leer("vinculos.csv").find((c) => c[0] === slug);
  return { mini: mini || "si", vinc: v ? `${v[3]}|${v[4]}` : "" };
}
const outPath = (file) => subidoPath(file) || join(ROOT, "salida", file);
const rel = (f) => f.slice(ROOT.length + 1).replace(/\\/g, "/");

const APP_BLOCK = "📲 App gratis FitLesUY: seguí las rutinas y monitoreá tus sesiones, pesos y récords. Compatible con Android → https://nestorlesna.github.io/CrossFitLes/ (ahí bajás el APK y ves cómo instalarla).";
// Crédito según el motor con el que se generó la voz de ESE video (tts_provider de su audio_engine_meta.json), no el
// motor por defecto. Daniela es CC BY-SA 4.0: el crédito es obligatorio (plantilla/voz.json → "credito").
const motorDelVideo = (slug) => {
  const f = join(ROOT, "videos", slug, "audio_engine_meta.json");
  const p = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")).tts_provider : null;
  return p === "chatterbox" ? "chatterbox" : "piper";
};
const VOICE_CREDIT_EN = "🎙️ Nombre del ejercicio: voz Heart (Kokoro TTS, hexgrad/Kokoro-82M), licencia Apache 2.0.";
// salida/<slug>.youtube.txt — título, descripción y tags listos para copiar en YouTube Studio.
// conEn = el último render dice el nombre en inglés con Kokoro (.pipeline.json → renderVozEn): suma ese crédito.
function exportYoutube(spec, conEn = false) {
  const yt = spec.youtube;
  if (!yt?.descripcion) return false;
  mkdirSync(join(ROOT, "salida"), { recursive: true });
  // La voz Daniela es CC BY-SA 4.0: el crédito (según el motor de ese video) va antes de los hashtags (última línea).
  let desc = yt.descripcion;
  if (spec.voiceProvider !== "kokoro" && !desc.includes("Voz:")) {
    const lines = desc.split("\n"), tags = lines.pop();
    desc = [...lines, creditoVoz(motorDelVideo(spec.slug)), ...(conEn ? [VOICE_CREDIT_EN] : []), "", tags].join("\n");
  }
  if (!desc.includes("nestorlesna.github.io")) { // la app FitLesUY va antes del aviso de salud (o, si no hay, antes de los hashtags)
    const i = desc.indexOf("⚠️");
    desc = i >= 0 ? `${desc.slice(0, i)}${APP_BLOCK}\n\n${desc.slice(i)}` : desc.replace(/\n([^\n]*)$/, `\n${APP_BLOCK}\n\n$1`);
  }
  const txt = ["TÍTULO", yt.titulo, "", "DESCRIPCIÓN", desc, "", "TAGS", (yt.tags || []).join(", "), ""].join("\n");
  writeFileSync(outPath(`${spec.slug}.youtube.txt`), txt);
  return true;
}

function writeDocs(dir, spec) {
  const frames = spec.frames.map((f, i) => ({ ...f, id: f.id || String(i + 1).padStart(2, "0") }));
  const audience = spec.maquina ? "alumnos de gimnasio (máquinas)" : "alumnos de CrossFit";
  writeFileSync(join(dir, "BRIEF.md"), `---
workflow: faceless-explainer
flow: automation
storyboard: no
message: "Cómo ejecutar ${spec.name} paso a paso"
destination: reels
aspect: 1080x1920
language: es
audience: ${audience}
angle: how-to
---

## Intent

Video instructivo vertical del ejercicio "${spec.name}" para que un alumno sepa cómo ejecutarlo.
Descripción (verbatim): "${spec.descripcion}"

## Notes

- Generado con plantilla/make-exercise.mjs desde ejercicios/${spec.slug}.json (no editar a mano).
`);
  writeFileSync(join(dir, "STORYBOARD.md"), `---
format: 1080x1920
message: "Cómo ejecutar ${spec.name} paso a paso"
audience: ${audience}
mode: autonomous
music: plantilla/musica/bgm-base.wav
---
${frames.map((f, i) => `
## Frame ${i + 1} — ${f.badge || ""} ${f.head.join(" ")}

- status: animated
- min: ${f.min || 4}s
- voiceover: "${f.vo}"
- poses: ${(f.moves || []).filter((m) => m.to).map((m) => m.to).join(" → ") || "—"}
`).join("")}`);
  writeFileSync(join(dir, "SCRIPT.md"), `# SCRIPT — ${spec.slug}

**Voice:** Daniela (${spec.voiceProvider === "kokoro" ? "kokoro" : MOTOR}, español rioplatense)
**Voice direction:** Coach claro y motivador.

---
${frames.map((f, i) => `
## Line ${i + 1} — ${f.badge || ""} (Frame ${i + 1})

    ${f.vo}
`).join("")}`);
  return frames;
}

// Voz: Daniela, con Piper o con Chatterbox (plantilla/voz.json, voz.mjs; --motor). "voiceProvider": "kokoro" en la ficha
// vuelve al motor viejo (voces em_alex, em_santa, ef_dora).
// Nombre en inglés (desde 2026-10-21): en la portada el nombre lo dice Kokoro "Heart" en inglés y el resto, Daniela.
const EN_VOICE = "kokoro:af_heart";

// Parte el vo de la portada en { en, es }. Si el vo empieza con el nombre ("Air Squat: la sentadilla…"), el nombre se
// saca del texto de Daniela; si no, el nombre en inglés se dice antes del vo completo. "nombreEnVoz" (ficha) = cómo lo
// dice la voz inglesa ("4-6 Breathing" → "Four six breathing"); "nombreEn": false lo apaga (nombres en castellano).
function nombreEn(spec, vo) {
  if (spec.nombreEn === false || spec.voiceProvider === "kokoro") return null;
  const en = spec.nombreEnVoz || spec.name;
  if (!vo.toLowerCase().startsWith(spec.name.toLowerCase())) return { en, es: vo };
  const es = vo.slice(spec.name.length).replace(/^[\s:,.;—-]+/, "");
  return { en, es: es.charAt(0).toUpperCase() + es.slice(1) };
}

// Devuelve { ok, nueva (se generó la voz ahora), lines (para Whisper), request }.
function tts(dir, spec, frames) {
  const kokoro = spec.voiceProvider === "kokoro";
  const provider = kokoro ? "kokoro" : MOTOR;
  const hook = Math.max(0, frames.findIndex((f) => f.kind === "hook"));
  let conEn = false;
  const esperados = [];
  const request = {
    provider,
    lang: "es",
    speed: spec.voiceSpeed ?? 1.0,
    voice: spec.voice && kokoro ? spec.voice : kokoro ? "em_alex" : VOZ.voice,
    lines: frames.map((f, i) => {
      // "pronuncia" (ficha): reemplazos solo para la voz, el subtítulo queda con el texto real ("Burpee" → "Burpii").
      // Con Chatterbox se filtran los trucos de Piper y los números pasan a palabras (textoVoz en voz.mjs).
      // "voSpeed" (escena): velocidad propia de esa línea (Piper; Chatterbox no tiene control de velocidad).
      const sp = i === hook ? nombreEn(spec, f.vo) : null;
      const es = sp ? sp.es : f.vo;
      esperados.push(es);
      const text = kokoro ? textoVoz(es, spec.pronuncia, "piper") : textoVoz(es, spec.pronuncia, MOTOR);
      // Con el nombre en inglés, el voSpeed de la portada (que era para el nombre) ya no se usa.
      if (sp) { conEn = true; return { id: f.id, en: sp.en, text }; }
      return f.voSpeed ? { id: f.id, text, speed: f.voSpeed } : { id: f.id, text };
    }),
    bgm: { mode: "none" },
  };
  if (conEn) request.enVoice = EN_VOICE;
  // con Chatterbox, la semilla y las opciones son parte del pedido: si cambian, la voz se regenera
  if (MOTOR === "chatterbox" && !kokoro) request.chatterbox = { semilla: VOZ.semilla, opciones: VOZ.opciones };
  writeStatus(dir, { vozEn: conEn ? EN_VOICE : null });
  if (MOTOR === "chatterbox" && (spec.voiceSpeed ?? 1) !== 1) console.log(`  ⚠ voiceSpeed ${spec.voiceSpeed}: Chatterbox no tiene control de velocidad, se ignora`);
  // para Whisper: la portada con nombre en inglés se controla en <id>.es.wav (solo lo que dice Daniela)
  const ignorar = [spec.name, spec.nombreEnVoz].filter(Boolean).join(" ").split(/[\s:,.;()&+/-]+/).filter(Boolean);
  const lines = request.lines.map((l, i) => ({
    id: l.en ? `${l.id}.es` : l.id,
    text: l.text,
    esperado: esperados[i].replace(/\*\*/g, ""),
    partes: oraciones(esperados[i]).map((o) => ({ text: kokoro ? o : textoVoz(o, spec.pronuncia, MOTOR), esperado: o })),
    ignorar,
    ...(l.speed ? { speed: l.speed } : {}),
  }));
  const reqPath = join(dir, "audio_request.json");
  const prev = existsSync(reqPath) ? readFileSync(reqPath, "utf8") : "";
  const next = JSON.stringify(request, null, 2);
  const metaOk = existsSync(join(dir, "audio_engine_meta.json"));
  // los videos hechos antes del control con Whisper no tienen <id>.es.wav: se reutilizan tal cual
  if (prev === next && metaOk && !has("--force-tts")) {
    console.log("· voz: sin cambios, se reutiliza");
    return { ok: true, nueva: false, lines, request };
  }
  writeFileSync(reqPath, next);
  const r = kokoro
    ? sh(`node "${ENGINE}" --request ./audio_request.json --hyperframes . --out ./audio_engine_meta.json --only tts`, dir)
    : sh(comandoTTS(MOTOR), dir);
  if (r.status !== 0) return { ok: false };
  if (!kokoro && !conEn) return { ok: true, nueva: true, lines, request };
  // portada: nombre en inglés (Kokoro) + castellano. Se vuelve a hacer después de Whisper si rehízo la portada.
  return { ok: !conEn || kokoro || sh(comandoMezcla(), dir).status === 0, nueva: true, lines, request };
}

// Whisper escucha cada línea nueva o cambiada; si una palabra no se entiende rehace sus oraciones (hasta --tomas N).
// Corre si la voz se generó ahora o si el video ya está bajo control (tiene verificacion-voz.json); los videos viejos con la
// voz reutilizada no se tocan. Devuelve las dudosas (o null si no corrió).
function controlarVoz(dir, spec, t) {
  if (spec.voiceProvider === "kokoro") return null;
  if (!t.nueva && !existsSync(join(dir, "verificacion-voz.json"))) return null;
  if (t.lines.some((l) => l.id.endsWith(".es") && !existsSync(join(dir, "assets", "voice", `${l.id}.wav`)))) return null;
  console.log(`· whisper: controlando ${t.lines.length} líneas (solo escucha las nuevas o cambiadas)`);
  const res = verificarVoz(dir, { lines: t.lines, voz: VOZ, speed: spec.voiceSpeed ?? 1.0, tomas: Number(opt("--tomas") || 6) });
  // si Whisper rehízo la portada, se vuelve a pegar el nombre en inglés
  if (t.request.enVoice && sh(comandoMezcla(), dir).status !== 0) throw new Error("falló la mezcla del nombre en inglés");
  // duraciones reales de los wav (las tomas nuevas duran distinto)
  const metaPath = join(dir, "audio_engine_meta.json");
  const meta = JSON.parse(readFileSync(metaPath, "utf8"));
  meta.voices.forEach((v) => (v.duration_s = duracionWav(join(dir, v.path))));
  meta.total_duration_s = +meta.voices.reduce((s, v) => s + v.duration_s, 0).toFixed(3);
  writeFileSync(metaPath, JSON.stringify(meta, null, 2));
  return informarDudas(dir, t.lines, res);
}

// Prueba de pronunciación: la frase con la palabra tal cual y con el ajuste, una después de la otra, con el motor elegido
// → videos/_pronunciacion/<palabra>.wav y todas.wav (para escuchar y decidir).
//   --pronunciacion <palabra> [--como "grafía"]   una palabra (grafía: --como, pronunciacion-chatterbox.json o ninguna)
//   --pronunciacion <slug>                         todas las entradas de "pronuncia" de esa ficha
function pronunciacion() {
  const w0 = opt("--pronunciacion");
  if (!w0) throw new Error('uso: --pronunciacion <palabra|slug> [--como "grafía"] [--motor chatterbox]');
  const dir = join(ROOT, "videos", "_pronunciacion");
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const fichaPath = join(ROOT, "ejercicios", `${w0}.json`);
  const mapa = existsSync(fichaPath) ? JSON.parse(readFileSync(fichaPath, "utf8")).pronuncia || {} : opt("--como") ? { [w0]: opt("--como") } : {};
  const words = existsSync(fichaPath) ? Object.keys(mapa).filter((k) => !k.startsWith("_")) : [w0];
  const lines = words.flatMap((w, i) => [
    { id: `${String(i).padStart(2, "0")}a`, text: textoVoz(`Tal cual: hoy hablamos de ${w}.`, {}, MOTOR) },
    // "ajustada" es lo que de verdad lee el motor (con Chatterbox: sin los trucos de Piper y con pronunciacion-chatterbox.json)
    { id: `${String(i).padStart(2, "0")}b`, text: `Ajustada: hoy hablamos de ${textoVoz(w, mapa, MOTOR)}.` },
  ]);
  writeFileSync(join(dir, "req.json"), JSON.stringify({ voice: VOZ.voice, speed: 1.0, lines }, null, 2));
  if (sh(comandoTTS(MOTOR, "req.json", "meta.json"), dir).status !== 0) throw new Error(`${MOTOR} falló`);
  const list = [];
  words.forEach((w, i) => {
    const n = String(i).padStart(2, "0"), out = `${w.replace(/[^\p{L}\p{N}]+/gu, "_")}.wav`;
    spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-i", `assets/voice/${n}a.wav`, "-i", `assets/voice/${n}b.wav`, "-filter_complex", "[0][1]concat=n=2:v=0:a=1", out], { cwd: dir });
    list.push(`file '${out}'`);
    console.log(`  ${w} → «${lines[i * 2 + 1].text}» · videos/_pronunciacion/${out}`);
  });
  writeFileSync(join(dir, "lista.txt"), list.join("\n") + "\n");
  spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", "lista.txt", "todas.wav"], { cwd: dir });
  console.log(`✓ ${words.length} pruebas con ${MOTOR}: videos/_pronunciacion/todas.wav — escucharlas antes de usarlas en un video`);
}

// Miniatura de YouTube: la portada del video quieta, con el personaje en la pose de spec.miniatura.
function miniatura(dir, slug) {
  const t = buildIndex(dir, { thumb: true });
  const shots = join(t.dir, "snapshots");
  rmSync(shots, { recursive: true, force: true });
  const r = sh(`npx --prefer-offline ${HF} snapshot . --at ${t.at} --no-end --describe false`, t.dir);
  collectShots(t.dir);
  const png = existsSync(shots) && readdirSync(shots).find((f) => f.endsWith(".png"));
  if (r.status !== 0 || !png) return false;
  mkdirSync(join(ROOT, "salida"), { recursive: true });
  copyFileSync(join(shots, png), outPath(`${slug}.miniatura.png`));
  console.log(`✓ salida/${slug}.miniatura.png (pose ${t.pose})`);
  return true;
}

// Duraciones ya medidas (clave = archivo + tamaño + fecha): el checklist mide ~750 mp4 y sin esto tardaba ~2 min por video.
const DUR_CACHE = join(ROOT, "videos", "_logs", "duraciones.json");
let durs = null, dursNuevas = false;
function mp4Duration(file) {
  if (!durs) { try { durs = JSON.parse(readFileSync(DUR_CACHE, "utf8")); } catch { durs = {}; } }
  const st = statSync(file), clave = `${file.slice(ROOT.length + 1)}|${st.size}|${Math.round(st.mtimeMs)}`;
  if (durs[clave] != null) return durs[clave];
  const r = spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file], { encoding: "utf8" });
  if (r.status !== 0) return null;
  dursNuevas = true;
  return (durs[clave] = Number(r.stdout.trim()));
}
function guardarDuraciones() {
  if (!dursNuevas) return;
  const tmp = `${DUR_CACHE}.${process.pid}`;
  try { mkdirSync(dirname(DUR_CACHE), { recursive: true }); writeFileSync(tmp, JSON.stringify(durs)); renameSync(tmp, DUR_CACHE); } catch { rmSync(tmp, { force: true }); }
}

// 🎧 en Notas: la voz tiene líneas que Whisper no entendió (videos/<slug>/voz-dudosas.txt) o se generó sin control.
const vozNota = (st) => (st.vozDudas === "sin-whisper" ? "🎧 voz sin control de Whisper · " : st.vozDudas > 0 ? `🎧 voz: ${st.vozDudas} dudosa${st.vozDudas > 1 ? "s" : ""} (voz-dudosas.txt) · ` : "");
export function checklist() {
  const csv = readCsv();
  const specs = Object.fromEntries(
    readdirSync(join(ROOT, "ejercicios")).filter((f) => f.endsWith(".json")).map((f) => {
      const spec = JSON.parse(readFileSync(join(ROOT, "ejercicios", f), "utf8"));
      return [spec.slug, { spec, file: join(ROOT, "ejercicios", f) }];
    }),
  );
  // Máquinas de gimnasio: lista aparte (ejercicios/maquinas.csv), tabla aparte y numeración M1, M2…
  const maq = readCsv("maquinas.csv");
  const runtime = readFileSync(join(HERE, "runtime.js"), "utf8");
  const dibujada = (prop) => runtime.includes(`pr.type === "${prop}"`);
  // Dataset externo (ejercicios/dataset.csv): tercera tabla, numeración D1, D2… Sus props van separados por " + ".
  const ds = readCsv("dataset.csv");
  const faltanProps = (props) => props.split(" + ").filter((p) => p && !dibujada(p));
  // Primero las fichas que no están en ninguna lista (p. ej. squat-to-stand), después la lista en su orden.
  const inCsv = new Set([...csv, ...maq, ...ds].map((r) => r.clave));
  const items = [
    ...Object.keys(specs).filter((k) => !inCsv.has(k)).sort().map((k) => ({ slug: k, n: "—" })),
    ...csv.map((r, i) => ({ slug: r.clave, n: String(i + 1), row: r })),
  ];
  const ok = (b) => (b ? "✅" : "⬜");
  let done = 0, fichas = 0, yts = 0, subidos = 0, cortos = 0, next = null;
  const conEn = [], sinEn = []; // videos en salida/ (no subidos) ya re-renderizados / pendientes con el nombre en inglés
  const TT = tiktokLog();
  const fila = ({ slug, n, row }) => {
    const s = specs[slug];
    const st = readStatus(join(ROOT, "videos", slug));
    // archivo = nombre con prefijo del último render (--prefijo). Si ese archivo ya no existe (se subió como <slug>.mp4 sin prefijo), usar el que exista.
    const mp4Pipe = st.archivo || `${slug}.mp4`;
    // y, si el pipeline no tiene datos del render, cualquier <PREFIJO>_<slug>.mp4 de salida/ (el más nuevo).
    const prefijados = readdirSync(join(ROOT, "salida")).filter((f) => f.endsWith(`_${slug}.mp4`) && /^(?:[A-Za-z0-9]+_)+/.test(f.slice(0, f.length - slug.length - 4)))
      .sort((a, b) => statSync(join(ROOT, "salida", b)).mtimeMs - statSync(join(ROOT, "salida", a)).mtimeMs);
    const mp4 = [mp4Pipe, `${slug}.mp4`, ...prefijados].find((f) => existsSync(outPath(f))) || mp4Pipe;
    // Subido = está en salida/subidos/ con su nombre o sin prefijo (un OC_ que se subió como <slug>.mp4).
    const out = outPath(mp4), subido = !!(subidoPath(mp4) || subidoPath(`${slug}.mp4`));
    const rendered = existsSync(out);
    const name = s?.spec.name || row?.nombre || slug;
    // Máquina: 🏋️ + nombre en castellano + prop de runtime.js (y si todavía hay que dibujarla).
    const impl = row?.prop
      ? `🏋️ ${row.nombre_es} · \`${row.prop}\`${dibujada(row.prop) ? "" : " (falta dibujar)"}`
      : row?.props != null
        ? `${row.implemento}${row.props ? ` · \`${row.props}\`` : ""}${faltanProps(row.props).length ? ` (falta dibujar ${faltanProps(row.props).join(", ")})` : ""}`
        : row?.implemento || (s ? "Ninguno" : "");
    if (!s) {
      next ??= `${n} · ${name}`;
      const faltan = row?.prop || row?.props != null ? [] : [!row?.descripcion && "descripción", !row?.tecnica_coach && "técnica"].filter(Boolean);
      const nota = faltan.length ? `falta ${faltan.join(" y ")} en el CSV`
        : row?.prop ? `Lote ${row.lote} · Nivel ${row.nivel} · ${row.dosis}`
        : row?.props != null ? `Lote ${row.lote.split(" · ")[0]} · ${row.formato === "maquina" ? "formato máquina" : "formato corto"}${row.similar_a ? ` · parecido a ${row.similar_a}` : ""}` : "";
      return `| ${n} | ${name} | ${impl} | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | — | — | — | ⬜ | ⬜ | ⬜ | ⬜ | — | ${nota} |`;
    }
    fichas++;
    const { spec, file } = s;
    const stale = rendered && (st.renderHash ? st.renderHash !== contentHash(spec) : statSync(file).mtimeMs > statSync(out).mtimeMs);
    const yt = exportYoutube(spec, !!st.renderVozEn);
    if (rendered) done++;
    if (subido) subidos++;
    if (yt) yts++;
    const dur = rendered ? `${mp4Duration(out)?.toFixed(1)} s` : "—";
    // Nombre EN: ✅ el render dice el nombre en inglés · ⬜ falta re-renderizar · — no aplica (subido, sin render, nombreEn false)
    let en = "—";
    if (rendered && st.renderVozEn) { en = "✅"; if (!subido) conEn.push(slug); }
    else if (rendered && !subido && spec.nombreEn !== false) { en = "⬜"; sinEn.push(`${slug}${mp4 !== `${slug}.mp4` ? ` (${mp4})` : ""}`); }
    // Corto (--corto): video sin voz de 2–3 repeticiones; st.corto = nombre del archivo (<archivo>.corto.mp4).
    const cOut = st.corto ? outPath(st.corto) : null;
    const cortoYt = cortosSubidosLog()[slug]; // subido = el corto está en salida/subidos/ (EnYoutube); el link sale de cortos-subidos.csv
    const cortoSubido = st.corto && subidoPath(st.corto) ? (cortoYt ? `[✅](${cortoYt})` : "✅") : "⬜";
    const cx = cortoExtras(slug);
    const cortoMini = !cortoYt ? "—" : cx.mini === "no" ? "⬜" : "✅";
    const cortoVinc = !cortoYt ? "—" : cx.vinc === "si|si" ? "✅" : cx.vinc ? "⚠️ parcial" : "⬜";
    let corto = "⬜";
    if (cOut && existsSync(cOut)) {
      cortos++;
      corto = st.cortoHash === contentHash(spec) ? `[✅ ${mp4Duration(cOut)?.toFixed(1)} s](${rel(cOut)})` : "⚠️ desactualizado";
    }
    return `| ${n} | ${name} | ${impl} | ✅ | ${ok(st.voz)} | ${ok(st.composicion)} | ${st.check == null ? "⬜" : st.check ? "✅" : "❌"} | ${rendered ? (stale ? "⚠️ desactualizado" : "✅") : "⬜"} | ${yt ? `[✅](${rel(outPath(`${slug}.youtube.txt`))})` : "⬜"} | ${existsSync(outPath(`${slug}.miniatura.png`)) ? `[✅](${rel(outPath(`${slug}.miniatura.png`))})` : "⬜"} | ${dur} | ${rendered ? `[${mp4}](${rel(out)})` : "—"} | ${en} | ${ok(spec.revisado)} | ${ok(subido)} | ${TT[slug] || "⬜"} | ${corto} | ${cortoSubido} | ${cortoMini} | ${cortoVinc} | ${st.renderizado || "—"} | ${vozNota(st)}${spec.notas || ""} |`;
  };
  const rows = items.map(fila);
  const cf = { done, fichas, yts, subidos, cortos, next, total: items.length };
  done = fichas = yts = subidos = cortos = 0; next = null;
  const rowsMaq = maq.map((r, i) => fila({ slug: r.clave, n: `M${i + 1}`, row: r }));
  const mq = { done, fichas, yts, subidos, cortos, next, total: maq.length };
  done = fichas = yts = subidos = cortos = 0; next = null;
  const rowsDs = ds.map((r, i) => fila({ slug: r.clave, n: `D${i + 1}`, row: r }));
  const dc = { done, fichas, yts, subidos, cortos, next, total: ds.length };
  const head = `| # | Ejercicio | Implemento | Ficha | Voz | Composición | Check | Render | YouTube | Miniatura | Duración | Archivo | Nombre EN | Revisado | Subido | TikTok | Corto | Corto subido | Corto miniatura | Corto vinculado | Fecha render | Notas |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|`;
  const resumen = (c) => `**Renderizados:** ${c.done} / ${c.total} · **Fichas:** ${c.fichas} · **Descripción YouTube:** ${c.yts} · **Subidos:** ${c.subidos} · **Cortos:** ${c.cortos}${c.next ? ` · **Próximo:** ${c.next}` : ""}`;
  const faltaDibujar = [...new Set(maq.filter((r) => !dibujada(r.prop)).map((r) => r.prop))];
  const tablaMaq = maq.length
    ? `\n## 🏋️ Máquinas de gimnasio\n
Videos de máquinas (no CrossFit): se hacen con \`GENERAR_VIDEOS_MAQUINAS.md\`. La lista y su orden salen de
\`ejercicios/maquinas.csv\` (armada desde \`maquinas_gimnasio.xlsx\`, un video por ejercicio). Duran 90–150 s.
La columna Implemento dice la máquina y el prop de \`plantilla/runtime.js\` que la dibuja.\n
${resumen(mq)}${faltaDibujar.length ? ` · **Máquinas sin dibujar:** ${faltaDibujar.length}` : ""}\n
${head}
${rowsMaq.join("\n")}\n`
    : "";
  const propsDs = [...new Set(ds.flatMap((r) => faltanProps(r.props)))];
  const tablaDs = ds.length
    ? `\n## 📚 Dataset de ejercicios (pendientes)\n
Ejercicios del dataset externo (exercises-dataset, 1324 ejercicios) que no están en las tablas de arriba. Se hacen con
\`GENERAR_VIDEOS_DATASET.md\`. La lista y su orden salen de \`ejercicios/dataset.csv\` (la arma
\`node plantilla/dataset-import.mjs\`; los que ya tenemos con otro nombre van en \`ejercicios/dataset-equivalencias.csv\`).
Notas: lote, formato (máquina 90–150 s · corto 40–52 s) y el ejercicio nuestro más parecido (pista, no equivalencia).\n
${resumen(dc)}${propsDs.length ? ` · **Props sin dibujar:** ${propsDs.length} (${propsDs.join(", ")})` : ""}\n
${head}
${rowsDs.join("\n")}
`
    : "";
  // Plan de re-render con el nombre en inglés: lotes de 10 en el orden de la tabla (plantilla/revoz-en.mjs toma el primero).
  const lotes = [];
  for (let i = 0; i < sinEn.length; i += 10) lotes.push(sinEn.slice(i, i + 10));
  const plan = sinEn.length
    ? `\n## Plan: nombre en inglés en los videos ya renderizados\n
Los videos de \`salida/\` (no los subidos) se re-renderizan para que el nombre lo diga la voz en inglés.
Hechos: **${conEn.length}** · Pendientes: **${sinEn.length}** en ${lotes.length} lotes. Próximo lote: \`node plantilla/revoz-en.mjs --lotes=1\`.
El archivo conserva su nombre (los \`OC_\` siguen siendo \`OC_\`).\n
${lotes.map((l, i) => `- **Lote ${i + 1}:** ${l.join(", ")}`).join("\n")}\n`
    : "";
  const md = `# Checklist de videos de ejercicios

Generado automáticamente por \`node plantilla/make-exercise.mjs --checklist\` (no editar a mano).
La lista y su orden salen de \`ejercicios/ejercicios.csv\`; el estado, de \`ejercicios/<clave>.json\`,
\`videos/<clave>/.pipeline.json\` y \`salida/\`. Para aprobar un video: \`"revisado": true\` en su JSON; las notas salen de \`"notas"\`.
Subido = el .mp4 está en \`salida/subidos/\` (se mueve a mano después de publicarlo en YouTube).

${resumen(cf)}

${head}
${rows.join("\n")}

Leyenda: ✅ listo · ⬜ pendiente · ❌ falló · ⚠️ lo que se ve/escucha en la ficha cambió después del último render (volver a renderizar).
Corto: ✅ existe el video corto sin voz (\`<archivo>.corto.mp4\`, ver \`GENERAR_VIDEOS_CORTOS.md\`; con su duración) · ⬜ falta · ⚠️ la ficha cambió después.
TikTok: ✅ programado/publicado · 📝 borrador (subido a TikTok sin programar, para acelerar; se programa más adelante) · ↻ hay versión nueva para re-subir · ⬜ sin subir (dato de \`SUBIR-A-TIKTOK.md\`, «Registro de subidas»).
Corto subido: ✅ el \`.corto.mp4\` está en \`salida/subidos/\` (se mueve a mano después de publicarlo en YouTube) · ⬜ todavía no.
Nombre EN: ✅ el nombre lo dice la voz en inglés · ⬜ falta re-renderizar · — no aplica (subido a YouTube, sin render o nombre en castellano).
Implemento distinto de "Ninguno": el personaje todavía no lo tiene; hay que agregarlo a \`plantilla/runtime.js\` antes de hacer ese video.
🏋️ = ejercicio de máquina de gimnasio (tabla aparte, al final).
${plan}${tablaMaq}${tablaDs}`;
  writeFileSync(join(ROOT, "CHECKLIST.md"), md);
  console.log(`✓ CHECKLIST.md (${cf.done}/${cf.total} renderizados, ${cf.fichas} fichas, ${cf.yts} con descripción YouTube · máquinas ${mq.done}/${mq.total} · dataset ${dc.done}/${dc.total})`);
  guardarDuraciones();
}

// Video corto sin voz: la portada (título + tags) con 2–3 repeticiones del ejercicio y la música de siempre.
// Sale como salida/<archivo del video largo sin .mp4>.corto.mp4 (siempre sin prefijo: salida/<slug>.corto.mp4).
function cortoVideo() {
  const specPath = join(ROOT, "ejercicios", `${slug}.json`);
  if (!existsSync(specPath)) throw new Error(`no existe ${specPath}`);
  const spec = JSON.parse(readFileSync(specPath, "utf8"));
  const dir = join(ROOT, "videos", slug);
  if (!existsSync(join(dir, "hyperframes.json"))) {
    const r = sh(`npx --prefer-offline ${HF} init "videos/${slug}" --non-interactive --example=blank --skill=faceless-explainer`, ROOT);
    if (r.status !== 0) throw new Error("hyperframes init falló");
  }
  copyFileSync(specPath, join(dir, "exercise.json"));
  copyFileSync(join(HERE, "frame.md"), join(dir, "frame.md"));
  const b = buildIndex(dir, { corto: true });
  console.log(`✓ corto/index.html — ${b.reps} repeticiones, ${b.total}s, música ${b.music ? "sí" : "no"}`);
  if (has("--check")) sh(`npx --prefer-offline ${HF} check`, b.dir);
  const r = sh(`npx --prefer-offline ${HF} render --skill=faceless-explainer --quality high --output renders/corto.mp4`, b.dir);
  if (r.status !== 0) throw new Error("render del corto falló");
  const base = slug; // el corto NUNCA lleva prefijo (OC_, OC_2_…)
  const file = `${base}.corto.mp4`;
  mkdirSync(join(ROOT, "salida"), { recursive: true });
  copyFileSync(join(b.dir, "renders", "corto.mp4"), join(ROOT, "salida", file));
  writeStatus(dir, { corto: file, cortoHash: contentHash(spec), cortoFecha: today(), cortoReps: b.reps, cortoDuracion: b.total });
  console.log(`✓ salida/${file}`);
  if (!has("--sin-checklist")) checklist(); // en tanda: --sin-checklist y al final un solo --checklist
}

function main() {
  if (has("--checklist") && !slug) return checklist();
  if (has("--info")) {
    const row = [...readCsv(), ...readCsv("maquinas.csv"), ...readCsv("dataset.csv")].find((r) => r.clave === slug);
    if (!row) throw new Error(`${slug} no está en ejercicios/ejercicios.csv, maquinas.csv ni dataset.csv`);
    return console.log(JSON.stringify(row, null, 2));
  }
  if (has("--miniatura")) {
    const specPath = join(ROOT, "ejercicios", `${slug}.json`);
    copyFileSync(specPath, join(ROOT, "videos", slug, "exercise.json"));
    writeStatus(join(ROOT, "videos", slug), { miniatura: miniatura(join(ROOT, "videos", slug), slug) });
    return checklist();
  }
  if (has("--corto")) return cortoVideo();
  if (args.some((a) => a.startsWith("--pronunciacion"))) return pronunciacion();
  if (!slug) {
    console.error("uso: node plantilla/make-exercise.mjs <slug> [--render] | --checklist");
    process.exit(1);
  }
  const specPath = join(ROOT, "ejercicios", `${slug}.json`);
  if (!existsSync(specPath)) throw new Error(`no existe ${specPath}`);
  const spec = JSON.parse(readFileSync(specPath, "utf8"));
  const dir = join(ROOT, "videos", slug);

  if (!existsSync(join(dir, "hyperframes.json"))) {
    const r = sh(`npx --prefer-offline ${HF} init "videos/${slug}" --non-interactive --example=blank --skill=faceless-explainer`, ROOT);
    if (r.status !== 0) throw new Error("hyperframes init falló");
  }
  copyFileSync(specPath, join(dir, "exercise.json"));
  copyFileSync(join(HERE, "frame.md"), join(dir, "frame.md"));
  const frames = writeDocs(dir, spec);

  const t = tts(dir, spec, frames);
  writeStatus(dir, { voz: t.ok });
  if (!t.ok) throw new Error("la generación de voz falló");
  const dudas = has("--no-whisper") ? null : controlarVoz(dir, spec, t);
  const meta = JSON.parse(readFileSync(join(dir, "audio_engine_meta.json"), "utf8"));
  if (dudas) writeStatus(dir, { vozMotor: meta.tts_provider, vozDudas: dudas.length });
  else if (t.nueva) writeStatus(dir, { vozMotor: meta.tts_provider, vozDudas: has("--no-whisper") ? "sin-whisper" : null });
  const aviso = dudas || has("--no-whisper") && t.nueva ? avisoDudas(dudas, t.lines.length, `videos/${slug}/voz-dudosas.txt`) : null;

  const b = buildIndex(dir);
  console.log(`✓ index.html — ${b.frames.length} escenas, ${b.total}s, voces ${b.voices}, música ${b.music ? "sí" : "no"}`);
  b.warnings.forEach((w) => console.log(`  ⚠ ${w}`));
  // Chatterbox habla ~15 % más lento que Piper: avisar si el video pasa la duración de su formato
  const maxDur = spec.maquina ? 150 : 52;
  if (b.total > maxDur) console.log(`  ⚠ duración ${b.total}s: pasa el máximo de ${maxDur}s de su formato (${spec.maquina ? "máquina 90–150 s" : "40–52 s"}); acortar los vo`);
  writeStatus(dir, { composicion: true, duracion: b.total });

  if (!has("--no-check")) {
    const r = sh(`npx --prefer-offline ${HF} check`, dir);
    writeStatus(dir, { check: r.status === 0 });
  }
  if (!has("--no-snapshot")) {
    const mids = b.frames.map((f) => (f.start + f.dur * 0.7).toFixed(2)).join(",");
    sh(`npx --prefer-offline ${HF} snapshot --at ${mids}`, dir);
    collectShots(dir);
    console.log(`· contact sheet: videos/${slug}/snapshots/contact-sheet.jpg`);
  }
  writeStatus(dir, { miniatura: miniatura(dir, slug) });
  if (has("--render")) {
    const r = sh(`npx --prefer-offline ${HF} render --skill=faceless-explainer --quality high --output renders/video.mp4`, dir);
    if (r.status !== 0) throw new Error("render falló");
    mkdirSync(join(ROOT, "salida"), { recursive: true });
    copyFileSync(join(dir, "renders", "video.mp4"), join(ROOT, "salida", mp4Name(slug)));
    writeStatus(dir, { renderizado: today(), renderHash: contentHash(spec), archivo: mp4Name(slug), renderVozEn: readStatus(dir).vozEn || null });
    console.log(`✓ salida/${mp4Name(slug)}`);
  }
  if (!has("--sin-checklist")) checklist();
  if (aviso) console.log(`\n${aviso}`);
}

main();

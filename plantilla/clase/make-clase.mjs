// Clases «seguí la clase» (follow-along) 16:9: Clases/fichas/<slug>.json → Clases/salida/
//
//   node plantilla/clase/make-clase.mjs <slug>              voz + miniaturas del próximo + index.html + audio + check + hojas + miniatura + youtube.txt
//   node plantilla/clase/make-clase.mjs <slug> --render     además renderiza → Clases/salida/<slug>.mp4
//   node plantilla/clase/make-clase.mjs <slug> --poses [A,B] laboratorio de poses (una celda por pose, sin voz)
//   node plantilla/clase/make-clase.mjs <slug> --miniatura  solo la miniatura de YouTube (1280×720)
//   node plantilla/clase/make-clase.mjs <slug> --youtube    solo el .youtube.txt
//   node plantilla/clase/make-clase.mjs --lista             regenera Clases/LISTA.md
//
// Flags: --force-tts · --no-check · --no-snapshot · --tomas N · --no-whisper (solo pruebas, nunca para publicar)
// Voz: el nombre en inglés lo dice Kokoro (af_heart) y el castellano Daniela con el motor de plantilla/voz.json
// (Chatterbox). Whisper controla las líneas en castellano. Procedimiento completo: GENERAR_CLASES.md.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { collectShots } from "../build-index.mjs";
import { buildClase, fmt, timeline } from "./build-clase.mjs";
import { avisoDudas, duracionWav, informarDudas, verificarVoz } from "../verificar-voz.mjs";
import { comandoTTS, configMotor, creditoVoz, motorVoz, oraciones, textoVoz } from "../voz.mjs";

const HF = process.env.HF_PKG || "hyperframes@0.8.186";
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..", "..");
const BASE = join(ROOT, "Clases");
const SALIDA = join(BASE, "salida");
const args = process.argv.slice(2);
const has = (f) => args.includes(f);
const CON_VALOR = ["--tomas", "--poses", "--motor"];
const opt = (f) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : null; };
const slug = args.find((a, i) => !a.startsWith("--") && !CON_VALOR.includes(args[i - 1]));
const MOTOR = motorVoz(args, slug ? join(BASE, "proyectos", slug) : null);
const VOZ = configMotor(MOTOR);
const EN_VOICE = "kokoro:af_heart";
const VOICE_CREDIT_EN = "🎙️ Nombres de los ejercicios en inglés: voz Heart (Kokoro TTS, hexgrad/Kokoro-82M), licencia Apache 2.0.";
const MUSIC_CREDIT = "🎵 Música ambiente y sonidos: generados por FitLesUY para esta clase (sin derechos de terceros).";

const sh = (cmd, cwd) => { console.log(`$ ${cmd}`); return spawnSync(cmd, { cwd, shell: true, stdio: "inherit", encoding: "utf8" }); };
const statusPath = (dir) => join(dir, ".pipeline.json");
const readStatus = (dir) => (existsSync(statusPath(dir)) ? JSON.parse(readFileSync(statusPath(dir), "utf8")) : {});
const writeStatus = (dir, patch) => writeFileSync(statusPath(dir), JSON.stringify({ ...readStatus(dir), ...patch }, null, 2));
const today = () => new Date().toISOString().slice(0, 10);
const readSpec = (s) => JSON.parse(readFileSync(join(BASE, "fichas", `${s}.json`), "utf8"));
const hash = (s) => createHash("sha1").update(s).digest("hex").slice(0, 14);
export function contentHash(spec) {
  const { youtube, miniatura, notas, revisado, fuente, ...rest } = spec;
  return createHash("sha1").update(JSON.stringify(rest)).digest("hex").slice(0, 12);
}

// Proyecto HyperFrames: copia la configuración de un largo ya renderizado (misma versión de hyperframes).
function initProject(dir, name) {
  mkdirSync(dir, { recursive: true });
  const ref = join(ROOT, "videos-largos", "proyectos", "flexibilidad-cuerpo-completo");
  for (const f of ["hyperframes.json", "meta.json", "package.json"]) {
    if (existsSync(join(dir, f))) continue;
    let s = readFileSync(join(ref, f), "utf8").replace(/flexibilidad-cuerpo-completo/g, name);
    if (f === "meta.json") s = s.replace(/"createdAt": "[^"]*"/, `"createdAt": "${new Date().toISOString()}"`);
    writeFileSync(join(dir, f), s);
  }
}

// Personaje 3D (ficha con "personaje3d"): motor, posturas de la clase y modelo dentro del proyecto.
// El modelo (plantilla/clase/3d/personaje.glb, ~20 MB) sale de los FBX de Mixamo: plantilla/clase/3d/tools/convert.mjs.
function setup3d(dir, spec) {
  if (!spec.personaje3d) return;
  const S3 = join(HERE, "3d"), D3 = join(dir, "3d");
  mkdirSync(join(dir, "assets"), { recursive: true });
  cpSync(join(S3, "lib"), join(D3, "lib"), { recursive: true });
  for (const f of ["rig3d.js", "clase3d.js"]) copyFileSync(join(S3, f), join(D3, f));
  copyFileSync(join(BASE, "fichas", spec.personaje3d), join(D3, "poses.js"));
  const glb = join(dir, "assets", "personaje.glb");
  if (!existsSync(glb) || statSync(glb).size !== statSync(join(S3, "personaje.glb")).size) copyFileSync(join(S3, "personaje.glb"), glb);
}

// ── Voz ──────────────────────────────────────────────────────────────────────────────────────────────────────────
// Por ejercicio: <id>-en (Kokoro, inglés) y <id>-es (Daniela). Caché por línea: assets/voice/<hash>.wav.
function tts(dir, spec) {
  const { ejercicios } = timeline(spec);
  const voice = join(dir, "assets", "voice");
  mkdirSync(voice, { recursive: true });
  const extra = MOTOR === "chatterbox" ? `|${VOZ.semilla}|${JSON.stringify(VOZ.opciones)}` : "";
  const es = [], en = [];
  for (const e of ejercicios) {
    if (!e.voz) continue;
    if (e.voz.en) en.push({ id: `${e.id}-en`, text: e.voz.en, key: hash(`${EN_VOICE}|${e.voz.en}`) });
    if (e.voz.es) { const text = textoVoz(e.voz.es, spec.pronuncia, MOTOR); es.push({ id: `${e.id}-es`, text, vo: e.voz.es, key: hash(`${MOTOR}|${VOZ.voice}|1|${text}${extra}`) }); }
  }
  if (spec.vozCierre) { const text = textoVoz(spec.vozCierre, spec.pronuncia, MOTOR); es.push({ id: "cierre-es", text, vo: spec.vozCierre, key: hash(`${MOTOR}|${VOZ.voice}|1|${text}${extra}`) }); }
  const falta = (l) => has("--force-tts") || !existsSync(join(voice, `${l.key}.wav`));
  const uniq = (ls) => [...new Map(ls.map((l) => [l.key, l])).values()];
  const esN = uniq(es.filter(falta)), enN = uniq(en.filter(falta));
  if (enN.length) {
    console.log(`· voz en inglés (Kokoro): ${enN.length} nombres`);
    writeFileSync(join(dir, "en_request.json"), JSON.stringify({ voice: EN_VOICE, lines: enN.map((l) => ({ id: l.key, text: l.text })) }, null, 2));
    if (sh(`python "${join(HERE, "voz-en.py")}" en_request.json`, dir).status !== 0) return { ok: false };
  }
  if (esN.length) {
    console.log(`· voz en castellano (${MOTOR}): ${esN.length} de ${uniq(es).length} líneas nuevas`);
    writeFileSync(join(dir, "audio_request.json"), JSON.stringify({ provider: MOTOR, lang: "es", speed: 1.0, voice: VOZ.voice, cache: true, lines: esN.map((l) => ({ id: l.key, text: l.text })) }, null, 2));
    if (sh(comandoTTS(MOTOR, "audio_request.json", "tts_nuevas.json"), dir).status !== 0) return { ok: false };
  } else console.log(`· voz en castellano (${MOTOR}): sin cambios, se reutiliza`);
  let dudas = null;
  const vlines = uniq(es).map((l) => ({ id: l.key, text: l.text, esperado: l.vo, ignorar: [], partes: oraciones(l.vo).map((o) => ({ text: textoVoz(o, spec.pronuncia, MOTOR), esperado: o })) }));
  if (!has("--no-whisper") && (esN.length || existsSync(join(dir, "verificacion-voz.json")))) {
    console.log(`· whisper: controlando ${vlines.length} líneas (solo escucha las nuevas o cambiadas)`);
    dudas = informarDudas(dir, vlines, verificarVoz(dir, { lines: vlines, voz: VOZ, tomas: Number(opt("--tomas") || 6) }));
  }
  const voices = [...en, ...es].map((l) => ({ id: l.id, path: `assets/voice/${l.key}.wav`, duration_s: duracionWav(join(voice, `${l.key}.wav`)), words: [] }));
  writeFileSync(join(dir, "audio_engine_meta.json"), JSON.stringify({ tts_provider: MOTOR, voice_id: VOZ.voice, enVoice: EN_VOICE, voices }, null, 2));
  return { ok: true, dudas, total: vlines.length, nueva: esN.length + enN.length > 0 };
}

// ── Snapshots → PNG ──────────────────────────────────────────────────────────────────────────────────────────────
function snapshots(dir, times) {
  rmSync(join(dir, "snapshots"), { recursive: true, force: true });
  const r = sh(`npx --prefer-offline ${HF} snapshot . --at ${times.map((t) => t.toFixed(2)).join(",")} --no-end --describe false`, dir);
  const out = collectShots(dir);
  const pngs = existsSync(out) ? readdirSync(out).filter((f) => f.endsWith(".png")).sort() : [];
  return { ok: r.status === 0, out, pngs };
}

// Laboratorio de poses: una escena de 1,4 s por pose → Clases/proyectos/_poselab/<slug>/snapshots/
function poseLab(spec, names, outDir) {
  const LAB = outDir || join(BASE, "proyectos", "_poselab", spec.slug);
  initProject(LAB, `${spec.slug}-lab`);
  writeFileSync(join(LAB, "guion.json"), JSON.stringify(spec));
  setup3d(LAB, spec);
  const b = buildClase(LAB, { lab: names });
  return { LAB, ...snapshots(LAB, b.bloques.map((f) => f.start + 1.2)) };
}

// Miniaturas del próximo ejercicio (pantalla de pausa): la pose `preview` de cada ejercicio, recortada del escenario.
function previews(dir, spec) {
  if (spec.personaje3d) return true; // en 3D las arma la página (clase3d.js), con el mismo personaje
  const { ejercicios } = timeline(spec);
  const P = join(dir, "assets", "prox");
  mkdirSync(P, { recursive: true });
  const key = hash(JSON.stringify({ poses: spec.poses, rig: spec.rig, p: ejercicios.map((e) => e.preview), css: readFileSync(join(HERE, "styles-clase.css"), "utf8") }));
  if (!has("--force-prev") && readStatus(dir).prevKey === key && ejercicios.every((e) => existsSync(join(P, `${e.id}.png`)))) { console.log("· miniaturas del próximo: sin cambios"); return true; }
  const names = ejercicios.map((e) => e.preview || e.entrada?.at(-1)?.[0]);
  const lab = poseLab(spec, names, join(dir, "_prox"));
  if (!lab.ok || lab.pngs.length < names.length) { console.log("  ⚠ no salieron todas las miniaturas del próximo"); return false; }
  // recorte del escenario (x 720–1920, y 190–910 → 1200×720) a 600×360
  ejercicios.forEach((e, i) => spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-i", join(lab.out, lab.pngs[i]), "-vf", "crop=1200:720:720:190,scale=600:360:flags=lanczos", join(P, `${e.id}.png`)]));
  writeStatus(dir, { prevKey: key });
  console.log(`✓ ${ejercicios.length} miniaturas del próximo en assets/prox/`);
  return true;
}

// Miniatura de YouTube 1280×720
function miniatura(dir, slug) {
  const t = buildClase(dir, { thumb: true });
  setup3d(t.dir, readSpec(slug));
  const s = snapshots(t.dir, [t.at]);
  if (!s.ok || !s.pngs.length) return false;
  mkdirSync(SALIDA, { recursive: true });
  const out = join(SALIDA, `${slug}.miniatura.png`);
  if (spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-i", join(s.out, s.pngs[0]), "-vf", "scale=1280:720:flags=lanczos", out]).status !== 0) return false;
  console.log(`✓ Clases/salida/${slug}.miniatura.png`);
  return true;
}

// ── YouTube ──────────────────────────────────────────────────────────────────────────────────────────────────────
const APP_BLOCK = "📲 App gratis FitLesUY: seguí las rutinas y monitoreá tus sesiones, pesos y récords. Compatible con Android → https://nestorlesna.github.io/CrossFitLes/ (ahí bajás el APK y ves cómo instalarla).";
function exportYoutube(dir, spec) {
  const yt = spec.youtube, planPath = join(dir, "plan.json");
  if (!yt?.descripcion || !existsSync(planPath)) return false;
  const plan = JSON.parse(readFileSync(planPath, "utf8"));
  const caps = plan.chapters.map((c, i) => `${i === 0 ? "0:00" : fmt(c.t)} ${c.titulo}`).join("\n");
  const deslinde = readFileSync(join(ROOT, "plantilla", "youtube-deslinde.txt"), "utf8").trim();
  const f = spec.fuente || {};
  let d = yt.descripcion.replace("{{CAPITULOS}}", caps).replace("{{DESLINDE}}", deslinde)
    .replace("{{FUENTE_TITULO}}", f.titulo || "").replace("{{FUENTE_CANAL}}", f.canal || "").replace("{{FUENTE_URL}}", f.url || "");
  const lines = d.split("\n"), tags = lines.pop();
  d = [...lines, creditoVoz(MOTOR), VOICE_CREDIT_EN, MUSIC_CREDIT, "", tags].join("\n");
  if (!d.includes("nestorlesna.github.io")) { const i = d.indexOf("⚠️"); d = i >= 0 ? `${d.slice(0, i)}${APP_BLOCK}\n\n${d.slice(i)}` : d.replace(/\n([^\n]*)$/, `\n${APP_BLOCK}\n\n$1`); }
  mkdirSync(SALIDA, { recursive: true });
  writeFileSync(join(SALIDA, `${spec.slug}.youtube.txt`), ["TÍTULO", yt.titulo, "", "DESCRIPCIÓN", d, "", "TAGS", (yt.tags || []).join(", "), ""].join("\n"));
  if (yt.titulo.length > 100) console.log(`  ⚠ título: ${yt.titulo.length} caracteres (YouTube: ≤ 100)`);
  if (d.length > 5000 || /[<>]/.test(d)) console.log(`  ⚠ descripción: ${d.length} caracteres${/[<>]/.test(d) ? " y tiene < o >" : ""} (YouTube: ≤ 5000, sin < >)`);
  console.log(`✓ Clases/salida/${spec.slug}.youtube.txt`);
  return true;
}

function mp4Duration(file) {
  const r = spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file], { encoding: "utf8" });
  return r.status === 0 ? Number(r.stdout.trim()) : null;
}

// Clases/LISTA.md (autogenerado)
function lista() {
  const dir = join(BASE, "fichas");
  const fichas = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".json")) : [];
  const ok = (b) => (b ? "✅" : "⬜");
  const rows = fichas.map((f) => {
    const spec = JSON.parse(readFileSync(join(dir, f), "utf8")), p = join(BASE, "proyectos", spec.slug), st = readStatus(p);
    const sal = (ext) => [SALIDA, join(SALIDA, "subidos")].map((d) => join(d, `${spec.slug}${ext}`)).find(existsSync);
    const mp4 = sal(".mp4"), stale = mp4 && st.renderHash && st.renderHash !== contentHash(spec), dur = mp4 ? mp4Duration(mp4) : st.duracion;
    const fuente = spec.fuente?.url ? `[${spec.fuente.canal || "original"}](${spec.fuente.url})` : "—";
    return `| ${spec.name} | \`${spec.slug}\` | ${fuente} | ${timeline(spec).N} | ${ok(st.voz)} | ${st.check == null ? "⬜" : st.check ? "✅" : "❌"} | ${mp4 ? (stale ? "⚠️ desactualizado" : "✅") : "⬜"} | ${ok(sal(".miniatura.png"))} | ${ok(sal(".youtube.txt"))} | ${dur ? fmt(dur) : "—"} | ${ok(spec.revisado)} | ${st.renderizado || "—"} | ${st.vozDudas > 0 ? `🎧 voz: ${st.vozDudas} dudosas (voz-dudosas.txt) · ` : st.vozDudas === "sin-whisper" ? "🎧 voz sin control de Whisper · " : ""}${spec.notas || ""} |`;
  });
  writeFileSync(join(BASE, "LISTA.md"), `# Clases (follow-along 16:9)

Generado por \`node plantilla/clase/make-clase.mjs --lista\` (no editar a mano). Procedimiento: \`GENERAR_CLASES.md\`.
Para aprobar una clase: \`"revisado": true\` en su ficha (\`Clases/fichas/<slug>.json\`).

| Clase | Slug | Original | Ejercicios | Voz | Check | Render | Miniatura | YouTube | Duración | Revisado | Fecha render | Notas |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
${rows.join("\n")}
`);
  console.log(`✓ Clases/LISTA.md (${fichas.length} clases)`);
}

function main() {
  if (has("--lista") && !slug) return lista();
  if (!slug) { console.error("uso: node plantilla/clase/make-clase.mjs <slug> [--render | --poses [A,B] | --miniatura | --youtube] | --lista"); process.exit(1); }
  const spec = readSpec(slug);
  if (has("--poses")) {
    const v = opt("--poses"), names = v && !v.startsWith("--") ? v.split(",") : Object.keys(spec.poses);
    const r = poseLab(spec, names);
    console.log(`· ${names.length} poses → ${r.out}`);
    return;
  }
  const dir = join(BASE, "proyectos", slug);
  initProject(dir, slug);
  copyFileSync(join(BASE, "fichas", `${slug}.json`), join(dir, "guion.json"));
  setup3d(dir, spec);
  if (has("--miniatura")) { writeStatus(dir, { miniatura: miniatura(dir, slug) }); return lista(); }
  if (has("--youtube")) { exportYoutube(dir, spec); return lista(); }

  // --sin-voz: prueba rápida de imagen y tiempos (no publicar así)
  const t = has("--sin-voz") ? (rmSync(join(dir, "audio_engine_meta.json"), { force: true }), { ok: true, dudas: null, nueva: false, total: 0 }) : tts(dir, spec);
  writeStatus(dir, { voz: t.ok && !has("--sin-voz") });
  if (!t.ok) throw new Error("la generación de voz falló");
  if (t.dudas) writeStatus(dir, { vozMotor: MOTOR, vozDudas: t.dudas.length });
  else if (t.nueva) writeStatus(dir, { vozMotor: MOTOR, vozDudas: "sin-whisper" });
  const aviso = t.dudas || t.nueva ? avisoDudas(t.dudas, t.total, `Clases/proyectos/${slug}/voz-dudosas.txt`) : "";

  previews(dir, spec);
  let b = buildClase(dir); // primero, para tener plan.json con los tiempos
  if (!has("--no-audio")) {
    if (sh(`python "${join(HERE, "sonidos.py")}" plan.json assets/audio/fondo.wav`, dir).status !== 0) throw new Error("falló el audio de fondo");
    b = buildClase(dir);
  }
  console.log(`✓ index.html — ${b.ejercicios.length} ejercicios, ${b.bloques.length} bloques, ${fmt(b.total)} (${b.total}s), ${b.voices} clips de voz`);
  b.warnings.forEach((w) => console.log(`  ⚠ ${w}`));
  writeStatus(dir, { composicion: true, duracion: b.total });
  exportYoutube(dir, spec);

  if (!has("--no-check")) writeStatus(dir, { check: sh(`npx --prefer-offline ${HF} check`, dir).status === 0 });
  if (!has("--no-snapshot")) {
    // un cuadro por bloque (a mitad) + uno a 1 s del final de cada pausa (3-2-1)
    const at = [...b.bloques.map((x) => x.start + x.dur * 0.5), ...b.bloques.filter((x) => x.tipo === "pausa").map((x) => x.end - 1.4)].sort((p, q) => p - q);
    snapshots(dir, at);
    console.log(`· hojas de cuadros: Clases/proyectos/${slug}/snapshots/`);
  }
  writeStatus(dir, { miniatura: miniatura(dir, slug) });
  if (has("--render")) {
    const r = sh(`npx --prefer-offline ${HF} render --quality high --output renders/video.mp4`, dir);
    if (r.status !== 0) throw new Error("render falló");
    mkdirSync(SALIDA, { recursive: true });
    copyFileSync(join(dir, "renders", "video.mp4"), join(SALIDA, `${slug}.mp4`));
    writeStatus(dir, { renderizado: today(), renderHash: contentHash(spec) });
    console.log(`✓ Clases/salida/${slug}.mp4`);
  }
  lista();
  if (aviso) console.log(`\n${aviso}`);
}

main();

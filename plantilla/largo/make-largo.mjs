// Videos largos 16:9 (rutinas guiadas, explicaciones largas): videos-largos/fichas/<slug>.json → videos-largos/salida/
//
//   node plantilla/largo/make-largo.mjs <slug>              voz + index.html + check + snapshots + miniatura + youtube.txt
//   node plantilla/largo/make-largo.mjs <slug> --render     además renderiza → videos-largos/salida/<slug>.mp4
//   node plantilla/largo/make-largo.mjs <slug> --poses [A,B]  laboratorio de poses (una celda por pose, sin voz)
//   node plantilla/largo/make-largo.mjs <slug> --miniatura  solo la miniatura (1280×720)
//   node plantilla/largo/make-largo.mjs <slug> --youtube    solo el .youtube.txt (usa los capítulos del último build)
//   node plantilla/largo/make-largo.mjs --lista             regenera videos-largos/LISTA.md
//
// Flags: --force-tts · --no-check · --no-snapshot · --motor piper|chatterbox (por defecto el de plantilla/voz.json)
//        --tomas N (tomas por oración que prueba Whisper; def. 6) · --no-whisper (solo para pruebas, nunca para publicar)
// Siempre que se genera la voz, Whisper controla las líneas nuevas o cambiadas y rehace las que no se entienden.
// Procedimiento completo: GENERAR_VIDEOS_LARGOS.md.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { collectShots } from "../build-index.mjs";
import { buildLargo, chaptersText, flatScenes } from "./build-largo.mjs";
import { avisoDudas, duracionWav, informarDudas, verificarVoz } from "../verificar-voz.mjs";
import { comandoTTS, configMotor, creditoVoz, motorVoz, oraciones, textoVoz } from "../voz.mjs";

const HF = process.env.HF_PKG || "hyperframes";
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..", "..");
const BASE = join(ROOT, "videos-largos");
const SALIDA = join(BASE, "salida");
const args = process.argv.slice(2);
const has = (f) => args.includes(f);
const CON_VALOR = ["--motor", "--tomas", "--poses"];
const opt = (f) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : null; };
const slug = args.find((a, i) => !a.startsWith("--") && !CON_VALOR.includes(args[i - 1]));
const MOTOR = motorVoz(args, slug ? join(BASE, "proyectos", slug) : null);
const VOZ = configMotor(MOTOR);

const sh = (cmd, cwd) => {
  console.log(`$ ${cmd}`);
  return spawnSync(cmd, { cwd, shell: true, stdio: "inherit", encoding: "utf8" });
};
const statusPath = (dir) => join(dir, ".pipeline.json");
const readStatus = (dir) => (existsSync(statusPath(dir)) ? JSON.parse(readFileSync(statusPath(dir), "utf8")) : {});
const writeStatus = (dir, patch) => writeFileSync(statusPath(dir), JSON.stringify({ ...readStatus(dir), ...patch }, null, 2));
const today = () => new Date().toISOString().slice(0, 10);
const readSpec = (s) => JSON.parse(readFileSync(join(BASE, "fichas", `${s}.json`), "utf8"));
export function contentHash(spec) {
  const { youtube, miniatura, notas, revisado, fuente, ...rest } = spec;
  return createHash("sha1").update(JSON.stringify(rest)).digest("hex").slice(0, 12);
}

function initProject(dir) {
  if (existsSync(join(dir, "hyperframes.json"))) return;
  const rel = dir.slice(ROOT.length + 1).replace(/\\/g, "/");
  const r = sh(`npx --prefer-offline ${HF} init "${rel}" --non-interactive --example=blank --skill=faceless-explainer`, ROOT);
  if (r.status !== 0) throw new Error("hyperframes init falló");
}

// Voz: Daniela con Piper o Chatterbox (plantilla/voz.json, --motor), una línea por escena (id CCSS).
// Caché por línea: el wav se llama assets/voice/<clave>.wav, con clave = hash(motor, voz, velocidad, texto que se lee), así
// que solo se genera lo que cambió y las líneas de Chatterbox nunca pisan las de Piper (volver al otro motor reutiliza lo
// que ya estaba). audio_engine_meta.json lleva cada escena (id CCSS) a su wav. Devuelve { ok, dudas, lineas }.
const hash = (s) => createHash("sha1").update(s).digest("hex").slice(0, 14);
function tts(dir, spec) {
  const { scenes } = flatScenes(spec);
  const voice = join(dir, "assets", "voice");
  mkdirSync(voice, { recursive: true });
  const extra = MOTOR === "chatterbox" ? `|${VOZ.semilla}|${JSON.stringify(VOZ.opciones)}` : "";
  const lineas = scenes.filter((f) => f.vo).map((f) => {
    const text = textoVoz(f.vo, spec.pronuncia, MOTOR);
    const speed = MOTOR === "piper" ? f.voSpeed || spec.voiceSpeed || 1.0 : 1.0;
    return { scene: f.id, key: hash(`${MOTOR}|${VOZ.voice}|${speed}|${text}${extra}`), text, speed, vo: f.vo };
  });
  if (MOTOR === "chatterbox" && (spec.voiceSpeed ?? 1) !== 1) console.log(`  ⚠ voiceSpeed ${spec.voiceSpeed}: Chatterbox no tiene control de velocidad, se ignora`);
  // Largos hechos antes de la caché por línea (wav por escena, assets/voice/CCSS.wav): se reutilizan si el texto no cambió.
  const reqPath = join(dir, "audio_request.json");
  const viejo = existsSync(reqPath) ? JSON.parse(readFileSync(reqPath, "utf8")) : null;
  if (viejo && !viejo.cache && (viejo.provider || "piper") === MOTOR) {
    const prev = Object.fromEntries(viejo.lines.map((l) => [l.id, l]));
    for (const l of lineas) {
      const o = prev[l.scene], src = join(voice, `${l.scene}.wav`), dst = join(voice, `${l.key}.wav`);
      if (o && o.text === l.text && (o.speed || viejo.speed || 1) === l.speed && existsSync(src) && !existsSync(dst)) copyFileSync(src, dst);
    }
  }
  const faltan = [...new Map(lineas.filter((l) => has("--force-tts") || !existsSync(join(voice, `${l.key}.wav`))).map((l) => [l.key, l])).values()];
  if (faltan.length) {
    console.log(`· voz (${MOTOR}): ${faltan.length} de ${lineas.length} líneas nuevas`);
    const req = { provider: MOTOR, lang: "es", speed: 1.0, voice: VOZ.voice, cache: true, lines: faltan.map((l) => ({ id: l.key, text: l.text, ...(l.speed !== 1 ? { speed: l.speed } : {}) })) };
    writeFileSync(reqPath, JSON.stringify(req, null, 2));
    if (sh(comandoTTS(MOTOR, "audio_request.json", "tts_nuevas.json"), dir).status !== 0) return { ok: false };
  } else console.log(`· voz (${MOTOR}): sin cambios, se reutiliza`);
  // Control con Whisper: escucha las líneas nuevas o cambiadas (recuerda lo verificado en verificacion-voz.json).
  let dudas = null;
  const ignorar = String(spec.name || "").split(/[\s:,.;()&+/-]+/).filter(Boolean);
  const unicas = [...new Map(lineas.map((l) => [l.key, l])).values()];
  const vlines = unicas.map((l) => ({
    id: l.key, text: l.text, esperado: l.vo.replace(/\*\*/g, ""), ignorar, ...(l.speed !== 1 ? { speed: l.speed } : {}),
    partes: oraciones(l.vo).map((o) => ({ text: textoVoz(o, spec.pronuncia, MOTOR), esperado: o })),
  }));
  // los largos viejos con la voz reutilizada (sin verificacion-voz.json) no se tocan
  const controlar = !has("--no-whisper") && (faltan.length || existsSync(join(dir, "verificacion-voz.json")));
  if (controlar) {
    console.log(`· whisper: controlando ${vlines.length} líneas (solo escucha las nuevas o cambiadas)`);
    dudas = informarDudas(dir, vlines, verificarVoz(dir, { lines: vlines, voz: VOZ, tomas: Number(opt("--tomas") || 6) }));
  }
  const voices = lineas.map((l) => ({ id: l.scene, path: `assets/voice/${l.key}.wav`, duration_s: duracionWav(join(voice, `${l.key}.wav`)), words: [] }));
  writeFileSync(join(dir, "audio_engine_meta.json"), JSON.stringify({ tts_provider: MOTOR, voice_id: VOZ.voice, bgm: null, voices, sfx: [],
    total_duration_s: +voices.reduce((a, v) => a + v.duration_s, 0).toFixed(3) }, null, 2));
  return { ok: true, dudas, lineas: vlines, nueva: faltan.length > 0 };
}

// Miniatura de YouTube 1280×720: título grande + personaje en la pose de spec.miniatura.
function miniatura(dir, slug) {
  const t = buildLargo(dir, { thumb: true });
  const shots = join(t.dir, "snapshots");
  rmSync(shots, { recursive: true, force: true });
  const r = sh(`npx --prefer-offline ${HF} snapshot . --at ${t.at} --no-end --describe false`, t.dir);
  collectShots(t.dir);
  const png = existsSync(shots) && readdirSync(shots).find((f) => f.endsWith(".png"));
  if (r.status !== 0 || !png) return false;
  mkdirSync(SALIDA, { recursive: true });
  const out = join(SALIDA, `${slug}.miniatura.png`);
  const s = spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-i", join(shots, png), "-vf", "scale=1280:720:flags=lanczos", out]);
  if (s.status !== 0) return false;
  console.log(`✓ videos-largos/salida/${slug}.miniatura.png`);
  return true;
}

const APP_BLOCK = "📲 App gratis FitLesUY: seguí las rutinas y monitoreá tus sesiones, pesos y récords. Compatible con Android → https://nestorlesna.github.io/CrossFitLes/ (ahí bajás el APK y ves cómo instalarla).";
// Crédito de la voz (CC BY-SA 4.0, obligatorio) según el motor con el que se generó la voz de ESE largo.
const motorDelLargo = (dir) => {
  const f = join(dir, "audio_engine_meta.json");
  return existsSync(f) && JSON.parse(readFileSync(f, "utf8")).tts_provider === "chatterbox" ? "chatterbox" : "piper";
};
// videos-largos/salida/<slug>.youtube.txt: título, descripción con capítulos ({{CAPITULOS}}) y crédito de la voz, tags.
function exportYoutube(dir, spec) {
  const yt = spec.youtube;
  const capPath = join(dir, "capitulos.json");
  if (!yt?.descripcion || !existsSync(capPath)) return false;
  const caps = chaptersText(JSON.parse(readFileSync(capPath, "utf8")));
  const lines = yt.descripcion.replace("{{CAPITULOS}}", caps).split("\n"), tags = lines.pop();
  let desc = [...lines, creditoVoz(motorDelLargo(dir)), "", tags].join("\n");
  if (!desc.includes("nestorlesna.github.io")) { // la app FitLesUY va antes del aviso de salud (o, si no hay, antes de los hashtags)
    const i = desc.indexOf("⚠️");
    desc = i >= 0 ? `${desc.slice(0, i)}${APP_BLOCK}\n\n${desc.slice(i)}` : desc.replace(/\n([^\n]*)$/, `\n${APP_BLOCK}\n\n$1`);
  }
  mkdirSync(SALIDA, { recursive: true });
  writeFileSync(join(SALIDA, `${spec.slug}.youtube.txt`), ["TÍTULO", yt.titulo, "", "DESCRIPCIÓN", desc, "", "TAGS", (yt.tags || []).join(", "), ""].join("\n"));
  if (desc.length > 5000 || /[<>]/.test(desc)) console.log(`  ⚠ descripción: ${desc.length} caracteres${/[<>]/.test(desc) ? " y tiene < o >" : ""} (YouTube: ≤ 5000, sin < >)`);
  console.log(`✓ videos-largos/salida/${spec.slug}.youtube.txt`);
  return true;
}

// Laboratorio de poses: una escena de 1,4 s por pose, sin voz → proyectos/_poselab/<slug>/snapshots/contact-sheet.jpg
function poseLab(spec, only) {
  const names = only ? only.split(",") : Object.keys(spec.poses);
  const LAB = join(BASE, "proyectos", "_poselab", spec.slug);
  mkdirSync(LAB, { recursive: true });
  const ref = join(ROOT, "videos", "squat-to-stand");
  for (const f of ["hyperframes.json", "meta.json", "package.json"]) writeFileSync(join(LAB, f), readFileSync(join(ref, f)));
  rmSync(join(LAB, "audio_engine_meta.json"), { force: true });
  const lab = { ...spec, music: false, initialPose: names[0], capitulos: [{ titulo: "", head: ["POSES"], numero: false, escenas: names.map((n) => ({ min: 1.4, step: n, moves: [{ cut: n, at: 0 }] })) }] };
  writeFileSync(join(LAB, "guion.json"), JSON.stringify(lab));
  const b = buildLargo(LAB, { lab: true });
  rmSync(join(LAB, "snapshots"), { recursive: true, force: true });
  sh(`npx --prefer-offline ${HF} snapshot . --at ${b.scenes.map((f) => (f.start + 1.2).toFixed(2)).join(",")} --no-end --describe false`, LAB);
  collectShots(LAB);
  console.log(`· ${names.length} poses → videos-largos/proyectos/_poselab/${spec.slug}/snapshots/`);
}

function mp4Duration(file) {
  const r = spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file], { encoding: "utf8" });
  return r.status === 0 ? Number(r.stdout.trim()) : null;
}

// Última subida de ese mp4 según el log del skill youtube-upload (busca por nombre de archivo): { id, estado } o null.
const UPLOADS_LOG = join(process.env.USERPROFILE || process.env.HOME || "", ".claude", "skills", "youtube-upload", "uploads_log.csv");
function subido(mp4) {
  if (!mp4 || !existsSync(UPLOADS_LOG)) return null;
  const name = basename(mp4).toLowerCase();
  const rows = readFileSync(UPLOADS_LOG, "utf8").split("\n").map((l) => l.trim())
    .filter((l) => l.toLowerCase().includes("videos-largos") && l.toLowerCase().includes(`\\${name},`));
  if (!rows.length) return null;
  const c = rows.at(-1).split(",");
  return { id: c.at(-2), estado: c.at(-1) };
}

// videos-largos/LISTA.md: estado de todos los videos largos (autogenerado).
function lista() {
  const dir = join(BASE, "fichas");
  const fichas = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".json")) : [];
  const ok = (b) => (b ? "✅" : "⬜");
  const rows = fichas.map((f) => {
    const spec = JSON.parse(readFileSync(join(dir, f), "utf8")), p = join(BASE, "proyectos", spec.slug), st = readStatus(p);
    // después de subir, youtube-upload mueve mp4 + miniatura + txt a salida/subidos/ (y a mano van a subidos/EnYoutube/)
    const sal = (ext) => [SALIDA, join(SALIDA, "subidos"), join(SALIDA, "subidos", "EnYoutube")].map((d) => join(d, `${spec.slug}${ext}`)).find(existsSync);
    const mp4 = sal(".mp4"), rendered = !!mp4, yt = subido(mp4);
    const stale = rendered && st.renderHash && st.renderHash !== contentHash(spec);
    const dur = rendered ? mp4Duration(mp4) : st.duracion;
    const fuente = spec.fuente?.url ? `[${spec.fuente.canal || "original"}](${spec.fuente.url})` : "—";
    return `| ${spec.name} | \`${spec.slug}\` | ${fuente} | ${spec.capitulos.length} | ${ok(st.voz)} | ${st.check == null ? "⬜" : st.check ? "✅" : "❌"} | ${rendered ? (stale ? "⚠️ desactualizado" : "✅") : "⬜"} | ${ok(sal(".miniatura.png"))} | ${yt ? `[${yt.estado}](https://youtu.be/${yt.id})` : ok(sal(".youtube.txt"))} | ${dur ? `${Math.floor(dur / 60)}:${String(Math.round(dur % 60)).padStart(2, "0")}` : "—"} | ${ok(spec.revisado)} | ${st.renderizado || "—"} | ${st.vozDudas === "sin-whisper" ? "🎧 voz sin control de Whisper · " : st.vozDudas > 0 ? `🎧 voz: ${st.vozDudas} dudosas (voz-dudosas.txt) · ` : ""}${spec.notas || ""} |`;
  });
  writeFileSync(join(BASE, "LISTA.md"), `# Videos largos (16:9)

Generado por \`node plantilla/largo/make-largo.mjs --lista\` (no editar a mano). Procedimiento: \`GENERAR_VIDEOS_LARGOS.md\`.
Para aprobar un video: \`"revisado": true\` en su ficha (\`videos-largos/fichas/<slug>.json\`).

| Video | Slug | Original | Capítulos | Voz | Check | Render | Miniatura | YouTube | Duración | Revisado | Fecha render | Notas |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
${rows.join("\n")}
`);
  console.log(`✓ videos-largos/LISTA.md (${fichas.length} videos)`);
}

function main() {
  if (has("--lista") && !slug) return lista();
  if (!slug) { console.error("uso: node plantilla/largo/make-largo.mjs <slug> [--render | --poses | --miniatura | --youtube] | --lista"); process.exit(1); }
  const spec = readSpec(slug);
  if (has("--poses")) return poseLab(spec, args[args.indexOf("--poses") + 1]?.startsWith("--") ? null : args[args.indexOf("--poses") + 1]);
  const dir = join(BASE, "proyectos", slug);
  initProject(dir);
  copyFileSync(join(BASE, "fichas", `${slug}.json`), join(dir, "guion.json"));
  if (has("--miniatura")) { writeStatus(dir, { miniatura: miniatura(dir, slug) }); return lista(); }
  if (has("--youtube")) { exportYoutube(dir, spec); return lista(); }

  const t = tts(dir, spec);
  writeStatus(dir, { voz: t.ok });
  if (!t.ok) throw new Error("la generación de voz falló");
  if (t.dudas) writeStatus(dir, { vozMotor: MOTOR, vozDudas: t.dudas.length });
  else if (t.nueva) writeStatus(dir, { vozMotor: MOTOR, vozDudas: "sin-whisper" });
  const aviso = t.dudas || t.nueva ? avisoDudas(t.dudas, t.lineas.length, `videos-largos/proyectos/${slug}/voz-dudosas.txt`) : "";
  const b = buildLargo(dir);
  console.log(`✓ index.html — ${b.chapters.length} capítulos, ${b.scenes.length} escenas, ${Math.floor(b.total / 60)}:${String(Math.round(b.total % 60)).padStart(2, "0")} (${b.total}s), voces ${b.voices}, música ${b.music ? "sí" : "no"}`);
  b.warnings.forEach((w) => console.log(`  ⚠ ${w}`));
  writeStatus(dir, { composicion: true, duracion: b.total });
  exportYoutube(dir, spec);

  if (!has("--no-check")) writeStatus(dir, { check: sh(`npx --prefer-offline ${HF} check`, dir).status === 0 });
  if (!has("--no-snapshot")) {
    sh(`npx --prefer-offline ${HF} snapshot --at ${b.scenes.map((f) => (f.start + f.dur * 0.7).toFixed(2)).join(",")} --describe false`, dir);
    collectShots(dir);
    console.log(`· contact sheets: videos-largos/proyectos/${slug}/snapshots/`);
  }
  writeStatus(dir, { miniatura: miniatura(dir, slug) });
  if (has("--render")) {
    const r = sh(`npx --prefer-offline ${HF} render --skill=faceless-explainer --quality high --output renders/video.mp4`, dir);
    if (r.status !== 0) throw new Error("render falló");
    mkdirSync(SALIDA, { recursive: true });
    copyFileSync(join(dir, "renders", "video.mp4"), join(SALIDA, `${slug}.mp4`));
    writeStatus(dir, { renderizado: today(), renderHash: contentHash(spec) });
    console.log(`✓ videos-largos/salida/${slug}.mp4`);
  }
  lista();
  if (aviso) console.log(`\n${aviso}`);
}

main();

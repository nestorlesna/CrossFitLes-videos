// Control de voz con Whisper para los videos de ejercicios y los largos (la lógica está en plantilla/tomas-voz.py).
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const PY = join(dirname(fileURLToPath(import.meta.url)), "tomas-voz.py");

// modo "auto" | "retomar" | "verificar". Los wav están en <dir>/assets/voice/<id>.wav. Devuelve el resultado por línea.
// voz = configMotor(motor) de plantilla/voz.mjs: con Chatterbox las tomas nuevas se generan con Chatterbox.
export function verificarVoz(dir, { lines, voz, speed = 1.0, modo = "auto", tomas = 6 }) {
  const { motor, voice, ...chatterbox } = voz;
  writeFileSync(join(dir, "tomas_request.json"), JSON.stringify({ motor, voice, speed, modo, tomas, lines, ...(motor === "chatterbox" ? { chatterbox } : {}) }));
  const r = spawnSync(`python "${PY}" tomas_request.json tomas_meta.json`, { cwd: dir, shell: true, stdio: ["ignore", "inherit", "inherit"] });
  if (r.status !== 0) throw new Error("falló el control de voz con Whisper (para saltearlo en una prueba: --no-whisper)");
  return JSON.parse(readFileSync(join(dir, "tomas_meta.json"), "utf8"));
}

// Deja <dir>/voz-dudosas.txt con lo que sigue sin entenderse (para escuchar) y devuelve esas líneas.
export function informarDudas(dir, lines, res) {
  const esperado = Object.fromEntries(lines.map((l) => [l.id, l.esperado]));
  const dudas = res.filter((v) => v.faltan.length);
  const txt = dudas.map((v) => `assets/voice/${v.id}.wav · no se entiende: ${v.faltan.join(", ")}\n  texto: ${esperado[v.id]}\n  oído:  ${v.oido}`).join("\n\n");
  writeFileSync(join(dir, "voz-dudosas.txt"), dudas.length ? txt + "\n" : "Todas las palabras se entienden.\n");
  return dudas;
}

// Resumen para el final de la consola: "⚠ VOZ: …" con lo que hay que escuchar, o "✓ voz verificada".
export function avisoDudas(dudas, total, donde) {
  if (!dudas) return "⚠ VOZ: sin control de Whisper (--no-whisper): no publicar sin escucharla entera";
  if (!dudas.length) return `✓ voz verificada con Whisper: ${total} de ${total} se entienden`;
  return `⚠ VOZ: ${dudas.length} de ${total} con palabras que Whisper no entendió — ESCUCHAR antes de publicar (${donde}):\n` +
    dudas.map((v) => `  · ${v.id}: ${v.faltan.join(", ")} — oído: «${v.oido}»`).join("\n");
}

// Duración de un wav PCM leyendo su cabecera (byte rate + tamaño del bloque "data").
export function duracionWav(path) {
  const b = readFileSync(path);
  const byteRate = b.readUInt32LE(28);
  let i = 12;
  while (i + 8 <= b.length) {
    const id = b.toString("ascii", i, i + 4), size = b.readUInt32LE(i + 4);
    if (id === "data") return +(Math.min(size, b.length - i - 8) / byteRate).toFixed(3);
    i += 8 + size + (size % 2);
  }
  throw new Error(`wav sin datos: ${path}`);
}

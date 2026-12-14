// Motor de voz compartido por los videos de ejercicios (make-exercise.mjs) y los largos (largo/make-largo.mjs).
// El motor sale de plantilla/voz.json ("motor") y se puede forzar con --motor piper|chatterbox.
// Excepción: un video que ya tiene su voz hecha con Piper la conserva (decisión del dueño, 2026-12-14: lo ya generado
// queda así; Chatterbox es para los videos nuevos). Solo `--motor chatterbox` explícito lo cambia.
// Los dos motores usan el mismo pedido { voice, speed, enVoice?, lines: [{id, text, en?}] } → assets/voice/<id>.wav
// (22050 Hz, mono, 16 bits) y el mismo meta (audio_engine_meta.json), así que build-index, build-largo y Whisper no cambian.
// Línea con "en" (portada con el nombre en inglés): el motor deja solo el castellano en assets/voice/<id>.es.wav; después
// `piper-tts.py --mezclar` le pega adelante el nombre en inglés (Kokoro) y escribe <id>.wav. Así Whisper controla solo
// lo que dice Daniela.
import { existsSync, readFileSync } from "node:fs";
import { dirname, isAbsolute, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const CFG = JSON.parse(readFileSync(join(HERE, "voz.json"), "utf8"));
const abs = (p) => (isAbsolute(p) ? p : join(HERE, p));

// dir: carpeta del proyecto del video (si existe). Si su audio_engine_meta.json dice piper, sigue con piper.
export function motorVoz(argv = process.argv.slice(2), dir = null) {
  const i = argv.indexOf("--motor");
  const eq = argv.find((a) => a.startsWith("--motor="));
  let motor = eq ? eq.slice(8) : i >= 0 ? argv[i + 1] : null;
  if (!motor && dir && existsSync(join(dir, "audio_engine_meta.json"))) {
    try {
      if (JSON.parse(readFileSync(join(dir, "audio_engine_meta.json"), "utf8")).tts_provider === "piper") {
        console.log("· voz: este video ya tiene su voz con Piper y la conserva (para pasarlo a Chatterbox: --motor chatterbox)");
        motor = "piper";
      }
    } catch { /* meta ilegible: motor por defecto */ }
  }
  motor ||= CFG.motor;
  if (!["piper", "chatterbox"].includes(motor)) throw new Error(`motor de voz desconocido: ${motor} (piper | chatterbox)`);
  return motor;
}

// Datos que necesitan tomas-voz.py (reintentos) y el sintetizador.
export function configMotor(motor) {
  if (motor === "piper") return { motor, voice: CFG.piper.voz };
  const c = CFG.chatterbox;
  return { motor, voice: "chatterbox-daniela", python: abs(c.python), referencia: abs(c.referencia), semilla: c.semilla ?? 1, opciones: c.opciones || {} };
}

// Comando que sintetiza audio_request.json → assets/voice/*.wav + audio_engine_meta.json (correr desde la carpeta del video).
export function comandoTTS(motor, req = "audio_request.json", meta = "audio_engine_meta.json") {
  if (motor === "piper") return `python "${join(HERE, "piper-tts.py")}" ${req} ${meta}`;
  const c = configMotor(motor);
  return `"${c.python}" "${join(HERE, "chatterbox-tts.py")}" ${req} ${meta}`;
}
// Pega el nombre en inglés (Kokoro) delante de <id>.es.wav en las líneas con "en" (python del sistema: tiene kokoro-onnx).
export const comandoMezcla = (req = "audio_request.json", meta = "audio_engine_meta.json") => `python "${join(HERE, "piper-tts.py")}" --mezclar ${req} ${meta}`;

export const creditoVoz = (motor) => CFG[motor].credito;

// ── Números → palabras (solo para la voz; el subtítulo sigue mostrando la cifra) ─────────────────────────────────────
// Chatterbox lee mal las cifras (en VideosCripto dijo «1949» por 1989). Misma lógica que numeros_en_letras() de tomas-voz.py.
const U = ("cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete " +
  "dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve").split(" ");
const D = ["", "", "", "treinta", "cuarenta", "cincuenta", "sesenta", "setenta", "ochenta", "noventa"];
const C = ["", "ciento", "doscientos", "trescientos", "cuatrocientos", "quinientos", "seiscientos", "setecientos", "ochocientos", "novecientos"];

function menorMil(n, apocope) {
  if (n === 100) return "cien";
  const c = Math.floor(n / 100), r = n % 100;
  let s = c ? C[c] : "";
  if (r) {
    let t = r < 30 ? U[r] : D[Math.floor(r / 10)] + (r % 10 ? " y " + U[r % 10] : "");
    if (apocope) t = t.replace(/veintiuno$/, "veintiún").replace(/(^| )uno$/, "$1un");
    s = (s ? s + " " : "") + t;
  }
  return s;
}
// apocope: "un" / "veintiún" delante de un sustantivo ("21 kilos" → "veintiún kilos"); "uno" al final de la frase.
export function numeroALetras(n, apocope = false) {
  if (n === 0) return "cero";
  const partes = [];
  const millones = Math.floor(n / 1e6), miles = Math.floor((n % 1e6) / 1000), resto = n % 1000;
  if (millones) partes.push(millones === 1 ? "un millón" : `${numeroALetras(millones, true)} millones`);
  if (miles) partes.push(miles === 1 ? "mil" : `${menorMil(miles, true)} mil`);
  if (resto) partes.push(menorMil(resto, apocope));
  return partes.join(" ");
}
const digitos = (s) => [...s].map((d) => U[+d]).join(" ");
const L = (n) => numeroALetras(Number(n));
// inicio de cifra suelta: no pegada a letras ni a otra cifra ("V3", "Figure-4" quedan para el mapa de pronunciación)
const G = "(?<![\\p{L}\\p{N}\\-_.,/:])";
const FIN = "(?![\\p{L}\\p{N}])";
const re = (s) => new RegExp(s, "gu");
const FEM = /^\s+(series?|repeticion|repeticiones|reps?|vueltas?|piernas?|manos?|vez|veces|rondas?|semanas?|horas?|pausas?|respiraciones|respiración|rodillas?)(?!\p{L})/iu;

// Formatos de los ejercicios, antes que las cifras sueltas:
//   «3-1-3» (tempo) → «tres, uno, tres» · «8-12» → «ocho a doce» · «90/90» → «noventa noventa» · «1:30» → «un minuto treinta»
//   «3x10» → «tres por diez» · «90°» → «noventa grados» · «2,5 kg» → «dos coma cinco kilos» · «20 cm» → «veinte centímetros»
// Después, como en VideosCripto: «1.000» = miles, «0,5» = decimales, «%» = por ciento.
export function numerosEnLetras(texto) {
  return String(texto)
    .replace(re(`${G}(\\d+(?:-\\d+){2,})${FIN}`), (m) => m.split("-").map(L).join(", "))
    .replace(re(`${G}(\\d+)\\s?[-–]\\s?(\\d+)${FIN}`), (m, a, b) => `${L(a)} a ${L(b)}`)
    .replace(re(`${G}(\\d+)/(\\d+)${FIN}`), (m, a, b) => `${L(a)} ${L(b)}`)
    .replace(re(`${G}(\\d+):(\\d{2})${FIN}`), (m, a, b) => {
      const min = +a, s = +b;
      if (!min) return `${L(s)} segundos`;
      return `${min === 1 ? "un minuto" : `${numeroALetras(min, true)} minutos`}${s ? ` ${L(s)}` : ""}`;
    })
    .replace(re(`${G}(\\d+)\\s?[x×]\\s?(\\d+)${FIN}`), (m, a, b) => `${L(a)} por ${L(b)}`)
    .replace(/(\d)\s?[°º]/gu, "$1 grados")
    .replace(re(`${G}(\\d+(?:,\\d+)?)\\s?kg${FIN}`), (m, n) => (n === "1" ? "un kilo" : `${n} kilos`))
    .replace(re(`${G}(\\d+(?:,\\d+)?)\\s?cm${FIN}`), (m, n) => (n === "1" ? "un centímetro" : `${n} centímetros`))
    .replace(
      /(?<![\p{L}\p{N}\-_.,])(\d{1,3}(?:\.\d{3})+|\d+)(?:([.,])(\d+))?(\s?%)?(?![\p{L}\p{N}])/gu,
      (m, ent, sep, dec, pct, off, full) => {
        if (sep === "." && dec && dec.length === 3) return m;
        const n = Number(ent.replace(/\./g, ""));
        if (!Number.isSafeInteger(n) || n >= 1e12) return m;
        const sigue = full.slice(off + m.length);
        const apocope = n < 1000 && !dec && !pct && /^\s+\p{L}/u.test(sigue) && !/^\s+(y|o|e|u|a|en|de|del|al|que|por|para|con|se|es)(?!\p{L})/iu.test(sigue);
        let s = numeroALetras(n, apocope);
        // femenino delante de "series", "repeticiones", "vueltas"…: "1 serie" → "una serie", "21 repeticiones" → "veintiuna"
        if (apocope && FEM.test(sigue)) s = s.replace(/veintiún$/, "veintiuna").replace(/(^| )un$/, "$1una");
        if (dec) s += (sep === "," ? " coma " : " punto ") + (dec.length <= 3 && dec[0] !== "0" ? numeroALetras(Number(dec)) : digitos(dec));
        if (pct) s += " por ciento";
        return s;
      },
    );
}

// ── Texto que lee cada motor ─────────────────────────────────────────────────────────────────────────────────────────
// "pronuncia" de la ficha: reemplazos solo para la voz, en el orden en que están escritos, distinguiendo mayúsculas
// (text.split(from).join(to), igual que siempre con Piper).
// Con Chatterbox se usan solo las grafías de palabras en inglés ("Ketelbel", "uál bol") y se saltean los trucos propios de
// Piper: palabras partidas ("re corrrido"), la r reforzada ("Rr…", "rrr"), la ñ escrita "ni" y las entradas que solo cambian
// tildes. A Chatterbox le meten pausas. Encima va plantilla/pronunciacion-chatterbox.json, que gana.
const base = (s) => s.normalize("NFC").toLowerCase().replace(/ñ/g, "ni").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .replace(/r+/g, "r").replace(/y/g, "i").replace(/[\s-]/g, "");
// la r reforzada de Piper ("Rrouméinian", "rrr") se escribe normal: Chatterbox ya la hace vibrante
const sinTrucos = (v) => v.replace(/(^|[\s-])([Rr])r+/g, "$1$2").replace(/r{3,}/g, "rr");
const propio = () => Object.entries(JSON.parse(readFileSync(join(HERE, "pronunciacion-chatterbox.json"), "utf8"))).filter(([k]) => !k.startsWith("_"));

// Devuelve [[de, a], …] en orden. Las claves de pronunciacion-chatterbox.json que también están en la ficha cambian su valor
// ahí mismo; las demás se aplican al final y solo a palabras enteras.
export function mapaChatterbox(pronuncia = {}) {
  const ficha = new Map(Object.entries(pronuncia).filter(([k]) => !k.startsWith("_")).map(([k, v]) => [k, sinTrucos(v)]).filter(([k, v]) => base(k) !== base(v)));
  const extra = [];
  for (const [k, v] of propio()) (ficha.has(k) ? ficha.set(k, v) : extra.push([k, v]));
  return { ficha: [...ficha], extra };
}

export function textoVoz(texto, pronuncia = {}, motor = "piper") {
  let out = String(texto).replace(/\*\*/g, "");
  if (motor === "piper") {
    for (const [from, to] of Object.entries(pronuncia)) if (!from.startsWith("_")) out = out.split(from).join(to);
    return out;
  }
  const { ficha, extra } = mapaChatterbox(pronuncia);
  for (const [from, to] of ficha) out = out.split(from).join(to);
  for (const [k, v] of extra) {
    const safe = k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    out = out.replace(new RegExp(`(?<![\\p{L}\\p{N}])${safe}(?![\\p{L}\\p{N}])`, "gu"), v);
  }
  return numerosEnLetras(out);
}

// Oraciones de una línea (para rehacerlas por separado con Whisper).
export const oraciones = (s) => String(s).replace(/\*\*/g, "").trim().split(/(?<=[.!?…])\s+(?=[¿¡"«A-ZÁÉÍÓÚÑ0-9])/u).filter(Boolean);

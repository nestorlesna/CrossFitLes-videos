// Clases «seguí la clase» (follow-along) 16:9: arma <proyecto>/index.html desde <proyecto>/guion.json
// (copia de Clases/fichas/<slug>.json) + audio_engine_meta.json. Reutiliza el personaje (plantilla/runtime.js) y los
// helpers de poses de plantilla/build-index.mjs; suma cronómetro, contador de repeticiones, pausas con la miniatura del
// próximo ejercicio, 3-2-1, consejos en inglés y castellano y tarjetas «vista de arriba». Formato: GENERAR_CLASES.md.
//
// buildClase(dir)                → index.html + plan.json (tiempos de todo: lo usan sonidos.py, YouTube y snapshots)
// buildClase(dir, { lab: poses }) → laboratorio: una escena de 1,4 s por pose (para revisar poses y sacar miniaturas)
// buildClase(dir, { thumb: true }) → <dir>/miniatura/index.html (miniatura de YouTube 1920×1080 → 1280×720)
//
// Personaje 3D (ficha con "personaje3d": "<slug>.poses3d.js"): en lugar del muñeco 2D va el personaje de Mixamo
// (plantilla/clase/3d/), con los mismos tiempos; make-clase copia el motor, las posturas y el modelo al proyecto.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { normalizePose } from "../build-index.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const PLANTILLA = resolve(HERE, "..");
const RIG = { x: 1390, y: 844, scale: 1.05 }; // piso en y ≈ 880
const POSE_KEYS = ["s", "t", "b", "hd", "ua", "fa", "s2", "t2", "ua2", "fa2", "rx", "ry", "ft", "ft2", "hx", "hy", "ed", "lr", "al", "hb", "bf", "bx", "by", "g2", "hx2", "hy2", "ed2", "wr", "wr2", "cv", "fx", "dh", "pz", "rp", "ul", "fl", "ll", "ll2", "cs"];
export const THUMB_AT = 1.2;
const PIP_LEAD = 3; // los 3 pips: en los 3 segundos antes de que arranque el ejercicio
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;");
const r3 = (n) => +n.toFixed(3);
export const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

// Poses: "X@L" = la pose X mirando para el otro lado (fx −1): el lado 2 de los ejercicios de un lado.
function poseTable(spec) {
  const out = Object.fromEntries(Object.entries(spec.poses || {}).map(([k, v]) => [k, normalizePose(v)]));
  const need = new Set();
  const scan = (x) => { if (typeof x === "string" && x.endsWith("@L")) need.add(x); else if (Array.isArray(x)) x.forEach(scan); else if (x && typeof x === "object") Object.values(x).forEach(scan); };
  scan(spec.bloques); scan(spec.initialPose); scan(spec.miniatura);
  for (const k of need) {
    const b = k.slice(0, -2);
    if (!out[b]) { if (spec.personaje3d) continue; throw new Error(`pose desconocida "${b}" (en ${k})`); }
    // el runtime espeja alrededor de la cadera: se corre rx para que la figura quede espejada alrededor de x = 0
    const p = out[b], rad = (d) => (d * Math.PI) / 180;
    const hipX = p.rx + Math.sin(rad(p.s)) * 230 + Math.sin(rad(p.t)) * 240;
    // (hx/hx2, los puntos de agarre de las manos, son absolutos: se corren igual)
    // dxL (en la pose de la ficha): corrimiento extra de la versión espejada, para poses que no están centradas en x = 0
    const d = -2 * hipX + (spec.poses[b].dxL ?? 0);
    out[k] = { ...p, fx: -1, rx: +(p.rx + d).toFixed(2), hx: +(p.hx + d).toFixed(2), hx2: +(p.hx2 + d).toFixed(2) };
  }
  return out;
}

// Bloques → línea de tiempo. Cada bloque dura lo que dice la ficha (los tiempos del original, al segundo).
//   portada { dur }                         título; el personaje queda en initialPose
//   pausa   { dur }                         descanso: cronómetro, «a continuación», miniatura; el personaje se acomoda
//   ejercicio { en, es, dur?, espera?, reps?, rep | repAlt, entrada, moves, card, consejos, voz, preview }
//   cierre  { dur }
export function timeline(spec) {
  let t = 0, n = 0;
  const bloques = spec.bloques.map((b, i) => {
    const dur = b.dur ?? b.espera;
    if (!(dur > 0)) throw new Error(`bloque ${i + 1}: falta dur`);
    const o = { ...b, i, id: `b${String(i + 1).padStart(2, "0")}`, start: r3(t), dur, end: r3(t + dur) };
    if (b.tipo === "ejercicio") o.num = ++n;
    t += dur;
    return o;
  });
  const ejercicios = bloques.filter((b) => b.tipo === "ejercicio");
  bloques.forEach((b, i) => {
    b.next = bloques.slice(i + 1).find((x) => x.tipo === "ejercicio") || null;
    b.prev = bloques[i - 1] || null;
  });
  return { bloques, ejercicios, total: r3(t), N: ejercicios.length };
}

// Duración de un clip de voz (s) o 0.
const vdur = (voice, id) => voice[id]?.duration_s || 0;

export function buildClase(projectDir, { thumb = false, lab = null } = {}) {
  const P = resolve(projectDir);
  const spec = JSON.parse(readFileSync(join(P, "guion.json"), "utf8"));
  const metaPath = join(P, "audio_engine_meta.json");
  const meta = !thumb && !lab && existsSync(metaPath) ? JSON.parse(readFileSync(metaPath, "utf8")) : { voices: [] };
  const voice = Object.fromEntries((meta.voices || []).map((v) => [v.id, v]));
  const warnings = [];
  // en 3D las posturas salen del archivo personaje3d: las 2D de la ficha son opcionales (si falta una, pose vacía)
  const poses = spec.personaje3d ? new Proxy(poseTable(spec), { get: (o, k) => o[k] ?? (typeof k === "string" ? {} : undefined) }) : poseTable(spec);
  const R = { ...RIG, ...(spec.rig || {}) };
  if (lab) spec.bloques = lab.map((p) => ({ tipo: "lab", dur: 1.4, pose: p }));
  if (thumb) spec.bloques = [{ tipo: "thumb", dur: THUMB_AT + 0.6 }];
  const T = timeline(spec);
  const { bloques, ejercicios, total, N } = T;
  const d3 = !!spec.personaje3d;

  // ── Movimientos del personaje (tiempos absolutos) ─────────────────────────────────────────────────────────────────
  // seqAt: encadena [[pose, dur], …] desde t; devuelve el tiempo final.
  // [pose, dur, "cut"] = el personaje se esfuma y aparece en la pose (cambios de posición que no se pueden interpolar).
  const raw = [], cutTimes = [];
  const seqAt = (list, t) => {
    for (const [to, d, modo] of list) {
      if (modo === "cut") { cutTimes.push(r3(t)); raw.push({ to, at: r3(t + 0.2), dur: 0.04, ease: "none" }); }
      else raw.push({ to, at: r3(t), dur: d });
      t += d;
    }
    return t;
  };
  const reps = [], cardSegs = [];
  for (const b of bloques) {
    if (b.tipo === "lab") { raw.push({ to: b.pose, at: b.start + 0.05, dur: 0.04 }); continue; }
    if (b.tipo === "pausa" || b.tipo === "portada") {
      // el personaje se acomoda para lo que sigue: «entrada» del próximo ejercicio, desde el comienzo de la pausa
      const nx = b.next;
      if (nx?.entrada && b.next === bloques[b.i + 1]) seqAt(nx.entrada, b.start + (b.tipo === "portada" ? Math.max(0.6, b.dur - nx.entrada.reduce((a, [, d]) => a + d, 0) - 0.6) : 0.5));
      continue;
    }
    if (b.tipo === "cierre") { if (b.entrada) seqAt(b.entrada, b.start + 0.5); continue; }
    if (b.tipo !== "ejercicio") continue;
    let t0 = b.start;
    // ejercicio encadenado (sin pausa antes): la entrada va al principio del ejercicio
    if (b.entrada && b.prev?.tipo === "ejercicio") t0 = seqAt(b.entrada, b.start + 0.1);
    for (const m of b.moves || []) {
      if (m.loop) { // respiración en las esperas: alterna poses cada step hasta el final del bloque
        let t = b.start + m.at, i = 0;
        while (t + m.step <= b.end - 0.2) { raw.push({ to: m.loop[i % m.loop.length], at: r3(t), dur: m.step, ease: "sine.inOut" }); t += m.step; i++; }
      } else raw.push({ ...m, at: r3(b.start + m.at) });
    }
    if (b.ciclo || b.cicloAlt) {
      // Ejercicio por tiempo con movimiento (40 s de flexiones, sentadillas…): el anillo cuenta el tiempo y el personaje
      // repite el ciclo al ritmo del original. ciclo: [[pose, fracción], …] (suman 1); cicloAlt: [cicloA, cicloB]
      // alternados (lados). segCiclo: segundos de cada ciclo.
      const seqs = b.cicloAlt || [b.ciclo], T1 = b.segCiclo || 3;
      let t = b.start + (b.cicloAt ?? Math.max(0.3, t0 - b.start)), k = 0;
      while (t + T1 <= b.end - 0.1) {
        for (const [to, f, ease] of seqs[k % seqs.length]) { raw.push({ to, at: r3(t), dur: r3(T1 * f), ease: ease || "sine.inOut" }); t += T1 * f; }
        k++;
      }
    }
    if (b.reps) {
      // Repeticiones al ritmo del original: cada una dura segPorRep (por defecto, lo que queda del bloque / reps).
      // rep: [[pose, fracción, valorTarjeta?], …] (fracciones del tiempo de una repetición); repAlt: [repA, repB] alternadas.
      const lead = b.repAt ?? Math.max(0, t0 - b.start);
      const T1 = b.segPorRep ?? (b.dur - lead - 0.3) / b.reps;
      const times = [];
      let t = b.start + lead;
      for (let k = 0; k < b.reps; k++) {
        const seq = b.repAlt ? b.repAlt[k % b.repAlt.length] : b.rep;
        times.push(r3(t));
        for (const [to, f, v] of seq) {
          raw.push({ to, at: r3(t), dur: r3(T1 * f), ease: "sine.inOut" });
          if (v != null && b.card) cardSegs.push({ blk: b.id, t0: r3(t), t1: r3(t + T1 * f), v });
          t += T1 * f;
        }
      }
      if (t > b.end + 0.01) warnings.push(`${b.en}: las ${b.reps} repeticiones (${T1.toFixed(2)} s c/u) pasan el bloque por ${(t - b.end).toFixed(1)} s`);
      reps.push({ id: b.id, n: b.reps, times, segPorRep: r3(T1) });
      b.segPorRepReal = r3(T1);
    }
  }
  raw.sort((a, b) => a.at - b.at);

  const initialPose = thumb ? spec.miniatura?.pose || spec.initialPose : lab ? lab[0] : spec.initialPose;
  if (!poses[initialPose]) throw new Error(`pose desconocida "${initialPose}"`);
  const cur = { ...poses[initialPose], g: poses[initialPose].g ?? 0 };
  const initialState = { ...cur };
  const moves = (thumb ? [] : raw).map((m) => {
    if (!poses[m.to]) throw new Error(`pose desconocida "${m.to}"`);
    const from = {}, to = {};
    const keys = poses[m.to].g != null ? [...POSE_KEYS, "g"] : POSE_KEYS;
    keys.forEach((k) => { from[k] = cur[k]; to[k] = poses[m.to][k]; cur[k] = poses[m.to][k]; });
    return { keys, from, to, t: m.at, dur: m.dur, ease: m.ease || "power2.inOut" };
  });

  // ── Cronómetros (esperas y pausas), contador, pips, voz ─────────────────────────────────────────────────────────
  const rings = [];
  const sfx = []; // { tipo: tick | pip | go | ding, t }
  const vo = []; // { id, t } clips de voz
  for (const b of bloques) {
    if (b.tipo === "ejercicio" && !b.reps) rings.push({ id: b.id, t0: b.start, dur: b.dur });
    if (b.tipo === "pausa") rings.push({ id: b.id, t0: b.start, dur: b.dur });
    const empieza = b.tipo === "ejercicio" && b.start > 0;
    if (empieza) {
      // 3 pips antes de arrancar (al final de la pausa o del ejercicio anterior encadenado) y un tono largo al empezar
      for (let k = PIP_LEAD; k >= 1; k--) sfx.push({ tipo: "pip", t: r3(b.start - k) });
      sfx.push({ tipo: "go", t: b.start });
    }
    if (b.tipo === "pausa") {
      if (b.prev?.tipo === "ejercicio") sfx.push({ tipo: "ding", t: b.start });
      for (let s = Math.ceil(b.start + 1); s < b.end - PIP_LEAD - 0.5; s++) sfx.push({ tipo: "tick", t: s });
    }
  }
  // Voz: al empezar la pausa (o la portada) se anuncia lo que sigue: el nombre en inglés (Kokoro) y después en
  // castellano (Daniela), si entra antes del primer pip. En un ejercicio encadenado (sin pausa) se anuncia al arrancar.
  for (const e of ejercicios) {
    const b = e.prev;
    const idEn = `${e.id}-en`, idEs = `${e.id}-es`;
    const dEn = vdur(voice, idEn), dEs = vdur(voice, idEs);
    if (!dEn && !dEs) { if (!lab && !thumb && e.voz) warnings.push(`${e.en}: sin voz generada`); continue; }
    let t, limite;
    if (b && (b.tipo === "pausa" || b.tipo === "portada")) {
      t = b.tipo === "portada" ? b.start + Math.max(0.6, b.dur - 6.5) : b.start + 0.6;
      limite = e.start - PIP_LEAD - 0.25;
    } else { t = e.start + 0.4; limite = e.start + 6; }
    if (dEn) { vo.push({ id: idEn, t: r3(t) }); t += dEn + 0.15; }
    if (dEs && t + dEs <= limite) vo.push({ id: idEs, t: r3(t) });
    else if (dEs) warnings.push(`${e.en}: no entra la voz en castellano antes de los pips (pausa de ${b?.dur ?? 0} s): va solo el nombre en inglés`);
  }
  if (spec.vozCierre && vdur(voice, "cierre-es")) { const c = bloques.find((x) => x.tipo === "cierre"); if (c) vo.push({ id: "cierre-es", t: r3(c.start + 0.6) }); }

  // ── Consejos (franja de abajo): rotan dentro del ejercicio; en la pausa, el primero del próximo ─────────────────────
  const tips = [];
  for (const b of bloques) {
    if (b.tipo === "ejercicio" && b.consejos?.length) {
      const k = b.consejos.length, d = b.dur / k;
      b.consejos.forEach((c, j) => tips.push({ id: `${b.id}-t${j}`, start: r3(b.start + j * d), dur: r3(d), ...c }));
    }
    if (b.tipo === "pausa" && b.next) {
      const c = b.next.consejoPausa || b.next.consejos?.[0];
      if (c) tips.push({ id: `${b.id}-t`, start: b.start, dur: b.dur, ...c, prep: true });
    }
  }

  // ── Tarjetas «vista de arriba» (lo que no se ve de perfil): torsion (acostado), 9090 ─────────────────────────────
  // (con el personaje 3D no hacen falta: la cámara ya muestra el ejercicio desde donde se entiende)
  const cards = bloques.filter((b) => b.tipo === "ejercicio" && b.card && !d3).map((b) => ({
    id: b.id, tipo: b.card.tipo, start: b.start, end: b.end, v0: b.card.desde ?? 0,
    segs: cardSegs.filter((s) => s.blk === b.id), label: b.card.label || {},
  }));

  // ── HTML ─────────────────────────────────────────────────────────────────────────────────────────────────────────
  const clip = (id, start, dur, cls, inner, track, extra = "") =>
    `<div id="${id}" class="clip ${cls}" data-start="${r3(start)}" data-duration="${r3(dur)}" data-track-index="${track}"${extra}><div class="inner">${inner}</div></div>`;
  const ring = (id, n, cls = "") => `<svg class="ring ${cls}" viewBox="0 0 240 240"><circle cx="120" cy="120" r="100" class="ring-bg"/>
        <circle id="ring-${id}" cx="120" cy="120" r="100" class="ring-fg" pathLength="1" stroke-dasharray="1 1" transform="rotate(-90 120 120)"/>
        <text id="num-${id}" class="ring-num" x="120" y="${cls === "small" ? 150 : 156}" text-anchor="middle">${n}</text></svg>`;
  // textos de pantalla en castellano; en inglés quedan solo el nombre del ejercicio (arriba del castellano) y REPS / HOLD
  const cantidad = (e) => (e.reps ? { en: `${e.reps} REPS`, es: `${e.reps} repeticiones` } : { en: `${e.dur} SEGUNDOS`, es: "" });
  const lado = (e) => (e.lado ? `<div class="side"><b>LADO ${e.lado}</b></div>` : "");
  const html2 = [];
  for (const b of bloques) {
    if (b.tipo === "ejercicio") {
      const q = cantidad(b);
      const counter = b.reps
        ? `<div class="reps"><div class="reps-n"><span id="rep-${b.id}">1</span><small>/${b.reps}</small></div><div class="lbl"><b>REPS</b> repeticiones</div></div>`
        : `<div class="hold">${ring(b.id, b.dur)}<div class="lbl">${b.ciclo || b.cicloAlt ? "<b>TIME</b> seguí el ritmo" : "<b>HOLD</b> aguantá"}</div></div>`;
      html2.push(clip(`ex-${b.id}`, b.start, b.dur, "panel ex", `<div class="badge">EJERCICIO ${b.num} / ${N}</div>
        <h1 class="name-en">${esc(b.en)}</h1><div class="name-es">${esc(b.es)}</div>
        <div class="chips">${lado(b)}<div class="qty"><b>${esc(q.en)}</b>${q.es ? `<span>${esc(q.es)}</span>` : ""}</div></div>
        ${counter}`, 3));
    }
    if (b.tipo === "pausa" && b.next) {
      const nx = b.next, q = cantidad(nx);
      html2.push(clip(`pa-${b.id}`, b.start, b.dur, "panel pausa", `<div class="rest-row"><div><div class="rest-en">DESCANSO</div></div>${ring(b.id, b.dur, "small")}</div>
        <div class="next-lbl"><b>A CONTINUACIÓN</b></div>
        <div class="preview">${d3 ? `<img data-pose3d="${nx.id}" alt=""/>` : `<img src="assets/prox/${nx.id}.png" alt=""/>`}</div>
        <div class="next-en">${esc(nx.en)}</div><div class="next-es">${esc(nx.es)}</div>
        <div class="next-q"><b>${esc(q.en)}${nx.lado ? ` · LADO ${nx.lado}` : ""}</b></div>`, 3));
      html2.push(clip(`cd-${b.id}`, b.end - PIP_LEAD, PIP_LEAD, "countdown", [3, 2, 1].map((k, i) => `<span id="cd-${b.id}-${i}">${k}</span>`).join(""), 8));
    }
    if (b.tipo === "portada") {
      const nx = b.next, tot = fmt(total);
      html2.push(clip(`po-${b.id}`, b.start, b.dur, "panel portada", `<div class="badge">${esc(spec.badge || "CLASE GUIADA")}</div>
        <h1 class="hero-en">${(spec.titulo?.en || [spec.name]).map((l) => `<span>${esc(l)}</span>`).join("")}</h1>
        <div class="hero-es">${esc(spec.titulo?.es || spec.nameEs || "")}</div>
        <div class="chips"><div class="qty"><b>${N} EJERCICIOS</b></div><div class="qty"><b>${tot} MIN</b><span>sin equipamiento</span></div></div>
        ${nx ? `<div class="first"><b>PRIMERO:</b> ${esc(nx.en)} <span>· ${esc(nx.es)}</span></div>` : ""}
`, 3));
      if (nx && b.next === bloques[b.i + 1]) html2.push(clip(`cd-${b.id}`, b.end - PIP_LEAD, PIP_LEAD, "countdown", [3, 2, 1].map((k, i) => `<span id="cd-${b.id}-${i}">${k}</span>`).join(""), 8));
    }
    if (b.tipo === "cierre") {
      html2.push(clip(`ci-${b.id}`, b.start, b.dur, "panel portada cierre", `<div class="badge">CLASE TERMINADA</div>
        <h1 class="hero-en"><span>${esc(spec.cierre?.titulo || "¡MUY BIEN!")}</span></h1><div class="hero-es">${esc(spec.cierre?.es || "Terminaste la clase.")}</div>`, 3));
    }
  }
  // cuenta 3-2-1 también cuando un ejercicio sigue a otro sin pausa
  for (const e of ejercicios) if (e.prev?.tipo === "ejercicio") html2.push(clip(`cd-${e.id}`, e.start - PIP_LEAD, PIP_LEAD, "countdown", [3, 2, 1].map((k, i) => `<span id="cd-${e.id}-${i}">${k}</span>`).join(""), 8));
  const countdowns = [...html2.join("").matchAll(/id="cd-(b\d+)" class="clip countdown" data-start="([\d.]+)"/g)].map((m) => ({ id: m[1], t0: +m[2] }));

  const tipBlocks = tips.map((c) => clip(`tip-${c.id}`, c.start, c.dur, `tip${c.prep ? " prep" : ""}`, `<div class="tip-lbl">${c.prep ? "PREPARATE" : "TÉCNICA"}</div><div class="tip-txt"><p class="en">${esc(c.es)}</p></div>`, 5));
  const cardBlocks = cards.map((c) => clip(`card-${c.id}`, c.start, c.end - c.start, "card", `<div class="lbl">TOP VIEW · <span>vista de arriba</span></div>
      <svg viewBox="0 0 252 300"><g id="cg-${c.id}"></g>
      <text x="126" y="292" text-anchor="middle" class="card-en">${esc(c.label.en || "")}</text></svg><div class="card-es">${esc(c.label.es || "")}</div>`, 4));

  const audio = thumb || lab ? [] : vo.map((v) => `<audio id="vo-${v.id}" src="${voice[v.id].path}" data-start="${v.t}" data-duration="${voice[v.id].duration_s}" data-track-index="10" data-volume="1"></audio>`);
  const fondo = !thumb && !lab && existsSync(join(P, "assets", "audio", "fondo.wav"))
    ? `<audio id="fondo" src="assets/audio/fondo.wav" data-start="0" data-duration="${total}" data-track-index="11" data-volume="1"></audio>` : "";
  if (!thumb && !lab && !fondo) warnings.push("todavía no está assets/audio/fondo.wav (música + sonidos): corré make-clase sin --no-audio");

  const caps = ejercicios.map((e) => ({ start: e.prev && e.prev.tipo !== "ejercicio" ? e.prev.start : e.start }));
  const ticks = caps.slice(1).map((c) => `<div class="tick-cap" style="left:${((c.start / total) * 1760).toFixed(1)}px"></div>`).join("");
  const frames = [{ id: "all", start: 0, dur: total, kind: "step", numeral: null, stance: false, scroll: 0 }];
  const config = { total, rig: R, props: spec.props || [], cuts: thumb ? [] : cutTimes, floorScroll: 0, poses, initialState, initialPose, moves, overlays: [], frames, colors: spec.colors || null, fingers: false };
  const extra = {
    total, thumb: !!thumb, lab: !!lab,
    rings, reps, countdowns,
    panels: bloques.filter((b) => ["ejercicio", "pausa", "portada", "cierre"].includes(b.tipo)).map((b) => ({ id: `${{ ejercicio: "ex", pausa: "pa", portada: "po", cierre: "ci" }[b.tipo]}-${b.id}`, start: b.start, end: b.end })),
    tips: tips.map((c) => ({ id: `tip-${c.id}`, start: c.start, end: c.start + c.dur })),
    cards: cards.map(({ id, tipo, v0, segs }) => ({ id, tipo, v0, segs })),
    blocks: bloques.map((b) => ({ start: b.start, end: b.end, tipo: b.tipo, num: b.num || null })), N,
  };
  // Personaje 3D: cámara por bloque (la pausa ya mira como el ejercicio que viene; el lado 2, desde el otro costado)
  const C3 = { yaw: 1.0, h: 1.6, dist: 5.3, ty: 0.5, tz: 0.05, ...(spec.cam3d || {}) };
  const camOf = (e) => { const c = { ...C3, ...(e?.cam3d || {}) }; if (e?.lado === 2) c.yaw = -c.yaw; return c; };
  const ultimo = ejercicios[ejercicios.length - 1];
  const config3d = d3 ? {
    total, initialPose, cuts: thumb ? [] : cutTimes, shiftX: spec.shift3d?.x ?? 430, shiftY: spec.shift3d?.y ?? 0, fov: spec.cam3d?.fov,
    moves: (thumb ? [] : raw).map((m) => ({ to: m.to, at: m.at, dur: m.dur, ease: m.ease || "power2.inOut" })),
    cams: bloques.map((b) => ({ t0: b.start, t1: b.end, ...camOf(b.tipo === "ejercicio" ? b : b.tipo === "cierre" ? ultimo : thumb ? { cam3d: spec.miniatura?.cam3d } : b.next) })),
    previews: bloques.filter((b) => b.tipo === "pausa" && b.next).map((b) => ({ id: b.next.id, pose: b.next.preview, cam: camOf(b.next) })),
  } : null;
  const css = readFileSync(join(HERE, "styles-clase.css"), "utf8");
  const mini = spec.miniatura || {};
  const thumbCss = thumb ? `
      #stage { transform: translate(${mini.dx ?? 0}px, ${mini.dy ?? 0}px) scale(${mini.zoom ?? 1.25}); transform-origin: 1390px 880px; }
      #thumb .t-en { font-size: ${mini.size ?? 170}px; }` : "";
  const thumbHtml = thumb ? `<div id="thumb" class="clip" data-start="0" data-duration="${total}" data-track-index="7"><div class="inner">
        <div class="badge">${esc(mini.badge || "CLASE GUIADA")}</div>
        <h1 class="t-en">${(mini.head || [spec.name]).map((l) => `<span>${esc(l)}</span>`).join("")}</h1>
        <div class="t-es">${esc(mini.es || "")}</div>
        ${mini.chip ? `<div class="t-chip">${esc(mini.chip)}</div>` : ""}</div></div>` : "";
  const labHtml = lab ? bloques.map((b) => clip(`lab-${b.id}`, b.start, b.dur, "lab-name", esc(b.pose), 3)).join("\n      ") : "";

  const html = `<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter:wght@400;600;700;800&display=swap" rel="stylesheet" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>${d3 ? `
    <script>window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};</script>
    <script type="importmap">{ "imports": { "three": "./3d/lib/three/build/three.module.js", "three/addons/": "./3d/lib/three/examples/jsm/" } }</script>` : ""}
    <style>
${css}${thumbCss}
    </style>
  </head>
  <body class="${thumb ? "is-thumb" : lab ? "is-lab" : ""}">
    <!-- GENERADO por plantilla/clase/build-clase.mjs desde guion.json — no editar a mano -->
    <div id="root" data-composition-id="main" data-start="0" data-duration="${total}" data-width="1920" data-height="1080">
      <div id="bg" class="clip" data-start="0" data-duration="${total}" data-track-index="0"><div id="hatch"></div></div>
      <div id="stage" class="clip" data-start="0" data-duration="${total}" data-track-index="2">
${d3 ? `        <canvas id="gl3d" width="1920" height="1080"></canvas>` : `        <div id="floor-shadow"></div>
        <div id="floor"></div>
        <svg viewBox="0 0 1920 1080">
          <g id="athlete"><g id="rig" transform="translate(${R.x},${R.y}) scale(${R.scale})"></g></g>
          <g id="overlays"></g>
        </svg>`}
      </div>
      <div id="txt-all" class="clip" data-start="0" data-duration="${total}" data-track-index="1"><div class="inner"></div></div>
      <div id="sub-all" class="clip" data-start="0" data-duration="${total}" data-track-index="1"><div class="inner"></div></div>
      ${thumb || lab ? "" : `<div id="topbar" class="clip" data-start="0" data-duration="${total}" data-track-index="6"><div class="inner"><span><b>${esc((spec.nameEs || spec.name || "").toUpperCase())}</b></span><span id="clock">0:00 / ${fmt(total)}</span></div></div>`}
      ${html2.join("\n      ")}
      ${tipBlocks.join("\n      ")}
      ${cardBlocks.join("\n      ")}
      ${thumbHtml}${labHtml}
      ${thumb || lab ? "" : `<div id="progress" class="clip" data-start="0" data-duration="${total}" data-track-index="9"><div id="progress-fill"></div>${ticks}</div>`}
      ${audio.join("\n      ")}
      ${fondo}
    </div>
${d3 ? `    <script>window.__CLASE3D = ${JSON.stringify(config3d)};</script>
    <script type="module" src="3d/clase3d.js"></script>` : `    <script>
      window.__EX_CONFIG = ${JSON.stringify(config)};
${readFileSync(join(PLANTILLA, "runtime.js"), "utf8")}
    </script>`}
    <script>
      window.__CLASE = ${JSON.stringify(extra)};
${readFileSync(join(HERE, "clase-runtime.js"), "utf8")}
    </script>
  </body>
</html>
`;
  if (thumb) {
    const D = join(P, "miniatura");
    mkdirSync(D, { recursive: true });
    for (const f of ["hyperframes.json", "meta.json", "package.json"]) if (existsSync(join(P, f))) writeFileSync(join(D, f), readFileSync(join(P, f)));
    writeFileSync(join(D, "index.html"), html);
    return { dir: D, at: THUMB_AT };
  }
  writeFileSync(join(P, "index.html"), html);
  // Capítulos de YouTube: uno por ejercicio, desde el comienzo de la pausa que lo prepara.
  // YouTube pide capítulos de 10 s o más: si la portada es más corta, el primer ejercicio arranca en 0:00.
  const chapters = [{ t: 0, titulo: spec.capituloIntro || "Intro" }, ...ejercicios.map((e) => ({
    t: e.prev && e.prev.tipo === "pausa" ? e.prev.start : e.start,
    titulo: `${e.en} · ${e.es}${e.lado ? ` · lado ${e.lado}` : ""}${e.reps ? ` · ${e.reps} reps` : ` · ${e.dur} s`}`,
  }))];
  if (chapters[1] && chapters[1].t < 10) { chapters.shift(); chapters[0].t = 0; }
  const plan = {
    total, sfx: sfx.sort((a, b) => a.t - b.t), vo: vo.map((v) => ({ ...v, dur: voice[v.id].duration_s })),
    pausas: bloques.filter((b) => b.tipo === "pausa").map((b) => ({ t0: b.start, t1: b.end })), chapters,
    bloques: bloques.map(({ id, tipo, start, end, en, es, reps, segPorRepReal, num }) => ({ id, tipo, start, end, en, es, reps, segPorRep: segPorRepReal, num })),
  };
  if (!lab) writeFileSync(join(P, "plan.json"), JSON.stringify(plan, null, 2));
  return { total, bloques, ejercicios, warnings, chapters, plan, voices: vo.length };
}

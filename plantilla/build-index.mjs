// Builds <project>/index.html from <project>/exercise.json + audio_engine_meta.json + plantilla/runtime.js.
// Usage: node plantilla/build-index.mjs videos/<slug>
// buildIndex(dir, { thumb: true }) arma en cambio <project>/miniatura/index.html: la portada (escena hook) quieta,
// con el personaje en la pose de spec.miniatura, sin subtítulo, barra de progreso ni audio → miniatura de YouTube.
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
export const VO_LEAD = 0.25; // voice starts this long after its frame opens
const TAIL = 0.75; // breathing room after the line ends
const RIG = { x: 470, y: 1500, scale: 0.9 }; // spec.rig overrides (e.g. rowing: machine needs more room)
const POSE_KEYS = ["s", "t", "b", "hd", "ua", "fa", "s2", "t2", "ua2", "fa2", "rx", "ry", "ft", "ft2", "hx", "hy", "ed", "lr", "al", "hb", "bf", "bx", "by", "g2", "hx2", "hy2", "ed2", "wr", "wr2", "cv", "fx", "dh", "pz", "rp", "ul", "fl", "ll", "ll2", "cs", "sh"];
const SHIN = 230, THIGH = 240; // = runtime.js L.shin / L.thigh
const deg = (r) => (r * 180) / Math.PI, rad = (d) => (d * Math.PI) / 180;

// Pose helpers (rig px, near ankle of the standing pose at 0,0, floor y = +34):
//   hip: [x, y]             → keeps s/t and computes rx/ry so the hip lands there (floor / kneeling poses).
//   hip + ankle: [x, y]     → solves s/t (2-bone IK, knee bows forward/up; knee: "back" flips it) — feet fixed + hip placed
//                             (rowing, squats on a box…). rx/ry = ankle.
//   + ankle2: [x, y]        → also solves the far leg (s2/t2) from the same hip (pedaling: each foot on its own pedal).
function legIK([hx, hy], [ax, ay], back) {
  const dx = hx - ax, dy = hy - ay, d = Math.min(Math.hypot(dx, dy), SHIN + THIGH - 0.5);
  const base = Math.atan2(dy, dx);
  const a = Math.acos((SHIN * SHIN + d * d - THIGH * THIGH) / (2 * SHIN * d));
  const k1 = { x: ax + Math.cos(base + a) * SHIN, y: ay + Math.sin(base + a) * SHIN };
  const k2 = { x: ax + Math.cos(base - a) * SHIN, y: ay + Math.sin(base - a) * SHIN };
  const fwd = k1.y < k2.y ? k1 : k2; // knee up (seated / squatting): the higher solution
  const K = back ? (fwd === k1 ? k2 : k1) : fwd;
  const H = { x: ax + Math.cos(base) * d, y: ay + Math.sin(base) * d };
  return { s: +deg(Math.atan2(K.x - ax, -(K.y - ay))).toFixed(2), t: +deg(Math.atan2(H.x - K.x, -(H.y - K.y))).toFixed(2) };
}
export function normalizePose(p) {
  const q = { s: 0, t: 0, b: 0, hd: 0, ua: 6, fa: 6, rx: 0, ry: 0, ft: 0, hx: 70, hy: -20, ed: 1, lr: 0, al: 1, hb: 0, bf: 0, bx: 0, by: 0, cv: 0, fx: 1, dh: 0, pz: 0, rp: 0, ul: 1, fl: 1, ll: 1, ll2: 1, cs: 0, sh: 0, ...p };
  if (p.hip && p.ankle) {
    Object.assign(q, legIK(p.hip, p.ankle, p.knee === "back"));
    q.rx = p.ankle[0]; q.ry = p.ankle[1];
    if (p.ankle2) { const f = legIK(p.hip, p.ankle2, p.knee === "back"); q.s2 = f.s; q.t2 = f.t; }
  } else if (p.hip) {
    q.rx = +(p.hip[0] - Math.sin(rad(q.s)) * SHIN - Math.sin(rad(q.t)) * THIGH).toFixed(2);
    q.ry = +(p.hip[1] + Math.cos(rad(q.s)) * SHIN + Math.cos(rad(q.t)) * THIGH).toFixed(2);
  }
  delete q.hip; delete q.ankle; delete q.ankle2; delete q.knee;
  q.s2 ??= q.s; q.t2 ??= q.t; q.ua2 ??= q.ua; q.fa2 ??= q.fa; q.ft2 ??= q.ft;
  q.g2 ??= -1; q.hx2 ??= q.hx; q.hy2 ??= q.hy; q.ed2 ??= q.ed; q.wr ??= 0; q.wr2 ??= q.wr;
  return q;
}

// Move sugar → plain moves (times relative to the frame):
//   { loop: ["A","B"], at, step, count | until }  alternates poses every `step` s (running, rowing strokes…)
//                                                  until: "end" = hasta el final de la escena (se expande ya con la duración real)
//   { seq: [["A", dur], ["B", dur], …], at, count | until }  repeats a sequence of poses with their own durations
//   { cut: "POSE", at }                            hides the athlete ~0.45 s and jumps to POSE (unrelated positions)
export function expandMoves(f, frameDur) {
  const out = [], cuts = [];
  for (const m of f.moves || []) {
    if ((m.loop || m.seq) && m.until === "end" && frameDur == null) continue; // still unknown: no extiende la escena
    if (m.loop || m.seq) {
      const seq = m.seq || m.loop.map((k) => [k, m.step || 0.4]);
      let t = m.at, i = 0, n = 0;
      const end = m.until === "end" ? frameDur - 0.15 : m.until ?? Infinity, count = m.count ?? Infinity;
      while (n < count) {
        const [to, dur] = seq[i % seq.length];
        if (t + dur > end + 1e-6) break;
        out.push({ to, at: +t.toFixed(3), dur, ease: m.ease || "sine.inOut" });
        t += dur; i++;
        if (i % seq.length === 0) n++;
      }
    } else if (m.cut) {
      cuts.push(m.at);
      out.push({ to: m.cut, at: +(m.at + 0.2).toFixed(3), dur: 0.04, ease: "none" });
      if (m.grip != null) out.push({ grip: m.grip, at: +(m.at + 0.2).toFixed(3), dur: 0.04 });
    } else out.push(m);
  }
  return { moves: out, cuts };
}

// hyperframes ≥ 0.8 guarda los snapshots en .hyperframes/artifacts/snapshots/<id>/ (antes: snapshots/).
// collectShots copia la tanda más nueva a <dir>/snapshots/ para que las rutas de siempre sigan funcionando.
export function collectShots(dir) {
  const base = join(dir, ".hyperframes", "artifacts", "snapshots");
  const out = join(dir, "snapshots");
  if (!existsSync(base)) return out;
  const runs = readdirSync(base).map((d) => join(base, d)).filter((d) => statSync(d).isDirectory());
  if (!runs.length) return out;
  const last = runs.sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)[0];
  if (existsSync(out) && statSync(out).mtimeMs > statSync(last).mtimeMs) return out;
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  for (const f of readdirSync(last)) copyFileSync(join(last, f), join(out, f));
  return out;
}

// ── Video corto (sin voz): la escena de portada (título + tags + movimiento) con 2–3 repeticiones del ejercicio ──
// Toma los `moves` de la portada de la ficha: si traen un ciclo (`seq` / `loop` con until "end") lo repite `n` veces (count);
// si son solo transiciones (`to`/`cut`), repite toda la cadena n veces. n = 3 por defecto; 2 si el video pasaría de CORTO_MAX s;
// si queda por debajo de CORTO_MIN s (ejercicios muy rápidos: correr, saltos) suma repeticiones hasta llegar.
export const CORTO_MIN = 8, CORTO_MAX = 16, CORTO_COLA = 0.8, CORTO_GAP = 0.35;
function pickReps(lead, cyc) {
  let n = 3;
  if (lead + n * cyc + CORTO_COLA > CORTO_MAX) n = 2;
  while (lead + n * cyc + CORTO_COLA < CORTO_MIN && n < 40) n++;
  return n;
}
export function cortoMoves(hook, initialPose) {
  const ms = hook.moves || [];
  const S = ms.find((m) => (m.loop || m.seq) && m.until === "end");
  if (S) {
    const cyc = (S.seq || S.loop.map((k) => [k, S.step || 0.4])).reduce((a, [, d]) => a + d, 0);
    const n = pickReps(S.at, cyc);
    const { until, ...rest } = S;
    return { moves: [...ms.filter((m) => m !== S), { ...rest, count: n }], reps: n, total: +(S.at + n * cyc + CORTO_COLA).toFixed(2) };
  }
  const end = (m) => m.at + (m.dur ?? 0.3);
  const D = Math.max(0.5, ...ms.map(end));
  const first = ms.find((m) => m.cut || m.to), last = [...ms].reverse().find((m) => m.to || m.cut);
  const startPose = first?.cut || initialPose, endPose = last?.to || last?.cut;
  // Si la cadena no vuelve a la pose inicial, se agrega un regreso suave antes de cada repetición.
  // Funciona también cuando la cadena empieza con `cut` (los hooks del dataset suelen hacerlo): así no
  // se repite el fundido del `cut` en cada vuelta.
  const reset = endPose !== startPose;
  const R = reset ? 0.4 : 0, C = D + CORTO_GAP + R;
  const n = pickReps(0, C);
  const out = [];
  for (let r = 0; r < n; r++) {
    const off = +(r * C).toFixed(3);
    if (r > 0 && reset) out.push({ to: startPose, at: +(off - R).toFixed(3), dur: 0.3 });
    ms.forEach((m) => {
      // La rep anterior ya terminó en la pose inicial o el reset dejó la pose lista: no repetir el cut inicial.
      if (r > 0 && m.cut && (endPose === startPose || (reset && m.at === 0))) return;
      out.push({ ...m, at: +(m.at + off).toFixed(3) });
    });
  }
  return { moves: out, reps: n, total: +(n * C - CORTO_GAP + CORTO_COLA).toFixed(2) };
}

export const THUMB_AT = 2.6; // instante de la miniatura: entradas de texto, tags y personaje ya completas

export function buildIndex(projectDir, { thumb = false, corto = false } = {}) {
  const P = resolve(projectDir);
  const spec = JSON.parse(readFileSync(join(P, "exercise.json"), "utf8"));
  const metaPath = join(P, "audio_engine_meta.json");
  const meta = existsSync(metaPath) ? JSON.parse(readFileSync(metaPath, "utf8")) : { voices: [] };
  const voice = Object.fromEntries((meta.voices || []).map((v) => [v.id, v]));
  const warnings = [];
  const OUTDIR = thumb ? join(P, "miniatura") : corto ? join(P, "corto") : P;

  const poses = Object.fromEntries(Object.entries(spec.poses).map(([k, v]) => [k, normalizePose(v)]));
  const RIGX = { ...RIG, ...(spec.rig || {}) };
  const cutTimes = [];
  let frames = spec.frames.map((f, i) => {
    const e = expandMoves(f);
    return { ...f, rawMoves: f.moves, moves: e.moves, cutsRel: e.cuts, id: f.id || String(i + 1).padStart(2, "0") };
  });
  if (thumb) {
    const hook = frames.find((f) => f.kind === "hook") || frames[0];
    frames = [{ ...hook, moves: [], rawMoves: null, cutsRel: [], overlays: [], chips: null, numeral: null, min: THUMB_AT + 0.4 }];
    voice[hook.id] = undefined;
  }

  let cortoInfo = null;
  if (corto) {
    const hook = frames.find((f) => f.kind === "hook") || frames[0];
    cortoInfo = cortoMoves({ ...hook, moves: hook.rawMoves }, spec.initialPose || Object.keys(poses)[0]);
    frames = [{ ...hook, moves: [], rawMoves: cortoInfo.moves, cutsRel: [], min: cortoInfo.total }];
    frames[0].moves = expandMoves({ moves: cortoInfo.moves }).moves;
    frames[0].cutsRel = expandMoves({ moves: cortoInfo.moves }).cuts;
    Object.keys(voice).forEach((k) => (voice[k] = undefined));
  }

  // Durations: voice-driven, never shorter than the frame's last scheduled action.
  let t = 0;
  for (const f of frames) {
    const v = voice[f.id];
    const acts = [...(f.moves || []).map((m) => m.at + m.dur), ...(f.overlays || []).map((o) => o.at + 0.6), ...(f.chips || []).map((c) => c.at + 0.5)];
    const need = Math.max(f.min || 4, v ? VO_LEAD + v.duration_s + TAIL : 0, acts.length ? Math.max(...acts) + 0.45 : 0);
    if (!v && !thumb && !corto) warnings.push(`frame ${f.id}: sin voz generada`);
    f.start = +t.toFixed(3);
    f.dur = +need.toFixed(3);
    t += f.dur;
  }
  const total = +t.toFixed(3);
  frames.forEach((f) => { if (f.rawMoves) f.moves = expandMoves({ moves: f.rawMoves }, f.dur).moves; });
  frames.forEach((f) => f.cutsRel.forEach((c) => cutTimes.push(+(f.start + c).toFixed(3))));

  // Moves → absolute fromTo tweens with explicit from-state (seek-safe).
  const mini = spec.miniatura || {};
  const initialPose = thumb ? mini.pose || spec.initialPose || Object.keys(poses)[0] : spec.initialPose || Object.keys(poses)[0];
  if (!poses[initialPose]) throw new Error(`miniatura: pose desconocida "${initialPose}"`);
  const cur = { ...poses[initialPose], g: thumb ? mini.grip ?? poses[initialPose].g ?? 0 : spec.initialGrip ?? poses[initialPose].g ?? 0 };
  const initialState = { ...cur };
  const all = [];
  frames.forEach((f) => (f.moves || []).forEach((m) => all.push({ ...m, t: f.start + m.at, frame: f.id })));
  all.sort((a, b) => a.t - b.t);
  const moves = all.map((m) => {
    if (m.grip != null) {
      const mv = { keys: ["g"], from: { g: cur.g }, to: { g: m.grip }, t: +m.t.toFixed(3), dur: m.dur, ease: m.ease };
      cur.g = m.grip;
      return mv;
    }
    if (!poses[m.to]) throw new Error(`frame ${m.frame}: pose desconocida "${m.to}"`);
    const from = {}, to = {};
    // Una pose puede traer su agarre ("g": 0/1): se mezcla junto con el resto de la pose.
    const keys = poses[m.to].g != null ? [...POSE_KEYS, "g"] : POSE_KEYS;
    keys.forEach((k) => { from[k] = cur[k]; to[k] = poses[m.to][k]; cur[k] = poses[m.to][k]; });
    return { keys, from, to, t: +m.t.toFixed(3), dur: m.dur, ease: m.ease };
  });

  const overlays = [];
  frames.forEach((f) =>
    (f.overlays || []).forEach((o) => {
      const end = o.out != null ? f.start + o.out : f.start + f.dur - 0.35;
      overlays.push({ ...o, t: +(f.start + o.at).toFixed(3), end: +end.toFixed(3) });
    }),
  );

  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const clip = (id, f, cls, inner, track, innerAttrs = "") =>
    `<div id="${id}" class="clip ${cls}" data-start="${f.start}" data-duration="${f.dur}" data-track-index="${track}"><div class="inner"${innerAttrs}>${inner}</div></div>`;

  const runtimeFrames = frames.map((f) => {
    const rf = { id: f.id, start: f.start, dur: f.dur, kind: f.kind || "step", numeral: f.numeral || null, stance: !!f.stance, shrink: f.shrink, scroll: thumb ? 0 : f.scroll ?? null };
    if (f.topview) rf.topview = { angle: f.topview.angle ?? -62, at: f.topview.at === null ? null : f.topview.at ?? 1.0, dur: f.topview.dur ?? 1.6, back: f.topview.back ?? null, mode: f.topview.mode || null, from: f.topview.from ?? 1, plates: !!f.topview.plates, pads: f.topview.pads || null, cable: !!f.topview.cable, ...(f.topview.mode === "libre" ? { grupos: (f.topview.grupos || []).map((g) => ({ anim: g.anim || null })) } : {}) };
    if (f.keys) {
      const v = voice[f.id];
      rf.keyTimes = f.keys.map((k, i) => {
        const cue = (typeof k === "object" && k.cue) || null;
        const w = cue && (v?.words || []).find((w) => w.text.toLowerCase().normalize("NFD").replace(/[^a-z]/g, "").startsWith(cue));
        const rel = w ? VO_LEAD + w.start - 0.1 : (typeof k === "object" && k.at) ?? 1.0 + i * 1.3;
        return +(f.start + rel).toFixed(3);
      });
    }
    if (f.chips) rf.chips = f.chips.map((c) => +(f.start + c.at).toFixed(3));
    return rf;
  });

  const textBlocks = frames.map((f) => {
    const head = f.head.map((h) => `<span class="hl">${esc(h)}</span>`).join("");
    const hero = f.kind === "hook";
    let inner = `<div class="badge">${esc(f.badge || "")}</div><h1 class="headline${hero ? " hero" : ""}">${head}</h1>`;
    if (f.sub) inner += `<p class="subline">${esc(f.sub)}</p>`;
    if (hero && spec.tags?.length) inner += `<div class="tags">${spec.tags.map((x) => `<span class="chip-tag">${esc(x)}</span>`).join("")}</div>`;
    if (f.keys)
      inner += `<ul id="keys-${f.id}" class="keys">${f.keys
        .map((k, i) => `<li id="key-${f.id}-${i}"><span class="tick"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span>${esc(typeof k === "object" ? k.text : k)}</span></li>`)
        .join("")}</ul>`;
    return clip(`txt-${f.id}`, f, "scene-text", inner, 3);
  });
  const numerals = frames.filter((f) => f.numeral).map((f) => clip(`num-${f.id}`, f, "numeral", esc(f.numeral), 1, ' data-layout-ignore aria-hidden="true"'));
  const subs = thumb || corto ? [] : frames.map((f) => clip(`sub-${f.id}`, f, "subtitle", `<p>${esc(f.vo)}</p>`, 5));
  const extras = [];
  frames.forEach((f) => {
    if (f.stance)
      extras.push(`<div id="fx-${f.id}" class="clip" data-start="${f.start}" data-duration="${f.dur}" data-track-index="4">
        <div id="feetcard-${f.id}" class="feetcard"><div class="lbl">VISTA DE ARRIBA</div>
          <svg viewBox="0 0 252 300">
            <rect x="52" y="70" width="52" height="130" rx="26" fill="#3B3FA3"/>
            <rect x="148" y="70" width="52" height="130" rx="26" fill="#3B3FA3"/>
            <line x1="78" y1="20" x2="78" y2="250" stroke="#E85D5D" stroke-width="4" stroke-dasharray="10 8"/>
            <line x1="174" y1="20" x2="174" y2="250" stroke="#E85D5D" stroke-width="4" stroke-dasharray="10 8"/>
            <g id="hipwidth-${f.id}" class="hipwidth"><line x1="84" y1="235" x2="168" y2="235" stroke="#1A1A1A" stroke-width="5"/>
              <path d="M84 235 l14 -10 v20 z M168 235 l-14 -10 v20 z" fill="#1A1A1A"/></g>
            <text x="126" y="290" text-anchor="middle" font-family="Inter" font-weight="800" font-size="22" fill="#1A1A1A">${esc(f.stanceLabel || "ANCHO DE CADERA")}</text>
          </svg>
        </div>
      </div>`);
    if (f.topview?.mode === "front")
      // Vista de frente con brazos que siguen la pose de perfil (runtime: frontCards). plates: discos en las manos.
      extras.push(`<div id="fx-${f.id}" class="clip" data-start="${f.start}" data-duration="${f.dur}" data-track-index="4">
        <div id="topcard-${f.id}" class="feetcard topcard"><div class="lbl">VISTA DE FRENTE</div>
          <svg viewBox="0 0 252 300">
            <line x1="114" y1="180" x2="110" y2="262" stroke="#3F3F9A" stroke-width="18" stroke-linecap="round"/>
            <line x1="138" y1="180" x2="142" y2="262" stroke="#3F3F9A" stroke-width="18" stroke-linecap="round"/>
            <rect x="100" y="88" width="52" height="94" rx="18" fill="#2FB3A6"/>
            <circle cx="126" cy="64" r="20" fill="#E8B383"/>
            <path d="M106 60 C 106 36 146 36 146 60 C 138 50 114 50 106 60 Z" fill="#6B3B1F"/>
            ${["L", "R"].map((sd) => `<line id="fcu${sd}-${f.id}" stroke="#E8B383" stroke-width="13" stroke-linecap="round"/>
            <line id="fcf${sd}-${f.id}" stroke="#E8B383" stroke-width="12" stroke-linecap="round"/>
            <circle id="fch${sd}-${f.id}" r="7" fill="#E8B383"/>${f.topview.plates ? `<circle id="fcp${sd}-${f.id}" r="13" fill="#7C7F86" stroke="#5E6168" stroke-width="3"/>` : ""}`).join("")}
            <text x="126" y="294" text-anchor="middle" font-family="Inter" font-weight="800" font-size="20" fill="#1A1A1A">${esc(f.topview.label || "HOMBROS")}</text>
          </svg>
        </div>
      </div>`);
    else if (f.topview?.mode === "cossack")
      // Cossack squat de frente (runtime: csCards): pies abiertos fijos, la cadera baja hacia un lado según la clave cs.
      extras.push(`<div id="fx-${f.id}" class="clip" data-start="${f.start}" data-duration="${f.dur}" data-track-index="4">
        <div id="topcard-${f.id}" class="feetcard topcard"><div class="lbl">VISTA DE FRENTE</div>
          <svg viewBox="0 0 252 300">
            <line x1="14" y1="272" x2="238" y2="272" stroke="#D9D2C5" stroke-width="6" stroke-linecap="round"/>
            ${["tl", "sl", "tr", "sr"].map((k) => `<line id="cs${k}-${f.id}" stroke="#3F3F9A" stroke-width="17" stroke-linecap="round"/>`).join("")}
            <rect x="40" y="254" width="36" height="16" rx="8" fill="#3B3FA3"/>
            <rect x="176" y="254" width="36" height="16" rx="8" fill="#3B3FA3"/>
            <line id="csto-${f.id}" stroke="#2FB3A6" stroke-width="46" stroke-linecap="round"/>
            <line id="csal-${f.id}" stroke="#E8B383" stroke-width="12" stroke-linecap="round"/>
            <line id="csar-${f.id}" stroke="#E8B383" stroke-width="12" stroke-linecap="round"/>
            <circle id="cshd-${f.id}" r="20" fill="#6B3B1F"/>
            <text x="126" y="294" text-anchor="middle" font-family="Inter" font-weight="800" font-size="20" fill="#1A1A1A">${esc(f.topview.label || "PIERNA ESTIRADA")}</text>
          </svg>
        </div>
      </div>`);
    else if (f.topview?.mode === "fly")
      // Aperturas vistas de arriba (runtime: flyCards): los brazos van del costado (abiertos) al frente (juntos) según la
      // clave al de la pose (1 = brazos al frente, ~0,3 = abiertos). cable: true dibuja los cables a las poleas de los costados.
      extras.push(`<div id="fx-${f.id}" class="clip" data-start="${f.start}" data-duration="${f.dur}" data-track-index="4">
        <div id="topcard-${f.id}" class="feetcard topcard"><div class="lbl">VISTA DE ARRIBA</div>
          <svg viewBox="0 0 252 300">
            ${f.topview.cable ? `<rect x="6" y="196" width="24" height="24" rx="5" fill="#2E323B"/><rect x="222" y="196" width="24" height="24" rx="5" fill="#2E323B"/>
            ${["L", "R"].map((sd) => `<line id="flc${sd}-${f.id}" stroke="#1A1A1A" stroke-width="4"/>`).join("")}` : ""}
            <rect x="80" y="134" width="92" height="56" rx="26" fill="#2FB3A6"/>
            ${["L", "R"].map((sd) => `<polyline id="fla${sd}-${f.id}" fill="none" stroke="#E8B383" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
            <circle id="flh${sd}-${f.id}" r="9" fill="#E8B383"/>`).join("")}
            <circle cx="126" cy="160" r="24" fill="#6B3B1F"/>
            <path d="M116 138 L126 124 L136 138 Z" fill="#E8B383"/>
            <text x="126" y="294" text-anchor="middle" font-family="Inter" font-weight="800" font-size="20" fill="#1A1A1A">${esc(f.topview.label || "CODOS FIJOS")}</text>
          </svg>
        </div>
      </div>`);
    else if (f.topview?.mode === "abd")
      // Abductores / aductores vistos de arriba (runtime: abdCards): sentado, los muslos se abren según la clave cs de la pose (0 juntas, 1 abiertas).
      extras.push(`<div id="fx-${f.id}" class="clip" data-start="${f.start}" data-duration="${f.dur}" data-track-index="4">
        <div id="topcard-${f.id}" class="feetcard topcard"><div class="lbl">VISTA DE ARRIBA</div>
          <svg viewBox="0 0 252 300">
            <rect x="70" y="150" width="112" height="70" rx="18" fill="#1A1A1A"/>
            ${["L", "R"].map((sd) => `<line id="abt${sd}-${f.id}" stroke="#3F3F9A" stroke-width="26" stroke-linecap="round"/>
            <circle id="abf${sd}-${f.id}" r="13" fill="#3B3FA3"/>
            <rect id="abp${sd}-${f.id}" x="-9" y="-26" width="18" height="52" rx="8" fill="#1A1A1A"/>`).join("")}
            <rect x="88" y="196" width="76" height="40" rx="18" fill="#2FB3A6"/>
            <circle cx="126" cy="230" r="22" fill="#6B3B1F"/>
            <text x="126" y="294" text-anchor="middle" font-family="Inter" font-weight="800" font-size="20" fill="#1A1A1A">${esc(f.topview.label || "ABRÍ LAS PIERNAS")}</text>
          </svg>
        </div>
      </div>`);
    else if (f.topview?.mode === "hip")
      // Multicadera de frente, de pie (runtime: hipCards): la pierna de la derecha se abre (cs > 0) o cruza (cs < 0); rodillo afuera / adentro.
      extras.push(`<div id="fx-${f.id}" class="clip" data-start="${f.start}" data-duration="${f.dur}" data-track-index="4">
        <div id="topcard-${f.id}" class="feetcard topcard"><div class="lbl">VISTA DE FRENTE</div>
          <svg viewBox="0 0 252 300">
            <line x1="14" y1="276" x2="238" y2="276" stroke="#D9D2C5" stroke-width="6" stroke-linecap="round"/>
            <line x1="112" y1="168" x2="110" y2="264" stroke="#3F3F9A" stroke-width="18" stroke-linecap="round"/>
            <rect x="96" y="262" width="28" height="12" rx="6" fill="#3B3FA3"/>
            <line id="hpl-${f.id}" stroke="#3F3F9A" stroke-width="18" stroke-linecap="round"/>
            <circle id="hps-${f.id}" r="9" fill="#3B3FA3"/>
            <g id="hpp-${f.id}"><rect x="-9" y="-24" width="18" height="48" rx="8" fill="#1A1A1A"/></g>
            <rect x="100" y="84" width="52" height="94" rx="18" fill="#2FB3A6"/>
            <line x1="104" y1="96" x2="92" y2="170" stroke="#E8B383" stroke-width="12" stroke-linecap="round"/>
            <line x1="148" y1="96" x2="160" y2="170" stroke="#E8B383" stroke-width="12" stroke-linecap="round"/>
            <circle cx="126" cy="60" r="20" fill="#E8B383"/>
            <path d="M106 56 C 106 32 146 32 146 56 C 138 46 114 46 106 56 Z" fill="#6B3B1F"/>
            <text x="126" y="296" text-anchor="middle" font-family="Inter" font-weight="800" font-size="20" fill="#1A1A1A">${esc(f.topview.label || "ABRÍ LA PIERNA")}</text>
          </svg>
        </div>
      </div>`);
    else if (f.topview?.mode === "er")
      // Rotación externa vista de arriba (runtime: erCards): codo pegado al cuerpo, el antebrazo gira hacia afuera contra la banda.
      extras.push(`<div id="fx-${f.id}" class="clip" data-start="${f.start}" data-duration="${f.dur}" data-track-index="4">
        <div id="topcard-${f.id}" class="feetcard topcard"><div class="lbl">VISTA DE ARRIBA</div>
          <svg viewBox="0 0 252 300">
            ${f.topview.cable
              ? `<rect x="206" y="40" width="16" height="244" fill="#C9C2B5"/><circle cx="214" cy="40" r="14" fill="#7C7F86" stroke="#5E6168" stroke-width="3"/><circle cx="214" cy="40" r="5" fill="#2E323B"/>`
              : `<rect x="200" y="26" width="28" height="28" rx="6" fill="#2E323B"/>`}
            <rect x="52" y="64" width="64" height="150" rx="30" fill="#2FB3A6"/>
            <circle cx="84" cy="139" r="28" fill="#6B3B1F"/>
            <path d="M104 124 L120 139 L104 154 Z" fill="#E8B383"/>
            <line id="erb-${f.id}" stroke="${f.topview.cable ? "#1A1A1A" : "#3FA34D"}" stroke-width="${f.topview.cable ? 5 : 7}" stroke-linecap="round"/>
            <circle cx="112" cy="186" r="12" fill="#E8B383"/>
            <line id="erf-${f.id}" stroke="#E8B383" stroke-width="14" stroke-linecap="round"/>
            <circle id="erh-${f.id}" r="10" fill="#E8B383"/>
            <text x="126" y="294" text-anchor="middle" font-family="Inter" font-weight="800" font-size="20" fill="#1A1A1A">${esc(f.topview.label || "CODO PEGADO")}</text>
          </svg>
        </div>
      </div>`);
    else if (f.topview?.mode === "libre")
      // Tarjeta libre: el dibujo (SVG 252×300) viene en la ficha. `fondo` y `encima` quedan quietos; cada item de `grupos`
      // ({ svg, anim }) se mueve en ciclo (ver runtime.js). `vista` = rótulo de arriba.
      extras.push(`<div id="fx-${f.id}" class="clip" data-start="${f.start}" data-duration="${f.dur}" data-track-index="4">
        <div id="topcard-${f.id}" class="feetcard topcard"><div class="lbl">${esc(f.topview.vista || "VISTA DE ARRIBA")}</div>
          <svg viewBox="0 0 252 300">
            ${f.topview.fondo || ""}
            ${(f.topview.grupos || []).map((g, i) => `<g id="tvg${i}-${f.id}">${g.svg}</g>`).join("")}
            ${f.topview.encima || ""}
            <text x="126" y="294" text-anchor="middle" font-family="Inter" font-weight="800" font-size="20" fill="#1A1A1A">${esc(f.topview.label || "")}</text>
          </svg>
        </div>
      </div>`);
    else if (f.topview?.mode === "lean")
      // Vista de frente (lat stretch en la pared): pared a la izquierda; tronco + brazo arriba se inclinan hacia ella.
      extras.push(`<div id="fx-${f.id}" class="clip" data-start="${f.start}" data-duration="${f.dur}" data-track-index="4">
        <div id="topcard-${f.id}" class="feetcard topcard"><div class="lbl">VISTA DE FRENTE</div>
          <svg viewBox="0 0 252 300">
            <rect x="18" y="10" width="14" height="262" fill="#D9D2C5"/>
            <line x1="114" y1="180" x2="106" y2="262" stroke="#3F3F9A" stroke-width="18" stroke-linecap="round"/>
            <line x1="138" y1="180" x2="146" y2="262" stroke="#3F3F9A" stroke-width="18" stroke-linecap="round"/>
            <g id="tvlegs-${f.id}">
              <rect x="102" y="96" width="48" height="86" rx="18" fill="#2FB3A6"/>
              <line x1="108" y1="104" x2="42" y2="24" stroke="#E8B383" stroke-width="14" stroke-linecap="round"/>
              <line x1="146" y1="106" x2="160" y2="170" stroke="#D29A68" stroke-width="13" stroke-linecap="round"/>
              <circle cx="126" cy="76" r="20" fill="#6B3B1F"/>
            </g>
            <text x="126" y="294" text-anchor="middle" font-family="Inter" font-weight="800" font-size="20" fill="#1A1A1A">${esc(f.topview.label || "CADERA AFUERA")}</text>
          </svg>
        </div>
      </div>`);
    else if (f.topview?.mode === "rot")
      // Vista de arriba (hombro en la pared): pared arriba, mano apoyada; los hombros rotan alejándose.
      extras.push(`<div id="fx-${f.id}" class="clip" data-start="${f.start}" data-duration="${f.dur}" data-track-index="4">
        <div id="topcard-${f.id}" class="feetcard topcard"><div class="lbl">VISTA DE ARRIBA</div>
          <svg viewBox="0 0 252 300">
            <rect x="10" y="22" width="232" height="14" fill="#D9D2C5"/>
            <circle cx="196" cy="44" r="10" fill="#E8B383"/>
            <g id="tvlegs-${f.id}">
              <line x1="190" y1="150" x2="196" y2="50" stroke="#E8B383" stroke-width="14" stroke-linecap="round"/>
              <rect x="96" y="128" width="108" height="44" rx="20" fill="#2FB3A6"/>
              <circle cx="150" cy="150" r="22" fill="#6B3B1F"/>
            </g>
            <text x="126" y="292" text-anchor="middle" font-family="Inter" font-weight="800" font-size="20" fill="#1A1A1A">${esc(f.topview.label || "ROTÁ EL TORSO")}</text>
          </svg>
        </div>
      </div>`);
    else if (f.topview?.mode === "twist")
      // Vista de arriba del russian twist: piernas fijas; hombros, brazos y balón giran (tvlegs = grupo que rota).
      extras.push(`<div id="fx-${f.id}" class="clip" data-start="${f.start}" data-duration="${f.dur}" data-track-index="4">
        <div id="topcard-${f.id}" class="feetcard topcard"><div class="lbl">VISTA DE ARRIBA</div>
          <svg viewBox="0 0 252 300">
            <rect x="98" y="150" width="22" height="96" rx="11" fill="#3F3F9A"/>
            <rect x="132" y="150" width="22" height="96" rx="11" fill="#3F3F9A"/>
            <rect x="96" y="128" width="60" height="48" rx="20" fill="#3F3F9A"/>
            <g id="tvlegs-${f.id}">
              <rect x="80" y="104" width="92" height="44" rx="20" fill="#2FB3A6"/>
              <line x1="92" y1="118" x2="122" y2="56" stroke="#E8B383" stroke-width="16" stroke-linecap="round"/>
              <line x1="160" y1="118" x2="130" y2="56" stroke="#D29A68" stroke-width="16" stroke-linecap="round"/>
              <circle cx="126" cy="42" r="22" fill="#2E2E33"/>
              <circle cx="126" cy="126" r="22" fill="#6B3B1F"/>
            </g>
            <text x="126" y="292" text-anchor="middle" font-family="Inter" font-weight="800" font-size="22" fill="#1A1A1A">${esc(f.topview.label || "ROTÁ EL TORSO")}</text>
          </svg>
        </div>
      </div>`);
    else if (f.topview?.mode === "ktw")
      // Vista de arriba de la torsión arrodillado: rodillas abajo; tronco, hombros y la barra de la máquina giran.
      extras.push(`<div id="fx-${f.id}" class="clip" data-start="${f.start}" data-duration="${f.dur}" data-track-index="4">
        <div id="topcard-${f.id}" class="feetcard topcard"><div class="lbl">VISTA DE ARRIBA</div>
          <svg viewBox="0 0 252 300">
            <rect x="86" y="212" width="80" height="24" rx="11" fill="#2E323B"/>
            <rect x="94" y="232" width="64" height="18" rx="9" fill="#1A1A1A"/>
            <g id="tvlegs-${f.id}">
              <rect x="88" y="132" width="76" height="88" rx="26" fill="#2FB3A6"/>
              <circle cx="126" cy="128" r="27" fill="#6B3B1F"/>
              <line x1="100" y1="152" x2="84" y2="88" stroke="#E8B383" stroke-width="15" stroke-linecap="round"/>
              <line x1="152" y1="152" x2="168" y2="88" stroke="#D29A68" stroke-width="15" stroke-linecap="round"/>
              <rect x="60" y="78" width="132" height="14" rx="7" fill="#2E323B"/>
            </g>
            <text x="126" y="292" text-anchor="middle" font-family="Inter" font-weight="800" font-size="22" fill="#1A1A1A">${esc(f.topview.label || "ROTÁ EL TORSO")}</text>
          </svg>
        </div>
      </div>`);
    else if (f.topview?.mode === "stw")
      // Vista de arriba del giro de pie: pies y cadera fijos; hombros, brazos y barra giran de lado a lado.
      extras.push(`<div id="fx-${f.id}" class="clip" data-start="${f.start}" data-duration="${f.dur}" data-track-index="4">
        <div id="topcard-${f.id}" class="feetcard topcard"><div class="lbl">VISTA DE ARRIBA</div>
          <svg viewBox="0 0 252 300">
            <line x1="14" y1="264" x2="238" y2="264" stroke="#D9D2C5" stroke-width="6" stroke-linecap="round"/>
            <line x1="126" y1="150" x2="126" y2="252" stroke="#3F3F9A" stroke-width="22" stroke-linecap="round"/>
            <rect x="90" y="248" width="30" height="22" rx="9" fill="#3B3FA3"/>
            <rect x="132" y="248" width="30" height="22" rx="9" fill="#3B3FA3"/>
            <circle cx="126" cy="150" r="9" fill="#31317E"/>
            <g id="tvlegs-${f.id}">
              <line x1="54" y1="140" x2="198" y2="140" stroke="#2E323B" stroke-width="11" stroke-linecap="round"/>
              <circle cx="46" cy="140" r="14" fill="#7C7F86" stroke="#5E6168" stroke-width="3"/>
              <circle cx="206" cy="140" r="14" fill="#7C7F86" stroke="#5E6168" stroke-width="3"/>
              <rect x="80" y="118" width="92" height="42" rx="20" fill="#2FB3A6"/>
              <line x1="96" y1="128" x2="70" y2="140" stroke="#E8B383" stroke-width="14" stroke-linecap="round"/>
              <line x1="156" y1="128" x2="182" y2="140" stroke="#D29A68" stroke-width="14" stroke-linecap="round"/>
              <circle cx="126" cy="106" r="21" fill="#6B3B1F"/>
              <path d="M110 100 C 110 82 142 82 142 100 C 134 92 118 92 110 100 Z" fill="#2E2E33"/>
            </g>
            <text x="126" y="294" text-anchor="middle" font-family="Inter" font-weight="800" font-size="20" fill="#1A1A1A">${esc(f.topview.label || "GIRA EL TRONCO")}</text>
          </svg>
        </div>
      </div>`);
    else if (f.topview?.mode === "bar")
      // Vista de arriba del burpee lateral: barra vertical con discos; el atleta acostado al lado salta al otro lado.
      extras.push(`<div id="fx-${f.id}" class="clip" data-start="${f.start}" data-duration="${f.dur}" data-track-index="4">
        <div id="topcard-${f.id}" class="feetcard topcard"><div class="lbl">VISTA DE ARRIBA</div>
          <svg viewBox="0 0 252 300">
            <rect x="120" y="14" width="12" height="250" rx="6" fill="#A4A8B0"/>
            <rect x="104" y="30" width="44" height="18" rx="6" fill="#7C7F86"/>
            <rect x="104" y="230" width="44" height="18" rx="6" fill="#7C7F86"/>
            <g id="tvlegs-${f.id}">
              <circle cx="126" cy="70" r="20" fill="#6B3B1F"/>
              <rect x="104" y="92" width="44" height="88" rx="18" fill="#2FB3A6"/>
              <rect x="106" y="176" width="16" height="72" rx="8" fill="#3F3F9A"/>
              <rect x="130" y="176" width="16" height="72" rx="8" fill="#3F3F9A"/>
            </g>
            <text x="126" y="292" text-anchor="middle" font-family="Inter" font-weight="800" font-size="22" fill="#1A1A1A">${esc(f.topview.label || "SALTO LATERAL")}</text>
          </svg>
        </div>
      </div>`);
    else if (f.topview?.mode === "9090")
      // Vista de arriba sentado en 90/90: pierna de adelante y de atrás en L; el grupo se espeja (scaleX) = cambio de lado.
      extras.push(`<div id="fx-${f.id}" class="clip" data-start="${f.start}" data-duration="${f.dur}" data-track-index="4">
        <div id="topcard-${f.id}" class="feetcard topcard"><div class="lbl">VISTA DE ARRIBA</div>
          <svg viewBox="0 0 252 300">
            <g id="tvlegs-${f.id}">
              <line x1="136" y1="160" x2="150" y2="236" stroke="#3F3F9A" stroke-width="30" stroke-linecap="round"/>
              <line x1="150" y1="236" x2="58" y2="250" stroke="#E8B383" stroke-width="20" stroke-linecap="round"/>
              <line x1="146" y1="150" x2="222" y2="166" stroke="#31317E" stroke-width="30" stroke-linecap="round"/>
              <line x1="222" y1="166" x2="232" y2="78" stroke="#D29A68" stroke-width="20" stroke-linecap="round"/>
            </g>
            <line x1="62" y1="104" x2="190" y2="104" stroke="#E8B383" stroke-width="20" stroke-linecap="round"/>
            <rect x="92" y="88" width="68" height="78" rx="26" fill="#2FB3A6"/>
            <circle cx="126" cy="106" r="25" fill="#6B3B1F"/>
            <text x="126" y="292" text-anchor="middle" font-family="Inter" font-weight="800" font-size="22" fill="#1A1A1A">${esc(f.topview.label || "RODILLAS A 90°")}</text>
          </svg>
        </div>
      </div>`);
    else if (f.topview)
      extras.push(`<div id="fx-${f.id}" class="clip" data-start="${f.start}" data-duration="${f.dur}" data-track-index="4">
        <div id="topcard-${f.id}" class="feetcard topcard"><div class="lbl">VISTA DE ARRIBA</div>
          <svg viewBox="0 0 252 300">
            <line x1="22" y1="86" x2="230" y2="86" stroke="#E8B383" stroke-width="20" stroke-linecap="round"/>
            <g id="tvlegs-${f.id}">
              <rect x="100" y="166" width="22" height="104" rx="11" fill="#3F3F9A"/>
              <rect x="130" y="166" width="22" height="104" rx="11" fill="#3F3F9A"/>
              <rect x="101" y="246" width="20" height="30" rx="10" fill="#3B3FA3"/>
              <rect x="131" y="246" width="20" height="30" rx="10" fill="#3B3FA3"/>
            </g>
            <rect x="96" y="70" width="60" height="112" rx="22" fill="#2FB3A6"/>
            <circle cx="126" cy="44" r="24" fill="#6B3B1F"/>
            <line x1="14" y1="62" x2="238" y2="62" stroke="#E85D5D" stroke-width="4" stroke-dasharray="10 8"/>
            <text x="126" y="296" text-anchor="middle" font-family="Inter" font-weight="800" font-size="20" fill="#1A1A1A">${esc(f.topview.label || "HOMBROS EN EL PISO")}</text>
          </svg>
        </div>
      </div>`);
    if (f.chips)
      extras.push(`<div id="fx-${f.id}" class="clip" data-start="${f.start}" data-duration="${f.dur}" data-track-index="4">
        <div id="chips-${f.id}" class="chips">${f.chips.map((c, i) => `<div id="chip-${f.id}-${i}">${esc(c.label)}</div>`).join("")}</div>
      </div>`);
  });

  const audio = frames
    .filter((f) => voice[f.id] && !thumb && !corto)
    .map((f) => `<audio id="vo-${f.id}" src="${voice[f.id].path}" data-start="${+(f.start + VO_LEAD).toFixed(3)}" data-duration="${voice[f.id].duration_s}" data-track-index="10" data-volume="1"></audio>`);

  // Shared music bed (plantilla/musica/bgm-base.wav, ~177s, pre-looped with crossfades) trimmed to length.
  let bgm = "";
  const bed = join(HERE, "musica", "bgm-base.wav");
  if (!thumb && spec.music !== false && existsSync(bed)) {
    mkdirSync(join(OUTDIR, "assets", "bgm"), { recursive: true });
    const out = join(OUTDIR, "assets", "bgm", "track-long.wav");
    const r = spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-i", bed, "-t", String(total + 1), out]);
    if (r.status === 0) {
      const vol = spec.musicVolume ?? 0.18;
      bgm = `<audio id="bgm" src="assets/bgm/track-long.wav" data-start="0" data-duration="${total}" data-track-index="11" data-volume="${vol}" data-automation='{"version":1,"lanes":[{"target":"volume","points":[{"t":0,"v":0},{"t":1.2,"v":${vol}},{"t":${+(total - 2).toFixed(2)},"v":${vol}},{"t":${total},"v":0}]}]}'></audio>`;
    } else warnings.push("ffmpeg falló al preparar la música");
  }

  const f2 = frames[1] || frames[0];
  const config = { total, rig: RIGX, props: spec.props || [], cuts: cutTimes, floorScroll: thumb ? 0 : spec.floorScroll || 0, poses, initialState, initialPose, moves, overlays, frames: runtimeFrames, colors: spec.colors || null, fingers: !!spec.fingers };
  const runtime = readFileSync(join(HERE, "runtime.js"), "utf8");
  const css = readFileSync(join(HERE, "styles.css"), "utf8");

  const html = `<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter:wght@400;600;700;800&display=swap" rel="stylesheet" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>
    <style>
${css}${thumb ? `
      /* miniatura: personaje más grande y más abajo (spec.miniatura.zoom / dy) */
      #stage { transform: translateY(${mini.dy ?? 230}px) scale(${mini.zoom ?? 1.3}); transform-origin: 540px 1532px; }
      #hatch { transform: translateY(${(mini.dy ?? 230) / 2}px); }` : ""}
    </style>
  </head>
  <body>
    <!-- GENERADO por plantilla/build-index.mjs desde exercise.json — no editar a mano -->
    <div id="root" data-composition-id="main" data-start="0" data-duration="${total}" data-width="1080" data-height="1920">
      <div id="bg" class="clip" data-start="0" data-duration="${total}" data-track-index="0"><div id="hatch"></div></div>
      ${numerals.join("\n      ")}
      <div id="stage" class="clip" data-start="0" data-duration="${total}" data-track-index="2">
        <div id="floor-shadow"${spec.shadow === false ? ' style="display:none"' : RIGX.x !== RIG.x ? ` style="left:${RIGX.x - 140}px"` : ""}></div>
        <div id="floor"></div>
        <svg viewBox="0 0 1080 1920">
          <g id="athlete"><g id="rig" transform="translate(${RIGX.x},${RIGX.y}) scale(${RIGX.scale})"></g></g>
          <g id="overlays"></g>
        </svg>
      </div>
      ${thumb || corto ? "" : `<div id="topbar" class="clip" data-start="${f2.start}" data-duration="${+(total - f2.start).toFixed(3)}" data-track-index="4"><div class="inner"><span><b>${esc((spec.topbar || spec.name).toUpperCase())}</b></span><span>${esc(spec.category || "CROSSFIT")}</span></div></div>`}
      ${textBlocks.join("\n      ")}
      ${extras.join("\n      ")}
      ${subs.join("\n      ")}
      ${thumb ? "" : `<div id="progress" class="clip" data-start="0" data-duration="${total}" data-track-index="6"><div id="progress-fill"></div></div>`}
      ${audio.join("\n      ")}
      ${bgm}
    </div>
    <script>
      window.__EX_CONFIG = ${JSON.stringify(config)};
${runtime}
    </script>
  </body>
</html>
`;
  if (thumb) {
    const T = join(P, "miniatura");
    mkdirSync(T, { recursive: true });
    for (const f of ["hyperframes.json", "meta.json", "package.json"]) if (existsSync(join(P, f))) writeFileSync(join(T, f), readFileSync(join(P, f)));
    writeFileSync(join(T, "index.html"), html);
    return { dir: T, at: THUMB_AT, pose: initialPose };
  }
  if (corto) {
    const C = join(P, "corto");
    mkdirSync(C, { recursive: true });
    for (const f of ["hyperframes.json", "meta.json", "package.json"]) if (existsSync(join(P, f))) writeFileSync(join(C, f), readFileSync(join(P, f)));
    writeFileSync(join(C, "index.html"), html);
    return { dir: C, total, reps: cortoInfo.reps, music: !!bgm, warnings };
  }
  writeFileSync(join(P, "index.html"), html);
  return { total, frames: frames.map((f) => ({ id: f.id, start: f.start, dur: f.dur })), warnings, voices: Object.keys(voice).length, music: !!bgm };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2];
  if (!dir) {
    console.error("uso: node plantilla/build-index.mjs videos/<slug>");
    process.exit(1);
  }
  const r = buildIndex(dir);
  console.log(`✓ index.html — ${r.frames.length} escenas, ${r.total}s, voces ${r.voices}, música ${r.music ? "sí" : "no"}`);
  r.warnings.forEach((w) => console.log(`  ⚠ ${w}`));
}

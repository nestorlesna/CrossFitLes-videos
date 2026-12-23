// clase3d.js — el personaje 3D de una clase follow-along (lo carga index.html cuando la ficha trae «personaje3d»).
// Lee window.__CLASE3D (lo arma plantilla/clase/build-clase.mjs):
//   moves    [{ to, at, dur, ease }]   posturas con tiempos absolutos (los mismos que el muñeco 2D)
//   cuts     [t]                       el personaje se esfuma y aparece en otra postura
//   cams     [{ t0, t1, yaw, h, dist, ty }]  cámara por bloque (gira suave al cambiar)
//   previews [{ id, pose, cam }]       miniaturas «a continuación» de las pausas (<img data-pose3d>)
// Las posturas están en 3d/poses.js (copia de Clases/fichas/<slug>.poses3d.js).
import * as THREE from "three";
import { loadRig, applyPose, applySnapshot, blendPoses, setupStage, addMat, bodyBox, poseByName } from "./rig3d.js";
import { P } from "./poses.js";

const C = window.__CLASE3D;
const W = 1920, H = 1080;
const canvas = document.getElementById("gl3d");
const { renderer, scene } = setupStage(canvas, W, H);
addMat(scene, { w: 1.3, d: 2.7, z: 0.0, color: C.matColor || 0x2fb3a6 });
const cam = new THREE.PerspectiveCamera(C.fov || 24, W / H, 0.1, 100);
const EASE = {
  "none": (x) => x,
  "sine.inOut": (x) => -(Math.cos(Math.PI * x) - 1) / 2,
  "power2.inOut": (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2),
};
let rig, S = {}, mats = [];

window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady.personaje3d = (async () => {
  rig = await loadRig("assets/personaje.glb");
  scene.add(rig.root);
  rig.root.traverse((o) => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => mats.push(m)); });
  const names = new Set([C.initialPose, ...C.moves.map((m) => m.to), ...(C.previews || []).map((p) => p.pose)]);
  for (const n of names) S[n] = applyPose(rig, poseByName(P, n));
  await renderer.compileAsync(scene, cam);
  await previews();
  renderAt(0);
})();

// Cámara: gira alrededor del centro de la colchoneta. yaw > 0 = mira desde la izquierda del personaje.
function setCam(c, offset = true) {
  const t = new THREE.Vector3(0, c.ty ?? 0.45, c.tz ?? 0.05);
  cam.position.set(Math.sin(c.yaw) * c.dist, c.h, t.z + Math.cos(c.yaw) * c.dist);
  cam.lookAt(t);
  // el personaje va a la derecha de la pantalla (el panel ocupa la izquierda)
  if (offset && C.shiftX) cam.setViewOffset(W, H, -C.shiftX, -(C.shiftY || 0), W, H); else cam.clearViewOffset();
}
function camAt(t) {
  const cs = C.cams;
  let i = cs.findIndex((c) => t >= c.t0 && t < c.t1); if (i < 0) i = t < cs[0].t0 ? 0 : cs.length - 1;
  const c = cs[i], p = cs[i - 1];
  if (p && (p.yaw !== c.yaw || p.h !== c.h || p.dist !== c.dist || p.ty !== c.ty)) {
    const k = EASE["sine.inOut"](Math.min(1, (t - c.t0) / (C.camMove || 3)));
    const mix = (a, b) => a + (b - a) * k;
    return setCam({ yaw: mix(p.yaw, c.yaw), h: mix(p.h, c.h), dist: mix(p.dist, c.dist), ty: mix(p.ty ?? 0.45, c.ty ?? 0.45), tz: mix(p.tz ?? 0.05, c.tz ?? 0.05) });
  }
  setCam(c);
}

function poseAt(t) {
  let from = C.initialPose;
  for (const m of C.moves) {
    if (m.at > t) break;
    if (t < m.at + m.dur) { blendPoses(rig, S[from], S[m.to], (EASE[m.ease] || EASE["power2.inOut"])((t - m.at) / m.dur)); return; }
    from = m.to;
  }
  applySnapshot(rig, S[from]);
}

// Corte: se esfuma (0.18 s), cambia de postura (el builder la pone en t + 0.2) y reaparece (0.25 s)
function opacityAt(t) {
  let o = 1;
  for (const c of C.cuts || []) {
    const d = t - c;
    if (d >= 0 && d < 0.18) o = Math.min(o, 1 - d / 0.18);
    else if (d >= 0.18 && d < 0.26) o = 0;
    else if (d >= 0.26 && d < 0.51) o = Math.min(o, (d - 0.26) / 0.25);
  }
  return o;
}
function setOpacity(o) {
  rig.root.visible = o > 0.01;
  for (const m of mats) { const tr = o < 0.999; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = o; }
}

function renderAt(t) {
  if (!rig) return;
  poseAt(t); setOpacity(opacityAt(t)); camAt(t);
  renderer.render(scene, cam);
}
window.addEventListener("hf-seek", (e) => renderAt(e.detail.time));

// Miniaturas «a continuación»: cada postura sola, encuadrada, en un <img data-pose3d="id">
async function previews() {
  const list = C.previews || [];
  if (!list.length) return;
  const out = document.createElement("canvas"); out.width = 560; out.height = 336;
  const g = out.getContext("2d");
  for (const p of list) {
    const img = document.querySelector(`img[data-pose3d="${p.id}"]`);
    if (!img) continue;
    applySnapshot(rig, S[p.pose]); setOpacity(1);
    const box = bodyBox(rig), c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
    const yaw = p.cam?.yaw ?? 1.0, r = Math.max(s.x, s.y * 1.4, s.z) * 0.62 + 0.12;
    const dist = r / Math.tan((cam.fov * Math.PI / 180) / 2);
    cam.clearViewOffset();
    cam.position.set(c.x + Math.sin(yaw) * dist, c.y + dist * 0.28, c.z + Math.cos(yaw) * dist);
    cam.lookAt(c);
    renderer.setClearColor(0xffffff, 1); renderer.render(scene, cam);
    // recorte 5:3 del centro
    const ch = H, cw = ch * 5 / 3;
    g.drawImage(canvas, (W - cw) / 2, 0, cw, ch, 0, 0, 560, 336);
    img.src = out.toDataURL("image/jpeg", 0.9);
    await img.decode().catch(() => {});
  }
  renderer.setClearColor(0x000000, 0);
}

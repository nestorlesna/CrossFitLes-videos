// rig3d.js — personaje 3D (Mixamo) para las clases: carga, posturas editables y apoyo en el piso.
//
// Una postura es { base, t, rot, hip, lift } :
//   base  nombre del clip del GLB (posturas o animaciones de Mixamo)
//   t     segundo del clip (las posturas de Mixamo tienen un solo cuadro: t = 0)
//   rot   { hueso: [x, y, z] }  giro extra en grados, en los ejes locales del hueso, sobre la base
//   hip   { pos: [x, y, z] (metros), rot: [x, y, z] (grados) }  corrimiento / giro del cuerpo entero
//   ground  true (por defecto): baja o sube el cuerpo para que el punto más bajo toque el piso
// Huesos: Hips Spine Spine1 Spine2 Neck Head, Left/Right + Shoulder Arm ForeArm Hand, UpLeg Leg Foot ToeBase.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const D2R = Math.PI / 180;

// Mallas que no se dibujan: el pelo (tarjetas semitransparentes) formaba un «casco» sobre la cabeza y los brazos lo atravesaban
const HIDE = /^Ch08_Hair$/;
export async function loadRig(url, manager) {
  const gltf = await new GLTFLoader(manager).loadAsync(url);
  const root = gltf.scene;
  root.scale.setScalar(0.01); // Mixamo trabaja en centímetros
  const bones = {};
  let mesh = null;
  root.traverse((o) => {
    if (o.isBone) { const n = o.name.replace(/^mixamorig\d*:?/, ""); if (!bones[n]) bones[n] = o; }
    if (o.isSkinnedMesh) { mesh = mesh || o; o.castShadow = true; o.frustumCulled = false; }
    if (o.isMesh) o.castShadow = true;
    if (o.isMesh && HIDE.test(o.name)) o.visible = false;
  });
  const clips = Object.fromEntries(gltf.animations.map((c) => [c.name, c]));
  // Muestreo propio de los clips (sin AnimationMixer: el mezclador no reescribe un hueso si su valor no cambió,
  // y entonces los ajustes de una postura quedaban pegados en la siguiente).
  const samplers = {};
  for (const [k, c] of Object.entries(clips)) {
    samplers[k] = c.tracks.map((tr) => {
      const pn = THREE.PropertyBinding.parseTrackName(tr.name);
      const b = bones[pn.nodeName.replace(/^mixamorig\d*:?/, "")];
      return b && (pn.propertyName === "quaternion" || pn.propertyName === "position") ? { b, prop: pn.propertyName, it: tr.createInterpolant() } : null;
    }).filter(Boolean);
  }
  const rig = { root, bones, mesh, clips, samplers, gltf };
  // orientación del pie parado (dedos +Z, empeine arriba), para armar apoyos de pie de costado
  sampleClip(rig, "idle", 0); root.position.set(0, 0, 0); root.updateMatrixWorld(true);
  rig.footRest = { LeftFoot: bones.LeftFoot.getWorldQuaternion(new THREE.Quaternion()), RightFoot: bones.RightFoot.getWorldQuaternion(new THREE.Quaternion()) };
  return rig;
}

// Lleva el esqueleto a una postura (base + ajustes). Devuelve las rotaciones locales resultantes.
export function applyPose(rig, pose) {
  const { bones, root } = rig;
  sampleClip(rig, pose.base, pose.t || 0);
  // dedos de otra postura (por defecto, si hay manos apoyadas: los de la plancha, abiertos)
  const fingers = pose.fingers || (pose.palms ? "plank" : null);
  if (fingers) sampleClip(rig, fingers, 1, /Hand(Thumb|Index|Middle|Ring|Pinky)/);
  for (const [name, r] of Object.entries(pose.rot || {})) {
    const b = bones[name]; if (!b) { console.warn("hueso desconocido", name); continue; }
    b.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0] * D2R, r[1] * D2R, r[2] * D2R, "XYZ")));
  }
  const hp = pose.hip || {};
  if (hp.rot) bones.Hips.quaternion.premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(hp.rot[0] * D2R, hp.rot[1] * D2R, hp.rot[2] * D2R, "XYZ")));
  if (hp.pos) bones.Hips.position.add(new THREE.Vector3(hp.pos[0], hp.pos[1], hp.pos[2]).multiplyScalar(100));
  root.position.set(0, 0, 0);
  root.updateMatrixWorld(true);
  if (hp.at) { // cadera en una posición absoluta (metros, mundo)
    const w = bones.Hips.getWorldPosition(new THREE.Vector3());
    root.position.add(new THREE.Vector3(...hp.at).sub(w));
    root.updateMatrixWorld(true);
  }
  // Cinemática inversa: pies y manos a un punto; la rodilla / el codo apuntan hacia «pole»
  const CH = { LeftFoot: ["LeftUpLeg", "LeftLeg", "LeftFoot"], RightFoot: ["RightUpLeg", "RightLeg", "RightFoot"],
    LeftHand: ["LeftArm", "LeftForeArm", "LeftHand"], RightHand: ["RightArm", "RightForeArm", "RightHand"] };
  const limbs = Object.entries(pose.ik || {}).map(([end, tgt]) => ({ end, to: new THREE.Vector3(...tgt.to), pole: new THREE.Vector3(...(tgt.pole || [0, 0, 0])) }));
  const solve = (lb) => {
    const [u, l, e] = CH[lb.end];
    twoBoneIK(bones[u], bones[l], bones[e], lb.to, lb.pole);
    if ((pose.flat || []).includes(lb.end)) flatFoot(rig, lb.end);
    if ((pose.point || []).includes(lb.end)) pointFoot(rig, lb.end);
    if ((pose.toes || []).includes(lb.end)) toeFoot(rig, lb.end);
    if ((pose.palms || []).includes(lb.end)) flatHand(rig, lb.end, pose.handFwd);
    if ((pose.palmsAir || []).includes(lb.end)) flatHand(rig, lb.end); // palma hacia abajo, sin apoyar
    if ((pose.pointAir || []).includes(lb.end)) pointFootAir(rig, lb.end); // empeine estirado siguiendo la canilla, sin apoyar
    if ((pose.side || []).includes(lb.end)) sideFoot(rig, lb.end);
    if ((pose.inner || []).includes(lb.end)) sideFoot(rig, lb.end, -1);
  };
  limbs.forEach(solve);
  // nada del cuerpo por debajo del piso (rodillas, cadera, espalda): se sube todo antes de apoyar pies y manos
  if (hp.at && pose.contact !== false) {
    const min = bodyMinY(rig); // sin contar manos ni pies: esos se apoyan aparte
    if (min < FLOOR - 0.002) { root.position.y += FLOOR - min; root.updateMatrixWorld(true); limbs.forEach(solve); }
  }
  // Contacto real con el piso: se mide la malla (suela, palma) y no la articulación. Un pie o una mano que va
  // al piso (objetivo a menos de 25 cm) queda con su punto más bajo justo sobre el piso: ni hundido ni flotando.
  if (pose.contact !== false) {
    for (let pass = 0; pass < 3; pass++) {
      for (const lb of limbs) {
        const touches = [pose.flat, pose.point, pose.palms, pose.side, pose.inner, pose.toes].some((l) => (l || []).includes(lb.end));
        if (!touches) continue;
        const min = groupMinY(rig, lb.end);
        if (Math.abs(min - FLOOR) < 0.002) continue;
        lb.to.y += FLOOR - min;
        solve(lb);
      }
    }
  }
  for (const [name, r] of Object.entries(pose.post || {})) { // ajustes finales (manos, pies) después de la IK
    const b = bones[name]; b.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0] * D2R, r[1] * D2R, r[2] * D2R, "XYZ"))); b.updateMatrixWorld(true);
  }
  if (!hp.at && pose.ground !== false) groundRig(rig, pose.lift || 0);
  // objetivos finales de pies y manos (ya apoyados), para animar entre posturas
  rig._ik = Object.fromEntries(limbs.map((lb) => [lb.end, { to: lb.to.clone(), pole: lb.pole.clone(), floor: [pose.flat, pose.point, pose.palms, pose.side, pose.inner, pose.toes].some((l) => (l || []).includes(lb.end)) }]));
  return snapshotPose(rig);
}

const FLOOR = 0.006; // altura de la superficie de la colchoneta (m)
const GROUPS = { LeftFoot: /^Left(Foot|ToeBase|Toe_End)(_\d+)?$/, RightFoot: /^Right(Foot|ToeBase|Toe_End)(_\d+)?$/,
  LeftHand: /^LeftHand/, RightHand: /^RightHand/ };
// Vértices de la malla cuyo hueso principal pertenece a un grupo (pie, mano): se calcula una sola vez
function groupVerts(rig, group) {
  rig._gv = rig._gv || {};
  if (rig._gv[group]) return rig._gv[group];
  const out = [];
  rig.root.traverse((o) => {
    if (!o.isSkinnedMesh) return;
    const si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight, bonesArr = o.skeleton.bones;
    const ids = [];
    for (let i = 0; i < si.count; i++) {
      let best = 0, bw = -1;
      for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > bw) { bw = w; best = si.getComponent(i, k); } }
      const nm = bonesArr[best].name.replace(/^mixamorig\d*:?/, "");
      if (GROUPS[group].test(nm)) ids.push(i);
    }
    // con unos cientos de vértices alcanza para medir el punto más bajo
    const step = Math.max(1, Math.floor(ids.length / 400));
    out.push({ mesh: o, ids: ids.filter((_, k) => k % step === 0) });
  });
  return (rig._gv[group] = out);
}
const _vp = new THREE.Vector3();
// Punto más bajo del cuerpo sin manos ni pies (muestra de unos miles de vértices, calculada una vez)
const LIMB = /^(Left|Right)(Hand|Foot|ToeBase|Toe_End)/;
export function bodyMinY(rig) {
  if (!rig._core) {
    rig._core = [];
    rig.root.traverse((o) => {
      if (!o.isSkinnedMesh) return;
      const si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight, bonesArr = o.skeleton.bones, ids = [];
      const step = Math.max(1, Math.floor(si.count / 1500));
      for (let i = 0; i < si.count; i += step) {
        let best = 0, bw = -1;
        for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > bw) { bw = w; best = si.getComponent(i, k); } }
        if (!LIMB.test(bonesArr[best].name.replace(/^mixamorig\d*:?/, ""))) ids.push(i);
      }
      rig._core.push({ mesh: o, ids });
    });
  }
  let min = Infinity;
  for (const { mesh, ids } of rig._core) {
    mesh.updateMatrixWorld(true);
    for (const i of ids) { mesh.getVertexPosition(i, _vp); _vp.applyMatrix4(mesh.matrixWorld); if (_vp.y < min) min = _vp.y; }
  }
  return min;
}
export function groupMinY(rig, group) {
  let min = Infinity;
  for (const { mesh, ids } of groupVerts(rig, group)) {
    mesh.updateMatrixWorld(true);
    for (const i of ids) { mesh.getVertexPosition(i, _vp); _vp.applyMatrix4(mesh.matrixWorld); if (_vp.y < min) min = _vp.y; }
  }
  return min;
}
const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _q = new THREE.Quaternion(), _qp = new THREE.Quaternion();
// Gira un hueso (en el mundo) para que su hijo, que hoy está en «from», quede en dirección a «to»
function aim(bone, from, to) {
  const o = bone.getWorldPosition(new THREE.Vector3());
  _v1.copy(from).sub(o).normalize(); _v2.copy(to).sub(o).normalize();
  _q.setFromUnitVectors(_v1, _v2);
  const wq = bone.getWorldQuaternion(new THREE.Quaternion());
  bone.parent.getWorldQuaternion(_qp);
  bone.quaternion.copy(_qp.invert().multiply(_q.multiply(wq)));
  bone.updateMatrixWorld(true);
}
export function twoBoneIK(upper, lower, end, target, pole) {
  const A = upper.getWorldPosition(new THREE.Vector3()), B = lower.getWorldPosition(new THREE.Vector3()), C = end.getWorldPosition(new THREE.Vector3());
  const a = A.distanceTo(B), b = B.distanceTo(C);
  const dir = target.clone().sub(A); let d = dir.length(); dir.normalize();
  d = Math.min(Math.max(d, Math.abs(a - b) + 1e-3), a + b - 1e-3);
  const p = pole.clone().sub(A); const bend = p.sub(dir.clone().multiplyScalar(p.dot(dir))).normalize();
  const cosA = (a * a + d * d - b * b) / (2 * a * d), sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
  const knee = A.clone().add(dir.clone().multiplyScalar(a * cosA)).add(bend.multiplyScalar(a * sinA));
  aim(upper, B, knee);
  aim(lower, lower.children.length ? end.getWorldPosition(new THREE.Vector3()) : C, A.clone().add(dir.multiplyScalar(d)));
}
// Pie apoyado: la punta queda a la altura normal respecto del tobillo, sin cambiar hacia dónde apunta
function flatFoot(rig, side) {
  const f = rig.bones[side], toe = rig.bones[side.replace("Foot", "ToeBase")];
  const F = f.getWorldPosition(new THREE.Vector3()), T = toe.getWorldPosition(new THREE.Vector3());
  const h = new THREE.Vector3(T.x - F.x, 0, T.z - F.z).normalize();
  const want = F.clone().add(h.multiplyScalar(0.165)).add(new THREE.Vector3(0, -0.115, 0));
  aim(f, T, want);
}

// Empeine apoyado (rodilla en el piso, perro arriba, pierna de atrás de la paloma): el pie sigue la línea de la canilla
function pointFoot(rig, side) {
  const f = rig.bones[side], toe = rig.bones[side.replace("Foot", "ToeBase")], leg = rig.bones[side.replace("Foot", "Leg")];
  const F = f.getWorldPosition(new THREE.Vector3()), T = toe.getWorldPosition(new THREE.Vector3()), K = leg.getWorldPosition(new THREE.Vector3());
  const h = new THREE.Vector3(F.x - K.x, 0, F.z - K.z).normalize();
  aim(f, T, F.clone().add(h.multiplyScalar(0.15)).setY(F.y - 0.035)); // empeine casi paralelo al piso
}

// Pie estirado en el aire (boca abajo, superman): los dedos siguen la línea de la canilla, sin atravesar el piso
function pointFootAir(rig, side) {
  const f = rig.bones[side], toe = rig.bones[side.replace("Foot", "ToeBase")], leg = rig.bones[side.replace("Foot", "Leg")];
  const F = f.getWorldPosition(new THREE.Vector3()), T = toe.getWorldPosition(new THREE.Vector3()), K = leg.getWorldPosition(new THREE.Vector3());
  aim(f, T, F.clone().add(F.clone().sub(K).normalize().multiplyScalar(0.15)).add(new THREE.Vector3(0, -0.02, 0)));
}

// En puntas de pie (plancha, transición de los perros): la punta en el piso, el talón levantado, los dedos hacia adelante
function toeFoot(rig, side) {
  const f = rig.bones[side], toe = rig.bones[side.replace("Foot", "ToeBase")], leg = rig.bones[side.replace("Foot", "Leg")];
  const F = f.getWorldPosition(new THREE.Vector3()), T = toe.getWorldPosition(new THREE.Vector3()), K = leg.getWorldPosition(new THREE.Vector3());
  const h = new THREE.Vector3(K.x - F.x, 0, K.z - F.z).normalize();
  aim(f, T, F.clone().add(h.multiplyScalar(0.07)).setY(F.y - 0.12));
}

// Mano apoyada en el piso: los dedos quedan horizontales, apuntando hacia donde va el antebrazo
// Pie de costado (piernas cruzadas, mariposa, isquio con una pierna doblada): apoya el borde de afuera,
// la planta mira hacia la otra pierna y los dedos hacia adelante.
// inv = -1: apoya el borde de adentro (pierna de atrás del 90/90, rotación interna): la planta mira hacia afuera.
function sideFoot(rig, side, inv = 1) {
  const f = rig.bones[side], sign = (side.startsWith("Left") ? -1 : 1) * inv; // izquierda: el empeine gira hacia +X
  const want = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), sign * 80 * D2R).multiply(rig.footRest[side]);
  const pq = f.parent.getWorldQuaternion(new THREE.Quaternion());
  f.quaternion.copy(pq.invert().multiply(want));
  f.updateMatrixWorld(true);
}

function flatHand(rig, side, fwd = false) {
  const h = rig.bones[side], mid = rig.bones[side + "Middle1"], fa = rig.bones[side.replace("Hand", "ForeArm")];
  const H = h.getWorldPosition(new THREE.Vector3()), M = mid.getWorldPosition(new THREE.Vector3()), E = fa.getWorldPosition(new THREE.Vector3());
  // dedos hacia donde va el antebrazo, girados 12° hacia adentro (hacia el centro del cuerpo)
  // dedos hacia donde va el antebrazo, o hacia adelante del cuerpo (+Z) si la postura lo pide
  const d = fwd ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(H.x - E.x, 0, H.z - E.z).normalize();
  const inward = side.startsWith("Left") ? -1 : 1; // la izquierda está en +X: adentro es -X
  d.applyAxisAngle(new THREE.Vector3(0, 1, 0), -inward * 12 * D2R * Math.sign(d.z || 1));
  aim(h, M, H.clone().add(d.multiplyScalar(0.1)).add(new THREE.Vector3(0, -0.015, 0)));
  // palma plana: el ancho de la mano (índice → meñique) queda horizontal
  const I = rig.bones[side + "Index1"].getWorldPosition(new THREE.Vector3()), K = rig.bones[side + "Pinky1"].getWorldPosition(new THREE.Vector3());
  const H2 = h.getWorldPosition(new THREE.Vector3()), M2 = mid.getWorldPosition(new THREE.Vector3());
  const n = M2.clone().sub(H2).normalize();
  const v = I.clone().sub(K); v.sub(n.clone().multiplyScalar(v.dot(n))).normalize();
  let w = new THREE.Vector3().crossVectors(n, new THREE.Vector3(0, 1, 0)).normalize();
  if (w.dot(v) < 0) w.negate();
  const ang = Math.atan2(new THREE.Vector3().crossVectors(v, w).dot(n), v.dot(w));
  const q = new THREE.Quaternion().setFromAxisAngle(n, ang);
  const wq = h.getWorldQuaternion(new THREE.Quaternion()), pq = h.parent.getWorldQuaternion(new THREE.Quaternion());
  h.quaternion.copy(pq.invert().multiply(q.multiply(wq)));
  h.updateMatrixWorld(true);
  // palma hacia abajo: con los dedos hacia adelante, el índice queda del lado de adentro del cuerpo.
  // (dedos × (índice − meñique)).y < 0 en la mano izquierda y > 0 en la derecha; si no, se da vuelta 180°
  const H3 = h.getWorldPosition(new THREE.Vector3()), M3 = mid.getWorldPosition(new THREE.Vector3());
  const f = M3.clone().sub(H3).normalize();
  const t = rig.bones[side + "Index1"].getWorldPosition(new THREE.Vector3()).sub(rig.bones[side + "Pinky1"].getWorldPosition(new THREE.Vector3()));
  const y = new THREE.Vector3().crossVectors(f, t).y;
  if (side.startsWith("Left") ? y > 0 : y < 0) {
    const q2 = new THREE.Quaternion().setFromAxisAngle(f, Math.PI);
    const wq2 = h.getWorldQuaternion(new THREE.Quaternion()), pq2 = h.parent.getWorldQuaternion(new THREE.Quaternion());
    h.quaternion.copy(pq2.invert().multiply(q2.multiply(wq2)));
    h.updateMatrixWorld(true);
  }
}

export function sampleClip(rig, name, t, only) {
  const sm = rig.samplers[name]; if (!sm) throw new Error("clip desconocido: " + name);
  const dur = rig.clips[name].duration;
  t = Math.min(Math.max(t, 0), dur);
  for (const { b, prop, it } of sm) { if (only && !only.test(b.name)) continue; const v = it.evaluate(t); if (prop === "quaternion") b.quaternion.fromArray(v); else b.position.fromArray(v); }
}

// Apoya en el piso: el vértice más bajo de la malla (con la deformación del esqueleto) queda en y = lift.
export function groundRig(rig, lift = 0) {
  const box = bodyBox(rig);
  rig.root.position.y += FLOOR + lift - box.min.y;
  rig.root.updateMatrixWorld(true);
}

export function bodyBox(rig) {
  const box = new THREE.Box3();
  rig.root.updateMatrixWorld(true);
  rig.root.traverse((o) => {
    if (o.isSkinnedMesh) { o.computeBoundingBox(); const b = o.boundingBox.clone().applyMatrix4(o.matrixWorld); box.union(b); }
  });
  return box;
}

// Rotaciones locales de todos los huesos + posición de la cadera y del cuerpo: para interpolar entre posturas.
export const LIMB_CHAIN = { LeftFoot: ["LeftUpLeg", "LeftLeg", "LeftFoot"], RightFoot: ["RightUpLeg", "RightLeg", "RightFoot"],
  LeftHand: ["LeftArm", "LeftForeArm", "LeftHand"], RightHand: ["RightArm", "RightForeArm", "RightHand"] };

// Foto de la postura actual: giros locales de cada hueso, posición del cuerpo, objetivos de pies/manos
// y orientación en el mundo de pies y manos.
export function snapshotPose(rig) {
  const q = {};
  for (const [n, b] of Object.entries(rig.bones)) q[n] = b.quaternion.clone();
  const ends = {};
  for (const e of Object.keys(LIMB_CHAIN)) ends[e] = { p: rig.bones[e].getWorldPosition(new THREE.Vector3()), wq: rig.bones[e].getWorldQuaternion(new THREE.Quaternion()) };
  return { q, hips: rig.bones.Hips.position.clone(), root: rig.root.position.clone(), ik: rig._ik || {}, ends };
}

export function applySnapshot(rig, S) {
  for (const [n, b] of Object.entries(rig.bones)) b.quaternion.copy(S.q[n]);
  rig.bones.Hips.position.copy(S.hips);
  rig.root.position.copy(S.root);
  rig.root.updateMatrixWorld(true);
}

const _qa = new THREE.Quaternion();
// Paso de la postura A a la B (k de 0 a 1). Los huesos giran con slerp (nunca cambian de largo); pies y manos
// viajan en el mundo de su lugar en A a su lugar en B: el que no se mueve queda clavado en el piso y el que
// cambia de lugar apoyado → apoyado hace un arco (se levanta y se vuelve a apoyar, como un paso).
export function blendPoses(rig, A, B, k) {
  for (const [n, b] of Object.entries(rig.bones)) b.quaternion.copy(A.q[n]).slerp(B.q[n], k);
  rig.bones.Hips.position.copy(A.hips).lerp(B.hips, k);
  rig.root.position.copy(A.root).lerp(B.root, k);
  rig.root.updateMatrixWorld(true);
  for (const [e, [u, l]] of Object.entries(LIMB_CHAIN)) {
    const pa = A.ends[e].p, pb = B.ends[e].p;
    const both = A.ik[e] && B.ik[e];
    const onFloor = (S) => S.ik[e]?.floor;
    if (!both && !(onFloor(A) || onFloor(B))) continue; // mano o pie libre en las dos: queda el giro mezclado
    let to = pa.clone().lerp(pb, k);
    // mano que va del aire al piso (o al revés): curva que primero se pone encima del punto del piso y después baja,
    // así no atraviesa la pierna de adelante (aperturas torácicas)
    if (e.endsWith("Hand") && onFloor(A) !== onFloor(B) && Math.abs(pa.y - pb.y) > 0.4) {
      const fl = onFloor(B) ? pb : pa, up = onFloor(B) ? pa : pb;
      const c = new THREE.Vector3(fl.x, Math.max(fl.y, up.y) * 0.8, fl.z);
      const u = 1 - k;
      to = pa.clone().multiplyScalar(u * u).add(c.multiplyScalar(2 * u * k)).add(pb.clone().multiplyScalar(k * k));
    }
    const dist = Math.hypot(pb.x - pa.x, pb.z - pa.z);
    if (onFloor(A) && onFloor(B) && dist > 0.18) to.y += Math.sin(Math.PI * k) * Math.min(0.14, 0.04 + dist * 0.2); // un paso; si es poco, rueda / se desliza
    const pole = (A.ik[e]?.pole || B.ik[e].pole).clone().lerp((B.ik[e] || A.ik[e]).pole, k);
    // el objetivo es la muñeca / el tobillo, igual que en applyPose
    const end = rig.bones[e];
    _qa.copy(A.ends[e].wq).slerp(B.ends[e].wq, k);
    const place = () => {
      twoBoneIK(rig.bones[u], rig.bones[l], rig.bones[e], to, pole);
      const pq = end.parent.getWorldQuaternion(new THREE.Quaternion());
      end.quaternion.copy(pq.invert().multiply(_qa));
      end.updateMatrixWorld(true);
    };
    place();
    // pie o mano que al girar (p. ej. de puntas de pie a empeine estirado) mete la punta en el piso: se levanta
    // ese pie / esa mano, no el cuerpo entero (si no, el cuerpo da un saltito en el medio de la transición)
    const low = groupMinY(rig, e);
    if (low < FLOOR - 0.001) { to.y += FLOOR - low; place(); }
  }
  floorGuard(rig);
}

// Nada por debajo del piso en ningún cuadro: si algo se hunde (rodilla, pie, mano), sube el cuerpo entero.
export function floorGuard(rig) {
  let min = bodyMinY(rig);
  for (const g of ["LeftFoot", "RightFoot", "LeftHand", "RightHand"]) min = Math.min(min, groupMinY(rig, g));
  if (min < FLOOR - 0.001) { rig.root.position.y += FLOOR - min; rig.root.updateMatrixWorld(true); }
}

export function setupStage(canvas, W, H) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const hemi = new THREE.HemisphereLight(0xffffff, 0xd9cbb8, 1.6);
  const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(3, 6, 4); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 });
  key.shadow.radius = 6; key.shadow.bias = -0.0005;
  const fill = new THREE.DirectionalLight(0xffe8d6, 0.8); fill.position.set(-4, 3, 2);
  for (const l of [hemi, key, fill]) { l.layers.enableAll(); scene.add(l); }
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.22 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  return { renderer, scene, THREE };
}

// Colchoneta fina (2 mm) para que los pies no se hundan visualmente
export function addMat(scene, { w = 1.1, d = 2.4, z = 0, color = 0x2FB3A6 } = {}) {
  const r = 0.06, s = new THREE.Shape(), x = -w / 2, y = -d / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + d - r);
  s.quadraticCurveTo(x + w, y + d, x + w - r, y + d); s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshStandardMaterial({ color, roughness: 0.9 }));
  m.rotation.x = -Math.PI / 2; m.position.set(0, FLOOR, z); m.receiveShadow = true; scene.add(m);
  return m;
}

// Postura espejada (lado 2): izquierda ↔ derecha, x → −x, giros en y / z invertidos.
const swapLR = (k) => k.replace(/^Left/, "@@").replace(/^Right/, "Left").replace(/^@@/, "Right");
export function mirrorPose(p) {
  const m = JSON.parse(JSON.stringify(p));
  const nx = (v) => [-v[0], v[1], v[2]];
  if (m.hip?.at) m.hip.at = nx(m.hip.at);
  if (m.hip?.pos) m.hip.pos = nx(m.hip.pos);
  if (m.hip?.rot) m.hip.rot = [m.hip.rot[0], -m.hip.rot[1], -m.hip.rot[2]];
  const remap = (o, f) => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [swapLR(k), f(v)]));
  if (m.rot) m.rot = remap(m.rot, (r) => [r[0], -r[1], -r[2]]);
  if (m.post) m.post = remap(m.post, (r) => [r[0], -r[1], -r[2]]);
  if (m.ik) m.ik = remap(m.ik, (t) => ({ ...t, to: nx(t.to), pole: t.pole ? nx(t.pole) : t.pole }));
  for (const l of ["flat", "point", "pointAir", "palms", "palmsAir", "side", "inner", "toes"]) if (m[l]) m[l] = m[l].map(swapLR);
  return m;
}
// "X" o "X@L" (espejada) desde la tabla de posturas de la clase
export function poseByName(P, name) {
  const base = name.replace(/@L$/, "");
  if (!P[base]) throw new Error(`postura 3D desconocida: ${name}`);
  return name.endsWith("@L") ? mirrorPose(P[base]) : P[base];
}

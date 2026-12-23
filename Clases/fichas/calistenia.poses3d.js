// Posturas 3D compartidas por las clases de calistenia (calistenia-dia1 … dia4), personaje Mixamo (plantilla/clase/3d/rig3d.js).
// "X@L" = X espejada (el otro lado), la arma el motor.
// Metros; +Z = adelante del personaje, +X = su izquierda, Y = arriba. Medidas del personaje: cadera de pie 0,98 ·
// muslo 0,42 · canilla 0,38 · brazo 0,24 + antebrazo 0,24 · hombros en x ±0,21.
//   hip.at   dónde va la pelvis        hip.rot  inclinación del cuerpo en grados (x+ = hacia adelante, y = giro, z = rolido)
//   rot      giro extra por hueso      ik       adónde van tobillos / muñecas y hacia dónde apunta rodilla / codo (pole)
//   apoyos   flat (planta) · point (empeine) · toes (en puntas) · side / inner (pie de costado) · palms (palma)
// Se prueban con el laboratorio: node plantilla/clase/make-clase.mjs <slug> --poses A,B,C
const L = (x, y, z) => [x, y, z];
const sym = (x, y, z, px, py, pz) => [{ to: L(x, y, z), pole: L(px, py, pz) }, { to: L(-x, y, z), pole: L(-px, py, pz) }];
const hands = (x, y, z, px, py, pz) => { const [l, r] = sym(x, y, z, px, py, pz); return { LeftHand: l, RightHand: r }; };
const feet = (x, y, z, px, py, pz) => { const [l, r] = sym(x, y, z, px, py, pz); return { LeftFoot: l, RightFoot: r }; };
const BOTH_F = ["LeftFoot", "RightFoot"], BOTH_H = ["LeftHand", "RightHand"];

// ── Plancha y flexiones: manos bajo los hombros (z 0,45), puntas de pie atrás (z −0,83); pies y manos no se mueven ──
const PL_FEET = feet(0.11, 0.12, -0.83, 0.11, -1, -0.3);
const PL_HANDS = hands(0.21, 0.05, 0.45, 0.6, 0.5, -0.2);
const PL_HANDS_D = hands(0.07, 0.05, 0.4, 0.6, 0.4, -0.3); // diamante: manos juntas bajo el pecho
const PL_HANDS_W = hands(0.4, 0.05, 0.45, 0.9, 0.4, -0.1); // abiertas
const PL_FEET_W = feet(0.22, 0.12, -0.83, 0.22, -1, -0.3); // pies separados (toques de hombro)
const FP_FEET = feet(0.11, 0.16, -0.88, 0.11, -1, -0.3); // plancha de antebrazos: tobillo más alto, pie casi vertical
const KN_FEET = feet(0.11, 0.06, -0.82, 0.11, -1, -0.5); // rodillas en el piso, empeine apoyado
const plank = (h, extra = {}) => ({ base: "plank", hip: { at: L(0, 0.4, 0) }, ik: { ...PL_FEET, ...h }, toes: BOTH_F, palms: BOTH_H, ...extra });
const low = (h, pole = 0.6) => ({ base: "plank", hip: { at: L(0, 0.2, 0.02), rot: [6, 0, 0] }, rot: { Neck: [-8, 0, 0] },
  ik: { ...PL_FEET, ...Object.fromEntries(Object.entries(h).map(([k, v]) => [k, { to: v.to, pole: L(Math.sign(v.to[0]) * pole, 0.9, -0.5) }])) }, toes: BOTH_F, palms: BOTH_H });
const floorH = (h) => ({ base: "idle", hip: { at: L(0, 0.13, 0.02), rot: [90, 0, 0] }, rot: { Neck: [-22, 0, 0] },
  ik: { ...feet(0.11, 0.06, -0.84, 0.11, -1, -0.5), ...Object.fromEntries(Object.entries(h).map(([k, v]) => [k, { to: v.to, pole: L(Math.sign(v.to[0]) * 0.7, 1, -0.4) }])) },
  point: BOTH_F, palms: BOTH_H });
// abajo de la flexión, apoyado en el piso: misma base que la bajada (si cambia de base, el cuerpo da un saltito en el medio)
const floorP = (h, pole = 0.6, y = 0.12) => ({ ...low(h, pole), hip: { at: L(0, y, 0.02), rot: [6, 0, 0] } });
const kneeHigh = (h) => ({ base: "plank", hip: { at: L(0, 0.26, -0.08), rot: [0, 0, 0] }, ik: { ...KN_FEET, ...h }, point: BOTH_F, palms: BOTH_H });
const kneeLow = (h) => ({ base: "plank", hip: { at: L(0, 0.17, -0.04), rot: [2, 0, 0] }, rot: { Neck: [-8, 0, 0] },
  ik: { ...KN_FEET, ...Object.fromEntries(Object.entries(h).map(([k, v]) => [k, { to: v.to, pole: L(Math.sign(v.to[0]) * 0.6, 0.9, -0.5) }])) }, point: BOTH_F, palms: BOTH_H });

// ── De pie ──
const ST_FEET = feet(0.13, 0.1, 0, 0.13, 0.5, 2);
const CLASP = hands(0.03, 1.18, 0.3, 0.7, 0.6, -0.2); // manos juntas adelante del pecho
const stand = (z = 0, extra = {}) => ({ base: "idle", hip: { at: L(0, 0.95, z) }, ik: { ...feet(0.13, 0.1, z, 0.13, 0.5, 2) }, flat: BOTH_F, ...extra });

// ── Boca abajo (superman y variantes): brazos adelante ──
// pecho, abdomen y cadera quedan en el piso: solo se despegan un poco el pecho (up) y brazos / piernas
const prone = (h, up = 0, legs = up, air = BOTH_H) => ({ base: "idle", hip: { at: L(0, 0.16, 0), rot: [90, 0, 0] },
  rot: { Spine: [-2 * up, 0, 0], Spine1: [-3 * up, 0, 0], Spine2: [-2 * up, 0, 0], Neck: [-22, 0, 0] },
  ik: { ...feet(0.1, 0.11 + legs * 0.1, -0.84, 0.1, -1, -0.5), ...h }, palmsAir: air, pointAir: BOTH_F });

// ── Boca arriba ──
const SUP = { base: "idle", hip: { at: L(0, 0.12, 0), rot: [-90, 0, 0] } };
const SUP_HANDS = hands(0.28, 0.04, -0.1, 0.6, 1, -0.4);

// pasos de la caminata en pica: una mano por vez (zl, zr = adelante de cada mano; lift = mano en el aire)
const pw = (zl, zr, lift = null) => {
  const a = (zl + zr) / 2, f = Math.min(1, Math.max(0, (a + 0.18) / 0.76));
  const hand = (side, z) => ({ to: L(side * (side > 0 ? 0.2 : 0.2), lift === side ? 0.14 : 0.05, z), pole: L(side * 0.6, 0.6, -0.2) });
  return { base: "idle", hip: { at: L(0, 0.82 + 0.02 * f, -0.8 + 0.7 * f), rot: [125 + 3 * f, 0, 0] }, rot: { Spine: [6 * f, 0, 0], Neck: [10 - 5 * f, 0, 0] },
    ik: { ...feet(0.13, 0.1, -0.55, 0.13, 0.6, 2), LeftHand: hand(1, zl), RightHand: hand(-1, zr) }, flat: BOTH_F,
    palms: lift === 1 ? ["RightHand"] : lift === -1 ? ["LeftHand"] : BOTH_H };
};

// pw corrida 35 cm hacia atrás (pies en z −0,9, donde los deja el clip «Pike Walk»)
const pwS = (zl, zr, lift = null) => {
  const q = pw(zl + 0.35, zr + 0.35, lift), mv = (v) => ({ ...v, to: L(v.to[0], v.to[1], v.to[2] - 0.35) });
  return { ...q, hip: { ...q.hip, at: L(q.hip.at[0], q.hip.at[1], q.hip.at[2] - 0.35) }, ik: Object.fromEntries(Object.entries(q.ik).map(([k, v]) => [k, mv(v)])) };
};

export const P = {
  // ── Arranque / descanso ──
  STAND: stand(0),
  KNEEL_TALL: { base: "idle", hip: { at: L(0, 0.56, 0) },
    ik: { ...feet(0.11, 0.11, -0.4, 0.11, 0, 2) }, point: BOTH_F },
  SIT_REST: { base: "idle", hip: { at: L(0, 0.14, 0), rot: [-12, 0, 0] },
    ik: { ...feet(0.14, 0.1, 0.45, 0.25, 1.5, 0.6), ...hands(0.22, 0.04, -0.28, 0.6, 0.6, -0.6) }, flat: BOTH_F, palms: BOTH_H },

  // ── Plancha alta y flexiones ──
  PLANK: plank(PL_HANDS),
  PLANK_W: plank(PL_HANDS, { ik: { ...PL_FEET_W, ...PL_HANDS } }),
  PU_LOW: low({ LeftHand: PL_HANDS.LeftHand, RightHand: PL_HANDS.RightHand }),
  PU_FLOOR: floorP(PL_HANDS),
  KNEE_HIGH: kneeHigh(PL_HANDS),
  KNEE_LOW: kneeLow(PL_HANDS),
  // diamante
  PLANK_D: plank(PL_HANDS_D),
  PU_LOW_D: low(hands(0.08, 0.05, 0.46), 0.5),
  PU_FLOOR_D: floorP(hands(0.08, 0.05, 0.46), 0.5),
  KNEE_HIGH_D: kneeHigh(hands(0.08, 0.05, 0.44, 0.6, 0.4, -0.3)),
  KNEE_LOW_D: kneeLow(hands(0.08, 0.05, 0.44)),
  // abiertas
  PLANK_WIDE: plank(PL_HANDS_W),
  PU_LOW_WIDE: low(PL_HANDS_W, 1.1),
  PU_FLOOR_WIDE: floorP(PL_HANDS_W, 1.1),
  KNEE_HIGH_WIDE: kneeHigh(PL_HANDS_W),

  // toque de hombro: la mano izquierda toca el hombro derecho (TAP_SH@L, al revés)
  // la mano cruza bajo el mentón y apoya en el frente del hombro contrario (se ve con la cámara de frente del ejercicio)
  TAP_SH: { ...plank(PL_HANDS), hip: { at: L(-0.05, 0.41, 0), rot: [0, 0, -9] }, rot: { Spine2: [0, 8, 0], Neck: [0, -10, 0] },
    ik: { ...PL_FEET_W, RightHand: PL_HANDS.RightHand, LeftHand: { to: L(-0.08, 0.66, 0.4), pole: L(0.3, -0.6, 0.8) } }, palms: ["RightHand"], palmsAir: ["LeftHand"] },
  // toque de rodilla: rodilla izquierda adelante bajo el cuerpo, la mano derecha la toca
  TAP_KN: { base: "plank", hip: { at: L(0, 0.52, -0.05), rot: [14, 0, 0] },
    ik: { RightFoot: PL_FEET.RightFoot, LeftFoot: { to: L(0.08, 0.14, -0.38), pole: L(0.1, 0.2, 2) }, LeftHand: PL_HANDS.LeftHand,
      RightHand: { to: L(0.02, 0.3, 0.08), pole: L(-0.6, 0.3, 0.4) } }, toes: BOTH_F, palms: ["LeftHand"] },
  // escaladores: rodilla izquierda al pecho
  MC: { ...plank(PL_HANDS), hip: { at: L(0, 0.43, 0), rot: [4, 0, 0] },
    ik: { ...PL_HANDS, RightFoot: PL_FEET.RightFoot, LeftFoot: { to: L(0.1, 0.24, -0.12), pole: L(0.1, 0.2, 2) } }, toes: ["RightFoot"] },

  // ── Caminata en pica (de pie → manos adelante → plancha) ──
  PW_STAND: stand(-0.55),
  // con el clip de Mixamo «Pike Walk» (pies quietos, las manos caminan de a una): PWK<centésimas> = cuadro del clip
  // 0 plancha → 275 pica (manos cerca de los pies) → 600 plancha otra vez. Pies en z −0,9.
  ...Object.fromEntries(Array.from({ length: 27 }, (_, i) => [`PWK${i * 25}`, { base: "pike-walk", t: i * 0.25 }])),
  PWK_STAND: stand(-0.9),
  // de pie → agachado → dos pasos de mano hasta el primer cuadro del clip (pies en z −0,9)
  PWK_FOLD: pwS(-0.53, -0.53),
  PWK_S1: pwS(-0.3, -0.53, 1), PWK_S2: pwS(-0.07, -0.53), PWK_S3: pwS(-0.07, -0.33, -1),
  PW_FOLD: { base: "idle", hip: { at: L(0, 0.82, -0.8), rot: [125, 0, 0] }, rot: { Neck: [10, 0, 0] },
    ik: { ...feet(0.13, 0.1, -0.55, 0.13, 0.5, 2), ...hands(0.2, 0.05, -0.18, 0.6, 0.6, 0.2) }, flat: BOTH_F, palms: BOTH_H },
  PW_MID: { base: "idle", hip: { at: L(0, 0.84, -0.1), rot: [128, 0, 0] }, rot: { Spine: [6, 0, 0], Neck: [5, 0, 0] },
    ik: { ...feet(0.13, 0.1, -0.55, 0.13, 0.6, 2), ...hands(0.21, 0.05, 0.58, 0.6, 0.6, -0.2) }, flat: BOTH_F, palms: BOTH_H },
  PW_A1: pw(-0.065, -0.18, 1), PW_A2: pw(0.05, -0.18),
  PW_B1: pw(0.05, 0.05, -1), PW_B2: pw(0.05, 0.28),
  PW_C1: pw(0.275, 0.28, 1), PW_C2: pw(0.5, 0.28),
  PW_D1: pw(0.5, 0.505, -1), PW_D2: pw(0.5, 0.73),
  PW_E1: pw(0.615, 0.73, 1),
  // a mitad de camino entre la pica y la plancha: la cadera baja en arco, piernas estiradas
  PW_HALF: { base: "idle", hip: { at: L(0, 0.666, 0.124), rot: [99, 0, 0] }, rot: { Neck: [-2, 0, 0] },
    ik: { ...feet(0.13, 0.1, -0.55, 0.13, 0.6, 2), ...hands(0.21, 0.05, 0.73, 0.6, 0.5, -0.2) }, flat: BOTH_F, palms: BOTH_H },
  PW_PLANK: { base: "idle", hip: { at: L(0, 0.43, 0.28), rot: [70, 0, 0] }, rot: { Neck: [-12, 0, 0] },
    ik: { ...feet(0.11, 0.12, -0.55, 0.11, -1, -0.3), ...hands(0.21, 0.05, 0.73, 0.6, 0.5, -0.2) }, toes: BOTH_F, palms: BOTH_H },

  // ── Plancha de antebrazos ──
  FPLANK: { base: "plank", hip: { at: L(0, 0.25, 0), rot: [10, 0, 0] }, rot: { Neck: [-12, 0, 0] },
    ik: { ...FP_FEET, ...hands(0.12, 0.05, 0.7, 0.25, -1, 0.35) }, toes: BOTH_F, palms: BOTH_H },
  FPLANK_B: { base: "plank", hip: { at: L(0, 0.27, 0), rot: [8, 0, 0] }, rot: { Neck: [-12, 0, 0] },
    ik: { ...FP_FEET, ...hands(0.12, 0.05, 0.7, 0.25, -1, 0.35) }, toes: BOTH_F, palms: BOTH_H },
  // plancha lateral sobre el antebrazo izquierdo: cuerpo a lo largo de Z, el pecho mira a −X (cámara con yaw negativo);
  // SIDE_PLANK@L, sobre el derecho (pecho a +X)
  SIDE_PLANK: { base: "idle", hip: { at: L(0, 0.27, 0), rot: [80, -90, 0] },
    ik: { LeftFoot: { to: L(0.0, 0.1, -0.86), pole: L(-0.6, 0.2, -0.4) }, RightFoot: { to: L(0.0, 0.21, -0.88), pole: L(-0.6, 0.3, -0.4) },
      LeftHand: { to: L(-0.2, 0.05, 0.5), pole: L(0, -1, 0.4) }, RightHand: { to: L(-0.03, 0.49, 0.05), pole: L(0.4, 1, 0.4) } },
    palms: ["LeftHand"] },
  SIDE_PLANK_B: { base: "idle", hip: { at: L(0, 0.25, 0), rot: [81, -90, 0] },
    ik: { LeftFoot: { to: L(0.0, 0.1, -0.86), pole: L(-0.6, 0.2, -0.4) }, RightFoot: { to: L(0.0, 0.21, -0.88), pole: L(-0.6, 0.3, -0.4) },
      LeftHand: { to: L(-0.2, 0.05, 0.5), pole: L(0, -1, 0.4) }, RightHand: { to: L(-0.03, 0.47, 0.05), pole: L(0.4, 1, 0.4) } },
    palms: ["LeftHand"] },

  // ── Boca abajo ──
  SM_DOWN: prone(hands(0.3, 0.16, 0.9, 0.7, 1, 0.3), 0),
  SM_UP: prone(hands(0.3, 0.3, 0.88, 0.7, 1, 0.3), 1),
  SM_UP2: prone(hands(0.3, 0.27, 0.89, 0.7, 1, 0.3), 1, 0.85),
  // dominada en el piso: brazos estirados adelante, bajos → codos a las costillas, manos al lado de los hombros
  GPU_REACH: prone(hands(0.28, 0.15, 0.92, 0.7, 1, 0.3), 1.3, 0.4),
  GPU_PULL: prone(hands(0.36, 0.14, 0.44, 1.0, 0.2, -0.4), 1.3, 0.4),
  // vuelta al mundo: adelante → a los costados → manos a la espalda baja (palmas arriba)
  AW_SIDE: prone(hands(0.78, 0.2, 0.32, 0.6, 1, -0.4), 1.3, 0.4),
  AW_BACK: prone(hands(0.2, 0.3, -0.28, 0.8, 0.8, 0), 1.3, 0.4, []),
  PRONE: floorH(hands(0.24, 0.04, 0.3)),

  // ── Burpees ──
  SQ_HANDS: { base: "idle", hip: { at: L(0, 0.42, -0.18), rot: [55, 0, 0] }, rot: { Neck: [-15, 0, 0] },
    ik: { ...feet(0.15, 0.1, 0, 0.5, 0.5, 2), ...hands(0.2, 0.05, 0.4, 0.6, 0.5, -0.2) }, flat: BOTH_F, palms: BOTH_H },
  BURPEE_PLANK: { base: "plank", hip: { at: L(0, 0.43, -0.03) }, ik: { ...feet(0.13, 0.12, -0.86, 0.13, -1, -0.3), ...hands(0.2, 0.05, 0.4, 0.6, 0.5, -0.2) },
    toes: BOTH_F, palms: BOTH_H },
  JUMP: { base: "idle", hip: { at: L(0, 1.18, 0) }, ik: { ...feet(0.13, 0.32, -0.04, 0.13, 0.5, 2), ...hands(0.26, 2.0, 0.08, 1, 1, -0.5) } },

  // ── Sentadillas, estocadas, gemelos ──
  STAND_C: stand(0), // brazos sueltos (las manos entrelazadas se deformaban)
  SQUAT: { base: "idle", hip: { at: L(0, 0.52, -0.3), rot: [32, 0, 0] }, rot: { Neck: [-20, 0, 0] },
    ik: { ...feet(0.17, 0.1, 0, 0.6, 0.6, 2), ...hands(0.17, 1.04, 0.44, 0.8, 0.2, -0.3) }, flat: BOTH_F }, // brazos estirados adelante
  // estocada atrás: pie izquierdo atrás, rodilla casi en el piso; el derecho queda donde estaba
  RLUNGE: { base: "idle", hip: { at: L(0, 0.5, -0.32), rot: [6, 0, 0] },
    ik: { RightFoot: { to: L(-0.13, 0.1, 0.0), pole: L(-0.13, 0.5, 2) }, LeftFoot: { to: L(0.13, 0.2, -0.8), pole: L(0.13, -0.5, 1) } },
    flat: ["RightFoot"] }, // pie de atrás sin contacto: sigue a la pierna y queda en punta
  // estocada adelante: pie derecho adelante; el izquierdo queda donde estaba
  FLUNGE: { base: "idle", hip: { at: L(0, 0.5, 0.42), rot: [6, 0, 0] },
    ik: { RightFoot: { to: L(-0.13, 0.1, 0.78), pole: L(-0.13, 0.5, 2) }, LeftFoot: { to: L(0.13, 0.2, -0.02), pole: L(0.13, -0.5, 1) } },
    flat: ["RightFoot"] }, // pie de atrás sin contacto: sigue a la pierna y queda en punta
  // estocada fija (piernas separadas, pie derecho adelante): arriba y abajo
  SPLIT_UP: { base: "idle", hip: { at: L(0, 0.86, 0.36) },
    ik: { RightFoot: { to: L(-0.13, 0.1, 0.78), pole: L(-0.13, 0.5, 2) }, LeftFoot: { to: L(0.13, 0.19, -0.02), pole: L(0.13, 0.2, 2) } },
    flat: ["RightFoot"], post: { LeftFoot: [-50, 0, 0] } },
  CALF_UP: { base: "idle", hip: { at: L(0, 1.03, 0) }, ik: { ...feet(0.13, 0.17, 0.0, 0.13, 0.5, 2) }, post: { LeftFoot: [-38, 0, 0], RightFoot: [-38, 0, 0] } }, // talones arriba

  // ── Sentado ──
  SEAT_LONG: { base: "idle", hip: { at: L(0, 0.14, 0), rot: [-4, 0, 0] },
    ik: { ...feet(0.1, 0.09, 0.86, 0.1, 2, 0.4), ...hands(0.24, 0.04, 0.16, 0.6, 0.6, -0.3) }, palms: BOTH_H },
  LC_UP: { base: "idle", hip: { at: L(0, 0.14, 0), rot: [-12, 0, 0] },
    ik: { ...feet(0.1, 0.26, 0.84, 0.1, 2, 0.4), ...hands(0.24, 0.04, 0.12, 0.6, 0.6, -0.3) }, palms: BOTH_H },
  // giro ruso: sentado inclinado atrás, manos juntas a la izquierda (RT@L, a la derecha)
  RT: { base: "idle", hip: { at: L(0, 0.13, 0), rot: [-32, 24, 0] }, rot: { Spine: [4, 10, 0], Spine1: [4, 10, 0], Spine2: [0, 8, 0], Neck: [0, -8, 0] },
    ik: { ...feet(0.13, 0.1, 0.5, 0.25, 1.5, 0.6), LeftHand: { to: L(0.27, 0.17, -0.02), pole: L(0.9, 0.5, -0.4) },
      RightHand: { to: L(0.19, 0.21, 0.1), pole: L(-0.3, 0.3, 0.8) } }, flat: BOTH_F },
  RT_MID: { base: "idle", hip: { at: L(0, 0.13, 0), rot: [-32, 0, 0] }, rot: { Spine: [6, 0, 0], Spine1: [4, 0, 0] },
    ik: { ...feet(0.13, 0.1, 0.5, 0.25, 1.5, 0.6), ...hands(0.06, 0.44, 0.12, 0.6, 0.2, -0.3) }, flat: BOTH_F }, // manos frente al abdomen (no entre las rodillas)
  // plancha invertida (antebrazos atrás) y apoyo invertido (brazos estirados)
  RPLANK: { base: "idle", hip: { at: L(0, 0.24, 0), rot: [-82, 0, 0] }, rot: { Neck: [12, 0, 0] },
    ik: { ...feet(0.1, 0.09, 0.84, 0.1, 2, 0.4), ...hands(0.2, 0.05, -0.12, 0.3, -1, -0.8) }, palms: BOTH_H, handFwd: true },
  RLEAN: { base: "idle", hip: { at: L(0, 0.4, 0), rot: [-68, 0, 0] }, rot: { Neck: [12, 0, 0] },
    ik: { ...feet(0.1, 0.09, 0.82, 0.1, 2, 0.4), ...hands(0.22, 0.05, -0.38, 0.6, 0.4, -1) }, palms: BOTH_H, handFwd: true },

  // ── Boca arriba ──
  HOOK: { ...SUP, ik: { ...feet(0.13, 0.1, 0.48, 0.2, 2, 0.4), ...SUP_HANDS }, flat: BOTH_F, palms: BOTH_H },
  // puente: hombros y brazos en el piso, sube la cadera (cuello flexionado para que la cabeza quede apoyada)
  BRIDGE: { base: "idle", hip: { at: L(0, 0.31, 0.06), rot: [-114, 0, 0] }, rot: { Neck: [40, 0, 0] },
    ik: { ...feet(0.13, 0.1, 0.48, 0.2, 2, 0.6), ...hands(0.26, 0.04, -0.12, 0.6, 1, -0.4) }, flat: BOTH_F, palms: BOTH_H },
  LIE: { ...SUP, ik: { ...feet(0.09, 0.08, 0.86, 0.09, 2, 0.3), ...SUP_HANDS }, palms: BOTH_H },
  // elevación de piernas: piernas estiradas; la rótula mira hacia la cabeza (pole a −Z), si no la rodilla se dobla al revés
  LR_UP: { ...SUP, ik: { ...feet(0.09, 0.92, 0.36, 0.09, 1, -1.5), ...SUP_HANDS }, palms: BOTH_H },
  LR_MID: { ...SUP, ik: { ...feet(0.09, 0.52, 0.78, 0.09, 2, -0.5), ...SUP_HANDS }, palms: BOTH_H },
  CR_DOWN: { ...SUP, rot: { Neck: [6, 0, 0] },
    ik: { ...feet(0.1, 0.5, 0.36, 0.12, 2, 0), ...hands(0.13, 0.14, -0.62, 0.8, 0.5, -0.3) } },
  CR_UP: { ...SUP, rot: { Spine: [12, 0, 0], Spine1: [10, 0, 0], Spine2: [6, 0, 0], Neck: [10, 0, 0] },
    ik: { ...feet(0.1, 0.52, 0.34, 0.12, 2, 0), ...hands(0.13, 0.36, -0.5, 0.8, 0.6, -0.2) } },
  // hollow con rodillas recogidas: hombros apenas despegados, muslos a 45°, canillas horizontales, brazos al costado
  HOLLOW: { ...SUP, rot: { Spine: [8, 0, 0], Spine1: [6, 0, 0], Neck: [10, 0, 0] },
    ik: { ...feet(0.1, 0.3, 0.55, 0.1, 2, 0.6), ...hands(0.27, 0.12, 0.05, 0.8, 0.6, -0.4) }, palmsAir: BOTH_H },
  HOLLOW_B: { ...SUP, rot: { Spine: [10, 0, 0], Spine1: [8, 0, 0], Neck: [12, 0, 0] },
    ik: { ...feet(0.1, 0.33, 0.53, 0.1, 2, 0.6), ...hands(0.27, 0.14, 0.06, 0.8, 0.6, -0.4) }, palmsAir: BOTH_H },
};

export const POSES = Object.entries(P).map(([name, pose]) => ({ name, pose }));

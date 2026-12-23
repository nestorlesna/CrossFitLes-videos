// Posturas 3D de la clase movilidad-dia5 (personaje Mixamo, ver plantilla/clase/3d/rig3d.js).
// Mismos nombres que usa la ficha (movilidad-dia5.json); "X@L" = X espejada (lado 2), la arma el motor.
// Metros; +Z = adelante del personaje, +X = su izquierda, Y = arriba.
//   hip.at   dónde va la pelvis        hip.rot  inclinación del cuerpo en grados (x+ = hacia adelante, y = giro)
//   rot      giro extra por hueso      ik       adónde van tobillos / muñecas y hacia dónde apunta rodilla / codo (pole)
//   apoyos   flat (planta) · point (empeine) · toes (en puntas) · side (pie de costado) · palms (palma)
// Se prueban con el laboratorio: node plantilla/clase/make-clase.mjs <slug> --poses
const L = (x, y, z) => [x, y, z];

// Perros: manos y pies siempre en el mismo lugar del piso (la persona no se traslada)
const DOG_HANDS = { LeftHand: { to: L(0.21, 0.05, 0.3), pole: L(0.6, 0.6, -0.2) }, RightHand: { to: L(-0.21, 0.05, 0.3), pole: L(-0.6, 0.6, -0.2) } };
const UP_HANDS = { LeftHand: { to: L(0.2, 0.04, 0.3), pole: L(0.5, 0.6, -0.6) }, RightHand: { to: L(-0.2, 0.04, 0.3), pole: L(-0.5, 0.6, -0.6) } };
const SIT_HANDS = { RightHand: { to: L(-0.22, 0.04, -0.28), pole: L(-0.6, 0.6, -0.6) }, LeftHand: { to: L(0.22, 0.04, -0.28), pole: L(0.6, 0.6, -0.6) } };
// Paloma: pierna derecha adelante cruzada, izquierda estirada atrás
const PIGEON_LEGS = { RightFoot: { to: L(0.22, 0.08, 0.3), pole: L(-0.6, 0.0, 0.5) }, LeftFoot: { to: L(0.14, 0.07, -0.86), pole: L(0.14, -1, -0.3) } };
// 90/90: pies separados y fijos; en NINETY la rodilla derecha cae afuera (a la derecha) y la izquierda adentro (adelante)
const N_FOOT_R = L(-0.4, 0.08, 0.42), N_FOOT_L = L(0.4, 0.08, 0.42);
const N_FEET_DOWN = { RightFoot: { to: N_FOOT_R, pole: L(-1.3, -0.1, 0.1) }, LeftFoot: { to: N_FOOT_L, pole: L(-0.1, -0.2, 1.2) } };
const N_HANDS = { RightHand: { to: L(-0.28, 0.04, -0.34), pole: L(-0.7, 0.6, -0.6) }, LeftHand: { to: L(0.28, 0.04, -0.34), pole: L(0.7, 0.6, -0.6) } };
// Isquios: pierna derecha estirada, izquierda doblada con el pie de costado
const HAM_LEGS = { RightFoot: { to: L(-0.1, 0.09, 0.88), pole: L(-0.1, 2, 0.4) }, LeftFoot: { to: L(0.06, 0.07, 0.26), pole: L(1.5, 0.0, 0.3) } };
const SQ_FEET = { LeftFoot: { to: L(0.2, 0.11, 0.02), pole: L(0.8, 0.5, 1) }, RightFoot: { to: L(-0.2, 0.11, 0.02), pole: L(-0.8, 0.5, 1) } };
const KNEEL_BACK = { LeftFoot: { to: L(0.11, 0.11, -0.45), pole: L(0.11, 0, 2) }, RightFoot: { to: L(-0.11, 0.11, -0.45), pole: L(-0.11, 0, 2) } };

export const P = {
  // ── Psoas ──
  KNEEL_TALL: { base: "idle", hip: { at: L(0, 0.56, 0) },
    ik: { LeftFoot: { to: L(0.11, 0.11, -0.4), pole: L(0.11, 0, 2) }, RightFoot: { to: L(-0.11, 0.11, -0.4), pole: L(-0.11, 0, 2) } }, point: ["LeftFoot", "RightFoot"] },
  HALF_KNEEL: { base: "idle", hip: { at: L(0, 0.58, 0) }, rot: { Spine: [6, 0, 0] },
    ik: { RightFoot: { to: L(-0.13, 0.12, 0.5), pole: L(-0.13, 0.6, 2) }, LeftFoot: { to: L(0.12, 0.11, -0.42), pole: L(0.12, 0, 2) },
      RightHand: { to: L(-0.1, 0.6, 0.44), pole: L(-0.8, 0.9, -0.4) }, LeftHand: { to: L(0.02, 0.6, 0.42), pole: L(0.8, 0.9, -0.4) } },
    flat: ["RightFoot"], point: ["LeftFoot"] },
  PUSH: { base: "idle", hip: { at: L(0, 0.5, 0.17), rot: [-4, 0, 0] }, rot: { Spine: [2, 0, 0] },
    ik: { RightFoot: { to: L(-0.13, 0.12, 0.55), pole: L(-0.13, 0.6, 2) }, LeftFoot: { to: L(0.12, 0.11, -0.45), pole: L(0.12, 0, 2) },
      RightHand: { to: L(-0.1, 0.58, 0.55), pole: L(-0.8, 0.9, -0.4) }, LeftHand: { to: L(0.02, 0.58, 0.53), pole: L(0.8, 0.9, -0.4) } },
    flat: ["RightFoot"], point: ["LeftFoot"] },
  PUSH_IN: { base: "idle", hip: { at: L(0, 0.47, 0.22), rot: [-6, 0, 0] },
    ik: { RightFoot: { to: L(-0.13, 0.12, 0.55), pole: L(-0.13, 0.6, 2) }, LeftFoot: { to: L(0.12, 0.11, -0.45), pole: L(0.12, 0, 2) },
      RightHand: { to: L(-0.1, 0.56, 0.6), pole: L(-0.8, 0.9, -0.4) }, LeftHand: { to: L(0.02, 0.56, 0.58), pole: L(0.8, 0.9, -0.4) } },
    flat: ["RightFoot"], point: ["LeftFoot"] },

  // ── Aperturas torácicas ──
  T_DOWN: { base: "idle", hip: { at: L(0, 0.44, 0.1), rot: [70, 0, 0] }, rot: { Spine: [14, 0, 0], Spine1: [6, 0, 0], Neck: [-25, 0, 0] },
    ik: { RightFoot: { to: L(-0.26, 0.12, 0.72), pole: L(-0.6, 0.6, 2) }, LeftFoot: { to: L(0.12, 0.11, -0.42), pole: L(0.12, 0, 2) },
      RightHand: { to: L(0.02, 0.05, 0.55), pole: L(-0.3, 1, 0.3) }, LeftHand: { to: L(0.22, 0.05, 0.52), pole: L(0.8, 1, 0.3) } },
    flat: ["RightFoot"], palms: ["LeftHand", "RightHand"], point: ["LeftFoot"], handFwd: true },
  T_OPEN: { base: "idle", hip: { at: L(0, 0.46, 0.1), rot: [62, -25, 0] }, rot: { Spine: [5, -20, 0], Spine1: [0, -15, 0], Spine2: [0, -10, 0], Neck: [0, -20, 0] },
    ik: { RightFoot: { to: L(-0.26, 0.12, 0.72), pole: L(-0.6, 0.6, 2) }, LeftFoot: { to: L(0.12, 0.11, -0.42), pole: L(0.12, 0, 2) },
      RightHand: { to: L(-0.5, 1.15, 0.4), pole: L(-0.6, 0.8, -0.5) }, LeftHand: { to: L(0.22, 0.05, 0.52), pole: L(0.8, 1, 0.3) } },
    flat: ["RightFoot"], palms: ["LeftHand"], point: ["LeftFoot"], handFwd: true },

  // ── Cuatro apoyos / perros ──
  QUAD: { base: "idle", hip: { at: L(0, 0.52, -0.05), rot: [90, 0, 0] }, rot: { Neck: [-20, 0, 0] },
    ik: { ...KNEEL_BACK, LeftHand: { to: L(0.21, 0.05, 0.45), pole: L(0.6, 0.6, -0.2) }, RightHand: { to: L(-0.21, 0.05, 0.45), pole: L(-0.6, 0.6, -0.2) } },
    point: ["LeftFoot", "RightFoot"], palms: ["LeftHand", "RightHand"] },
  PRONE: { base: "idle", hip: { at: L(0, 0.13, -0.3), rot: [90, 0, 0] }, rot: { Neck: [-25, 0, 0] },
    ik: { LeftFoot: { to: L(0.11, 0.06, -1.15), pole: L(0.11, -1, -0.5) }, RightFoot: { to: L(-0.11, 0.06, -1.15), pole: L(-0.11, -1, -0.5) },
      LeftHand: { to: L(0.24, 0.04, 0.15), pole: L(0.6, 1, -0.3) }, RightHand: { to: L(-0.24, 0.04, 0.15), pole: L(-0.6, 1, -0.3) } },
    palms: ["LeftHand", "RightHand"], point: ["LeftFoot", "RightFoot"] },
  UP_DOG: { base: "idle", hip: { at: L(0, 0.3, -0.12), rot: [67, 0, 0] }, rot: { Spine: [-12, 0, 0], Spine1: [-10, 0, 0], Spine2: [-8, 0, 0], Neck: [-14, 0, 0] },
    ik: { LeftFoot: { to: L(0.11, 0.06, -1.0), pole: L(0.11, -1, -0.5) }, RightFoot: { to: L(-0.11, 0.06, -1.0), pole: L(-0.11, -1, -0.5) }, ...UP_HANDS },
    palms: ["LeftHand", "RightHand"], point: ["LeftFoot", "RightFoot"] },
  UP_DOG2: { base: "idle", hip: { at: L(0, 0.27, -0.1), rot: [63, 0, 0] }, rot: { Spine: [-15, 0, 0], Spine1: [-12, 0, 0], Spine2: [-10, 0, 0], Neck: [-18, 0, 0] },
    ik: { LeftFoot: { to: L(0.11, 0.06, -1.0), pole: L(0.11, -1, -0.5) }, RightFoot: { to: L(-0.11, 0.06, -1.0), pole: L(-0.11, -1, -0.5) }, ...UP_HANDS },
    palms: ["LeftHand", "RightHand"], point: ["LeftFoot", "RightFoot"] },
  MID: { base: "idle", hip: { at: L(0, 0.6, -0.2), rot: [98, 0, 0] }, rot: { Neck: [-10, 0, 0] },
    ik: { LeftFoot: { to: L(0.12, 0.13, -0.92), pole: L(0.12, 0.6, 2) }, RightFoot: { to: L(-0.12, 0.13, -0.92), pole: L(-0.12, 0.6, 2) }, ...DOG_HANDS },
    toes: ["LeftFoot", "RightFoot"], palms: ["LeftHand", "RightHand"] },
  DOWN_DOG: { base: "idle", hip: { at: L(0, 0.84, -0.38), rot: [128, 0, 0] }, rot: { Spine: [6, 0, 0], Neck: [5, 0, 0] },
    ik: { LeftFoot: { to: L(0.12, 0.12, -0.85), pole: L(0.12, 0.6, 2) }, RightFoot: { to: L(-0.12, 0.12, -0.85), pole: L(-0.12, 0.6, 2) }, ...DOG_HANDS },
    toes: ["LeftFoot", "RightFoot"], palms: ["LeftHand", "RightHand"] },
  DOWN_DOG2: { base: "idle", hip: { at: L(0, 0.86, -0.42), rot: [133, 0, 0] }, rot: { Spine: [8, 0, 0], Neck: [8, 0, 0] },
    ik: { LeftFoot: { to: L(0.12, 0.1, -0.88), pole: L(0.12, 0.6, 2) }, RightFoot: { to: L(-0.12, 0.1, -0.88), pole: L(-0.12, 0.6, 2) }, ...DOG_HANDS },
    flat: ["LeftFoot", "RightFoot"], palms: ["LeftHand", "RightHand"] },

  // ── Hombros (cachorro) ──
  PUPPY: { base: "idle", hip: { at: L(0, 0.58, 0), rot: [112, 0, 0] }, rot: { Spine: [4, 0, 0], Spine1: [-4, 0, 0], Neck: [6, 0, 0] },
    ik: { ...KNEEL_BACK, LeftHand: { to: L(0.25, 0.05, 0.8), pole: L(0.6, 1, 0.5) }, RightHand: { to: L(-0.25, 0.05, 0.8), pole: L(-0.6, 1, 0.5) } },
    palms: ["LeftHand", "RightHand"], point: ["LeftFoot", "RightFoot"] },
  PUPPY_IN: { base: "idle", hip: { at: L(0, 0.58, 0), rot: [118, 0, 0] }, rot: { Spine: [6, 0, 0], Spine1: [-8, 0, 0], Neck: [8, 0, 0] },
    ik: { ...KNEEL_BACK, LeftHand: { to: L(0.25, 0.05, 0.85), pole: L(0.6, 1, 0.5) }, RightHand: { to: L(-0.25, 0.05, 0.85), pole: L(-0.6, 1, 0.5) } },
    palms: ["LeftHand", "RightHand"], point: ["LeftFoot", "RightFoot"] },

  // ── Rotaciones de columna (acostado) ──
  SIT_KNEES: { base: "idle", hip: { at: L(0, 0.15, 0) }, rot: { Spine: [-6, 0, 0] },
    ik: { RightFoot: { to: L(-0.13, 0.1, 0.45), pole: L(-0.2, 1.5, 0.6) }, LeftFoot: { to: L(0.13, 0.1, 0.45), pole: L(0.2, 1.5, 0.6) }, ...SIT_HANDS },
    flat: ["LeftFoot", "RightFoot"], palms: ["LeftHand", "RightHand"] },
  HOOK: { base: "idle", hip: { at: L(0, 0.12, 0), rot: [-90, 0, 0] }, rot: { Neck: [6, 0, 0] },
    ik: { LeftFoot: { to: L(0.13, 0.1, 0.48), pole: L(0.2, 2, 0.4) }, RightFoot: { to: L(-0.13, 0.1, 0.48), pole: L(-0.2, 2, 0.4) },
      LeftHand: { to: L(0.75, 0.04, -0.35), pole: L(0.5, 1, -0.4) }, RightHand: { to: L(-0.75, 0.04, -0.35), pole: L(-0.5, 1, -0.4) } },
    flat: ["LeftFoot", "RightFoot"], palms: ["LeftHand", "RightHand"] },
  // rodillas a la izquierda; TWIST@L, a la derecha
  TWIST: { base: "idle", hip: { at: L(0, 0.13, 0), rot: [-90, 22, 0] }, rot: { Spine: [0, -8, 0], Spine1: [0, -6, 0], Neck: [6, 0, 0] },
    ik: { LeftFoot: { to: L(0.16, 0.1, 0.42), pole: L(1.0, 1.1, 0.4) }, RightFoot: { to: L(-0.04, 0.11, 0.42), pole: L(1.0, 1.3, 0.4) },
      LeftHand: { to: L(0.75, 0.04, -0.35), pole: L(0.5, 1, -0.4) }, RightHand: { to: L(-0.75, 0.04, -0.35), pole: L(-0.5, 1, -0.4) } }, palms: ["LeftHand", "RightHand"] },

  // ── Glúteo (paloma) ──
  KNEE_FWD: { base: "idle", hip: { at: L(0, 0.5, 0.0), rot: [80, 0, 0] }, rot: { Neck: [-18, 0, 0] },
    ik: { RightFoot: { to: L(0.08, 0.1, 0.22), pole: L(-0.8, 0.2, 0.7) }, LeftFoot: { to: L(0.11, 0.11, -0.5), pole: L(0.11, 0, 2) },
      LeftHand: { to: L(0.22, 0.05, 0.55), pole: L(0.6, 0.6, -0.2) }, RightHand: { to: L(-0.22, 0.05, 0.55), pole: L(-0.6, 0.6, -0.2) } },
    side: ["RightFoot"], point: ["LeftFoot"], palms: ["LeftHand", "RightHand"] },
  PIGEON_UP: { base: "idle", hip: { at: L(0, 0.3, 0.05), rot: [-2, 0, 0] },
    ik: { ...PIGEON_LEGS, RightHand: { to: L(-0.3, 0.04, 0.32), pole: L(-0.7, 0.6, -0.3) }, LeftHand: { to: L(0.32, 0.04, 0.3), pole: L(0.7, 0.6, -0.3) } },
    palms: ["LeftHand", "RightHand"], point: ["LeftFoot"], side: ["RightFoot"] },
  PIGEON_FOLD: { base: "idle", hip: { at: L(0, 0.27, 0.05), rot: [62, 0, 0] }, rot: { Spine: [12, 0, 0], Spine1: [8, 0, 0], Neck: [10, 0, 0] },
    ik: { ...PIGEON_LEGS, RightHand: { to: L(-0.18, 0.04, 0.85), pole: L(-0.6, 1, 0.4) }, LeftHand: { to: L(0.18, 0.04, 0.85), pole: L(0.6, 1, 0.4) } },
    palms: ["LeftHand", "RightHand"], point: ["LeftFoot"], side: ["RightFoot"] },
  PIGEON_FOLD_IN: { base: "idle", hip: { at: L(0, 0.26, 0.05), rot: [70, 0, 0] }, rot: { Spine: [16, 0, 0], Spine1: [10, 0, 0], Neck: [12, 0, 0] },
    ik: { ...PIGEON_LEGS, RightHand: { to: L(-0.18, 0.04, 0.92), pole: L(-0.6, 1, 0.4) }, LeftHand: { to: L(0.18, 0.04, 0.92), pole: L(0.6, 1, 0.4) } },
    palms: ["LeftHand", "RightHand"], point: ["LeftFoot"], side: ["RightFoot"] },

  // ── 90/90 ── los pies quedan siempre en el mismo lugar del piso (solo giran); rodillas, cadera y tronco
  // giran juntos de un lado al otro. NINETY: rodillas a la derecha, la derecha adelante (borde de afuera del pie),
  // la izquierda atrás (rotación interna, borde de adentro); el tronco mira hacia la rodilla de adelante.
  NINETY: { base: "idle", hip: { at: L(-0.03, 0.14, 0.02), rot: [-6, -38, 0] }, rot: { Spine: [0, -8, 0], Spine1: [0, -6, 0], Neck: [-4, -10, 0] },
    ik: { ...N_FEET_DOWN, ...N_HANDS }, side: ["RightFoot"], inner: ["LeftFoot"], palms: ["LeftHand", "RightHand"] },
  NINETY_TALL: { base: "idle", hip: { at: L(-0.03, 0.15, 0.02), rot: [2, -40, 0] }, rot: { Spine: [2, -8, 0], Spine1: [0, -6, 0], Neck: [-4, -10, 0] },
    ik: { ...N_FEET_DOWN, ...N_HANDS }, side: ["RightFoot"], inner: ["LeftFoot"], palms: ["LeftHand", "RightHand"] },
  // en el medio del cambio: rodillas arriba, mismos pies
  KNEES_UP: { base: "idle", hip: { at: L(0, 0.15, 0), rot: [-10, 0, 0] }, rot: { Spine: [2, 0, 0] },
    ik: { RightFoot: { to: N_FOOT_R, pole: L(-0.5, 1.5, 0.6) }, LeftFoot: { to: N_FOOT_L, pole: L(0.5, 1.5, 0.6) }, ...N_HANDS },
    flat: ["LeftFoot", "RightFoot"], palms: ["LeftHand", "RightHand"] },

  // ── Isquiotibiales ── las manos van a los costados del pie estirado (lo agarran), no encima
  SEAT_TALL: { base: "idle", hip: { at: L(0, 0.14, 0), rot: [8, 0, 0] },
    ik: { ...HAM_LEGS, RightHand: { to: L(-0.2, 0.22, 0.45), pole: L(-0.7, 0.6, -0.2) }, LeftHand: { to: L(0.02, 0.22, 0.45), pole: L(0.6, 0.6, -0.2) } }, side: ["LeftFoot"] },
  FOLD_LEG: { base: "idle", hip: { at: L(0, 0.14, 0), rot: [38, 0, 0] }, rot: { Spine: [16, 0, 0], Spine1: [10, 0, 0], Neck: [8, 0, 0] },
    ik: { ...HAM_LEGS, RightHand: { to: L(-0.21, 0.13, 0.74), pole: L(-0.8, 0.5, 0.4) }, LeftHand: { to: L(0.01, 0.13, 0.74), pole: L(0.7, 0.5, 0.4) } }, side: ["LeftFoot"] },
  FOLD_LEG_IN: { base: "idle", hip: { at: L(0, 0.14, 0), rot: [44, 0, 0] }, rot: { Spine: [20, 0, 0], Spine1: [12, 0, 0], Neck: [10, 0, 0] },
    ik: { ...HAM_LEGS, RightHand: { to: L(-0.21, 0.15, 0.84), pole: L(-0.8, 0.5, 0.4) }, LeftHand: { to: L(0.01, 0.15, 0.84), pole: L(0.7, 0.5, 0.4) } }, side: ["LeftFoot"] },

  // ── Sentadilla ──
  SQ_HALF: { base: "idle", hip: { at: L(0, 0.68, -0.08), rot: [18, 0, 0] },
    ik: { ...SQ_FEET, LeftHand: { to: L(0.12, 0.95, 0.42), pole: L(0.7, 0.5, -0.2) }, RightHand: { to: L(-0.12, 0.95, 0.42), pole: L(-0.7, 0.5, -0.2) } },
    flat: ["LeftFoot", "RightFoot"] },
  SQ_HOLD: { base: "idle", hip: { at: L(0, 0.36, -0.14), rot: [22, 0, 0] }, rot: { Spine: [6, 0, 0] },
    ik: { ...SQ_FEET, LeftHand: { to: L(0.03, 0.76, 0.3), pole: L(0.7, 0.5, 0.1) }, RightHand: { to: L(-0.03, 0.76, 0.3), pole: L(-0.7, 0.5, 0.1) } },
    flat: ["LeftFoot", "RightFoot"] },
  SQ_BREATHE: { base: "idle", hip: { at: L(0, 0.34, -0.15), rot: [24, 0, 0] }, rot: { Spine: [8, 0, 0] },
    ik: { ...SQ_FEET, LeftHand: { to: L(0.03, 0.74, 0.31), pole: L(0.7, 0.5, 0.1) }, RightHand: { to: L(-0.03, 0.74, 0.31), pole: L(-0.7, 0.5, 0.1) } },
    flat: ["LeftFoot", "RightFoot"] },

  // ── Cierre: piernas cruzadas ──
  CROSS: { base: "idle", hip: { at: L(0, 0.14, 0) }, rot: { Spine: [-2, 0, 0] },
    ik: { RightFoot: { to: L(0.16, 0.07, 0.18), pole: L(-1, 0.3, 0.4) }, LeftFoot: { to: L(-0.16, 0.07, 0.28), pole: L(1, 0.3, 0.4) },
      RightHand: { to: L(-0.34, 0.24, 0.3), pole: L(-0.7, 0.6, -0.2) }, LeftHand: { to: L(0.34, 0.24, 0.3), pole: L(0.7, 0.6, -0.2) } },
    side: ["LeftFoot", "RightFoot"] },
};

export const POSES = Object.entries(P).map(([name, pose]) => ({ name, pose }));

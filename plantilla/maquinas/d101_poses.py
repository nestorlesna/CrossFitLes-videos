# Dataset D36: D316-D325 de barra (D320 y D322 van a equivalencias) + D326/D327 para completar la tanda de 10.
# Formato corto (7 escenas).
import sys, os, json
sys.path.insert(0, os.path.dirname(__file__))
from common import *


def rig(x, scale): return {"x": x, "y": round(1532 - 34 * scale, 1), "scale": scale}


def base_dataset(clave, name, category, tags, rig_, props, poses, initial, descripcion):
    p = os.path.join(R, "ejercicios", clave + ".json")
    s = json.load(open(p, encoding="utf-8")) if os.path.exists(p) else {}
    s.update({"slug": clave, "name": name, "maquina": True, "category": category, "tags": tags,
              "descripcion": descripcion, "revisado": s.get("revisado", False), "notas": s.get("notas", ""),
              "music": True, "musicVolume": 0.18, "rig": rig_, "shadow": False, "initialPose": initial,
              "props": props, "poses": poses})
    s.setdefault("frames", [])
    json.dump(s, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    return s


# ── D316 · Curl con barra y agarre cerrado: manos juntas, codos quietos ──
CG = dict(s=0, t=0, b=0, hd=0, g=0)
CG_P = {
    "DOWN": {**CG, "ua": 2, "fa": 0, "ua2": 2, "fa2": 0},
    "MID": {**CG, "ua": 2, "fa": 70, "ua2": 2, "fa2": 68},
    "CURL": {**CG, "b": 1, "hd": 1, "ua": 2, "fa": 172, "ua2": 2, "fa2": 170},
    "SWING_BAD": {**CG, "b": -20, "hd": -14, "ua": 2, "fa": 58, "ua2": 2, "fa2": 56},
    "ELBOW_BAD": {**CG, "ua": 44, "fa": 118, "ua2": 46, "fa2": 116},
}

# ── D317 · Press militar con agarre cerrado: manos adentro, codos cerca ──
MP = dict(s=0, t=0, b=0, hd=0)
MP_P = {
    "RACK": {**MP, "ua": 88, "fa": 176, "ua2": 92, "fa2": 172, "bf": 1},
    "PRESS": {**MP, "hd": -6, "ua": 140, "fa": 20, "ua2": 143, "fa2": 18, "bf": 0},
    "LOCK": {**MP, "hd": 4, "ua": 178, "fa": 2, "ua2": 178, "fa2": 2, "bf": 0},
    "ARCH_BAD": {**MP, "b": -20, "hd": -6, "ua": 158, "fa": 14, "ua2": 158, "fa2": 14, "bf": 0},
}

# ── D318 · Curl concentrado de pie: torso inclinado, una mano en el muslo ──
CC = dict(s=0, t=0, b=66, hd=16, g=0)
CC_P = {
    "DOWN": {**CC, "ua": 0, "fa": 0, "g2": 1, "ed2": 1, "hx2": 60, "hy2": -390},
    "MID": {**CC, "ua": -4, "fa": 60, "g2": 1, "ed2": 1, "hx2": 60, "hy2": -390},
    "CURL": {**CC, "ua": -8, "fa": 122, "g2": 1, "ed2": 1, "hx2": 60, "hy2": -390},
    "SWING_BAD": {**CC, "b": 44, "hd": 20, "ua": 20, "fa": 70, "g2": 1, "ed2": 1, "hx2": 60, "hy2": -390},
}

# ── D319 · Elevación frontal por encima de la cabeza: brazos estirados ──
FR = dict(s=0, t=0, b=0, hd=0, g=0)
FR_P = {
    "DOWN": {**FR, "ua": 10, "fa": 2, "ua2": 10, "fa2": 2},
    "MID": {**FR, "ua": 80, "fa": 4, "ua2": 82, "fa2": 4},
    "TOP": {**FR, "b": 0, "hd": 2, "ua": 160, "fa": 4, "ua2": 162, "fa2": 4},
    "SWING_BAD": {**FR, "b": -16, "hd": -10, "ua": 40, "fa": 2, "ua2": 42, "fa2": 2},
    "ELBOW_BAD": {**FR, "ua": 120, "fa": 40, "ua2": 122, "fa2": 40},
}

# ── D321 · Extensión de tríceps sobre la cabeza con barra ──
OE = dict(s=0, t=0, b=4, hd=2, g=0)
OE_P = {
    "ESTIRA": {**OE, "ua": 166, "fa": 8, "ua2": 166, "fa2": 8},
    "MEDIO": {**OE, "ua": 166, "fa": 62, "ua2": 166, "fa2": 62},
    "FLEX": {**OE, "ua": 166, "fa": 118, "ua2": 166, "fa2": 118},
    "CODO_BAD": {**OE, "ua": 122, "fa": 62, "ua2": 122, "fa2": 62},
    "ESPALDA_BAD": {**OE, "b": -16, "hd": -8, "ua": 166, "fa": 8, "ua2": 166, "fa2": 8},
    "RANGO_BAD": {**OE, "ua": 140, "fa": 20, "ua2": 140, "fa2": 20},
}

# ── D323 · Elevación de talones con balanceo: el cuerpo se mece adelante ──
RC = dict(b=0, hd=0, g=0, ua=-12, fa=178, ua2=-8, fa2=174)
RC_P = {
    "STRETCH": {**RC, "s": 0, "t": 0, "ft": 0, "ft2": 0},
    "UP": {**RC, "s": 0, "t": 0, "rx": 0, "ry": -44.6, "ft": 32, "ft2": 32},
    "ROCK": {**RC, "s": 0, "t": 0, "rx": 0, "ry": -44.6, "ft": 36, "ft2": 36, "b": 10, "hd": 6},
    "HALF_BAD": {**RC, "s": 18, "t": -18, "rx": 0, "ry": -20, "ft": 14, "ft2": 14},
}

# ── D324 · Giro de pie con barra al pecho: cadera fija, tronco que gira ──
TW = dict(s=0, t=0, b=0, hd=0, g=1)
TW_P = {
    "CENTER": {**TW, "ed": 1, "hx": 210, "hy": -600, "g2": 1, "ed2": 1, "hx2": 210, "hy2": -600},
    "TWIST_R": {**TW, "b": 6, "hd": -4, "ed": 1, "hx": 270, "hy": -610, "g2": 1, "ed2": 1, "hx2": 145, "hy2": -600},
    "TWIST_L": {**TW, "b": -6, "hd": 4, "ed": 1, "hx": 145, "hy": -600, "g2": 1, "ed2": 1, "hx2": 270, "hy2": -610},
    "LEAN_BAD": {**TW, "b": 30, "hd": 20, "ed": 1, "hx": 250, "hy": -520, "g2": 1, "ed2": 1, "hx2": 250, "hy2": -520},
}

# ── D325 · Curl con agarre ancho: manos afuera, codos cerca ──
WG = dict(s=0, t=0, b=0, hd=0, g=0)
WG_P = {
    "STAND": {**WG, "ua": 4, "fa": 4, "ua2": 4, "fa2": 4},
    "DOWN": {**WG, "ua": 2, "fa": 0, "ua2": 2, "fa2": 0},
    "MID": {**WG, "b": 1, "hd": 1, "ua": 1, "fa": 70, "ua2": 1, "fa2": 70},
    "CURL": {**WG, "b": 2, "hd": 2, "ua": 0, "fa": 170, "ua2": 0, "fa2": 170},
    "SWING_BAD": {**WG, "b": -20, "hd": -14, "ua": 0, "fa": 40, "ua2": 0, "fa2": 40},
    "ELBOW_BAD": {**WG, "ua": 44, "fa": 120, "ua2": 44, "fa2": 120},
}

# ── D326 · Press militar con agarre ancho: manos afuera, mismo empuje ──
WMP = dict(s=0, t=0, b=0, hd=0)
WMP_P = {
    "RACK": {**WMP, "ua": 88, "fa": 176, "ua2": 88, "fa2": 176, "bf": 1},
    "PRESS": {**WMP, "hd": -6, "ua": 140, "fa": 20, "ua2": 140, "fa2": 20, "bf": 0},
    "LOCK": {**WMP, "hd": 4, "ua": 178, "fa": 2, "ua2": 178, "fa2": 2, "bf": 0},
    "ARCH_BAD": {**WMP, "b": -20, "hd": -6, "ua": 158, "fa": 14, "ua2": 158, "fa2": 14, "bf": 0},
}

# ── D327 · Curl inverso con agarre ancho: palmas abajo, manos afuera ──
WR = dict(s=0, t=0, b=0, hd=0, g=0)
WR_P = {
    "STAND": {**WR, "ua": 4, "fa": 4, "ua2": 4, "fa2": 4},
    "DOWN": {**WR, "ua": 2, "fa": 0, "ua2": 2, "fa2": 0},
    "MID": {**WR, "b": 1, "hd": 1, "ua": 1, "fa": 70, "ua2": 1, "fa2": 70},
    "CURL": {**WR, "b": 2, "hd": 2, "ua": 0, "fa": 168, "ua2": 0, "fa2": 168},
    "SWING_BAD": {**WR, "b": -20, "hd": -14, "ua": 0, "fa": 40, "ua2": 0, "fa2": 40},
    "ELBOW_BAD": {**WR, "ua": 44, "fa": 120, "ua2": 44, "fa2": 120},
}

print("D316 curl agarre cerrado")
check(CG_P)
base_dataset("barbell-standing-close-grip-curl", "Barbell Standing Close Grip Curl", "GIMNASIO · BRAZOS",
             ["Bíceps", "Antebrazos"], rig(470, 0.72),
             [{"type": "barbell", "r": 84}], CG_P, "DOWN",
             "De pie, con la barra en agarre supino y las manos juntas al centro, subí la barra doblando los codos. "
             "El codo queda quieto al costado y la barra sube hasta los hombros, apretando bien el bíceps. "
             "Bajá lento y controlá todo el recorrido.")

print("D317 press militar agarre cerrado")
check(MP_P)
base_dataset("barbell-standing-close-grip-military-press", "Barbell Standing Close Grip Military Press", "GIMNASIO · HOMBROS",
             ["Deltoides", "Tríceps", "Espalda alta"], rig(470, 0.9),
             [{"type": "barbell", "torso": [60, 30], "r": 72, "blend": True}], MP_P, "RACK",
             "De pie, con la barra en agarre prono y las manos un poco más juntas que el ancho de los hombros, "
             "llevá la barra a los hombros y empujala sobre la cabeza hasta estirar los brazos. "
             "Los codos quedan cerca del cuerpo y el torso firme, sin usar las piernas. Bajá controlado hasta los hombros.")

print("D318 curl concentrado de pie")
check(CC_P)
base_dataset("barbell-standing-concentration-curl", "Barbell Standing Concentration Curl", "GIMNASIO · BRAZOS",
             ["Bíceps", "Antebrazos"], rig(430, 0.8),
             [{"type": "barbell", "r": 84}], CC_P, "DOWN",
             "De pie, inclinado desde la cadera con la espalda recta, sostené la barra con una mano y apoyá la otra sobre el muslo. "
             "Con el brazo superior quieto, subí la barra hacia el hombro, apretá el bíceps arriba y bajá lento. "
             "Cambiá de brazo al terminar la serie.")

print("D319 elevación frontal por encima de la cabeza")
check(FR_P)
base_dataset("barbell-standing-front-raise-over-head", "Barbell Standing Front Raise Over Head", "GIMNASIO · HOMBROS",
             ["Deltoides", "Tríceps", "Espalda alta"], rig(470, 0.72),
             [{"type": "barbell", "r": 84}], FR_P, "DOWN",
             "De pie, con la barra frente a los muslos y las palmas hacia abajo, subí la barra al frente con los brazos estirados "
             "y seguí por encima de la cabeza. El tronco queda firme, sin balanceo, y los codos apenas flexionados. "
             "Bajá lento por el mismo camino.")

print("D321 extensión de tríceps sobre la cabeza")
check(OE_P)
base_dataset("barbell-standing-overhead-triceps-extension", "Barbell Standing Overhead Triceps Extension", "GIMNASIO · BRAZOS",
             ["Tríceps", "Hombros"], rig(470, 0.72),
             [{"type": "barbell", "r": 84}], OE_P, "ESTIRA",
             "De pie, con la barra sobre la cabeza y las manos al ancho de los hombros, bajá la barra detrás de la nuca flexionando los codos. "
             "Los brazos superiores quedan cerca de la cabeza y quietos, y el tronco no se arquea. "
             "Estirá los brazos para volver arriba.")

print("D323 elevación de talones con balanceo")
check(RC_P)
base_dataset("barbell-standing-rocking-leg-calf-raise", "Barbell Standing Rocking Leg Calf Raise", "GIMNASIO · PIERNAS",
             ["Gemelos", "Isquiotibiales", "Cuádriceps"], rig(470, 0.72),
             [{"type": "barbell", "torso": [-30, 16], "r": 78}], RC_P, "STRETCH",
             "De pie con la barra en la espalda alta, subí los talones lo más alto posible y dejá que el cuerpo se balancee apenas adelante, "
             "como una mecedora. Bajá lento hasta el piso y repetí sin rebotes. Las rodillas quedan casi rectas.")

print("D324 giro de pie con barra")
check(TW_P)
base_dataset("barbell-standing-twist", "Barbell Standing Twist", "GIMNASIO · CORE",
             ["Abdominales", "Oblicuos", "Zona lumbar"], rig(470, 0.72),
             [{"type": "barbell", "r": 84}], TW_P, "CENTER",
             "De pie, con la barra frente al pecho y las manos bien abiertas, girá el torso hacia un lado y después hacia el otro, "
             "manteniendo la cadera y las piernas estables. El movimiento sale del tronco, no de los brazos. "
             "Volvé al centro y alterná los lados.")

print("D325 curl agarre ancho")
check(WG_P)
base_dataset("barbell-standing-wide-grip-biceps-curl", "Barbell Standing Wide Grip Biceps Curl", "GIMNASIO · BRAZOS",
             ["Bíceps", "Antebrazos"], rig(470, 0.72),
             [{"type": "barbell", "r": 84}], WG_P, "DOWN",
             "De pie, con la barra en agarre supino y las manos más abiertas que el ancho de los hombros, subí la barra hasta los hombros "
             "manteniendo los codos cerca del torso. Apretá el bíceps arriba, bajá lento y extendé del todo los brazos. "
             "El tronco queda firme.")

print("D326 press militar agarre ancho")
check(WMP_P)
base_dataset("barbell-standing-wide-military-press", "Barbell Standing Wide Military Press", "GIMNASIO · HOMBROS",
             ["Deltoides", "Tríceps", "Espalda alta"], rig(470, 0.9),
             [{"type": "barbell", "torso": [60, 30], "r": 72, "blend": True}], WMP_P, "RACK",
             "De pie, con la barra en agarre prono y las manos más abiertas que el ancho de los hombros, llevá la barra a los hombros "
             "y empujala sobre la cabeza hasta bloquear los brazos. El torso queda firme y los codos viajan cerca del cuerpo. "
             "Bajá controlado hasta los hombros.")

print("D327 curl inverso agarre ancho")
check(WR_P)
base_dataset("barbell-standing-wide-grip-curl", "Barbell Standing Wide Grip Curl", "GIMNASIO · BRAZOS",
             ["Bíceps", "Antebrazos"], rig(470, 0.72),
             [{"type": "barbell", "r": 84}], WR_P, "DOWN",
             "De pie, con la barra en agarre prono y las manos bien abiertas, subí la barra desde la cadera hasta el pecho con los codos "
             "pegados al cuerpo. Las palmas miran hacia abajo y las muñecas quedan firmes. "
             "Apretá arriba, bajá lento y no balancees el tronco.")

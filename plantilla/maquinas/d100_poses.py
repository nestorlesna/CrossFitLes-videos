# Dataset D100: barbell-front-raise (273), barbell-full-zercher-squat (274), barbell-glute-bridge (275),
# barbell-hack-squat (276) y barbell-high-bar-squat (277). Formato corto (7 escenas).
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


# ── D273 · Elevación frontal con barra: brazos estirados hasta la altura de hombros ──
FR = dict(s=0, t=0, b=0, hd=0, g=0)
FR_P = {
    "DOWN": {**FR, "ua": 10, "fa": 2, "ua2": 10, "fa2": 2},
    "MID": {**FR, "ua": 50, "fa": 4, "ua2": 52, "fa2": 4},
    "TOP": {**FR, "b": 1, "hd": 1, "ua": 88, "fa": 2, "ua2": 90, "fa2": 2},
    "SWING_BAD": {**FR, "b": -18, "hd": -12, "ua": 32, "fa": 2, "ua2": 34, "fa2": 2},
    "ELBOW_BAD": {**FR, "ua": 96, "fa": 44, "ua2": 98, "fa2": 44},
}

# ── D274 · Sentadilla Zercher: la barra en el pliegue de los codos, brazos cruzados ──
ZC = dict(s=0, t=0, b=0, hd=0, g=0, ua=30, fa=145, ua2=34, fa2=141)
ZC_P = {
    "STAND": {**ZC},
    "HALF": {**ZC, "s": 20, "t": -52, "b": 10, "hd": 2, "ua": 21, "fa": 147, "ua2": 25, "fa2": 143},
    "BOTTOM": {**ZC, "s": 40, "t": -112, "b": 16, "hd": 6, "ua": 15, "fa": 149, "ua2": 19, "fa2": 145},
    "HEELS_BAD": {**ZC, "s": 4, "t": -8, "b": 0, "hd": 0, "ft": -26, "ft2": -26},
}

# ── D275 · Puente de glúteo con barra: la barra sobre la cadera, empujá con los talones ──
GB = dict(g=1, ed=1, ft=-8, ft2=-8)
GB_P = {
    "DOWN": {**GB, "hip": [0, -20], "ankle": [370, 0], "b": -90, "hd": -92, "hx": 16, "hy": -26},
    "UP": {**GB, "hip": [0, -170], "ankle": [370, -8], "b": -122.5, "hd": -92, "hx": 16, "hy": -176},
    "ARCH_BAD": {**GB, "hip": [0, -196], "ankle": [370, -6], "b": -140, "hd": -70, "cv": -16, "hx": 16, "hy": -200},
    "HEELS_BAD": {**GB, "hip": [0, -150], "ankle": [360, -44], "b": -120, "hd": -92, "ft": 26, "ft2": 26,
                  "hx": 16, "hy": -156},
}

# ── D276 · Sentadilla hack con barra: barra detrás de las piernas, manos detrás de la cadera ──
HK = dict(hd=0, g=0)
HK_P = {
    "STAND": {**HK, "s": 0, "t": 0, "b": 0, "ua": -22, "fa": -2, "ua2": -20, "fa2": -2},
    "HALF": {**HK, "s": 22, "t": -56, "b": 8, "hd": 2, "ua": -24, "fa": -4, "ua2": -22, "fa2": -4},
    "BOTTOM": {**HK, "s": 38, "t": -104, "b": 14, "hd": 6, "ua": -26, "fa": -6, "ua2": -24, "fa2": -6},
    "LEAN_BAD": {**HK, "s": 36, "t": -100, "b": 38, "hd": 30, "ua": -14, "fa": -8, "ua2": -12, "fa2": -8},
}

# ── D277 · Sentadilla barra alta: la barra en los trapecios, torso bien erguido ──
HB = dict(hd=0, g=0)
HB_P = {
    "STAND": {**HB, "s": 0, "t": 0, "b": 0, "ua": -10, "fa": 178, "ua2": -6, "fa2": 174},
    "HALF": {**HB, "s": 20, "t": -52, "b": 18, "hd": 8, "ua": -28, "fa": 178, "ua2": -24, "fa2": 174},
    "BOTTOM": {**HB, "s": 36, "t": -104, "b": 30, "hd": 16, "ua": -42, "fa": 176, "ua2": -38, "fa2": 172},
    "LEAN_BAD": {**HB, "s": 34, "t": -98, "b": 60, "hd": 44, "ua": -24, "fa": 168, "ua2": -20, "fa2": 164},
}

print("D273 elevación frontal")
check(FR_P)
base_dataset("barbell-front-raise", "Barbell Front Raise", "GIMNASIO · HOMBROS",
             ["Hombros", "Deltoides anterior"], rig(470, 0.72),
             [{"type": "barbell", "r": 84}], FR_P, "DOWN",
             "De pie, con la barra a la altura de los muslos y los brazos estirados, subí la barra al frente hasta los hombros. "
             "El tronco queda quieto, sin balanceo, y los codos apenas flexionados. "
             "Bajá lento hasta abajo y repetí con el mismo control.")

print("D274 sentadilla Zercher")
check(ZC_P)
base_dataset("barbell-full-zercher-squat", "Barbell Full Zercher Squat", "GIMNASIO · PIERNAS",
             ["Cuádriceps", "Glúteos", "Core"], rig(470, 0.72),
             [{"type": "barbell", "torso": [84, 138], "r": 70}], ZC_P, "STAND",
             "Con la barra en el pliegue de los codos y los brazos cruzados, el pecho sale adelante y la espalda queda firme. "
             "Bajá en sentadilla manteniendo la barra pegada al cuerpo y subí empujando el piso con los pies. "
             "Los codos altos sostienen la barra: si bajan, la espalda se vence.")

print("D275 puente de glúteo con barra")
check(GB_P)
base_dataset("barbell-glute-bridge", "Barbell Glute Bridge", "GIMNASIO · PIERNAS",
             ["Glúteos", "Isquiotibiales", "Core"], rig(540, 0.88),
             [{"type": "barbell", "r": 74, "off": [0, -10]}], GB_P, "DOWN",
             "Acostate con la barra sobre la cadera y las manos sosteniéndola. Con los pies planos, empujá con los talones "
             "y subí la cadera hasta alinear rodillas, cadera y hombros. "
             "Apretá el glúteo arriba, bajá controlando y repetí sin arquear la espalda.")

print("D276 sentadilla hack con barra")
check(HK_P)
base_dataset("barbell-hack-squat", "Barbell Hack Squat", "GIMNASIO · PIERNAS",
             ["Cuádriceps", "Glúteos"], rig(470, 0.72),
             [{"type": "barbell", "r": 80, "off": [0, -6]}], HK_P, "STAND",
             "Con la barra en el piso, detrás de las piernas, agachate y agarrá la barra con las manos detrás de la cadera. "
             "Subí la barra pegada a las piernas y bajá en sentadilla con el torso lo más erguido posible. "
             "La barra viaja pegada a los talones: si se separa, la espalda carga de más.")

print("D277 sentadilla barra alta")
check(HB_P)
base_dataset("barbell-high-bar-squat", "Barbell High Bar Squat", "GIMNASIO · PIERNAS",
             ["Cuádriceps", "Glúteos", "Core"], rig(470, 0.72),
             [{"type": "barbell", "torso": [-32, 8], "r": 80}], HB_P, "STAND",
             "Apoyá la barra arriba, sobre los trapecios, con las manos firmes y los codos abajo. "
             "Bajá en sentadilla con el torso lo más erguido posible hasta que los muslos pasen la paralela y subí empujando el piso. "
             "La posición alta de la barra te deja el pecho arriba y más trabajo de cuádriceps.")

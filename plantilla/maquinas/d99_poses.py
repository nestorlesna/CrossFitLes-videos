# Dataset D99: barbell-clean-grip-front-squat (268), barbell-curl (269), barbell-drag-curl (270),
# barbell-floor-calf-raise (271) y barbell-front-chest-squat (272). Formato corto (7 escenas).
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


# ── D268 · Sentadilla frontal con agarre de cargada: codos bien altos ──
CG = dict(s=0, t=0, b=0, hd=0, g=0)
CG_P = {
    "STAND": {**CG, "ua": 92, "fa": 176, "ua2": 96, "fa2": 172},
    "HALF": {**CG, "s": 20, "t": -52, "b": 8, "hd": 2, "ua": 84, "fa": 178, "ua2": 88, "fa2": 174},
    "BOTTOM": {**CG, "s": 40, "t": -112, "b": 14, "hd": 6, "ua": 76, "fa": 178, "ua2": 80, "fa2": 174},
    "ELBOWS_BAD": {**CG, "s": 36, "t": -104, "b": 42, "hd": 32, "ua": 18, "fa": 150, "ua2": 22, "fa2": 146},
}

# ── D269 · Curl de bíceps con barra: los dos brazos juntos, codo fijo ──
CU = dict(s=0, t=0, b=0, hd=0, g=0, ua=2, fa=0, ua2=2, fa2=0)
CU_P = {
    "DOWN": {**CU},
    "MID": {**CU, "fa": 70, "fa2": 68},
    "CURL": {**CU, "b": 1, "hd": 1, "fa": 172, "fa2": 170},
    "SWING_BAD": {**CU, "b": -20, "hd": -14, "fa": 58, "fa2": 56},
    "ELBOW_BAD": {**CU, "ua": 44, "fa": 118, "ua2": 46, "fa2": 116},
}

# ── D270 · Drag curl: la barra sube pegada al cuerpo y los codos van atrás ──
DR = dict(s=0, t=0, b=0, hd=0, g=0)
DR_P = {
    "DOWN": {**DR, "ua": 4, "fa": 0, "ua2": 4, "fa2": 0},
    "MID": {**DR, "ua": -16, "fa": 66, "ua2": -14, "fa2": 64},
    "TOP": {**DR, "b": 1, "hd": 1, "ua": -34, "fa": 150, "ua2": -32, "fa2": 148},
    "ELBOW_BAD": {**DR, "ua": 34, "fa": 128, "ua2": 36, "fa2": 126},
}

# ── D271 · Elevación de talones con barra: la barra en la espalda, talones al piso ──
FC = dict(b=0, hd=0, g=0, ua=-12, fa=178, ua2=-8, fa2=174)
FC_P = {
    "STRETCH": {**FC, "s": 0, "t": 0, "ft": 0, "ft2": 0},
    "UP": {**FC, "s": 0, "t": 0, "rx": 0, "ry": -44.6, "ft": 32, "ft2": 32},
    "HALF_BAD": {**FC, "s": 18, "t": -18, "rx": 0, "ry": -20, "ft": 14, "ft2": 14},
}

# ── D272 · Sentadilla frontal con barra al pecho: manos al ancho de hombros ──
FC_S = dict(s=0, t=0, hd=0, g=0)
FCS_P = {
    "STAND": {**FC_S, "b": 0, "ua": 76, "fa": 168, "ua2": 80, "fa2": 164},
    "HALF": {**FC_S, "s": 20, "t": -52, "b": 10, "hd": 4, "ua": 68, "fa": 172, "ua2": 72, "fa2": 168},
    "BOTTOM": {**FC_S, "s": 40, "t": -112, "b": 16, "hd": 8, "ua": 62, "fa": 174, "ua2": 66, "fa2": 170},
    "ELBOWS_BAD": {**FC_S, "s": 34, "t": -100, "b": 46, "hd": 36, "ua": 16, "fa": 125, "ua2": 20, "fa2": 121},
}

print("D268 sentadilla frontal agarre de cargada")
check(CG_P)
base_dataset("barbell-clean-grip-front-squat", "Barbell Clean Grip Front Squat", "GIMNASIO · PIERNAS",
             ["Cuádriceps", "Glúteos", "Core"], rig(470, 0.72),
             [{"type": "barbell", "torso": [60, 30], "r": 72}], CG_P, "STAND",
             "Con la barra apoyada en los hombros y las manos en agarre de cargada, los codos bien altos sostienen la barra. "
             "Bajá con el torso vertical hasta que los codos pasen las rodillas y subí empujando el piso. "
             "Si los codos caen, la barra se va adelante y el pecho se vence.")

print("D269 curl con barra")
check(CU_P)
base_dataset("barbell-curl", "Barbell Curl", "GIMNASIO · BRAZOS",
             ["Bíceps", "Antebrazos"], rig(470, 0.72),
             [{"type": "barbell", "r": 84}], CU_P, "DOWN",
             "De pie, con la barra en agarre supino y los pies al ancho de la cadera, subí la barra doblando los codos. "
             "El codo queda quieto al costado, el torso firme y la barra sube hasta la altura del hombro. "
             "Apretá arriba, bajá lento y controlá todo el recorrido.")

print("D270 drag curl")
check(DR_P)
base_dataset("barbell-drag-curl", "Barbell Drag Curl", "GIMNASIO · BRAZOS",
             ["Bíceps", "Antebrazos"], rig(470, 0.72),
             [{"type": "barbell", "r": 84}], DR_P, "DOWN",
             "Con la barra abajo y los brazos extendidos, arrastrá la barra pegada al cuerpo mientras los codos suben y van atrás. "
             "La barra no se separa del torso: sube rozando el abdomen hasta el pecho. "
             "Apretá arriba y bajá lento por el mismo camino.")

print("D271 elevación de talones con barra en el piso")
check(FC_P)
base_dataset("barbell-floor-calf-raise", "Barbell Floor Calf Raise", "GIMNASIO · PIERNAS",
             ["Gemelos", "Sóleo", "Tobillo"], rig(470, 0.72),
             [{"type": "barbell", "torso": [-30, 16], "r": 78}], FC_P, "STRETCH",
             "Con la barra apoyada en la espalda alta y los pies al ancho de la cadera, subí los talones lo más alto posible. "
             "Las rodillas quedan casi rectas y los talones bajá hasta tocar el piso, estirando bien el gemelo. "
             "El movimiento sale del tobillo, sin rebotes ni medias repeticiones.")

print("D272 sentadilla frontal al pecho")
check(FCS_P)
base_dataset("barbell-front-chest-squat", "Barbell Front Chest Squat", "GIMNASIO · PIERNAS",
             ["Cuádriceps", "Glúteos", "Core"], rig(470, 0.72),
             [{"type": "barbell", "torso": [66, 48], "r": 74}], FCS_P, "STAND",
             "Sostené la barra delante del pecho con las manos al ancho de los hombros y los codos adelante. "
             "Bajá en sentadilla con el pecho arriba, sin que la barra se separe del cuerpo, y subí empujando el piso. "
             "Si los codos bajan, la barra se va de largo y la espalda se vence.")

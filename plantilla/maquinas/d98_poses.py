# Dataset D98: barbell-alternate-biceps-curl (265), barbell-biceps-curl-with-arm-blaster (266)
# y barbell-clean-and-press (267). Formato corto (7 escenas).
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


# ── D265 · Curl alternado: la barra sube con un brazo y el otro queda extendido ──
ALT = dict(s=0, t=0, b=0, hd=0, g=1, g2=1, ed=1, ed2=1)
D265 = {
    "DOWN": {**ALT, "hx": 70, "hy": -460, "hx2": 45, "hy2": -460},
    "CURL_N": {**ALT, "b": 1, "hd": 1, "hx": 150, "hy": -710, "hx2": 45, "hy2": -460},
    "CURL_F": {**ALT, "b": 1, "hd": 1, "hx": 70, "hy": -460, "hx2": 190, "hy2": -715},
    "MID": {**ALT, "hx": 120, "hy": -595, "hx2": 105, "hy2": -600},
    "SWING_BAD": {**ALT, "b": -20, "hd": -12, "hx": 60, "hy": -505, "hx2": 40, "hy2": -510},
}

# ── D266 · Curl con apoyabrazos: codos fijos sobre la tabla, antebrazos suben ──
BL = dict(s=0, t=0, b=0, hd=0, g=0, ua=22, fa=-22, ua2=24, fa2=-22)
BL_P = {
    "DOWN": {**BL, "fa": -22},
    "MID": {**BL, "fa": 62, "fa2": 60},
    "CURL": {**BL, "b": 1, "hd": 1, "fa": 156, "fa2": 154},
    "ELBOW_BAD": {**BL, "ua": 0, "fa": 168, "ua2": 4, "fa2": 164},
    "SWING_BAD": {**BL, "b": -18, "hd": -12, "fa": 120, "fa2": 118},
}

# ── D267 · Cargada y press: del piso al rack, y del rack arriba (sin split) ──
CL = dict(bf=0)
D267 = {
    "SETUP": {"g": 1, "ed": 1, "hip": [-150, -285], "ankle": [0, 0], "b": 72, "hd": 56, "hx": 30, "hy": -75},
    "KNEE": {"g": 1, "ed": 1, "s": 5, "t": -55, "b": 52, "hd": 40, "hx": 30, "hy": -215},
    "HIP": {"s": 18, "t": -38, "b": 18, "hd": 10, "g": 0, "ua": 2, "fa": 0, "ua2": 2, "fa2": 0},
    "EXT": {"s": -4, "t": 4, "b": -8, "hd": -6, "ft": -22, "ft2": -22, "g": 0, "ua": 6, "fa": 0, "ua2": 6, "fa2": 0},
    "PULL_C": {"s": -2, "t": 2, "b": -4, "hd": -4, "ft": -16, "ft2": -16, "g": 0, "ua": 70, "fa": -110, "ua2": 70, "fa2": -110},
    "RACK_Q": {"hip": [-95, -372], "ankle": [0, 0], "hd": 8, "g": 0, "ua": 74, "fa": 176, "ua2": 78, "fa2": 172, "bf": 1, "b": 16},
    "RACK": {"s": 0, "t": 0, "hd": 0, "g": 0, "ua": 90, "fa": 176, "ua2": 94, "fa2": 172, "bf": 1, "b": 0},
    "PRESS_MID": {"s": 0, "t": 0, "b": 0, "hd": 4, "g": 0, "ua": 150, "fa": 55, "ua2": 152, "fa2": 50, "bf": 0},
    "OH_ST": {"hip": [0, -470], "s": 0, "t": 0, "b": 0, "hd": 6, "g": 0, "ua": 182, "fa": 0, "ua2": 182, "fa2": 0, "bf": 0},
    "ARMS_BAD": {"s": 16, "t": -34, "b": 20, "hd": 10, "g": 0, "ua": 60, "fa": -100, "ua2": 60, "fa2": -100},
}

print("D265 curl alternado")
check(D265)
base_dataset("barbell-alternate-biceps-curl", "Barbell Alternate Biceps Curl", "GIMNASIO · BRAZOS",
             ["Bíceps", "Antebrazos"], rig(470, 0.72), [{"type": "barbell", "r": 84, "far": True}], D265, "DOWN",
             "De pie, con los pies al ancho de la cadera y la barra en agarre supino, subí un brazo por vez. "
             "El codo queda quieto al costado, el otro brazo extendido y la barra sube hasta la altura del hombro. "
             "Apretá arriba, bajá lento y alterná los lados sin balancear el tronco.")

print("D266 curl con apoyabrazos")
check(BL_P)
base_dataset("barbell-biceps-curl-with-arm-blaster", "Barbell Biceps Curl (With Arm Blaster)", "GIMNASIO · BRAZOS",
             ["Bíceps", "Antebrazos"], rig(470, 0.72),
             [{"type": "armblaster", "torso": [55, 148]}, {"type": "barbell", "r": 84}], BL_P, "DOWN",
             "De pie, con el apoyabrazos colgado del cuello y la barra en agarre supino, apoyá los codos en la tabla. "
             "Con los brazos superiores fijos, subí la barra hasta los hombros contrayendo el bíceps, apretá arriba y bajá lento. "
             "El soporte saca el balanceo y deja trabajar solo al bíceps.")

print("D267 cargada y press")
check(D267)
base_dataset("barbell-clean-and-press", "Barbell Clean and Press", "GIMNASIO · PIERNAS",
             ["Cuádriceps", "Isquiotibiales", "Glúteos"], rig(450, 0.66),
             [{"type": "barbell", "torso": [64, 36], "r": 74, "blend": True}], D267, "SETUP",
             "Con la barra en el piso y el agarre un poco más ancho que los hombros, empujá con los talones y levantá "
             "pegada al cuerpo. Cuando pase la cadera, extendé de golpe, encogé los hombros y recibí la barra en el pecho. "
             "Desde el rack, empujá la barra por encima de la cabeza hasta bloquear y bajá controlando.")

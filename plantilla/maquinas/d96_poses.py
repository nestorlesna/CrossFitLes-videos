# Dataset D29 (poleas): seis jalones y empujes de pie o sentado con polea alta.
# Props: cable (columna con pila y polea), bench y latpulldown.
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


SEATROW = dict(hip=[-300, -216], ankle=[110, -130], ft=-62, b=8, hd=4, g=0)
BENCH2 = dict(hip=[-60, -212], ankle=[170, 0], ft=0, b=-4, hd=0, g=1, ed=-1)
STAND2 = dict(hip=[-10, -450], ankle=[70, 0], ankle2=[-60, 0], ft=0, ft2=12, b=4, hd=2, g=1, ed=-1)
STAND_ANG = dict(STAND2, g=0)
LAT = dict(hip=[-240, -232], ankle=[0, 0], ft=0, b=0, hd=2, g=1, ed=-1)


def pose(base, **k): return {**base, **k}


# D258 jalón de pie con soga: de frente a la polea alta, la soga baja al pecho con los codos al costado.
RP = pose(STAND2)
RP_P = {
    "ESTIRA": pose(RP, hx=230, hy=-950),
    "MEDIO": pose(RP, hx=180, hy=-850),
    "APRIETA": pose(RP, hx=140, hy=-770),
    "CODO_BAD": pose(RP, hx=140, hy=-770, ed=-1),
    "TRONCO_BAD": pose(RP, b=-28, hd=-16, hx=140, hy=-770),
    "RANGO_BAD": pose(RP, hx=180, hy=-850),
}

# D259 jalón a brazos rectos con barra: los brazos quedan estirados todo el recorrido.
SA = pose(STAND_ANG)
SA_P = {
    "ESTIRA": pose(SA, ua=88, fa=2),
    "MEDIO": pose(SA, ua=50, fa=2),
    "APRIETA": pose(SA, ua=18, fa=2),
    "CODO_BAD": pose(SA, ua=60, fa=80),
    "TRONCO_BAD": pose(SA, b=-24, hd=-14, ua=88, fa=2),
    "RANGO_BAD": pose(SA, ua=50, fa=2),
}

# D260 jalón a brazos rectos con soga: igual al anterior, con soga y un poco más de recorrido.
SR = pose(STAND_ANG)
SR_P = {
    "ESTIRA": pose(SR, ua=84, fa=4),
    "MEDIO": pose(SR, ua=46, fa=4),
    "APRIETA": pose(SR, ua=16, fa=4),
    "CODO_BAD": pose(SR, ua=58, fa=76),
    "TRONCO_BAD": pose(SR, b=-22, hd=-12, ua=84, fa=4),
    "RANGO_BAD": pose(SR, ua=46, fa=4),
}

# D261 jalón supino sentado en banco plano: barra al pecho con las palmas hacia arriba.
UP = pose(BENCH2, b=-6)
UP_P = {
    "ESTIRA": pose(UP, hx=-10, hy=-800),
    "MEDIO": pose(UP, hx=-20, hy=-660),
    "APRIETA": pose(UP, hx=-30, hy=-520),
    "CODO_BAD": pose(UP, g=0, ua=120, fa=40),
    "TRONCO_BAD": pose(UP, b=-28, hd=-20, hx=-30, hy=-520),
    "RANGO_BAD": pose(UP, hx=-20, hy=-660),
}

# D262 jalón ancho por detrás de la nuca: en máquina, barra amplia que baja a la nuca.
WN = pose(LAT)
WN_P = {
    "ESTIRA": pose(WN, hx=-185, hy=-820),
    "MEDIO": pose(WN, hx=-225, hy=-690),
    "APRIETA": pose(WN, hx=-285, hy=-575),
    "CODO_BAD": pose(WN, g=0, ua=120, fa=40),
    "TRONCO_BAD": pose(WN, b=-30, hd=-20, hx=-285, hy=-575),
    "RANGO_BAD": pose(WN, hx=-225, hy=-690),
}

# D263 jalón con dos manijas paralelas: sentado en banco, las manijas bajan al pecho alto.
TH = pose(BENCH2)
TH_P = {
    "ESTIRA": pose(TH, hx=-5, hy=-790),
    "MEDIO": pose(TH, hx=-10, hy=-700),
    "APRIETA": pose(TH, hx=-15, hy=-610),
    "CODO_BAD": pose(TH, g=0, ua=115, fa=45),
    "TRONCO_BAD": pose(TH, b=-28, hd=-18, hx=-15, hy=-610),
    "RANGO_BAD": pose(TH, hx=-10, hy=-700),
}


def cable_high(x, pulley, att="bar", top=-1500, **k):
    d = {"type": "cable", "x": x, "top": top, "pulley": pulley, "track": pulley[0], "att": att, "pin": 5}
    d.update(k)
    return d


def latpd(x, pulley, seat, pad, pin=5, **k):
    d = {"type": "latpulldown", "x": x, "pulley": pulley, "seat": seat, "pad": pad, "pin": pin}
    d.update(k)
    return d


def bench(x0, x1, h, **k): return {"type": "bench", "x0": x0, "x1": x1, "h": h, **k}


for clave, nombre, category, tags, rig_, props, poses, initial, descripcion in [
        ("cable-standing-pulldown-with-rope", "Cable Standing Pulldown (With Rope)",
         "GIMNASIO · BRAZOS", ["Bíceps", "Antebrazos", "Hombros"], rig(560, 0.72),
         [cable_high(470, [470, -1150], att="rope")],
         RP_P, "ESTIRA",
         ("Jalón de pie con soga: de frente a la polea alta, tirás la soga hacia el pecho "
          "manteniendo los codos al costado y la espalda recta.")),
        ("cable-straight-arm-pulldown", "Cable Straight Arm Pulldown",
         "GIMNASIO · ESPALDA", ["Dorsales", "Hombros", "Bíceps"], rig(560, 0.72),
         [cable_high(470, [470, -1150], att="bar")],
         SA_P, "ESTIRA",
         ("Jalón a brazos rectos: de pie frente a la polea alta, bajás la barra hacia los muslos "
          "sin doblar los codos, llevando el trabajo a los dorsales.")),
        ("cable-straight-arm-pulldown-with-rope", "Cable Straight Arm Pulldown (With Rope)",
         "GIMNASIO · ESPALDA", ["Dorsales", "Bíceps", "Antebrazos"], rig(560, 0.72),
         [cable_high(470, [470, -1150], att="rope")],
         SR_P, "ESTIRA",
         ("Jalón a brazos rectos con soga: de pie frente a la polea alta, bajás la soga hacia los muslos "
          "con los brazos estirados y los dorsales activos.")),
        ("cable-underhand-pulldown", "Cable Underhand Pulldown",
         "GIMNASIO · ESPALDA", ["Dorsales", "Bíceps", "Antebrazos"], rig(560, 0.72),
         [cable_high(470, [470, -1150], att="bar"), bench(-380, 120, 200)],
         UP_P, "ESTIRA",
         ("Jalón supino: sentado en el banco con las palmas hacia arriba, tirás la barra al pecho "
          "juntando los omóplatos y volvés lento.")),
        ("cable-wide-grip-rear-pulldown-behind-neck", "Cable Wide Grip Rear Pulldown Behind Neck",
         "GIMNASIO · ESPALDA", ["Dorsales", "Bíceps", "Romboides"], rig(740, 0.66),
         [latpd(300, [-215, -1130], -186, [-75, -290], pin=5)],
         WN_P, "ESTIRA",
         ("Jalón ancho por detrás de la nuca: sentado en la máquina y con las rodillas bajo el rodillo, "
          "tirás la barra amplia a la nuca juntando los omóplatos.")),
        ("twin-handle-parallel-grip-lat-pulldown", "Twin Handle Parallel Grip Lat Pulldown",
         "GIMNASIO · ESPALDA", ["Dorsales", "Bíceps", "Romboides"], rig(560, 0.72),
         [cable_high(470, [470, -1150], att="handle"), bench(-380, 120, 200)],
         TH_P, "ESTIRA",
         ("Jalón con dos manijas paralelas: sentado en el banco, bajás las manijas al pecho alto "
          "con los codos cerca y los omóplatos juntos.")),
]:
    print("==", clave)
    check(poses)
    base_dataset(clave, nombre, category, tags, rig_, props, poses, initial, descripcion)

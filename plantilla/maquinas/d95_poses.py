# Dataset D28 (poleas): dos remos sentados y ocho jalones (banco plano + polea alta,
# y un jalón posterior en máquina). Props: cable, cablerow, bench y latpulldown.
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


# --- bases -------------------------------------------------------------------------------------
SEATROW = dict(hip=[-300, -216], ankle=[110, -130], ft=-62, b=8, hd=4, g=0)
BENCH2 = dict(hip=[-60, -212], ankle=[170, 0], ft=0, b=-4, hd=0, g=1, ed=-1)
BENCH1 = dict(BENCH2, g2=0, ua2=6, fa2=10)
STAND2 = dict(hip=[-10, -450], ankle=[70, 0], ankle2=[-60, 0], ft=0, ft2=12, b=4, hd=2, g=1, ed=-1)
STAND1 = dict(STAND2, g2=0, ua2=6, fa2=10)
STAND_ANG = dict(hip=[-10, -450], ankle=[70, 0], ankle2=[-60, 0], ft=0, ft2=12, b=4, hd=2, g=0)
LAT = dict(hip=[-240, -232], ankle=[0, 0], ft=0, b=0, hd=2, g=1, ed=-1)


def pose(base, **k): return {**base, **k}


# D248 remo sentado con agarre ancho: barra ancha al pecho bajo, torso con leve inclinación.
RW = pose(SEATROW)
RW_P = {
    "ESTIRA": pose(RW, ua=78, fa=6),
    "MEDIO": pose(RW, ua=66, fa=70),
    "CERCA": pose(RW, ua=54, fa=118),
    "CODO_BAD": pose(RW, ua=30, fa=92),
    "TRONCO_BAD": pose(RW, b=-28, hd=-20, ua=54, fa=118),
    "RANGO_BAD": pose(RW, ua=66, fa=70),
}

# D249 remo sentado con espalda recta: torso erguido y barra al abdomen.
SR = pose(SEATROW, b=0, hd=2)
SR_P = {
    "ESTIRA": pose(SR, ua=76, fa=6),
    "MEDIO": pose(SR, ua=64, fa=68),
    "CERCA": pose(SR, ua=52, fa=116),
    "CODO_BAD": pose(SR, ua=28, fa=90),
    "TRONCO_BAD": pose(SR, b=-26, hd=-18, ua=52, fa=116),
    "RANGO_BAD": pose(SR, ua=64, fa=68),
}

# D250 jalón lateral alternado: sentado, una manija por vez.
AP = pose(BENCH1)
AP_P = {
    "TOP": pose(AP, hx=-10, hy=-800),
    "MID": pose(AP, hx=-20, hy=-660),
    "PULL": pose(AP, hx=-30, hy=-520),
    "CODO_BAD": pose(AP, g=0, ua=120, fa=40),
    "TRONCO_BAD": pose(AP, b=-28, hd=-20, hx=-30, hy=-520),
    "RANGO_BAD": pose(AP, hx=-20, hy=-660),
}

# D251/D252/D253/D255 jalones al pecho con barra, soga o barra en V: dos brazos.
BP = pose(BENCH2, b=-6)
BP_P = {
    "TOP": pose(BP, hx=-10, hy=-800),
    "MID": pose(BP, hx=-20, hy=-660),
    "PULL": pose(BP, hx=-30, hy=-520),
    "CODO_BAD": pose(BP, g=0, ua=120, fa=40),
    "TRONCO_BAD": pose(BP, b=-28, hd=-20, hx=-30, hy=-520),
    "RANGO_BAD": pose(BP, hx=-20, hy=-660),
}

# D254 jalón a una mano de pie: brazo extendido arriba y tirón al costado.
OP = pose(STAND1)
OP_P = {
    "TOP": pose(OP, hx=30, hy=-1040),
    "MID": pose(OP, hx=40, hy=-880),
    "PULL": pose(OP, hx=60, hy=-700),
    "CODO_BAD": pose(OP, g=0, ua=120, fa=30),
    "TRONCO_BAD": pose(OP, b=-20, hd=-10, hx=60, hy=-700),
    "RANGO_BAD": pose(OP, hx=40, hy=-880),
}

# D256 curl de bíceps en polea alta: codos altos y barra que baja por detrás de la cabeza.
BC = pose(STAND_ANG)
BC_P = {
    "TOP": pose(BC, ua=170, fa=0),
    "MID": pose(BC, ua=170, fa=65),
    "CURL": pose(BC, ua=170, fa=130),
    "CODO_BAD": pose(BC, ua=140, fa=130),
    "TRONCO_BAD": pose(BC, b=-20, hd=-10, ua=170, fa=130),
    "RANGO_BAD": pose(BC, ua=170, fa=65),
}

# D257 jalón posterior en máquina: barra por detrás de la cabeza.
RP = pose(LAT)
RP_P = {
    "TOP": pose(RP, hx=-205, hy=-830),
    "MID": pose(RP, hx=-230, hy=-680),
    "PULL": pose(RP, hx=-300, hy=-560),
    "CODO_BAD": pose(RP, g=0, ua=120, fa=40),
    "TRONCO_BAD": pose(RP, b=-30, hd=-20, hx=-300, hy=-560),
    "RANGO_BAD": pose(RP, hx=-230, hy=-680),
}


def cable_high(x, pulley, att="bar", top=-1500, **k):
    d = {"type": "cable", "x": x, "top": top, "pulley": pulley, "track": pulley[0], "att": att, "pin": 5}
    d.update(k)
    return d


def cablerow(x, pulley, seat, foot, att="bar", ang=-24, top=-900, **k):
    d = {"type": "cablerow", "x": x, "top": top, "pulley": pulley, "track": pulley[0] - 30,
         "att": att, "pin": 6, "seat": seat, "foot": foot, "ang": ang}
    d.update(k)
    return d


def latpd(x, pulley, seat, pad, pin=5, **k):
    d = {"type": "latpulldown", "x": x, "pulley": pulley, "seat": seat, "pad": pad, "pin": pin}
    d.update(k)
    return d


def bench(x0, x1, h, **k): return {"type": "bench", "x0": x0, "x1": x1, "h": h, **k}


ROW_SEAT = [-500, -150, -170]
ROW_FOOT = [112, -116]

for clave, nombre, category, tags, rig_, props, poses, initial, descripcion in [
        ("cable-seated-wide-grip-row", "Cable Seated Wide-grip Row",
         "GIMNASIO · ESPALDA", ["Dorsales", "Romboides", "Bíceps"], rig(560, 0.72),
         [cablerow(470, [306, -300], ROW_SEAT, ROW_FOOT, att="bar")],
         RW_P, "ESTIRA",
         ("Remo sentado con agarre ancho: sentado en el banco y con los pies en el apoyo, "
          "tirás la barra ancha al pecho bajo juntando los omóplatos y volvés lento.")),
        ("cable-straight-back-seated-row", "Cable Straight Back Seated Row",
         "GIMNASIO · ESPALDA", ["Dorsales", "Romboides", "Bíceps"], rig(560, 0.72),
         [cablerow(470, [306, -280], ROW_SEAT, ROW_FOOT, att="bar")],
         SR_P, "ESTIRA",
         ("Remo sentado con espalda recta: con los pies en el apoyo y el torso erguido, "
          "tirás la barra al abdomen juntando los omóplatos y volvés lento.")),
        ("alternate-lateral-pulldown", "Alternate Lateral Pulldown",
         "GIMNASIO · ESPALDA", ["Dorsales", "Bíceps", "Romboides"], rig(560, 0.72),
         [cable_high(470, [470, -1150], att="handle"), bench(-380, 120, 200)],
         AP_P, "TOP",
         ("Jalón lateral alternado: sentado en el banco, tirás una manija desde arriba "
          "hasta el pecho, un brazo por vez, y volvés lento.")),
        ("cable-bar-lateral-pulldown", "Cable Bar Lateral Pulldown",
         "GIMNASIO · ESPALDA", ["Dorsales", "Bíceps", "Romboides"], rig(560, 0.72),
         [cable_high(470, [470, -1150], att="bar"), bench(-380, 120, 200)],
         BP_P, "TOP",
         ("Jalón lateral con barra: sentado en el banco y con agarre prono ancho, "
          "tirás la barra al pecho juntando los omóplatos y volvés lento.")),
        ("cable-lateral-pulldown-with-rope-attachment", "Cable Lateral Pulldown (With Rope Attachment)",
         "GIMNASIO · ESPALDA", ["Dorsales", "Bíceps", "Antebrazos"], rig(560, 0.72),
         [cable_high(470, [470, -1150], att="rope"), bench(-380, 120, 200)],
         BP_P, "TOP",
         ("Jalón lateral con soga: sentado en el banco, tirás la soga al pecho "
          "abriendo los codos a los costados y juntando los omóplatos.")),
        ("cable-lateral-pulldown-with-v-bar", "Cable Lateral Pulldown with V-Bar",
         "GIMNASIO · ESPALDA", ["Dorsales", "Bíceps", "Antebrazos"], rig(560, 0.72),
         [cable_high(470, [470, -1150], att="bar"), bench(-380, 120, 200)],
         BP_P, "TOP",
         ("Jalón lateral con barra en V: sentado en el banco, tirás la barra en V al pecho "
          "con los codos cerca del cuerpo y juntás los omóplatos.")),
        ("cable-one-arm-pulldown", "Cable One Arm Pulldown",
         "GIMNASIO · ESPALDA", ["Dorsales", "Bíceps", "Antebrazos"], rig(560, 0.72),
         [cable_high(470, [470, -1250], att="handle", top=-1600)],
         OP_P, "TOP",
         ("Jalón a una mano de pie: con el brazo extendido arriba, tirás la manija "
          "hacia el costado manteniendo el codo cerca y después cambiás de lado.")),
        ("cable-pulldown-pro-lat-bar", "Cable Pulldown (Pro Lat Bar)",
         "GIMNASIO · ESPALDA", ["Dorsales", "Bíceps", "Antebrazos"], rig(560, 0.72),
         [cable_high(470, [470, -1150], att="bar"), bench(-380, 120, 200)],
         BP_P, "TOP",
         ("Jalón al pecho con barra Pro: sentado en el banco y con agarre ancho, "
          "tirás la barra curva al pecho juntando los omóplatos y volvés lento.")),
        ("cable-pulldown-bicep-curl", "Cable Pulldown Bicep Curl",
         "GIMNASIO · BRAZOS", ["Bíceps", "Antebrazos"], rig(560, 0.72),
         [cable_high(470, [470, -1250], att="bar", top=-1600)],
         BC_P, "TOP",
         ("Curl de bíceps en polea alta: de pie y con los codos altos, curvás la barra "
          "por detrás de la cabeza y volvés lento sin mover los codos.")),
        ("cable-rear-pulldown", "Cable Rear Pulldown",
         "GIMNASIO · ESPALDA", ["Dorsales", "Bíceps", "Romboides"], rig(740, 0.66),
         [latpd(300, [-215, -1130], -186, [-75, -290], pin=5)],
         RP_P, "TOP",
         ("Jalón posterior: sentado con las rodillas bajo el rodillo, tirás la barra "
          "por detrás de la cabeza juntando los omóplatos y volvés lento.")),
]:
    print("==", clave)
    check(poses)
    base_dataset(clave, nombre, category, tags, rig_, props, poses, initial, descripcion)

# Dataset D26 (poleas): aperturas y flys en banco/fitball, remo sentado con soga y
# aperturas de pie. Props: cable, cablecrossover, bench y stabilityball.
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
STAND = dict(hip=[-10, -450], ankle=[70, 0], ankle2=[-60, 0], ft=0, ft2=12, b=4, hd=2, g=0)
FLAT = dict(hip=[-20, -196], ankle=[230, 0], b=-90, hd=-92, ft=0, g=0, ed=1)
BALLSIT = dict(hip=[-55, -255], ankle=[140, 0], ankle2=[230, 0], ft=0, ft2=0, b=6, hd=4, g=0)
SEATROW = dict(hip=[-300, -216], ankle=[110, -130], ft=-62, b=10, hd=6, g=0)


def pose(base, **k): return {**base, **k}


# D228 apertura inclinada sobre fitball: sentado, espalda al cruce, poleas altas, brazos se abren.
BFB = pose(BALLSIT, b=4, hd=2)
BFB_P = {
    "JUNTO": pose(BFB, ua=96, fa=16, ua2=96, fa2=16, al=1),
    "MEDIO": pose(BFB, ua=96, fa=10, ua2=96, fa2=10, al=0.72),
    "ABIERTO": pose(BFB, ua=96, fa=6, ua2=96, fa2=6, al=0.42),
    "CODO_BAD": pose(BFB, ua=96, fa=80, ua2=96, fa2=80, al=0.8),
    "ESPALDA_BAD": pose(BFB, b=-26, hd=-16, ua=96, fa=16, ua2=96, fa2=16, al=1),
    "RANGO_BAD": pose(BFB, ua=96, fa=10, ua2=96, fa2=10, al=0.7),
}

# D229 apertura baja: de pie, poleas bajas, los brazos suben y se juntan al frente.
LF = pose(STAND, b=6, hd=2)
LF_P = {
    "JUNTO": pose(LF, ua=92, fa=16, ua2=92, fa2=16, al=1),
    "MEDIO": pose(LF, ua=78, fa=12, ua2=78, fa2=12, al=0.7),
    "ABIERTO": pose(LF, ua=60, fa=8, ua2=60, fa2=8, al=0.42),
    "CODO_BAD": pose(LF, ua=92, fa=80, ua2=92, fa2=80, al=0.9),
    "TRONCO_BAD": pose(LF, b=-22, hd=-14, ua=92, fa=16, ua2=92, fa2=16, al=1),
    "RANGO_BAD": pose(LF, ua=78, fa=12, ua2=78, fa2=12, al=0.7),
}

# D230 apertura acostado en banco plano: brazos arriba del pecho que bajan a los costados.
LYF = pose(FLAT)
LYF_P = {
    "JUNTO": pose(LYF, ua=178, fa=6, ua2=178, fa2=6, al=1),
    "MEDIO": pose(LYF, ua=178, fa=6, ua2=178, fa2=6, al=0.72),
    "ABIERTO": pose(LYF, ua=178, fa=6, ua2=178, fa2=6, al=0.42),
    "CODO_BAD": pose(LYF, ua=178, fa=70, ua2=178, fa2=70, al=0.7),
    "CADERA_BAD": pose(LYF, hip=[-20, -176], b=-96, hd=-96, ua=178, fa=6, ua2=178, fa2=6, al=1),
    "RANGO_BAD": pose(LYF, ua=178, fa=6, ua2=178, fa2=6, al=0.7),
}

# D231 apertura media: de pie con un pie adelante, poleas al pecho, manos se juntan al frente.
MF = pose(STAND, hip=[0, -450], ankle=[110, 0], ankle2=[-70, 0], ft=0, ft2=14, b=8, hd=4)
MF_P = {
    "JUNTO": pose(MF, ua=88, fa=16, ua2=88, fa2=16, al=1),
    "MEDIO": pose(MF, ua=88, fa=10, ua2=88, fa2=10, al=0.72),
    "ABIERTO": pose(MF, ua=88, fa=6, ua2=88, fa2=6, al=0.42),
    "CODO_BAD": pose(MF, ua=88, fa=80, ua2=88, fa2=80, al=0.8),
    "TRONCO_BAD": pose(MF, b=30, hd=24, ua=88, fa=16, ua2=88, fa2=16, al=1),
    "RANGO_BAD": pose(MF, ua=88, fa=10, ua2=88, fa2=10, al=0.7),
}

# D232 apertura declinada a una mano: acostado, cabeza al cruce, un brazo sube y se abre.
ODF = pose(FLAT, ua2=90, fa2=0)
ODF_P = {
    "ARRIBA": pose(ODF, ua=178, fa=6, al=1),
    "MEDIO": pose(ODF, ua=178, fa=6, al=0.72),
    "ABIERTO": pose(ODF, ua=178, fa=6, al=0.42),
    "CODO_BAD": pose(ODF, ua=178, fa=70, al=0.7),
    "CADERA_BAD": pose(ODF, hip=[-20, -176], b=-96, hd=-96, ua=178, fa=6, al=1),
    "RANGO_BAD": pose(ODF, ua=178, fa=6, al=0.7),
}

# D233 apertura a una mano sobre fitball: sentado, un brazo al costado y cruza al pecho.
OBF = pose(BALLSIT, b=4, hd=2, ua2=6, fa2=10)
OBF_P = {
    "ABIERTO": pose(OBF, ua=92, fa=6, al=1),
    "MEDIO": pose(OBF, ua=92, fa=6, al=0.72),
    "CRUZADO": pose(OBF, ua=92, fa=6, al=0.42),
    "CODO_BAD": pose(OBF, ua=92, fa=70, al=0.7),
    "TRONCO_BAD": pose(OBF, b=-22, hd=-14, ua=92, fa=6, al=1),
    "RANGO_BAD": pose(OBF, ua=92, fa=6, al=0.7),
}

# D234 apertura inclinada a una mano sobre fitball: sentado con la espalda en el banco.
OIF = pose(BALLSIT, b=-18, hd=-16, ua2=6, fa2=10)
OIF_P = {
    "JUNTO": pose(OIF, ua=96, fa=16, al=1),
    "MEDIO": pose(OIF, ua=96, fa=10, al=0.72),
    "ABIERTO": pose(OIF, ua=96, fa=6, al=0.42),
    "CODO_BAD": pose(OIF, ua=96, fa=80, al=0.8),
    "ESPALDA_BAD": pose(OIF, b=-40, hd=-18, ua=96, fa=16, al=1),
    "RANGO_BAD": pose(OIF, ua=96, fa=10, al=0.7),
}

# D235 remo sentado con soga cruzada: pies en la placa, la soga se tira al pecho.
RSR = pose(SEATROW)
RSR_P = {
    "ESTIRA": pose(RSR, ua=78, fa=6, ua2=78, fa2=6),
    "MEDIO": pose(RSR, ua=70, fa=70, ua2=70, fa2=70),
    "CERCA": pose(RSR, ua=58, fa=120, ua2=58, fa2=120),
    "CODO_BAD": pose(RSR, ua=30, fa=92, ua2=30, fa2=92),
    "TRONCO_BAD": pose(RSR, b=-30, hd=-24, ua=58, fa=120, ua2=58, fa2=120),
    "RANGO_BAD": pose(RSR, ua=70, fa=70, ua2=70, fa2=70),
}

# D236 apertura inversa alta de pie: brazos abiertos a la altura del hombro que tiran al frente.
SRF = pose(STAND, b=6, hd=2)
SRF_P = {
    "ABIERTO": pose(SRF, ua=92, fa=6, ua2=92, fa2=6, al=0.42),
    "MEDIO": pose(SRF, ua=92, fa=6, ua2=92, fa2=6, al=0.72),
    "ADELANTE": pose(SRF, ua=92, fa=6, ua2=92, fa2=6, al=1),
    "CODO_BAD": pose(SRF, ua=92, fa=70, ua2=92, fa2=70, al=0.8),
    "ESPALDA_BAD": pose(SRF, b=-14, hd=-8, ua=92, fa=6, ua2=92, fa2=6, al=0.42),
    "IMPULSO_BAD": pose(SRF, b=12, hd=6, ua=92, fa=6, ua2=92, fa2=6, al=0.42),
}

# D237 apertura de pie: de espaldas a la maquina, los brazos se juntan al frente.
SF = pose(STAND, b=6, hd=2)
SF_P = {
    "JUNTO": pose(SF, ua=96, fa=16, ua2=96, fa2=16, al=1),
    "MEDIO": pose(SF, ua=96, fa=10, ua2=96, fa2=10, al=0.72),
    "ABIERTO": pose(SF, ua=96, fa=6, ua2=96, fa2=6, al=0.42),
    "CODO_BAD": pose(SF, ua=96, fa=80, ua2=96, fa2=80, al=0.8),
    "ESPALDA_BAD": pose(SF, b=-22, hd=-14, ua=96, fa=16, ua2=96, fa2=16, al=1),
    "RANGO_BAD": pose(SF, ua=96, fa=10, ua2=96, fa2=10, al=0.7),
}


def cable_r(pulley, top=-1150, att="handle", stack=620, **k):
    d = {"type": "cable", "x": stack, "top": top, "pulley": pulley, "track": pulley[0], "att": att, "pin": 5}
    d.update(k)
    return d


def xover(x, pulley, top=-1560, **k):
    d = {"type": "cablecrossover", "x": x, "top": top, "pulley": pulley, "pin": 4}
    d.update(k)
    return d


def bench(x0, x1, h, **k): return {"type": "bench", "x0": x0, "x1": x1, "h": h, **k}


def ball(x, r=150): return {"type": "stabilityball", "x": x, "r": r}


for clave, nombre, category, tags, rig_, props, poses, initial, descripcion in [
        ("cable-incline-fly-on-stability-ball", "Cable Incline Fly (On Stability Ball)",
         "GIMNASIO · PECHO", ["Pectorales", "Deltoides", "Tríceps"], rig(700, 0.66),
         [ball(-85), xover(380, [470, -1050], top=-1450)],
         BFB_P, "ABIERTO",
         ("Apertura inclinada sobre fitball: sentado de espaldas al cruce con las poleas altas, "
          "abrís los brazos a los costados hasta la altura del hombro y volvés lento.")),
        ("cable-low-fly", "Cable Low Fly",
         "GIMNASIO · PECHO", ["Pectorales", "Deltoides", "Tríceps"], rig(560, 0.74),
         [xover(380, [470, -520], top=-900)],
         LF_P, "ABIERTO",
         ("Apertura baja con cable: de pie entre las poleas bajas, los brazos suben desde el "
          "costado y se juntan al frente cruzando levemente. Volvés lento.")),
        ("cable-lying-fly", "Cable Lying Fly",
         "GIMNASIO · PECHO", ["Pectorales", "Deltoides", "Tríceps"], rig(600, 0.68),
         [bench(-380, 120, 200), xover(-560, [-470, -1000], top=-1300)],
         LYF_P, "ABIERTO",
         ("Apertura acostado en banco plano: con los brazos extendidos sobre el pecho, bajás "
          "los brazos a los costados en arco y apretás el pecho para volver.")),
        ("cable-middle-fly", "Cable Middle Fly",
         "GIMNASIO · PECHO", ["Pectorales", "Deltoides", "Tríceps"], rig(560, 0.74),
         [xover(380, [470, -760], top=-1100)],
         MF_P, "ABIERTO",
         ("Apertura media con cable: de pie con un pie adelante y las poleas al pecho, los "
          "brazos extendidos se juntan al frente con una leve flexión de codos.")),
        ("cable-one-arm-decline-chest-fly", "Cable One Arm Decline Chest Fly",
         "GIMNASIO · PECHO", ["Pectorales", "Deltoides", "Tríceps"], rig(600, 0.68),
         [bench(-380, 120, 200, tilt=-12), cable_r([-500, -150], top=-880, stack=-560)],
         ODF_P, "ARRIBA",
         ("Apertura declinada a una mano: acostado con la cabeza hacia la polea baja y un brazo "
          "extendido sobre el pecho, lo bajás al costado y volvés apretando el pecho.")),
        ("cable-one-arm-fly-on-exercise-ball", "Cable One Arm Fly on Exercise Ball",
         "GIMNASIO · PECHO", ["Pectorales", "Deltoides", "Tríceps"], rig(700, 0.66),
         [ball(-85), cable_r([430, -520], top=-820, stack=380)],
         OBF_P, "ABIERTO",
         ("Apertura a una mano sobre fitball: sentado con la espalda recta, el brazo extendido al "
          "costado cruza al frente apretando el pecho y vuelve lento.")),
        ("cable-one-arm-incline-fly-on-exercise-ball", "Cable One Arm Incline Fly on Exercise Ball",
         "GIMNASIO · PECHO", ["Pectorales", "Deltoides", "Tríceps"], rig(700, 0.66),
         [ball(-85), bench(-310, -170, 350, tilt=40, pivot=[-170, -316]), cable_r([430, -900], top=-1150, stack=380)],
         OIF_P, "ABIERTO",
         ("Apertura inclinada a una mano sobre fitball: sentado en la pelota con la espalda en el "
          "banco, el brazo se abre al costado y vuelve al frente.")),
        ("cable-rope-crossover-seated-row", "Cable Rope Crossover Seated Row",
         "GIMNASIO · ESPALDA", ["Dorsales", "Romboides", "Bíceps"], rig(560, 0.72),
         [{"type": "cablerow", "x": 470, "top": -900, "pulley": [306, -236], "track": 340,
           "att": "rope", "pin": 6, "seat": [-500, -150, -170], "foot": [112, -116], "ang": -24}],
         RSR_P, "ESTIRA",
         ("Remo sentado con soga cruzada: con los pies en la placa y las rodillas blandas, tirás "
          "la soga al pecho juntando los omóplatos y volvés lento.")),
        ("cable-standing-cross-over-high-reverse-fly", "Cable Standing Cross-over High Reverse Fly",
         "GIMNASIO · HOMBROS", ["Deltoides posterior", "Trapecios", "Romboides"], rig(560, 0.74),
         [xover(380, [470, -880], top=-1250)],
         SRF_P, "ABIERTO",
         ("Apertura inversa alta de pie: con los brazos abiertos a la altura del hombro, tirás "
          "las manijas al frente juntando los omóplatos y volvés lento.")),
        ("cable-standing-fly", "Cable Standing Fly",
         "GIMNASIO · PECHO", ["Pectorales", "Deltoides", "Tríceps"], rig(560, 0.74),
         [xover(380, [470, -760], top=-1100)],
         SF_P, "ABIERTO",
         ("Apertura de pie con cable: de espaldas a la máquina y un paso adelante, los brazos "
          "extendidos se juntan al frente apretando el pecho y vuelven lento.")),
]:
    print("==", clave)
    check(poses)
    base_dataset(clave, nombre, category, tags, rig_, props, poses, initial, descripcion)

# Dataset D25 (poleas, lote D25): curl en banco inclinado, patada de triceps, remo alto,
# remo al menton, curl de muneca, jalón lateral cruzado, apertura inversa, cruce de poleas,
# apertura declinada y apertura inclinada.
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
SIT = dict(hip=[-240, -230], ankle=[0, 0], ft=0, g=0, b=-20, hd=-4)
FLAT = dict(hip=[-240, -230], ankle=[0, 0], ft=0, g=0, b=26, hd=14)


def pose(base, **k): return {**base, **k}


# D218 curl en banco inclinado: sentado, brazos colgando, antebrazos suben hacia los hombros.
IC = pose(SIT, b=-18, hd=-2)
IC_P = {
    "ARRIBA": pose(IC, ua=60, fa=100, ua2=60, fa2=100),
    "MEDIO": pose(IC, ua=60, fa=50, ua2=60, fa2=50),
    "ABAJO": pose(IC, ua=60, fa=0, ua2=60, fa2=0),
    "CODO_BAD": pose(IC, ua=85, fa=90, ua2=85, fa2=90),
    "CUERPO_BAD": pose(IC, b=6, hd=12, ua=60, fa=100, ua2=60, fa2=100),
    "RANGO_BAD": pose(IC, ua=60, fa=55, ua2=60, fa2=55),
}

# D219 patada de triceps: tronco inclinado, codo alto y antebrazo que se estira hacia atrás.
KB = pose(STAND, b=20, hd=16, hip=[-10, -440])
KB_P = {
    "ESTIRADO": pose(KB, ua=-70, fa=4, ua2=-70, fa2=4),
    "MEDIO": pose(KB, ua=-70, fa=55, ua2=-70, fa2=55),
    "DOBLADO": pose(KB, ua=-70, fa=110, ua2=-70, fa2=110),
    "CODO_BAD": pose(KB, ua=-30, fa=4, ua2=-30, fa2=4),
    "TRONCO_BAD": pose(KB, b=-6, hd=-2, ua=-70, fa=4, ua2=-70, fa2=4),
    "RANGO_BAD": pose(KB, ua=-70, fa=50, ua2=-70, fa2=50),
}

# D220 remo alto: de pie frente a la polea, la barra sube al pecho alto juntando omóplatos.
UR = pose(STAND, b=10, hd=6, hip=[-10, -440])
UR_P = {
    "CERCA": pose(UR, ua=66, fa=120, ua2=66, fa2=120),
    "MEDIO": pose(UR, ua=82, fa=62, ua2=82, fa2=62),
    "LEJOS": pose(UR, ua=100, fa=6, ua2=100, fa2=6),
    "CODO_BAD": pose(UR, ua=44, fa=132, ua2=44, fa2=132),
    "ESPALDA_BAD": pose(UR, b=38, hd=30, ua=66, fa=120, ua2=66, fa2=120),
    "RANGO_BAD": pose(UR, ua=84, fa=60, ua2=84, fa2=60),
}

# D221 remo al mentón: la barra sube pegada al cuerpo, guiando con los codos altos.
UP = pose(STAND, b=4, hd=2)
UP_P = {
    "ARRIBA": pose(UP, ua=72, fa=104, ua2=72, fa2=104),
    "MEDIO": pose(UP, ua=42, fa=50, ua2=42, fa2=50),
    "ABAJO": pose(UP, ua=8, fa=2, ua2=8, fa2=2),
    "CODO_BAD": pose(UP, ua=96, fa=104, ua2=96, fa2=104),
    "ESPALDA_BAD": pose(UP, b=30, hd=24, ua=72, fa=104, ua2=72, fa2=104),
    "RANGO_BAD": pose(UP, ua=42, fa=40, ua2=42, fa2=40),
}

# D222 curl de muñeca: sentado, antebrazos apoyados, las muñecas suben la barra.
WC = pose(FLAT, hip=[-240, -230], b=26, hd=14)
WC_P = {
    "ARRIBA": pose(WC, ua=58, fa=52, ua2=58, fa2=52),
    "MEDIO": pose(WC, ua=58, fa=35, ua2=58, fa2=35),
    "ABAJO": pose(WC, ua=58, fa=16, ua2=58, fa2=16),
    "ANTEBRAZO_BAD": pose(WC, ua=38, fa=16, ua2=38, fa2=16),
    "CUERPO_BAD": pose(WC, b=2, hd=-2, ua=58, fa=52, ua2=58, fa2=52),
    "RANGO_BAD": pose(WC, ua=58, fa=30, ua2=58, fa2=30),
}

# D223 jalón lateral cruzado: de pie inclinado, las manijas altas bajan al pecho juntando omóplatos.
LP = pose(STAND, b=28, hd=20, hip=[-10, -440])
LP_P = {
    "ABAJO": pose(LP, ua=62, fa=112, ua2=62, fa2=112),
    "MEDIO": pose(LP, ua=100, fa=30, ua2=100, fa2=30),
    "ARRIBA": pose(LP, ua=150, fa=10, ua2=150, fa2=10),
    "ESPALDA_BAD": pose(LP, b=48, hd=34, ua=62, fa=112, ua2=62, fa2=112),
    "BRAZO_BAD": pose(LP, ua=80, fa=90, ua2=80, fa2=90),
    "RANGO_BAD": pose(LP, ua=100, fa=30, ua2=100, fa2=30),
}

# D224 apertura inversa: poleas bajas, brazos abiertos al costado y atrás, juntando omóplatos.
RF = pose(STAND, b=32, hd=22, hip=[-10, -440])
RF_P = {
    "AFUERA": pose(RF, ua=102, fa=14, ua2=102, fa2=14, al=0.45),
    "MEDIO": pose(RF, ua=82, fa=12, ua2=82, fa2=12, al=0.7),
    "ADENTRO": pose(RF, ua=60, fa=8, ua2=60, fa2=8, al=0.95),
    "CODO_BAD": pose(RF, ua=40, fa=90, ua2=40, fa2=90, al=0.9),
    "ESPALDA_BAD": pose(RF, b=52, hd=38, ua=102, fa=14, ua2=102, fa2=14, al=0.45),
    "IMPULSO_BAD": pose(RF, b=10, hd=4, ua=102, fa=14, ua2=102, fa2=14, al=0.45),
}

# D225 cruce de poleas: poleas a la altura del pecho, las manos se juntan al frente.
CV = pose(STAND, b=8, hd=4)
CV_P = {
    "JUNTO": pose(CV, ua=88, fa=16, ua2=88, fa2=16, al=1),
    "MEDIO": pose(CV, ua=88, fa=10, ua2=88, fa2=10, al=0.72),
    "ABIERTO": pose(CV, ua=88, fa=6, ua2=88, fa2=6, al=0.42),
    "CODO_BAD": pose(CV, ua=88, fa=80, ua2=88, fa2=80, al=0.8),
    "TRONCO_BAD": pose(CV, b=28, hd=22, ua=88, fa=16, ua2=88, fa2=16, al=1),
    "RANGO_BAD": pose(CV, ua=88, fa=10, ua2=88, fa2=10, al=0.7),
}

# D226 apertura declinada: de espaldas a la máquina, poleas altas, los brazos se abren al costado.
DF = pose(STAND, b=-4, hd=0)
DF_P = {
    "JUNTO": pose(DF, ua=96, fa=16, ua2=96, fa2=16, al=1),
    "MEDIO": pose(DF, ua=96, fa=10, ua2=96, fa2=10, al=0.72),
    "ABIERTO": pose(DF, ua=96, fa=6, ua2=96, fa2=6, al=0.42),
    "CODO_BAD": pose(DF, ua=96, fa=80, ua2=96, fa2=80, al=0.8),
    "ESPALDA_BAD": pose(DF, b=-24, hd=-14, ua=96, fa=16, ua2=96, fa2=16, al=1),
    "RANGO_BAD": pose(DF, ua=96, fa=10, ua2=96, fa2=10, al=0.7),
}

# D227 apertura inclinada: sentado en banco inclinado, poleas bajas, los brazos se abren al costado.
IF = pose(SIT, b=-22, hd=-2)
IF_P = {
    "JUNTO": pose(IF, ua=96, fa=16, ua2=96, fa2=16, al=1),
    "MEDIO": pose(IF, ua=96, fa=10, ua2=96, fa2=10, al=0.72),
    "ABIERTO": pose(IF, ua=96, fa=6, ua2=96, fa2=6, al=0.42),
    "CODO_BAD": pose(IF, ua=96, fa=80, ua2=96, fa2=80, al=0.8),
    "ESPALDA_BAD": pose(IF, b=-40, hd=-16, ua=96, fa=16, ua2=96, fa2=16, al=1),
    "RANGO_BAD": pose(IF, ua=96, fa=10, ua2=96, fa2=10, al=0.7),
}


def cable_r(pulley, top=-1150, att="handle", stack=620, **k):
    d = {"type": "cable", "x": stack, "top": top, "pulley": pulley, "track": pulley[0], "att": att, "pin": 5}
    d.update(k)
    return d


def xover(x, pulley, top=-1560, **k):
    d = {"type": "cablecrossover", "x": x, "top": top, "pulley": pulley, "pin": 4}
    d.update(k)
    return d


def bench(x0, x1, h): return {"type": "bench", "x0": x0, "x1": x1, "h": h}


for clave, nombre, category, tags, rig_, props, poses, initial, descripcion in [
        ("cable-two-arm-curl-on-incline-bench", "Cable Two Arm Curl on Incline Bench",
         "GIMNASIO · BRAZOS", ["Bíceps", "Antebrazos"], rig(700, 0.66),
         [cable_r([430, -420], top=-720, stack=380), bench(-420, -40, 235)],
         IC_P, "ABAJO",
         ("Curl de bíceps en banco inclinado: sentado con la espalda apoyada, los brazos cuelgan "
          "y los antebrazos suben hacia los hombros. Los codos quedan quietos y volvés lento.")),
        ("cable-two-arm-tricep-kickback", "Cable Two Arm Tricep Kickback",
         "GIMNASIO · BRAZOS", ["Tríceps", "Hombros"], rig(560, 0.78),
         [cable_r([430, -560], top=-820, stack=380)],
         KB_P, "DOBLADO",
         ("Patada de tríceps con cable: con el tronco inclinado y los codos altos, estirás los "
          "antebrazos hacia atrás hasta que los brazos quedan rectos. Volvés lento sin mover los codos.")),
        ("cable-upper-row", "Cable Upper Row",
         "GIMNASIO · ESPALDA", ["Dorsales", "Romboides", "Bíceps"], rig(560, 0.78),
         [cable_r([430, -760], top=-980, stack=500, att="bar")],
         UR_P, "LEJOS",
         ("Remo alto con cable: de pie frente a la polea y con la barra a la altura del pecho, "
          "tirás hacia el pecho alto juntando los omóplatos. La espalda queda recta.")),
        ("cable-upright-row", "Cable Upright Row",
         "GIMNASIO · HOMBROS", ["Deltoides", "Trapecios", "Bíceps"], rig(560, 0.78),
         [cable_r([430, -560], top=-800, stack=480, att="bar")],
         UP_P, "ABAJO",
         ("Remo al mentón con cable: de pie y con la barra baja, la subís pegada al cuerpo "
          "guiando con los codos altos hasta el mentón. Bajás lento y controlado.")),
        ("cable-wrist-curl", "Cable Wrist Curl",
         "GIMNASIO · ANTEBRAZOS", ["Antebrazos", "Bíceps"], rig(700, 0.66),
         [cable_r([430, -330], top=-620, stack=380, att="bar"), bench(-420, -40, 235)],
         WC_P, "ABAJO",
         ("Curl de muñeca con cable: sentado con los antebrazos apoyados, las muñecas suben "
          "la barra con un recorrido corto. Los antebrazos no se despegan y bajás lento.")),
        ("cable-cross-over-lateral-pulldown", "Cable Cross-over Lateral Pulldown",
         "GIMNASIO · ESPALDA", ["Dorsales", "Romboides", "Bíceps"], rig(560, 0.74),
         [xover(380, [470, -1080], top=-1450)],
         LP_P, "ARRIBA",
         ("Jalón lateral cruzado: de pie e inclinado frente al cruce de poleas, tirás las manijas "
          "altas hacia abajo y a través del cuerpo, juntando los omóplatos.")),
        ("cable-cross-over-revers-fly", "Cable Cross-over Revers Fly",
         "GIMNASIO · HOMBROS", ["Deltoides", "Romboides", "Trapecios"], rig(560, 0.74),
         [xover(380, [470, -470], top=-900)],
         RF_P, "ADENTRO",
         ("Apertura inversa con poleas bajas: inclinado y con los brazos extendidos, abrís los brazos "
          "hacia atrás y arriba juntando los omóplatos. Volvés lento al centro.")),
        ("cable-cross-over-variation", "Cable Cross-over Variation",
         "GIMNASIO · PECHO", ["Pectorales", "Deltoides", "Tríceps"], rig(560, 0.74),
         [xover(380, [470, -720], top=-1100)],
         CV_P, "ABIERTO",
         ("Cruce de poleas: de pie en el centro con las poleas a la altura del pecho, los brazos "
          "extendidos se juntan al frente con una leve flexión de codos. Volvés lento.")),
        ("cable-decline-fly", "Cable Decline Fly",
         "GIMNASIO · PECHO", ["Pectorales", "Hombros", "Tríceps"], rig(560, 0.74),
         [xover(380, [470, -1080], top=-1450)],
         DF_P, "ABIERTO",
         ("Apertura declinada con cable: de espaldas a la máquina y poleas altas, los brazos "
          "extendidos al frente se abren hacia los costados. Volvés lento sin bajar los codos.")),
        ("cable-incline-fly", "Cable Incline Fly",
         "GIMNASIO · PECHO", ["Pectorales", "Deltoides", "Tríceps"], rig(700, 0.66),
         [xover(360, [450, -470], top=-900), bench(-420, -40, 235)],
         IF_P, "ABIERTO",
         ("Apertura inclinada con cable: sentado en banco inclinado y con poleas bajas, los brazos "
          "extendidos al frente se abren hacia los costados. Volvés lento al centro.")),
]:
    print("==", clave)
    check(poses)
    base_dataset(clave, nombre, category, tags, rig_, props, poses, initial, descripcion)

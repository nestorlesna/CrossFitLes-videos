# Dataset D158-D167 (poleas, lote D19): curl inverso en Scott, remo alto arrodillado a una mano, pushdown
# a una mano, curl sobre la cabeza (de pie y en fitball), extension sobre la cabeza con soga, remo con
# rotacion de palma, curl en Scott a dos manos, press en fitball a dos manos y pull-through.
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
# Medio arrodillado (rodilla de atras apoyada, pie de adelante plantado), torso erguido.
KN = dict(hip=[-10, -235], ankle=[-190, -30], ankle2=[170, 0], ft=90, ft2=0, b=22, hd=18, g=0, knee="back")
# Sentado sobre el fitball, pies plantados.
SEAT = dict(hip=[-55, -255], ankle=[140, 0], ankle2=[230, 0], ft=0, ft2=0, b=6, hd=4, g=0)
# Recostado sobre el fitball (mismo que D153/D157).
BALL = dict(hip=[-50, -240], ankle=[170, 0], ankle2=[310, 0], ft=0, ft2=0, b=-50, hd=-52, g=0, ed=1)
BALL_PROP = {"type": "stabilityball", "x": -85, "r": 150}
# Banco Scott (mismo que D156/D157? no: D156).
PRE = dict(hip=[-60, -190], ankle=[210, 0], ankle2=[100, 0], ft=0, ft2=8, b=12, hd=10, g=0, ed=1)
PRE_BENCH = {"type": "preacher", "seat": [-260, 30, -152], "pad": [0, -420, 220, 32, 60]}
# Bisagra de cadera de pie (remos inclinados).
HINGE = dict(hip=[-10, -430], ankle=[70, 0], ankle2=[-50, 0], ft=0, ft2=12, b=30, hd=26, g=0)


def pose(base, **k): return {**base, **k}


# D158 curl inverso a una mano en banco Scott: agarre prono, brazo apoyado, codo fijo.
RPC = pose(PRE)
RPC_P = {
    "ABAJO": pose(RPC, ua=50, fa=-50),
    "MEDIO": pose(RPC, ua=50, fa=55),
    "ARRIBA": pose(RPC, ua=46, fa=150),
    "CODO_BAD": pose(RPC, ua=26, fa=142),
    "HOMBRO_BAD": pose(RPC, ua=46, fa=150, sh=24),
    "MUNECA_BAD": pose(RPC, ua=46, fa=150, wr=42),
}

# D159 remo alto a una mano arrodillado: la mano lejana apoya en el muslo de adelante, la cerca tira
# desde arriba-adelante hasta el hombro, con la espalda recta.
HRK = pose(KN, ua2=8, fa2=40)
HRK_P = {
    "ESTIRA": pose(HRK, ua=118, fa=6),
    "MEDIO": pose(HRK, ua=76, fa=58),
    "CERCA": pose(HRK, ua=34, fa=118),
    "CODO_BAD": pose(HRK, ua=62, fa=58),
    "ESPALDA_BAD": pose(HRK, ua=34, fa=118, b=-6, hd=-2),
    "HOMBRO_BAD": pose(HRK, ua=34, fa=118, sh=26),
}

# D160 pushdown de triceps a una mano: codo pegado al torso, antebrazo empuja hasta estirar.
PD = pose(STAND, ua2=4, fa2=8)
PD_P = {
    "ARRIBA": pose(PD, ua=10, fa=84),
    "MEDIO": pose(PD, ua=7, fa=44),
    "ABAJO": pose(PD, ua=3, fa=2),
    "CODO_BAD": pose(PD, ua=42, fa=52),
    "HOMBRO_BAD": pose(PD, ua=3, fa=2, sh=26),
    "CUERPO_BAD": pose(PD, ua=10, fa=84, b=34, hd=38),
}

# D161 curl sobre la cabeza: codos a la altura del hombro, antebrazos suben con poleas altas.
OC = pose(STAND)
OC_P = {
    "ABAJO": pose(OC, ua=88, fa=52, ua2=88, fa2=52),
    "MEDIO": pose(OC, ua=92, fa=66, ua2=92, fa2=66),
    "ARRIBA": pose(OC, ua=96, fa=80, ua2=96, fa2=80),
    "CODO_BAD": pose(OC, ua=60, fa=74, ua2=60, fa2=74),
    "CUERPO_BAD": pose(OC, ua=96, fa=80, ua2=96, fa2=80, b=-18, hd=-10),
    "RANGO_BAD": pose(OC, ua=92, fa=58, ua2=92, fa2=58),
}

# D162 curl sobre la cabeza sentado en el fitball.
OCB = pose(SEAT)
OCB_P = {
    "ABAJO": pose(OCB, ua=88, fa=52, ua2=88, fa2=52),
    "MEDIO": pose(OCB, ua=92, fa=66, ua2=92, fa2=66),
    "ARRIBA": pose(OCB, ua=96, fa=80, ua2=96, fa2=80),
    "CODO_BAD": pose(OCB, ua=60, fa=74, ua2=60, fa2=74),
    "CUERPO_BAD": pose(OCB, ua=96, fa=80, ua2=96, fa2=80, b=-20, hd=-12),
    "MUNECA_BAD": pose(OCB, ua=96, fa=80, ua2=96, fa2=80, wr=40, wr2=40),
}

# D163 extension de triceps sobre la cabeza con soga: codos arriba, la soga baja atras de la nuca.
OE = pose(STAND, ankle=[100, 0], ankle2=[-60, 0], ft=0, ft2=14)
OE_P = {
    "ESTIRA": pose(OE, ua=166, fa=8, ua2=166, fa2=8),
    "MEDIO": pose(OE, ua=166, fa=62, ua2=166, fa2=62),
    "FLEX": pose(OE, ua=166, fa=118, ua2=166, fa2=118),
    "CODO_BAD": pose(OE, ua=122, fa=62, ua2=122, fa2=62),
    "ESPALDA_BAD": pose(OE, ua=166, fa=8, ua2=166, fa2=8, b=-16, hd=-8),
    "RANGO_BAD": pose(OE, ua=140, fa=20, ua2=140, fa2=20),
}

# D164 remo con rotacion de palma: de pie con bisagra, un brazo estira al frente y tira al costado
# girando la palma hacia arriba.
PRR = pose(HINGE, ua2=-2, fa2=10)
PRR_P = {
    "ESTIRA": pose(PRR, ua=8, fa=6),
    "MEDIO": pose(PRR, ua=-6, fa=60),
    "CERCA": pose(PRR, ua=-24, fa=116),
    "CODO_BAD": pose(PRR, ua=34, fa=64),
    "ESPALDA_BAD": pose(PRR, ua=-24, fa=116, b=58, hd=52),
    "CUERPO_BAD": pose(PRR, ua=-24, fa=116, b=6, hd=4),
}

# D165 curl en banco Scott a dos manos con barra.
PC = pose(PRE, ua2=50, fa2=-50)
PC_P = {
    "ABAJO": pose(PC, ua=50, fa=-50, ua2=50, fa2=-50),
    "MEDIO": pose(PC, ua=50, fa=60, ua2=50, fa2=60),
    "ARRIBA": pose(PC, ua=50, fa=158, ua2=50, fa2=158),
    "CODO_BAD": pose(PC, ua=26, fa=150, ua2=26, fa2=150),
    "HOMBRO_BAD": pose(PC, ua=50, fa=158, ua2=50, fa2=158, sh=24),
    "CADERA_BAD": pose(PC, ua=50, fa=158, ua2=50, fa2=158, b=-18, hd=-16),
}

# D166 press en fitball a dos manos: recostado, empuja arriba y adelante.
BP2 = dict(BALL, ua2=50, fa2=130)
BP2_P = {
    "ABAJO": pose(BP2, ua=50, fa=130),
    "MEDIO": pose(BP2, ua=105, fa=55),
    "ARRIBA": pose(BP2, ua=141, fa=4),
    "CUERPO_BAD": pose(BP2, ua=50, fa=130, b=-26, hd=-28),
    "CADERA_BAD": pose(BP2, ua=50, fa=130, hip=[-20, -300], b=-60, hd=-62),
    "MUNECA_BAD": pose(BP2, ua=141, fa=4, wr=-34, wr2=-34),
}

# D167 pull-through con soga: de espaldas a la polea baja, la soga pasa entre las piernas y empuja
# con la cadera al pararse.
PT = pose(STAND, ua2=6, fa2=40)
PT_P = {
    "ARRIBA": pose(PT, ua=6, fa=40, ua2=6, fa2=40, b=8, hd=4),
    "MEDIO": pose(PT, ua=-2, fa=24, ua2=-2, fa2=24, b=26, hd=22),
    "ABAJO": pose(PT, ua=-4, fa=14, ua2=-4, fa2=14, b=46, hd=40),
    "ESPALDA_BAD": pose(PT, ua=-4, fa=14, ua2=-4, fa2=14, b=62, hd=58),
    "PIERNA_BAD": pose(PT, ua=-4, fa=14, ua2=-4, fa2=14, b=46, hd=40, hip=[-10, -370]),
    "CODO_BAD": pose(PT, ua=16, fa=92, ua2=16, fa2=92, b=26, hd=22),
}


def cable_r(pulley, top=-1150, att="handle", stack=620, **k):
    d = {"type": "cable", "x": stack, "top": top, "pulley": pulley, "track": pulley[0], "att": att, "pin": 5}
    d.update(k)
    return d


def xover(x, pulley, top=-1560, **k):
    d = {"type": "cablecrossover", "x": x, "top": top, "pulley": pulley, "pin": 4}
    d.update(k)
    return d


for clave, nombre, category, tags, rig_, props, poses, initial, descripcion in [
        ("cable-one-arm-reverse-preacher-curl", "Cable One Arm Reverse Preacher Curl", "GIMNASIO · BRAZOS",
         ["Bíceps", "Antebrazos"], rig(540, 0.8),
         [PRE_BENCH, cable_r([480, -140], top=-860, stack=500)],
         RPC_P, "ABAJO",
         ("Curl inverso a una mano en banco Scott: con el brazo apoyado en la almohadilla y la palma hacia "
          "abajo, el codo queda fijo y el antebrazo sube hasta el hombro. Bajás lento sin despegar el brazo.")),
        ("cable-one-arm-straight-back-high-row", "Cable One Arm Straight Back High Row (Kneeling)",
         "GIMNASIO · ESPALDA", ["Dorsal", "Romboides", "Bíceps"], rig(520, 0.72),
         [cable_r([430, -980], top=-1220, stack=600)],
         HRK_P, "ESTIRA",
         ("Remo alto a una mano arrodillado: medio arrodillado y con la espalda derecha, tirás la manija "
          "desde arriba y adelante hasta el hombro, guiando con el codo. El torso no se va atrás.")),
        ("cable-one-arm-tricep-pushdown", "Cable One Arm Tricep Pushdown", "GIMNASIO · BRAZOS",
         ["Tríceps", "Antebrazos"], rig(440, 0.72),
         [cable_r([340, -1100], top=-1220, stack=430)],
         PD_P, "ARRIBA",
         ("Extensión de tríceps a una mano en polea alta: con el codo pegado al torso y fijo, empujás la "
          "manija hacia abajo hasta estirar el brazo. El torso queda derecho.")),
        ("cable-overhead-curl", "Cable Overhead Curl", "GIMNASIO · BRAZOS",
         ["Bíceps", "Antebrazos"], rig(540, 0.7),
         [xover(390, [460, -1200], top=-1300)],
         OC_P, "ABAJO",
         ("Curl sobre la cabeza en poleas altas: con los codos a la altura del hombro y abiertos, subís los "
          "antebrazos juntando los puños arriba. El torso no se hamaca para atrás.")),
        ("cable-overhead-curl-on-exercise-ball", "Cable Overhead Curl on Exercise Ball", "GIMNASIO · BRAZOS",
         ["Bíceps", "Antebrazos", "Core"], rig(540, 0.78),
         [BALL_PROP, xover(390, [470, -1200], top=-1300)],
         OCB_P, "ABAJO",
         ("Curl sobre la cabeza sentado en el fitball: con los codos a la altura del hombro, subís los "
          "antebrazos con el torso quieto. La pelota suma inestabilidad y el core sostiene.")),
        ("cable-overhead-triceps-extension", "Cable Overhead Triceps Extension (Rope Attachment)",
         "GIMNASIO · BRAZOS", ["Tríceps"], rig(540, 0.7),
         [cable_r([500, -1150], top=-1320, stack=620, att="rope")],
         OE_P, "ESTIRA",
         ("Extensión de tríceps sobre la cabeza con soga: con los codos altos y quietos, estirás los brazos "
          "hacia arriba desde atrás de la nuca. La espalda no se arquea.")),
        ("cable-palm-rotational-row", "Cable Palm Rotational Row", "GIMNASIO · ESPALDA",
         ["Dorsal", "Romboides", "Bíceps"], rig(540, 0.72),
         [cable_r([560, -130], top=-1150, stack=600)],
         PRR_P, "ESTIRA",
         ("Remo con rotación de palma: en ligera bisagra de cadera, estirás el brazo al frente y tirás la "
          "manija al costado girando la palma hacia arriba. La espalda queda recta y el torso no gira.")),
        ("cable-preacher-curl", "Cable Preacher Curl", "GIMNASIO · BRAZOS",
         ["Bíceps", "Antebrazos"], rig(540, 0.8),
         [PRE_BENCH, cable_r([480, -140], top=-860, stack=500, att="bar")],
         PC_P, "ABAJO",
         ("Curl de bíceps a dos manos en banco Scott: con los brazos apoyados en la almohadilla, el codo "
          "queda fijo y subís la barra hasta el hombro. Bajás lento sin despegar los brazos.")),
        ("cable-press-on-exercise-ball", "Cable Press on Exercise Ball", "GIMNASIO · PECHO",
         ["Pectorales", "Deltoides anterior", "Tríceps", "Core"], rig(580, 0.82),
         [BALL_PROP, cable_r([-520, -820], top=-1000, stack=-520)],
         BP2_P, "ABAJO",
         ("Press en fitball a dos manos: recostado en la pelota, empujás las manijas arriba y adelante "
          "hasta estirar los brazos. La cadera no se hunde y el torso no se despega.")),
        ("cable-pull-through", "Cable Pull Through (With Rope)", "GIMNASIO · PIERNAS",
         ["Glúteos", "Isquios", "Lumbares"], rig(560, 0.75),
         [cable_r([-370, -140], top=-1050, stack=-430, att="rope")],
         PT_P, "ABAJO",
         ("Jalón entre piernas con soga: de espaldas a la polea baja, la soga pasa entre las piernas y "
          "empujás con la cadera al pararte, sin redondear la espalda ni tirar con los brazos.")),
]:
    print("==", clave)
    check(poses)
    base_dataset(clave, nombre, category, tags, rig_, props, poses, initial, descripcion)

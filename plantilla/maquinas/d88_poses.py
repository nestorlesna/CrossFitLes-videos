# Dataset D21 (poleas, lote D21): curl martillo en Scott con soga, extension de triceps en banco
# inclinado y en el piso con soga, curl martillo a una mano en Scott, giros rusos en fitball,
# press de pecho sentado, crunch sentado, curl sentado, curl sobre la cabeza sentado y elevacion
# lateral posterior sentado.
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
SEAT = dict(hip=[-55, -255], ankle=[140, 0], ankle2=[230, 0], ft=0, ft2=0, b=6, hd=4, g=0)
BALL = dict(hip=[-50, -240], ankle=[170, 0], ankle2=[310, 0], ft=0, ft2=0, b=-50, hd=-52, g=0, ed=1)
BALL_PROP = {"type": "stabilityball", "x": -85, "r": 150}
PRE = dict(hip=[-60, -190], ankle=[210, 0], ankle2=[100, 0], ft=0, ft2=8, b=12, hd=10, g=0, ed=1)
PRE_BENCH = {"type": "preacher", "seat": [-260, 30, -152], "pad": [0, -420, 220, 32, 60]}
SEATB = dict(hip=[-230, -215], ankle=[60, 0], ankle2=[-60, 0], ft=0, ft2=10, b=8, hd=8, g=0)
BENCH = {"type": "bench", "x0": -480, "x1": -140, "h": 200}
BENCH_INC = {"type": "bench", "x0": -400, "x1": 20, "h": 240, "tilt": 30, "pivot": [20, -206]}


def pose(base, **k): return {**base, **k}


# D1639 curl martillo con soga en banco Scott: dos manos, agarre neutro, codo apoyado.
HMR = pose(PRE, ua2=50, fa2=-50)
HMR_P = {
    "ABAJO": pose(HMR, ua=50, fa=-50, ua2=50, fa2=-50),
    "MEDIO": pose(HMR, ua=50, fa=60, ua2=50, fa2=60),
    "ARRIBA": pose(HMR, ua=50, fa=158, ua2=50, fa2=158),
    "CODO_BAD": pose(HMR, ua=26, fa=150, ua2=26, fa2=150),
    "HOMBRO_BAD": pose(HMR, ua=50, fa=158, ua2=50, fa2=158, sh=24),
    "CADERA_BAD": pose(HMR, ua=50, fa=158, ua2=50, fa2=158, b=-18, hd=-16),
}

# D1725 extension de triceps con soga en banco inclinado: recostado, brazos sobre la cabeza.
ITE = dict(hip=[0, -238], ankle=[230, 0], b=-60, hd=-62, ft=0, g=0, hx=-235, ed=1)
ITE_P = {
    "ESTIRA": pose(ITE, ua=160, fa=8, ua2=160, fa2=8),
    "MEDIO": pose(ITE, ua=160, fa=44, ua2=160, fa2=44),
    "FLEX": pose(ITE, ua=160, fa=96, ua2=160, fa2=96),
    "CODO_BAD": pose(ITE, ua=118, fa=60, ua2=118, fa2=60),
    "CABEZA_BAD": pose(ITE, ua=160, fa=8, ua2=160, fa2=8, hd=-78),
    "ARCO_BAD": pose(ITE, ua=160, fa=8, ua2=160, fa2=8, b=-72),
}

# D1726 extension de triceps con soga en el piso: supino, cabeza hacia la polea baja.
FTE = dict(hip=[0, -18], ankle=[220, 0], ankle2=[190, 0], ft=0, ft2=0, b=-90, hd=-92, g=0, ed=1)
FTE_P = {
    "ARRIBA": pose(FTE, ua=180, fa=2, ua2=180, fa2=2),
    "MEDIO": pose(FTE, ua=180, fa=40, ua2=180, fa2=40),
    "FLEX": pose(FTE, ua=180, fa=96, ua2=180, fa2=96),
    "CODO_BAD": pose(FTE, ua=130, fa=96, ua2=130, fa2=96),
    "ARCO_BAD": pose(FTE, ua=180, fa=2, ua2=180, fa2=2, b=-74),
    "MUNECA_BAD": pose(FTE, ua=180, fa=96, ua2=180, fa2=96, wr=-34, wr2=-34),
}

# D1640 curl martillo con soga a una mano en banco Scott: la mano lejana queda en el muslo.
OHMR = pose(PRE, ua2=20, fa2=40)
OHMR_P = {
    "ABAJO": pose(OHMR, ua=50, fa=-50),
    "MEDIO": pose(OHMR, ua=50, fa=60),
    "ARRIBA": pose(OHMR, ua=50, fa=158),
    "CODO_BAD": pose(OHMR, ua=26, fa=150),
    "HOMBRO_BAD": pose(OHMR, ua=50, fa=158, sh=24),
    "CADERA_BAD": pose(OHMR, ua=50, fa=158, b=-18, hd=-16),
}

# D0211 giros rusos en fitball: sentado, brazos extendidos, el torso gira de un lado al otro.
RT = pose(SEAT, b=-10, hd=-6, g=1, ed=1)
RT_P = {
    "CENTRO": pose(RT, hx=220, hy=-500),
    "DER": pose(RT, b=12, hd=16, hx=200, hy=-300),
    "IZQ": pose(RT, b=12, hd=16, hx=200, hy=-300, cv=20),
    "SIN_GIRO_BAD": pose(RT, hx=150, hy=-340),
    "BRAZOS_BAD": pose(RT, hx=120, hy=-450),
    "BALON_BAD": pose(RT, hip=[-95, -255], hx=180, hy=-500),
}

# D2144 press de pecho sentado en poleas: espalda recta, empuja las manijas al frente.
SCP = dict(SEATB, g=1, ed=1)
SCP_P = {
    "ABAJO": pose(SCP, hx=-120, hy=-440),
    "MEDIO": pose(SCP, hx=0, hy=-470),
    "ARRIBA": pose(SCP, hx=130, hy=-490),
    "CORTO_BAD": pose(SCP, hx=60, hy=-490),
    "CUELLO_BAD": pose(SCP, hx=130, hy=-420),
    "CADERA_BAD": pose(SCP, b=-10, hd=-8, hx=50, hy=-490),
}

# D0212 crunch sentado en polea alta: soga detras de la cabeza, el torso se curva al frente.
SCR = pose(SEATB, b=6, hd=6)
SCR_P = {
    "ERGUIDO": pose(SCR, ua=166, fa=118, ua2=166, fa2=118),
    "MEDIO": pose(SCR, b=32, hd=30, ua=140, fa=118, ua2=140, fa2=118),
    "CRUNCH": pose(SCR, b=60, hd=56, ua=106, fa=118, ua2=106, fa2=118),
    "BRAZOS_BAD": pose(SCR, ua=120, fa=60, ua2=120, fa2=60),
    "CADERA_BAD": pose(SCR, b=-14, hd=-10, ua=166, fa=118, ua2=166, fa2=118),
    "CUELLO_BAD": pose(SCR, b=60, hd=110, ua=106, fa=118, ua2=106, fa2=118),
}

# D1641 curl sentado con barra: codos quietos al costado, antebrazos suben.
SC = pose(SEATB)
SC_P = {
    "ABAJO": pose(SC, ua=10, fa=6, ua2=10, fa2=6),
    "MEDIO": pose(SC, ua=12, fa=80, ua2=12, fa2=80),
    "ARRIBA": pose(SC, ua=14, fa=148, ua2=14, fa2=148),
    "CODO_BAD": pose(SC, ua=40, fa=120, ua2=40, fa2=120),
    "CUERPO_BAD": pose(SC, b=-16, hd=-10, ua=14, fa=148, ua2=14, fa2=148),
    "RANGO_BAD": pose(SC, ua=12, fa=100, ua2=12, fa2=100),
}

# D1643 curl sobre la cabeza sentado: codos altos, antebrazos suben juntando los punos.
SOC = pose(SEATB)
SOC_P = {
    "ABAJO": pose(SOC, ua=118, fa=8, ua2=118, fa2=8),
    "MEDIO": pose(SOC, ua=124, fa=52, ua2=124, fa2=52),
    "ARRIBA": pose(SOC, ua=130, fa=104, ua2=130, fa2=104),
    "CODO_BAD": pose(SOC, ua=80, fa=80, ua2=80, fa2=80),
    "CUERPO_BAD": pose(SOC, b=-18, hd=-10, ua=130, fa=104, ua2=130, fa2=104),
    "RANGO_BAD": pose(SOC, ua=124, fa=64, ua2=124, fa2=64),
}

# D0215 elevacion lateral posterior sentado: torso en bisagra, brazos abren al costado.
SRL = pose(SEATB, b=46, hd=50)
SRL_P = {
    "ABAJO": pose(SRL, ua=4, fa=10, ua2=4, fa2=10, al=1),
    "MEDIO": pose(SRL, ua=42, fa=14, ua2=42, fa2=14, al=0.6),
    "ARRIBA": pose(SRL, ua=80, fa=18, ua2=80, fa2=18, al=0.28),
    "ENCOGE_BAD": pose(SRL, ua=80, fa=18, ua2=80, fa2=18, al=0.28, sh=28),
    "CODO_BAD": pose(SRL, ua=80, fa=70, ua2=80, fa2=70, al=0.28),
    "IMPULSO_BAD": pose(SRL, b=22, hd=26, ua=80, fa=18, ua2=80, fa2=18, al=0.28),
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
        ("cable-rope-hammer-preacher-curl", "Cable Rope Hammer Preacher Curl", "GIMNASIO · BRAZOS",
         ["Bíceps", "Antebrazos"], rig(540, 0.8),
         [PRE_BENCH, cable_r([480, -140], top=-860, stack=500, att="rope")],
         HMR_P, "ABAJO",
         ("Curl martillo con soga en banco Scott: con los brazos apoyados en la almohadilla y las palmas "
          "enfrentadas, el codo queda fijo y subís la soga hasta el hombro. Bajás lento sin despegar los brazos.")),
        ("cable-rope-incline-tricep-extension", "Cable Rope Incline Tricep Extension", "GIMNASIO · BRAZOS",
         ["Tríceps"], rig(560, 0.68),
         [BENCH_INC, cable_r([-520, -140], top=-900, stack=-560, att="rope")],
         ITE_P, "ESTIRA",
         ("Extensión de tríceps con soga en banco inclinado: recostado con la espalda en el respaldo y los "
          "brazos sobre la cabeza, bajás la soga detrás de la nuca y estirás sin mover los codos.")),
        ("cable-rope-lying-on-floor-tricep-extension", "Cable Rope Lying on Floor Tricep Extension",
         "GIMNASIO · BRAZOS", ["Tríceps"], rig(600, 0.68),
         [cable_r([-620, -120], top=-880, stack=-700, att="rope")],
         FTE_P, "ARRIBA",
         ("Extensión de tríceps con soga en el piso: boca arriba con la cabeza hacia la polea baja, los "
          "brazos apuntan al techo y bajás la soga a la frente flexionando los codos. Los codos no se mueven.")),
        ("cable-rope-one-arm-hammer-preacher-curl", "Cable Rope One Arm Hammer Preacher Curl",
         "GIMNASIO · BRAZOS", ["Bíceps", "Antebrazos"], rig(540, 0.8),
         [PRE_BENCH, cable_r([480, -140], top=-860, stack=500, att="rope")],
         OHMR_P, "ABAJO",
         ("Curl martillo a una mano con soga en banco Scott: con el brazo apoyado y la palma neutra, el "
          "codo queda fijo y subís la soga al hombro. La otra mano descansa en el muslo.")),
        ("cable-russian-twists-on-stability-ball", "Cable Russian Twists (On Stability Ball)",
         "GIMNASIO · CORE", ["Oblicuos", "Abdominales", "Core"], rig(540, 0.82),
         [BALL_PROP, cable_r([-520, -520], top=-900, stack=-560)],
         RT_P, "CENTRO",
         ("Giros rusos con cable en fitball: sentado en la pelota con los brazos extendidos al frente, "
          "girás el torso de un lado al otro llevando la manija a la cadera. El movimiento sale del core.")),
        ("cable-seated-chest-press", "Cable Seated Chest Press", "GIMNASIO · PECHO",
         ["Pectorales", "Deltoides anterior", "Tríceps"], rig(560, 0.78),
         [BENCH, xover(-660, [-540, -420], top=-1100, pin=5)],
         SCP_P, "ABAJO",
         ("Press de pecho sentado en poleas: con la espalda recta y las manijas a la altura del hombro, "
          "empujás al frente hasta estirar los brazos. Volvés lento sin mover el torso.")),
        ("cable-seated-crunch", "Cable Seated Crunch", "GIMNASIO · CORE",
         ["Abdominales", "Oblicuos"], rig(560, 0.78),
         [BENCH, cable_r([-640, -1180], top=-1320, stack=-640, att="rope")],
         SCR_P, "ERGUIDO",
         ("Crunch sentado en polea alta: con la soga detrás de la cabeza y los pies firmes, curvás el "
          "torso llevando el pecho a las rodillas. La cadera queda apoyada y el movimiento sale del abdomen.")),
        ("cable-seated-curl", "Cable Seated Curl", "GIMNASIO · BRAZOS",
         ["Bíceps", "Antebrazos"], rig(560, 0.78),
         [BENCH, cable_r([470, -140], top=-860, stack=600, att="bar")],
         SC_P, "ABAJO",
         ("Curl de bíceps sentado en polea baja: con la espalda recta y los codos al costado, subís la "
          "barra hasta el hombro y bajás lento. El torso no se hamaca.")),
        ("cable-seated-overhead-curl", "Cable Seated Overhead Curl", "GIMNASIO · BRAZOS",
         ["Bíceps", "Antebrazos", "Hombros"], rig(540, 0.76),
         [BENCH, xover(390, [460, -1200], top=-1300, pin=4)],
         SOC_P, "ABAJO",
         ("Curl sobre la cabeza sentado: con los codos altos y abiertos, subís los antebrazos juntando "
          "los puños arriba. El torso queda derecho y los codos no bajan.")),
        ("cable-seated-rear-lateral-raise", "Cable Seated Rear Lateral Raise", "GIMNASIO · HOMBROS",
         ["Deltoides posterior", "Trapecios", "Romboides"], rig(560, 0.76),
         [BENCH, xover(560, [490, -150], top=-700, pin=5)],
         SRL_P, "ABAJO",
         ("Elevación lateral posterior sentado: con el torso inclinado al frente y los brazos casi rectos, "
          "abrís los brazos a los costados hasta la altura del hombro. Bajás lento sin encoger los hombros.")),
]:
    print("==", clave)
    check(poses)
    base_dataset(clave, nombre, category, tags, rig_, props, poses, initial, descripcion)

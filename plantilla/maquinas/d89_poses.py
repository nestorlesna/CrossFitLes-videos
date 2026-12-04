# Dataset D22 (poleas, lote D22): rotacion interna sentado, giro sentado, press de hombros,
# encogimiento, tres flexiones laterales (una en bosu), remo en sentadilla con soga, curl en
# sentadilla y curl de muneca de pie.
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
SEATB = dict(hip=[-230, -215], ankle=[60, 0], ankle2=[-60, 0], ft=0, ft2=10, b=8, hd=8, g=0)
SQUAT = dict(hip=[-20, -330], ankle=[90, 0], ankle2=[80, 0], ft=0, ft2=10, b=26, hd=18, g=0)
BOSU = dict(hip=[-90, -70], ankle=[200, 0], ankle2=[140, 0], ft=0, ft2=0, b=-30, hd=-28, g=0)
BENCH = {"type": "bench", "x0": -480, "x1": -140, "h": 200}
BOSU_PROP = {"type": "bosu", "x": -90, "r": 140, "h": 80}


def pose(base, **k): return {**base, **k}


# D0216 rotacion interna de hombro sentado: codo pegado, antebrazo gira hacia adentro (fl baja).
IR = pose(SEATB, ua=8, fa=88, fl=1, ua2=20, fa2=40)
IR_P = {
    "AFUERA": pose(IR, fl=1),
    "ADENTRO": pose(IR, fl=0.26),
    "CODO_BAD": pose(IR, ua=34, fa=78, fl=0.3),
    "TRONCO_BAD": pose(IR, b=-12, hd=-8, fl=0.26),
    "HOMBRO_BAD": pose(IR, sh=26, fl=0.26),
}

# D2399 giro sentado con cable: brazos extendidos, el torso gira de un lado al otro.
STW = pose(SEATB, g=1, ed=1)
STW_P = {
    "CENTRO": pose(STW, hx=110, hy=-470),
    "DER": pose(STW, b=12, hd=16, hx=140, hy=-440),
    "IZQ": pose(STW, b=12, hd=16, hx=60, hy=-440, cv=-22),
    "SIN_GIRO_BAD": pose(STW, hx=110, hy=-470, b=8),
    "BRAZOS_BAD": pose(STW, hx=90, hy=-450, b=12, hd=16),
    "CADERA_BAD": pose(STW, hip=[-260, -200], hx=128, hy=-444, b=14, hd=16),
}

# D0219 press de hombros con cable: de espaldas a la maquina, empuja arriba.
CSP = pose(STAND, g=1, ed=1)
CSP_P = {
    "ABAJO": pose(CSP, hx=120, hy=-640),
    "MEDIO": pose(CSP, hx=80, hy=-850),
    "ARRIBA": pose(CSP, hx=10, hy=-1040),
    "CODO_BAD": pose(CSP, hx=150, hy=-1000),
    "CUELLO_BAD": pose(CSP, hx=10, hy=-960),
    "ARCO_BAD": pose(CSP, b=-18, hd=-10, hx=10, hy=-1020),
}

# D0220 encogimiento con cable: brazos rectos, los hombros suben hacia las orejas.
CSH = pose(STAND, ua=6, fa=8, ua2=6, fa2=8)
CSH_P = {
    "ABAJO": pose(CSH, sh=0),
    "ARRIBA": pose(CSH, sh=36),
    "CODO_BAD": pose(CSH, ua=22, fa=58),
    "CADERA_BAD": pose(CSH, b=-16, hd=-10, sh=36),
    "RANGO_BAD": pose(CSH, sh=14),
}

# D0222 flexion lateral de pie: una mano en el cable, la otra en la cadera.
SBD = pose(STAND, ua=6, fa=8, g2=1, hx2=0, hy2=-450, ed2=1)
SBD_P = {
    "ARRIBA": pose(SBD),
    "ABAJO": pose(SBD, b=-3, hd=-5, rx=26),
    "SIN_FLEXION": pose(SBD, b=4, hd=2, rx=0),
    "BRAZO_BAD": pose(SBD, ua=40, fa=40, b=-3, hd=-5, rx=26),
    "CADERA_BAD": pose(SBD, b=-14, hd=-10, rx=40),
}

# D0221 flexion lateral con crunch en bosu: recostado en la media esfera, cable al pecho.
SBC = pose(BOSU, g=1, ed=1)
SBC_P = {
    "ARRIBA": pose(SBC, hx=60, hy=-330),
    "ABAJO": pose(SBC, b=-24, hd=-22, hx=90, hy=-300),
    "SIN_CRUNCH": pose(SBC, b=-30, hd=-28, hx=60, hy=-330),
    "CUELLO_BAD": pose(SBC, b=-24, hd=-70, hx=90, hy=-300),
    "CADERA_BAD": pose(SBC, hip=[-40, -70], b=-24, hd=-22, hx=90, hy=-300),
}

# D0223 crunch lateral de pie: una mano arriba en el cable, la otra en la cadera.
SLC = pose(STAND, ua=150, fa=20, g2=1, hx2=0, hy2=-450, ed2=1)
SLC_P = {
    "ARRIBA": pose(SLC),
    "ABAJO": pose(SLC, ua=118, fa=36, b=-3, hd=-5, rx=24),
    "SIN_CRUNCH": pose(SLC, ua=150, fa=20, b=4, hd=2, rx=0),
    "BRAZO_BAD": pose(SLC, ua=150, fa=70, b=-3, hd=-5, rx=24),
    "CADERA_BAD": pose(SLC, b=-14, hd=-10, rx=40),
}

# D1717 remo en sentadilla con soga: sentadilla, tira la soga al pecho.
SQR = pose(SQUAT, g=1, ed=1)
SQR_P = {
    "ESTIRA": pose(SQR, hx=330, hy=-560),
    "MEDIO": pose(SQR, hx=250, hy=-590),
    "ROW": pose(SQR, b=20, hd=14, hx=150, hy=-620),
    "ESPALDA_BAD": pose(SQR, b=60, hd=40, hx=330, hy=-560),
    "CADERA_BAD": pose(SQR, b=-6, hd=0, hx=150, hy=-620),
    "CODO_BAD": pose(SQR, hx=150, hy=-700),
}

# D1644 curl en sentadilla: en cuclillas, sube la barra hasta el hombro.
SQC = pose(SQUAT, b=20, hd=14, g=1, ed=1)
SQC_P = {
    "ABAJO": pose(SQC, hx=200, hy=-420),
    "MEDIO": pose(SQC, hx=170, hy=-600),
    "ARRIBA": pose(SQC, hx=150, hy=-700),
    "CODO_BAD": pose(SQC, hx=300, hy=-600),
    "ESPALDA_BAD": pose(SQC, b=-10, hd=-4, hx=150, hy=-700),
    "RANGO_BAD": pose(SQC, hx=170, hy=-560),
}

# D0224 curl de muneca de pie: agarre prono, las munecas suben la barra.
SWC = pose(STAND, g=1, ed=1)
SWC_P = {
    "ABAJO": pose(SWC, hx=50, hy=-420, wr=0, wr2=0),
    "MEDIO": pose(SWC, hx=50, hy=-435, wr=26, wr2=26),
    "ARRIBA": pose(SWC, hx=50, hy=-445, wr=60, wr2=60),
    "CODO_BAD": pose(SWC, ua=30, fa=70, hx=120, hy=-500, wr=52, wr2=52),
    "HOMBRO_BAD": pose(SWC, sh=28, hx=50, hy=-445, wr=60, wr2=60),
    "RANGO_BAD": pose(SWC, hx=50, hy=-435, wr=20, wr2=20),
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
        ("cable-seated-shoulder-internal-rotation", "Cable Seated Shoulder Internal Rotation",
         "GIMNASIO · HOMBROS", ["Deltoides", "Manguito rotador", "Tríceps"], rig(560, 0.78),
         [BENCH, cable_r([470, -520], top=-900, stack=500)],
         IR_P, "AFUERA",
         ("Rotación interna de hombro sentado: con el codo pegado al cuerpo y el antebrazo a 90°, "
          "girás el brazo hacia adentro llevando la manija al centro del pecho. El codo no se despega.")),
        ("cable-seated-twist", "Cable Seated Twist",
         "GIMNASIO · CORE", ["Abdominales", "Oblicuos"], rig(560, 0.78),
         [BENCH, cable_r([470, -520], top=-900, stack=500)],
         STW_P, "CENTRO",
         ("Giro sentado con cable: con los brazos extendidos al frente y la espalda recta, girás el "
          "torso de un lado al otro llevando la manija a la cadera. El giro sale del core.")),
        ("cable-shoulder-press", "Cable Shoulder Press",
         "GIMNASIO · HOMBROS", ["Deltoides", "Tríceps", "Espalda alta"], rig(520, 0.72),
         [xover(-300, [-240, -760], top=-900, pin=4)],
         CSP_P, "ABAJO",
         ("Press de hombros con cable: de espaldas a la máquina y con las manijas a la altura del "
          "hombro, empujás hacia arriba hasta estirar los brazos. Bajás lento sin arquear la espalda.")),
        ("cable-shrug", "Cable Shrug",
         "GIMNASIO · ESPALDA", ["Trapecios", "Hombros"], rig(540, 0.8),
         [xover(430, [490, -200], top=-700, pin=5)],
         CSH_P, "ABAJO",
         ("Encogimiento con cable: de pie frente a la máquina y con los brazos rectos, encogés los "
          "hombros hacia las orejas. Apretás un segundo y bajás lento sin doblar los codos.")),
        ("cable-side-bend", "Cable Side Bend",
         "GIMNASIO · CORE", ["Abdominales", "Oblicuos"], rig(540, 0.8),
         [cable_r([430, -200], top=-700, stack=460)],
         SBD_P, "ARRIBA",
         ("Flexión lateral con cable: de pie y con una mano en el cable, la otra en la cadera, "
          "flexionás la cintura hacia el lado del cable. Volvés lento sin rotar el torso.")),
        ("cable-side-bend-crunch-bosu-ball", "Cable Side Bend Crunch (Bosu Ball)",
         "GIMNASIO · CORE", ["Abdominales", "Oblicuos"], rig(560, 0.78),
         [BOSU_PROP, cable_r([430, -120], top=-800, stack=500)],
         SBC_P, "ARRIBA",
         ("Flexión lateral con crunch en bosu: recostado sobre la media esfera y con la manija al "
          "pecho, encogés el torso hacia el costado. La cadera queda apoyada y el cuello relajado.")),
        ("cable-side-crunch", "Cable Side Crunch",
         "GIMNASIO · CORE", ["Abdominales", "Oblicuos"], rig(540, 0.8),
         [cable_r([430, -1150], top=-1350, stack=500)],
         SLC_P, "ARRIBA",
         ("Crunch lateral de pie: de lado a la máquina y con una mano arriba en el cable, bajás el "
          "codo hacia la cadera flexionando la cintura. Volvés lento sin tirar con el brazo.")),
        ("cable-squat-row-with-rope-attachment", "Cable Squat Row (With Rope Attachment)",
         "GIMNASIO · ESPALDA", ["Dorsales", "Bíceps", "Romboides"], rig(560, 0.78),
         [cable_r([470, -520], top=-900, stack=500, att="rope")],
         SQR_P, "ESTIRA",
         ("Remo en sentadilla con soga: en cuclillas frente a la polea, con la espalda recta, tirás "
          "la soga al pecho juntando los omóplatos. Los codos quedan cerca del cuerpo.")),
        ("cable-squatting-curl", "Cable Squatting Curl",
         "GIMNASIO · BRAZOS", ["Bíceps", "Antebrazos"], rig(540, 0.8),
         [cable_r([430, -140], top=-860, stack=500, att="bar")],
         SQC_P, "ABAJO",
         ("Curl en sentadilla: en cuclillas frente a la polea baja, subís la barra hasta el hombro "
          "con los codos fijos al costado. Bajás lento sin enderezar las piernas.")),
        ("cable-standing-back-wrist-curl", "Cable Standing Back Wrist Curl",
         "GIMNASIO · BRAZOS", ["Antebrazos", "Bíceps"], rig(540, 0.8),
         [cable_r([430, -140], top=-860, stack=500, att="bar")],
         SWC_P, "ABAJO",
         ("Curl de muñeca de pie: con agarre prono y los brazos rectos, subís la barra flexionando "
          "las muñecas. Los codos quedan pegados al costado y el movimiento es corto.")),
]:
    print("==", clave)
    check(poses)
    base_dataset(clave, nombre, category, tags, rig_, props, poses, initial, descripcion)

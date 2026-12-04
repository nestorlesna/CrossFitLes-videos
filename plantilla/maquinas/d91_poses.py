# Dataset D24 (poleas, lote D24): remo de pie con barra V, rotacion externa de hombro,
# remo con giro, remo kayak, dos pushdowns de triceps con barra V (uno con arm blaster),
# crunch inverso en el piso, giro de pie, giro de arriba a abajo y tiron con giro.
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


def pose(base, **k): return {**base, **k}


# D0234 remo de pie con barra V: frente a la polea, los codos tiran la barra al abdomen.
ROW = pose(STAND, b=12, hd=8, hip=[-10, -440], ua=96, fa=6, ua2=96, fa2=6)
ROW_P = {
    "LEJOS": pose(ROW),
    "MEDIO": pose(ROW, ua=80, fa=62, ua2=80, fa2=62),
    "CERCA": pose(ROW, ua=64, fa=118, ua2=64, fa2=118),
    "CODO_BAD": pose(ROW, ua=44, fa=132, ua2=44, fa2=132),
    "ESPALDA_BAD": pose(ROW, b=38, hd=30, ua=64, fa=118, ua2=64, fa2=118),
    "IMPULSO_BAD": pose(ROW, b=-16, hd=-10, ua=64, fa=118, ua2=64, fa2=118),
}

# D0235 rotacion externa de hombro de pie: codo pegado, el antebrazo gira hacia afuera (fl sube).
ER = pose(STAND, ua=8, fa=88, fl=1, ua2=20, fa2=40)
ER_P = {
    "ADENTRO": pose(ER, fl=0.24),
    "AFUERA": pose(ER, fl=1),
    "CODO_BAD": pose(ER, ua=34, fa=78, fl=0.5),
    "TRONCO_BAD": pose(ER, b=-12, hd=-8, fl=1),
    "HOMBRO_BAD": pose(ER, sh=26, fl=1),
}

# D0236 remo de pie con barra V y giro: el mismo remo, sumando el giro del torso.
TRW_P = {
    "LEJOS": pose(ROW, cv=0),
    "MEDIO": pose(ROW, ua=80, fa=62, ua2=80, fa2=62, cv=10),
    "CERCA": pose(ROW, ua=64, fa=118, ua2=64, fa2=118, cv=20, b=16, hd=12),
    "CODO_BAD": pose(ROW, ua=44, fa=132, ua2=44, fa2=132, cv=20, b=16),
    "SIN_GIRO_BAD": pose(ROW, ua=64, fa=118, ua2=64, fa2=118),
    "ESPALDA_BAD": pose(ROW, b=38, hd=30, ua=64, fa=118, ua2=64, fa2=118, cv=20),
}

# D2464 remo kayak (Thibaudeau): alterna un brazo alto mientras el otro tira abajo.
KAY = pose(STAND, b=16, hd=10, hip=[-10, -440])
KAY_P = {
    "DER": pose(KAY, ua=64, fa=120, ua2=116, fa2=8),
    "CENTRO": pose(KAY, ua=90, fa=62, ua2=90, fa2=62),
    "IZQ": pose(KAY, ua=116, fa=8, ua2=64, fa2=120),
    "UN_BRAZO_BAD": pose(KAY, ua=64, fa=120, ua2=64, fa2=120),
    "ESPALDA_BAD": pose(KAY, b=40, hd=32, ua=64, fa=120, ua2=116, fa2=8),
    "SIN_GIRO_BAD": pose(KAY, ua=90, fa=62, ua2=90, fa2=62, cv=0),
}

# D0241 pushdown de triceps con barra V: codos fijos, el antebrazo empuja hasta estirar.
PD = pose(STAND, ua=10, fa=82, ua2=10, fa2=82)
PD_P = {
    "ARRIBA": pose(PD),
    "MEDIO": pose(PD, ua=8, fa=42, ua2=8, fa2=42),
    "ABAJO": pose(PD, ua=4, fa=2, ua2=4, fa2=2),
    "CODO_BAD": pose(PD, ua=42, fa=52, ua2=42, fa2=52),
    "CUERPO_BAD": pose(PD, b=34, hd=38),
    "HOMBRO_BAD": pose(PD, ua=4, fa=2, ua2=4, fa2=2, sh=26),
}

# D0242 crunch inverso en el piso: acostado, el cable en los tobillos, las rodillas van al pecho.
# Cabeza a la derecha y pies hacia la polea (izquierda); los brazos quedan extendidos sobre el piso.
RVC = dict(hip=[0, -46], ankle=[-400, -52], ankle2=[-340, -52], ft=-20, ft2=-20,
           b=88, hd=90, g=0, ua=100, fa=4, ua2=100, fa2=4)
RVC_P = {
    "ESTIRA": pose(RVC),
    "MEDIO": pose(RVC, hip=[12, -90], ankle=[-210, -230], ankle2=[-150, -230], ft=-24, ft2=-24, b=98, hd=100),
    "TUCK": pose(RVC, hip=[28, -130], ankle=[-40, -360], ankle2=[20, -360], ft=-30, ft2=-30, b=107, hd=109),
    "CADERA_BAD": pose(RVC, hip=[0, -90], ankle=[-40, -360], ankle2=[20, -360], b=92, hd=94),
    "PIERNA_BAD": pose(RVC, hip=[28, -130], ankle=[-400, -200], ankle2=[-340, -200], b=100, hd=102),
    "CUELLO_BAD": pose(RVC, hip=[28, -130], ankle=[-40, -360], ankle2=[20, -360], ft=-30, ft2=-30, b=107, hd=52),
}

# D0243 giro de pie con cable: brazos extendidos al frente, el torso gira de un lado al otro.
# El giro se lee moviendo el mango y el torso; la vista de arriba ("twist") lo muestra de frente.
TWS = pose(STAND, ua=92, fa=4, ua2=92, fa2=4)
TWS_P = {
    "DER": pose(TWS, b=12, hd=16, ua=98, fa=0, ua2=98, fa2=0),
    "CENTRO": pose(TWS),
    "IZQ": pose(TWS, b=12, hd=16, ua=94, fa=4, ua2=94, fa2=4, al=0.72, fl=0.42, cv=-22),
    "BRAZOS_BAD": pose(TWS, ua=92, fa=90, ua2=92, fa2=90, b=12, hd=16),
    "SIN_GIRO_BAD": pose(TWS),
    "CADERA_BAD": pose(TWS, hip=[-50, -450], b=12, hd=16),
}

# D0862 giro de arriba a abajo: el mango baja en diagonal de un hombro a la cadera opuesta.
TUD = pose(STAND, b=8, hd=6)
TUD_P = {
    "ARRIBA": pose(TUD, ua=150, fa=8, ua2=150, fa2=8, b=4, hd=2),
    "MEDIO": pose(TUD, ua=100, fa=10, ua2=100, fa2=10, b=10, hd=8, cv=12),
    "ABAJO": pose(TUD, ua=40, fa=50, ua2=40, fa2=50, b=22, hd=16, cv=20),
    "BRAZO_BAD": pose(TUD, ua=100, fa=90, ua2=100, fa2=90, b=10, hd=8),
    "SIN_GIRO_BAD": pose(TUD, ua=100, fa=10, ua2=100, fa2=10, b=10, hd=8, cv=0),
    "RANGO_BAD": pose(TUD, ua=110, fa=10, ua2=110, fa2=10, b=8, cv=8),
}

# D0244 tiron con giro inclinado: tronco inclinado, un brazo tira cruzando el cuerpo con giro.
TPU = pose(STAND, b=56, hd=44, hip=[-10, -440], ankle=[70, 0], ankle2=[-60, 0])
TPU_P = {
    "ESTIRA": pose(TPU, ua=112, fa=6, ua2=6, fa2=20),
    "MEDIO": pose(TPU, ua=90, fa=60, ua2=6, fa2=20, cv=10),
    "TIRA": pose(TPU, ua=70, fa=112, ua2=6, fa2=20, cv=20),
    "CODO_BAD": pose(TPU, ua=40, fa=120, ua2=6, fa2=20),
    "ESPALDA_BAD": pose(TPU, b=72, hd=58, ua=70, fa=112, ua2=6, fa2=20),
    "SIN_GIRO_BAD": pose(TPU, ua=70, fa=112, ua2=6, fa2=20),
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
        ("cable-standing-row-v-bar", "Cable Standing Row (V-Bar)",
         "GIMNASIO · ESPALDA", ["Dorsales", "Romboides", "Bíceps"], rig(560, 0.78),
         [cable_r([430, -760], top=-960, stack=500, att="bar")],
         ROW_P, "LEJOS",
         ("Remo de pie con barra V: frente a la polea y con la barra agarrada a dos manos, tirás "
          "hacia el abdomen llevando los codos atrás. La espalda queda recta y volvés lento.")),
        ("cable-standing-shoulder-external-rotation", "Cable Standing Shoulder External Rotation",
         "GIMNASIO · HOMBROS", ["Deltoides", "Manguito rotador", "Trapecios"], rig(560, 0.78),
         [cable_r([430, -560], top=-900, stack=500)],
         ER_P, "ADENTRO",
         ("Rotación externa de hombro de pie: con el codo pegado al cuerpo a la altura de la cadera "
          "y el antebrazo a 90°, girás el brazo hacia afuera alejando la mano del centro. El codo no se mueve.")),
        ("cable-standing-twist-row-v-bar", "Cable Standing Twist Row (V-Bar)",
         "GIMNASIO · ESPALDA", ["Dorsales", "Oblicuos", "Romboides"], rig(560, 0.78),
         [cable_r([430, -760], top=-960, stack=500, att="bar")],
         TRW_P, "LEJOS",
         ("Remo de pie con barra V y giro: tirás la barra al abdomen sumando un giro del torso, "
          "como remando de costado. El giro sale del core y los codos van atrás.")),
        ("cable-thibaudeau-kayak-row", "Cable Thibaudeau Kayak Row",
         "GIMNASIO · ESPALDA", ["Dorsales", "Deltoides", "Oblicuos"], rig(560, 0.74),
         [xover(430, [510, -780], top=-980, pin=4)],
         KAY_P, "CENTRO",
         ("Remo kayak: con una manija en cada mano, remás alternando un brazo alto y el otro bajo, "
          "con giro del torso. El movimiento imita el remo de un kayak, de forma continua.")),
        ("cable-triceps-pushdown-v-bar", "Cable Triceps Pushdown (V-Bar)",
         "GIMNASIO · BRAZOS", ["Tríceps", "Hombros"], rig(540, 0.8),
         [cable_r([430, -1160], top=-1360, stack=500, att="bar")],
         PD_P, "ARRIBA",
         ("Pushdown de tríceps con barra V: de pie frente a la polea alta, con los codos fijos al "
          "costado, estirás los brazos hacia abajo. Apretás el tríceps y volvés lento.")),
        ("cable-triceps-pushdown-v-bar-with-arm-blaster", "Cable Triceps Pushdown (V-Bar) (With Arm Blaster)",
         "GIMNASIO · BRAZOS", ["Tríceps", "Hombros"], rig(540, 0.8),
         [cable_r([430, -1160], top=-1360, stack=500, att="bar")],
         PD_P, "ARRIBA",
         ("Pushdown de tríceps con barra V y arm blaster: el arm blaster mantiene los codos pegados "
          "al costado para aislar el tríceps. Estirás los brazos hacia abajo y volvés lento.")),
        ("cable-tuck-reverse-crunch", "Cable Tuck Reverse Crunch",
         "GIMNASIO · CORE", ["Abdominales", "Oblicuos", "Flexores"], rig(560, 0.72),
         [cable_r([-430, -70], top=-360, stack=-480, att="strap", to="ankle")],
         RVC_P, "ESTIRA",
         ("Crunch inverso con cable: acostado con la correa en los tobillos, llevás las rodillas al "
          "pecho despegando la cadera del piso. El abdomen hace el trabajo y bajás lento.")),
        ("cable-twist", "Cable Twist",
         "GIMNASIO · CORE", ["Abdominales", "Oblicuos"], rig(560, 0.78),
         [cable_r([430, -760], top=-960, stack=500)],
         TWS_P, "CENTRO",
         ("Giro de pie con cable: con los brazos extendidos al frente y la manija a dos manos, girás "
          "el torso de un lado al otro. La cadera y los pies quedan quietos.")),
         ("cable-twist-up-down", "Cable Twist (Up-down)",
          "GIMNASIO · CORE", ["Abdominales", "Oblicuos"], rig(560, 0.78),
          [cable_r([430, -1160], top=-1360, stack=500)],
         TUD_P, "ARRIBA",
         ("Giro de arriba a abajo: con el mango arriba de un hombro, lo bajás en diagonal hacia la "
          "cadera opuesta girando el torso. Es un hachazo controlado, sin doblar los codos.")),
        ("cable-twisting-pull", "Cable Twisting Pull",
         "GIMNASIO · ESPALDA", ["Dorsales", "Oblicuos", "Romboides"], rig(560, 0.78),
         [cable_r([430, -620], top=-820, stack=500)],
         TPU_P, "ESTIRA",
         ("Tirón con giro inclinado: con el tronco inclinado hacia adelante y una mano en el cable, "
          "tirás cruzando el cuerpo mientras girás el torso. La espalda queda recta.")),
]:
    print("==", clave)
    check(poses)
    base_dataset(clave, nombre, category, tags, rig_, props, poses, initial, descripcion)

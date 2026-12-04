# Dataset D23 (poleas, lote D23): elevacion de talones de pie y a una pierna, dos crunches de pie,
# extension de cadera con tobillera, curl de pie, elevacion diagonal, dos extensiones de triceps a
# una mano y remo posterior con soga.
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


# D1375 elevacion de talones de pie: manos en la manija, los talones suben.
CALF = pose(STAND, g=1, ed=1, hx=150, hy=-655)
CALF_P = {
    "ABAJO": pose(CALF),
    "ARRIBA": pose(CALF, hip=[-10, -498], ankle=[70, -40], ankle2=[-60, -40], ft=34, ft2=44),
    "RODILLA_BAD": pose(CALF, hip=[-10, -420], ankle=[70, -40], ankle2=[-60, -40], ft=34, ft2=44),
    "RANGO_BAD": pose(CALF, hip=[-10, -470], ankle=[70, -16], ankle2=[-60, -16], ft=14, ft2=22),
    "CUERPO_BAD": pose(CALF, hip=[-10, -498], ankle=[70, -40], ankle2=[-60, -40], ft=34, ft2=44, b=-16, hd=-10),
}

# D0226 crunch de pie: de espaldas a la maquina, manos detras de la cabeza, el torso se flexiona.
SCR = pose(STAND, ua=150, fa=120, ua2=150, fa2=120)
SCR_P = {
    "ARRIBA": pose(SCR),
    "MEDIO": pose(SCR, b=30, hd=28),
    "ABAJO": pose(SCR, b=58, hd=54),
    "BRAZO_BAD": pose(SCR, ua=100, fa=10, b=24, hd=22),
    "CUELLO_BAD": pose(SCR, b=58, hd=110),
    "CADERA_BAD": pose(SCR, hip=[-90, -450], b=30, hd=28),
}

# D0228 extension de cadera de pie: tobillera en el tobillo, la pierna va hacia atras.
HIPX = dict(hip=[-10, -450], ankle=[0, 0], ankle2=[40, 0], ft=0, ft2=10, b=6, hd=4, g=0, ua=18, fa=55, ua2=18, fa2=55)
HX_P = {
    "ABAJO": pose(HIPX),
    "MEDIO": pose(HIPX, ankle=[-120, -70], ft=25),
    "ARRIBA": pose(HIPX, ankle=[-230, -120], ft=40),
    "ESPALDA_BAD": pose(HIPX, ankle=[-230, -120], ft=40, b=-16, hd=-10),
    "IMPULSO_BAD": pose(HIPX, ankle=[-280, -190], ft=50, b=12, hd=8),
    "RANGO_BAD": pose(HIPX, ankle=[-140, -60], ft=25),
}

# D0229 curl de biceps de pie: agarre supino, los codos fijos al costado.
CURL = pose(STAND)
CURL_P = {
    "ABAJO": pose(CURL, ua=4, fa=10),
    "MEDIO": pose(CURL, ua=5, fa=62),
    "ARRIBA": pose(CURL, ua=6, fa=118),
    "CODO_BAD": pose(CURL, ua=34, fa=96),
    "SWING_BAD": pose(CURL, ua=22, fa=104, b=-18, hd=-10, rx=-14),
    "HOMBRO_BAD": pose(CURL, ua=6, fa=118, sh=30),
}

# D0230 elevacion diagonal de pie: el mango sube de la cintura al hombro opuesto.
LIFT = pose(STAND)
LIFT_P = {
    "ABAJO": pose(LIFT, ua=40, fa=10, ua2=40, fa2=10, b=10, hd=6),
    "MEDIO": pose(LIFT, ua=100, fa=10, ua2=100, fa2=10, b=6, hd=4, cv=12),
    "ARRIBA": pose(LIFT, ua=150, fa=10, ua2=150, fa2=10, b=2, hd=0, cv=22),
    "BRAZO_BAD": pose(LIFT, ua=100, fa=90, ua2=100, fa2=90, b=6, hd=4),
    "TORSO_BAD": pose(LIFT, ua=100, fa=10, ua2=100, fa2=10, b=24, hd=18, cv=0),
    "RANGO_BAD": pose(LIFT, ua=110, fa=10, ua2=110, fa2=10, cv=10),
}

# D0231 extension de triceps a una mano de frente: brazo arriba, el antebrazo se estira.
TRX = pose(STAND, ua=166, fa=8, ua2=6, fa2=8)
TRX_P = {
    "ESTIRA": pose(TRX),
    "MEDIO": pose(TRX, fa=62),
    "FLEX": pose(TRX, fa=118),
    "CODO_BAD": pose(TRX, ua=122, fa=62),
    "HOMBRO_BAD": pose(TRX, fa=8, sh=26),
    "CUERPO_BAD": pose(TRX, b=-16, hd=-8),
}

# D1376 elevacion de talon a una pierna: una mano en la maquina, la otra pierna levantada.
OCALF = pose(STAND, ankle2=[-150, -120], ft2=20, g=1, g2=0, ed=1, hx=150, hy=-655, ua2=6, fa2=8)
OCALF_P = {
    "ABAJO": pose(OCALF),
    "ARRIBA": pose(OCALF, hip=[-10, -495], ankle=[70, -38], ft=36, ankle2=[-150, -150], ft2=28),
    "RODILLA_BAD": pose(OCALF, hip=[-10, -420], ankle=[70, -38], ft=36, ankle2=[-150, -150], ft2=28),
    "RANGO_BAD": pose(OCALF, hip=[-10, -470], ankle=[70, -14], ft=14, ankle2=[-150, -140], ft2=22),
    "CUERPO_BAD": pose(OCALF, hip=[-10, -495], ankle=[70, -38], ft=36, ankle2=[-150, -150], ft2=28, b=-14, hd=-8),
}

# D0233 remo posterior con soga: de pie, la soga al pecho y los codos abren.
RDR = pose(STAND, b=14, hd=12)
RDR_P = {
    "LEJOS": pose(RDR, ua=98, fa=8, ua2=98, fa2=8),
    "MEDIO": pose(RDR, ua=84, fa=66, ua2=84, fa2=66),
    "CERCA": pose(RDR, ua=78, fa=116, ua2=78, fa2=116),
    "CODO_BAD": pose(RDR, ua=44, fa=138, ua2=44, fa2=138),
    "ESPALDA_BAD": pose(RDR, b=-14, hd=-10, ua=78, fa=116, ua2=78, fa2=116),
    "HOMBRO_BAD": pose(RDR, ua=78, fa=116, ua2=78, fa2=116, sh=30),
}

# D1727 extension de triceps a una mano con agarre invertido: de espaldas a la maquina.
TRXB = pose(STAND, ua=166, fa=8, ua2=6, fa2=8)
TRXB_P = {
    "ESTIRA": pose(TRXB),
    "MEDIO": pose(TRXB, fa=62),
    "FLEX": pose(TRXB, fa=118),
    "CODO_BAD": pose(TRXB, ua=122, fa=62),
    "HOMBRO_BAD": pose(TRXB, fa=8, sh=26),
    "CUERPO_BAD": pose(TRXB, b=-16, hd=-8),
}


def cable_r(pulley, top=-1150, att="handle", stack=620, **k):
    d = {"type": "cable", "x": stack, "top": top, "pulley": pulley, "track": pulley[0], "att": att, "pin": 5}
    d.update(k)
    return d


for clave, nombre, category, tags, rig_, props, poses, initial, descripcion in [
        ("cable-standing-calf-raise", "Cable Standing Calf Raise",
         "GIMNASIO · PANTORRILLAS", ["Gemelos", "Pantorrillas", "Isquiotibiales"], rig(550, 0.79),
         [cable_r([430, -650], top=-900, stack=500)],
         CALF_P, "ABAJO",
         ("Elevación de talones de pie con cable: frente a la máquina y con las manos en la manija, "
          "subís los talones lo más alto posible, apretás el gemelo y bajás lento. Las rodillas quedan estiradas.")),
        ("cable-standing-crunch", "Cable Standing Crunch",
         "GIMNASIO · CORE", ["Abdominales", "Oblicuos"], rig(560, 0.78),
         [cable_r([-430, -1160], top=-1360, stack=-480)],
         SCR_P, "ARRIBA",
         ("Crunch de pie con cable: de espaldas a la máquina y con la manija detrás de la cabeza, "
          "flexionás el torso hacia las rodillas llevando los codos hacia los muslos. La cadera queda quieta.")),
        ("cable-standing-crunch-with-rope-attachment", "Cable Standing Crunch (With Rope Attachment)",
         "GIMNASIO · CORE", ["Abdominales", "Oblicuos"], rig(560, 0.78),
         [cable_r([-430, -1100], top=-1300, stack=-480, att="rope")],
         SCR_P, "ARRIBA",
         ("Crunch de pie con soga: de espaldas a la máquina y con la soga detrás de la cabeza, "
          "flexionás el torso hacia adelante llevando los codos hacia las rodillas. Volvés lento.")),
        ("cable-standing-hip-extension", "Cable Standing Hip Extension",
         "GIMNASIO · PIERNAS", ["Glúteos", "Isquiotibiales"], rig(560, 0.78),
         [cable_r([-430, -120], top=-820, stack=-480, att="strap", to="ankle")],
         HX_P, "ABAJO",
         ("Extensión de cadera de pie con cable: con la tobillera en el tobillo y de espaldas a la "
          "polea baja, llevás la pierna hacia atrás apretando el glúteo. La espalda queda recta.")),
        ("cable-standing-inner-curl", "Cable Standing Inner Curl",
         "GIMNASIO · BRAZOS", ["Bíceps", "Antebrazos"], rig(540, 0.8),
         [cable_r([430, -120], top=-860, stack=500, att="bar")],
         CURL_P, "ABAJO",
         ("Curl de bíceps de pie con cable: frente a la polea baja y con agarre supino, subís la "
          "barra hacia los hombros con los codos fijos al costado. Bajás lento.")),
        ("cable-standing-lift", "Cable Standing Lift",
         "GIMNASIO · CORE", ["Abdominales", "Oblicuos", "Lumbares"], rig(540, 0.8),
         [cable_r([430, -1100], top=-1300, stack=500)],
         LIFT_P, "ABAJO",
         ("Elevación diagonal con cable: con el mango a la altura de la cintura, lo subís en diagonal "
          "hacia el hombro opuesto rotando el torso. Los brazos quedan extendidos.")),
        ("cable-standing-one-arm-triceps-extension", "Cable Standing One Arm Triceps Extension",
         "GIMNASIO · BRAZOS", ["Tríceps", "Hombros"], rig(540, 0.8),
         [cable_r([430, -1160], top=-1360, stack=500)],
         TRX_P, "ESTIRA",
         ("Extensión de tríceps a una mano con cable: de pie frente a la máquina, con el brazo arriba "
          "y el codo cerca de la cabeza, estirás el antebrazo. El codo no se mueve.")),
        ("cable-standing-one-leg-calf-raise", "Cable Standing One Leg Calf Raise",
         "GIMNASIO · PANTORRILLAS", ["Gemelos", "Tobillos"], rig(550, 0.79),
         [cable_r([430, -650], top=-900, stack=500)],
         OCALF_P, "ABAJO",
         ("Elevación de talón a una pierna con cable: apoyado en la máquina y sobre una pierna, subís "
          "el talón lo más alto posible. La otra pierna queda levantada.")),
        ("cable-standing-rear-delt-row-with-rope", "Cable Standing Rear Delt Row (With Rope)",
         "GIMNASIO · HOMBROS", ["Deltoides", "Trapecios", "Romboides"], rig(560, 0.78),
         [cable_r([430, -820], top=-1020, stack=500, att="rope")],
         RDR_P, "LEJOS",
         ("Remo posterior con soga: de pie frente a la máquina y con la soga al pecho, tirás abriendo "
          "los codos y juntando los omóplatos. Volvés lento.")),
        ("cable-standing-reverse-grip-one-arm-overhead-tricep-extension",
         "Cable Standing Reverse Grip One Arm Overhead Tricep Extension",
         "GIMNASIO · BRAZOS", ["Tríceps", "Hombros"], rig(560, 0.78),
         [cable_r([-430, -1160], top=-1360, stack=-480)],
         TRXB_P, "ESTIRA",
         ("Extensión de tríceps a una mano con agarre invertido: de espaldas a la máquina y con el "
          "brazo arriba, bajás el mango detrás de la cabeza flexionando el codo. Estirás lento.")),
]:
    print("==", clave)
    check(poses)
    base_dataset(clave, nombre, category, tags, rig_, props, poses, initial, descripcion)

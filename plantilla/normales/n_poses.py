# Poses, props y encuadre de los 37 ejercicios normales agregados el 2026-12-22 (GENERAR_VIDEOS.md §4 bis).
#   python plantilla/normales/n_poses.py [slug…]   → escribe ejercicios/<slug>.json (sin tocar las escenas que ya tenga)
import csv, json, os, sys
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(R, "plantilla", "maquinas"))
from common import fk
sys.stdout.reconfigure(encoding="utf-8")
def ficha(s): return json.load(open(os.path.join(R, "ejercicios", s + ".json"), encoding="utf-8"))
def de(s, *n): p = ficha(s)["poses"]; return {k: dict(p[k]) for k in (n or p)}
def m(p, **k): return {**p, **k}

ST = dict(s=0, t=0, b=0, hd=0, g=0, ua=4, fa=6)
P = {}   # slug → (rig, props, poses, miniatura, extra)
RIG = lambda x, y, s: {"x": x, "y": y, "scale": s}

# ── Barra ───────────────────────────────────────────────────────────────────
sn, cj = ficha("snatch")["poses"], ficha("barbell-clean-and-jerk")["poses"]
hh = ficha("barbell-high-hang-squat-clean")["poses"]
barra = [{"type": "barbell", "r": 74}]
OLY = {k: sn[k] for k in ("HIP", "EXT", "PULL", "RECEIVE", "LOCK", "ELBOW_BAD")}
P["barbell-hang-squat-snatch"] = (RIG(450, 1509, .74), barra,
    {"STAND_BAR": hh["STAND_BAR"], "HANG": sn["KNEE"], **OLY, "ROUND_BAD": m(sn["KNEE"], b=60, hd=66, cv=36)},
    {"pose": "RECEIVE", "grip": 0, "zoom": 1.12, "dy": 170}, {})
P["barbell-high-hang-squat-snatch"] = (RIG(450, 1509, .74), barra,
    {"STAND_BAR": hh["STAND_BAR"], "HANG_H": hh["HANG_H"], "DIP": hh["DIP"], **{k: v for k, v in OLY.items() if k != "HIP"}},
    {"pose": "RECEIVE", "grip": 0, "zoom": 1.12, "dy": 170}, {})
P["barbell-split-jerk"] = (RIG(450, 1509, .7), [{"type": "barbell", "torso": [64, 36], "r": 74, "blend": True}],
    {k: cj[k] for k in ("RACK", "DIP", "DRIVE", "SPLIT", "OH_ST")} | {
     "FRONT_IN": m(cj["SPLIT"], hip=[-60, -448], ankle=[20, 0], ankle2=[-190, -30]),
     "DIP_BAD": m(cj["DIP"], b=22, hd=16, t=-44, s=20)},
    {"pose": "SPLIT", "grip": 0, "zoom": 1.05, "dy": 170}, {})
bb = ficha("burpee-over-the-bar")["poses"]
P["barbell-lateral-hop"] = (RIG(610, 1511, .72), [{"type": "floorbar", "x0": -780, "x1": 230, "r": 100}],
    {k: bb[k] for k in ("STAND", "STAND_B", "LOAD", "LOAD_B", "HOP", "HOP_B", "LAND", "LAND_B")} | {
     "STIFF_BAD": m(bb["LAND"], hip=[0, -466], s=2, t=-3, b=4, hd=2)},
    {"pose": "HOP", "grip": 0, "zoom": 1.1, "dy": 170}, {})

# ── Banda ───────────────────────────────────────────────────────────────────
P["band-single-arm-diagonal-raise"] = (RIG(480, 1500, .78), [{"type": "band", "anchor": [10, 26], "hand": "near", "ring": False}],
    {"STAND": m(ST, ua2=-4), "LOW": m(ST, ua=20, fa=22, ul=.8, ua2=-4, hd=6), "MID": m(ST, ua=92, fa=4, al=.8, ua2=-4),
     "HIGH": m(ST, ua=158, fa=4, hd=-6, ua2=-4), "ARCH_BAD": m(ST, b=-14, cv=-20, hd=-10, ua=160, fa=4, ua2=-4),
     "ELBOW_BAD": m(ST, ua=120, fa=60, ua2=-4)},
    {"pose": "HIGH", "grip": 0, "zoom": 1.1, "dy": 170}, {})
n9 = ficha("90-90-hip-rotation")["poses"]
P["banded-90-90-hip-internal-rotation"] = (RIG(500, 1504, .84),
    [{"type": "band", "anchor": [560, -60], "post": [580, 900], "hand": "knee"}],
    {"SIT": n9["NINETY_TALL"], "OPEN": m(n9["NINETY_TALL"], lr=52), "IN": m(n9["NINETY_TALL"], lr=84),
     "LEAN_BAD": m(n9["NINETY_TALL"], b=-26, hd=-16, hx=-300)},
    {"pose": "OPEN", "grip": 1, "zoom": 1.05, "dy": 120}, {"nombreEnVoz": "Banded ninety ninety hip internal rotation"})

# ── Disco ───────────────────────────────────────────────────────────────────
SQ = dict(hip=[-135, -230], ankle=[0, 0], b=26, hd=10, g=0)
P["plate-squat-to-overhead-press"] = (RIG(490, 1506, .76), [{"type": "plate", "hand": "near", "r": 78, "off": [14, -8]}],
    {"STAND": m(ST, ua=24, fa=122), "SQUAT": m(SQ, ua=8, fa=118), "PRESS": m(SQ, ua=172, fa=4, b=20),
     "MID": m(SQ, ua=92, fa=76, b=23), "FWD_BAD": m(SQ, ua=112, fa=4, b=38, hd=24)},
    {"pose": "PRESS", "grip": 0, "zoom": 1.12, "dy": 170}, {})
P["plate-front-hold"] = (RIG(440, 1500, .88), [{"type": "plate", "hand": "near", "r": 92, "off": [24, 0]}],
    {"DOWN": m(ST, ua=16, fa=4), "HOLD": m(ST, ua=90, fa=0), "HOLD2": m(ST, ua=88.5, fa=0, b=.6),
     "LEAN_BAD": m(ST, ua=84, fa=0, b=-15, hd=-6, cv=-18), "DROP_BAD": m(ST, ua=62, fa=0)},
    {"pose": "HOLD", "grip": 0, "zoom": 1.15, "dy": 200}, {})
P["plate-ground-to-overhead"] = (RIG(450, 1509, .74), [{"type": "plate", "hand": "near", "r": 88, "off": [10, 10]}],
    {"FLOOR": dict(hip=[-150, -285], ankle=[0, 0], b=70, hd=54, g=1, ed=1, hx=120, hy=-64),
     "KNEE": dict(s=5, t=-50, b=48, hd=36, g=0, ua=6, fa=8), "CHEST": m(ST, ua=16, fa=128),
     "OH": m(ST, ua=178, fa=0, hd=4), "ROUND_BAD": dict(hip=[-120, -350], ankle=[0, 0], b=92, hd=92, cv=42, g=1, ed=1, hx=120, hy=-64)},
    {"pose": "OH", "grip": 0, "zoom": 1.08, "dy": 150}, {})
P["burpee-to-plate"] = (RIG(545, 1511, .575), [{"type": "plate", "flat": True, "x": 330, "r": 120, "h": 44}],
    {**{k: {a: b for a, b in bb[k].items() if a != "pz"} for k in ("STAND", "DOWN", "PLANK", "CHEST", "LOAD")},
     "HOP": dict(hip=[170, -640], s=44, t=-62, ft=20, ft2=20, b=14, hd=6, ua=120, fa=10),
     "LAND": dict(hip=[290, -420], ankle=[320, -44], b=28, hd=18, ua=60, fa=20),
     "TOP": dict(hip=[320, -514], s=0, t=0, b=0, hd=0, ua=6, fa=6),
     "BENT_BAD": dict(hip=[270, -390], ankle=[320, -44], b=40, hd=30, ua=20, fa=20)},
    {"pose": "HOP", "grip": 0, "zoom": 1.05, "dy": 150}, {})
hk = ficha("half-kneeling-thoracic-rotation")["poses"]["HALF_L"]
HK = {**{k: v for k, v in hk.items() if k not in ("ua", "fa", "ua2", "fa2", "g2")}, "g": 0}
P["half-kneeling-plate-thoracic-rotation"] = (RIG(480, 1504, .84), [{"type": "plate", "hand": "near", "r": 70, "off": [12, -6]}],
    {"CENTER": m(HK, ua=34, fa=62), "TURN": m(HK, ua=34, fa=62, al=.5, hd=-8), "HIP_BAD": m(HK, hip=[60, -212], t2=22, b=16, hd=8, ua=34, fa=62, al=.6)},
    {"pose": "CENTER", "grip": 0, "zoom": 1.12, "dy": 180}, {})
wl = ficha("weighted-lunge")["poses"]
LG = m(wl["LUNGE_F"], b=4)
P["reverse-lunge-with-plate-reach"] = (RIG(500, 1500, .78), [{"type": "plate", "hand": "near", "r": 72, "off": [12, -8]}],
    {"STAND": m(ST, ua=20, fa=126, ua2=20, fa2=126), "LUNGE": m(LG, ua=20, fa=124, ua2=20, fa2=124),
     "REACH": m(LG, ua=122, fa=6, ua2=120, fa2=6, hd=-4), "ARCH_BAD": m(LG, b=-16, cv=-22, hd=-12, ua=140, fa=6, ua2=138, fa2=6)},
    {"pose": "REACH", "grip": 0, "zoom": 1.12, "dy": 180}, {})

# ── Mancuernas / kettlebell ─────────────────────────────────────────────────
ks = ficha("kettlebell-swing")["poses"]
P["american-dumbbell-swing"] = (RIG(430, 1508, .7), [{"type": "dumbbell", "hand": "near", "side": True, "swing": True, "r": 42}],
    dict(ks), {"pose": "EYE", "grip": 0, "zoom": 1.2, "dy": 180}, {})
bo = ficha("bent-over-dumbbell-lateral-raise")["poses"]
BT = bo["BENT"]
P["bent-over-dumbbell-shoulder-complex"] = (RIG(500, 1500, .76), [{"type": "dumbbell", "hand": "far", "r": 38}, {"type": "dumbbell", "hand": "near", "r": 38}],
    {"STAND": bo["STAND"], "BENT": BT, "OPEN": bo["OPEN"], "FRONT": m(BT, ua=104, fa=0, ua2=102, fa2=0),
     "ELBOWS": m(BT, ua=-74, fa=78, ua2=-74, fa2=78), "KICK": m(BT, ua=-78, fa=0, ua2=-78, fa2=0), "SWING_BAD": bo["SWING_BAD"]},
    {"pose": "FRONT", "grip": 0, "zoom": 1.0, "dy": 170}, {})
bc = ficha("barbell-bicep-curl")["poses"]
P["dumbbell-zottman-curl"] = (RIG(470, 1509, .8), [{"type": "dumbbell", "hand": "far", "r": 40}, {"type": "dumbbell", "hand": "near", "r": 40}],
    {k: bc[k] for k in ("DOWN", "MID", "SWING_BAD", "ELBOW_BAD")} | {"CURL": m(bc["CURL"], fa=150, fa2=150), "TURN": m(bc["CURL"], fa=138, fa2=138)},
    {"pose": "MID", "grip": 0, "zoom": 1.15, "dy": 180}, {})
cr = ficha("calf-raise")["poses"]
P["kettlebell-calf-raise"] = (RIG(500, 1501, .88), [{"type": "kettlebell", "off": [0, 0]}],
    {k: m(v, ua=10, fa=6, ua2=10, fa2=6) for k, v in cr.items()} | {
     "KNEES_BAD": dict(hip=[-50, -440], ankle=[10, -20], ft=14, ft2=14, b=12, hd=8, g=0, ua=6, fa=6)},
    {"pose": "UP", "grip": 0, "zoom": 1.2, "dy": 240}, {})

# ── Saltos, barra fija, flexiones ───────────────────────────────────────────
bj = ficha("burpee-broad-jump")["poses"]
P["broad-jump"] = (RIG(520, 1511, .7), [],
    {k: bj[k] for k in ("STAND", "LOAD", "FLIGHT", "LAND")} | {
     "START": m(bj["STAND"], hip=[-180, -470]), "LOAD_L": m(bj["LOAD"], hip=[-210, -330]), "FLY": m(bj["FLIGHT"], hip=[60, -640]),
     "END": m(bj["STAND"], hip=[300, -470]), "STIFF_BAD": dict(hip=[290, -464], s=-2, t=-6, b=-6, hd=-4, ua=30, fa=10)},
    {"pose": "FLY", "grip": 0, "zoom": 1.15, "dy": 150}, {})
hg = ficha("hanging-toes-to-bar")["poses"]
P["dead-hang"] = (RIG(590, 1504, .66), [{"type": "pullupbar", "bar": [0, -1170], "postX": -430}],
    {"STAND": hg["STAND"], "HANG": hg["HANG"], "HANG2": m(hg["HANG"], hip=[3, -561], s=1.5, t=1.5),
     "RELAX": m(hg["HANG"], hip=[0, -558], hd=6, sh=22), "SWING_BAD": hg["ARCH"], "BENT_BAD": m(hg["HANG"], hip=[0, -640])},
    {"pose": "HANG", "grip": 1, "zoom": 1.0, "dy": 160}, {})
iw = ficha("inchworm")["poses"]
PRIG = RIG(200, 1504, .76)
TOP = ficha("bodyweight-push-up")["poses"]["TOP"]; DOWN = ficha("bodyweight-push-up")["poses"]["DOWN"]
FLOOR = dict(hip=[436, -34], ankle=[-20, -40], ft=118, b=91, hd=76, g=0, ua=-115, fa=163, ua2=-113, fa2=161)
P["inchworm-push-up"] = (RIG(330, 1504, .74), [],
    {"STAND": iw["STAND"], "FOLD": iw["FOLD"], "HANDS": dict(s=6, t=0, rx=0, ry=0, b=136, hd=160, g=1, hx=290, hy=15),
     "PLANK": iw["PLANK"], "DOWN": DOWN, "SAG_BAD": ficha("bodyweight-push-up")["poses"]["SAG_BAD"]},
    {"pose": "FOLD", "grip": 1, "zoom": 1.05, "dy": 120}, {})
P["hand-release-push-up-with-overhead-reach"] = (PRIG, [],
    {"TOP": m(TOP, g2=1, hx2=675, hy2=15), "FLOOR": m(FLOOR, g2=0), "RELEASE": m(FLOOR, fa=192, fa2=190, g2=0),
     "REACH": m(TOP, g2=0, ua2=112, fa2=0, hd=66), "HIP_BAD": m(TOP, hip=[340, -330], ankle=[-20, -40], b=108, hd=90, g2=0, ua2=112, fa2=0)},
    {"pose": "REACH", "grip": 1, "zoom": 1.0, "dy": 60}, {"nombreEnVoz": "Hand release push up with overhead reach"})
for k in ("TOP", "REACH"): P["hand-release-push-up-with-overhead-reach"][2][k].setdefault("ed2", 1)

# ── Piso ────────────────────────────────────────────────────────────────────
FR = RIG(520, 1504, .84)
P["90-90-hip-switch-with-lift"] = (FR, [],
    {"NINETY": n9["NINETY_TALL"], "MID": n9["KNEES_UP"], "NINETY_B": m(n9["NINETY_TALL"], hd=-6),
     "LIFT": m(n9["NINETY_TALL"], lr=62, s2=48, t2=150, ll2=.95), "LEAN_BAD": m(n9["NINETY_TALL"], b=-30, hd=-20, hx=-320)},
    {"pose": "MID", "grip": 1, "zoom": 1.1, "dy": 120}, {"nombreEnVoz": "Ninety ninety hip switch with lift"})
wb = ficha("weighted-butterfly-sit-up")["poses"]["UP"]
BU = {k: wb[k] for k in ("hip", "s", "t", "s2", "t2", "ft", "ft2")}
P["butterfly-stretch"] = (RIG(440, 1500, .92), [],
    {"SIT": m(BU, b=2, hd=0, g=1, hx=118, hy=-8), "FOLD": m(BU, b=34, hd=36, g=1, hx=126, hy=-8), "FOLD2": m(BU, b=40, hd=42, g=1, hx=126, hy=-8),
     "ROUND_BAD": m(BU, b=40, hd=78, cv=38, g=1, hx=126, hy=-8)},
    {"pose": "FOLD", "grip": 1, "zoom": 1.15, "dy": 120}, {})
ch = ficha("child-s-pose")["poses"]
P["childs-pose-with-side-reach"] = (RIG(520, 1504, .82), [],
    {"HEELS": ch["SIT_HEELS"], "CHILD": ch["CHILD"], "SIDE": m(ch["CHILD"], hip=[-200, -108], hx=360, b=84), "SIDE2": m(ch["CHILD"], hx=378),
     "HIP_BAD": m(ch["CHILD"], hip=[-150, -190], t=-26, t2=-26, b=94)},
    {"pose": "CHILD", "grip": 1, "zoom": 1.15, "dy": 140}, {"nombreEnVoz": "Child's pose with side reach"})
cp = ficha("cobra-pose")["poses"]
PR = {k: v for k, v in cp["PRONE"].items() if k not in ("g", "hx", "hy", "ed")}
P["prone-shoulder-stretch"] = (FR, [],
    {"PRONE": m(PR, g=1, hx=200, hy=15, ed=-1, g2=0, ua2=0, fa2=0), "PUSH": m(PR, b=86, hd=66, g=1, hx=196, hy=15, ed=-1, g2=0, ua2=0, fa2=0),
     "ROLL": m(PR, b=80, hd=58, s=60, t=128, ft=140, g=1, hx=190, hy=15, ed=-1, g2=0, ua2=0, fa2=0),
     "ROLL2": m(PR, b=78, hd=56, s=60, t=130, ft=140, g=1, hx=188, hy=15, ed=-1, g2=0, ua2=0, fa2=0)},
    {"pose": "ROLL", "grip": 1, "zoom": 1.1, "dy": 120}, {})
sf = ficha("seated-forward-fold")["poses"]
ONE = dict(s2=-90, t2=-90, ll2=.5)
P["seated-single-leg-forward-fold"] = (RIG(520, 1504, .84), [],
    {"SIT": m(sf["SEATED"], **ONE), "UP": m(sf["ARMS_UP"], **ONE), "HINGE": m(sf["HINGE"], **ONE), "FOLD": m(sf["FOLD"], **ONE), "FOLD2": m(sf["FOLD_IN"], **ONE),
     "ROUND_BAD": m(sf["HINGE"], b=52, hd=88, cv=44, hx=230, hy=-60, **ONE)},
    {"pose": "FOLD", "grip": 1, "zoom": 1.15, "dy": 150}, {})
TW = dict(hip=[-120, 0], ankle=[110, 0], ankle2=[340, 0], ft2=-80)
P["seated-spinal-twist"] = (RIG(480, 1504, .86), [],
    {"SIT": m(TW, ankle=[340, 0], ft=-80, b=0, hd=0, g=1, hx=-190, hy=15, ed=-1), "CROSS": m(TW, b=0, hd=0, g=1, hx=60, hy=-150),
     "TWIST": m(TW, b=2, hd=0, g=1, hx=-240, hy=15, ed=-1, g2=1, hx2=70, hy2=-160, ed2=1), "TWIST2": m(TW, b=0, hd=-2, g=1, hx=-240, hy=15, ed=-1, g2=1, hx2=70, hy2=-160, ed2=1),
     "SLUMP_BAD": m(TW, b=-24, hd=10, cv=34, g=1, hx=-300, hy=15, ed=-1, g2=1, hx2=50, hy2=-150, ed2=1)},
    {"pose": "TWIST", "grip": 1, "zoom": 1.15, "dy": 120}, {})
qd = ficha("quadruped-thoracic-rotation")["poses"]["QUAD"]
QF = dict(hip=[0, -231], s=90, t=0, s2=90, t2=0, ft=172, ft2=172)
P["thread-the-needle"] = (RIG(430, 1502, .84), [],
    {"QUAD": qd, "PASS": m(QF, b=108, hd=120, g=0, ua=-52, fa=-30, g2=1, hx2=430, hy2=15, ed2=1),
     "THREAD": m(QF, b=139, hd=112, g=0, ua=-88, fa=0, g2=1, hx2=440, hy2=15, ed2=1), "THREAD2": m(QF, b=140, hd=113, g=0, ua=-90, fa=0, g2=1, hx2=446, hy2=15, ed2=1),
     "OPEN": ficha("quadruped-thoracic-rotation")["poses"]["OPEN"], "HIP_BAD": m(QF, hip=[-70, -200], t=-16, t2=-16, b=128, hd=110, g=0, ua=-80, fa=0, g2=1, hx2=380, hy2=15, ed2=1)},
    {"pose": "THREAD", "grip": 0, "zoom": 1.15, "dy": 160}, {})

# ── De pie, sin implemento ──────────────────────────────────────────────────
SR = RIG(420, 1500, .88)
P["cross-body-shoulder-stretch"] = (SR, [],
    {"STAND": ST, "ARM": m(ST, ua=90, fa=0, ua2=4, fa2=6), "HUG": m(ST, ua=88, fa=0, ul=.5, fl=.3, g2=1, hx2=92, hy2=-742, ed2=1),
     "HUG2": m(ST, ua=88, fa=0, ul=.44, fl=.26, g2=1, hx2=80, hy2=-746, ed2=1), "SHRUG_BAD": m(ST, ua=104, fa=0, ul=.5, fl=.3, sh=34, g2=1, hx2=90, hy2=-790, ed2=1)},
    {"pose": "HUG", "grip": 0, "zoom": 1.25, "dy": 220}, {})
for k in ("STAND", "ARM"): P["cross-body-shoulder-stretch"][2][k] = m(P["cross-body-shoulder-stretch"][2][k], g2=0)
# brazos en cruz vistos de perfil: el antebrazo gira en el plano del cuerpo, así que solo se lo ve subir y bajar (al 1 arriba, -1 abajo)
EC = lambda a: m(ST, ua=90, ul=.02, fa=90, al=a)
P["elbow-circles"] = (SR, [], {"STAND": ST, "T": EC(.15), "C0": EC(1), "C2": EC(-1),
     "DROP_BAD": m(ST, ua=30, ul=.4, fa=90, fa2=90)}, {"pose": "C0", "grip": 0, "zoom": 1.25, "dy": 220}, {})
AK = lambda dx, dy, ft: dict(hip=[0, -470], ankle=[-14 + dx, -46 + dy], ankle2=[0, 0], ft=ft, ft2=0, b=0, hd=4, g=1, hb=1, hx=40, hy=262, ed=-1)
P["standing-ankle-circles"] = (RIG(430, 1500, .92), [], {"STAND": m(ST, ankle2=None), "TIP": AK(0, 0, 36), "A0": AK(26, 6, 30), "A1": AK(2, -26, 44), "A2": AK(-26, -4, 42), "A3": AK(0, 16, 28),
     "KNEE_BAD": dict(hip=[0, -470], ankle=[60, -90], ankle2=[0, 0], ft=46, ft2=0, b=4, hd=4, g=1, hb=1, hx=40, hy=262, ed=-1)}, {"pose": "A1", "grip": 1, "zoom": 1.2, "dy": 230}, {})
del P["standing-ankle-circles"][2]["STAND"]["ankle2"]
CA = dict(ankle=[130, 0], ankle2=[-230, 0], b=14, hd=8, g=1, hx=335, hy=-650, ed=1)
P["standing-calf-stretch"] = (RIG(470, 1500, .84), [{"type": "wall", "x": 356, "h": 900}],
    {"STAND": dict(s=0, t=0, b=4, hd=0, rx=60, ry=0, g=1, hx=335, hy=-650), "STRETCH": m(CA, hip=[-10, -404]), "STRETCH2": m(CA, hip=[16, -396], b=12),
     "HEEL_BAD": m(CA, hip=[30, -420], ankle2=[-200, -44], ft2=34)}, {"pose": "STRETCH", "grip": 1, "zoom": 1.15, "dy": 190}, {})
W = dict(g=1, hb=1, hx=40, hy=262, ed=-1, ankle=[0, 0])
P["standing-hip-circles"] = (SR, [], {"STAND": m(W, hip=[0, -469], b=0, hd=0), "FWD": m(W, hip=[62, -464], b=-13, hd=2), "SIDE": m(W, hip=[0, -460], b=2, hd=0), "BACK": m(W, hip=[-72, -460], b=19, hd=2),
     "SIDE_B": m(W, hip=[0, -458], b=1, hd=0), "KNEE_BAD": m(W, hip=[-60, -400], b=26, hd=22)}, {"pose": "FWD", "grip": 1, "zoom": 1.2, "dy": 220}, {})
KB = dict(ankle=[0, 0], g=1, ed=1)
P["standing-knee-bends"] = (SR, [], {"STAND": m(ST), "HANDS": m(KB, hip=[-60, -440], b=42, hd=22, hx=25, hy=-335), "BEND": m(KB, hip=[-86, -372], b=44, hd=24, hx=40, hy=-290), "UP": m(KB, hip=[-40, -458], b=40, hd=20, hx=30, hy=-365),
     "DEEP_BAD": m(KB, hip=[-150, -190], b=44, hd=26, hx=60, hy=-250)}, {"pose": "BEND", "grip": 1, "zoom": 1.2, "dy": 230}, {})
TT = dict(s=0, t=0, b=0, g=0)
P["standing-torso-twist-with-arm-swing"] = (RIG(420, 1500, .84), [], {"STAND": m(ST, al=1), "LOW": m(TT, hd=0, ua=20, fa=10, al=.8, s2=0, t2=0, ft2=0),
     "SIDE_A": m(TT, hd=-6, ua=128, fa=8, ua2=118, fa2=8, al=.72, s2=14, t2=-8, ft2=34), "SIDE_B": dict(hip=[0, -470], ankle=[16, -40], ankle2=[0, 0], ft=34, ft2=0, b=0, hd=6, g=0, ua=128, fa=8, ua2=118, fa2=8, al=.9),
     "FLAT_BAD": m(TT, hd=-6, ua=120, fa=8, al=.72, b=-12, cv=-16)}, {"pose": "SIDE_B", "grip": 0, "zoom": 1.15, "dy": 200}, {})
WC = lambda x, y: m(ST, g=1, hb=1, hx=x, hy=y, ed=1)
wc = {"STAND": m(ST), "CLASP": WC(150, 62), "W0": WC(168, 62), "W1": WC(150, 40), "W2": WC(132, 62), "W3": WC(150, 84)}
P["wrist-circles"] = (SR, [], wc | {"ELBOW_BAD": WC(236, 10)}, {"pose": "CLASP", "grip": 1, "zoom": 1.25, "dy": 220}, {})
P["wrist-circles-with-neck-tilts"] = (SR, [], {k: v for k, v in wc.items()} | {"FRONT": m(WC(150, 40), hd=34), "BACK": m(WC(150, 84), hd=-24), "MIDF": m(WC(168, 62), hd=6), "MIDB": m(WC(132, 62), hd=0),
     "BACK_BAD": m(WC(150, 62), hd=-52, b=-8, cv=-12)}, {"pose": "FRONT", "grip": 1, "zoom": 1.25, "dy": 220}, {})
we = ficha("wrist-extensor-stretch")["poses"]
P["wrist-flexor-stretch"] = (RIG(420, 1500, .88), [], {"STAND": we["STAND"], "ARM_OUT": we["ARM_OUT"], "FLEX": m(we["FLEX"], wr2=82),
     "PULL": m(we["PUSH"], hx=330, hy=-52, wr=40, wr2=92), "PULL2": m(we["PUSH"], hx=318, hy=-54, wr=40, wr2=102),
     "BENT_BAD": m(we["PUSH"], hx=250, hy=-40, wr=40, ua2=70, fa2=46, wr2=70)}, {"pose": "PULL2", "grip": 1, "zoom": 1.2, "dy": 200}, {"fingers": True})

# ── Correcciones después de mirar las hojas de poses (2026-12-22) ───────────
def fx(slug, **poses):
    for k, d in poses.items():
        q = P[slug][2].setdefault(k, {}); base = d.pop("_", None)
        if base: q = P[slug][2][k] = dict(P[slug][2][base])
        for a, b in d.items():
            if b is None: q.pop(a, None)
            else: q[a] = b
fx("band-single-arm-diagonal-raise", **{k: dict(fa2=6) for k in ("LOW", "MID", "HIGH", "ARCH_BAD", "ELBOW_BAD")})
fx("banded-90-90-hip-internal-rotation", OPEN=dict(ankle=[110, 45]))
fx("90-90-hip-switch-with-lift", LIFT=dict(ankle=[110, 60]))
# la pierna lejana cambia de lado por arriba del piso: 178° escrito como -182° (si no, la transición pasa por abajo)
for k in ("NINETY", "NINETY_B", "LEAN_BAD"): fx("90-90-hip-switch-with-lift", **{k: dict(t2=-182)})
fx("90-90-hip-switch-with-lift", LIFT=dict(t2=-210))
Q = dict(s=None, t=None)   # el pie se apoya con hip + ankle (antes quedaba en el aire)
fx("broad-jump", LOAD_L=dict(hip=[-215, -300], ankle=[-170, 0], **Q), LAND=dict(hip=[250, -300], ankle=[300, 0], **Q))
for k in ("STAND", "LOAD", "FLIGHT"): del P["broad-jump"][2][k]
P["broad-jump"][2]["LAND"] = P["broad-jump"][2].pop("LAND")   # la primera pose es la inicial: START
for k in ("LOAD", "LOAD_B"): fx("barbell-lateral-hop", **{k: dict(hip=[-40, -335], ankle=[0, 0], **Q)})
for k in ("LAND", "LAND_B"): fx("barbell-lateral-hop", **{k: dict(hip=[-25, -352], ankle=[0, 0], **Q)})
PLK = dict(hip=[-290, -190], ankle=[-734, -40], ft=118, ft2=118, b=71, hd=80, s=None, t=None, s2=None, t2=None)
fx("burpee-to-plate", LOAD=dict(hip=[-40, -335], ankle=[0, 0], **Q), DOWN=dict(hip=[-75, -170], ankle=[0, -24], ft=22, ft2=22, **Q), PLANK=PLK)
fx("butterfly-stretch", SIT=dict(lr=62, b=8, hx=190), FOLD=dict(lr=64, hx=228), FOLD2=dict(lr=66, hx=232), ROUND_BAD=dict(lr=60, hx=228))
for k, a in (("HUG", 8), ("HUG2", 5), ("SHRUG_BAD", 14)): fx("cross-body-shoulder-stretch", **{k: dict(g2=0, ua2=a, fa2=142, hx2=None, hy2=None, ed2=None)})
fx("dead-hang", RELAX=dict(hip=[0, -536]))
for k in ("FLOOR", "RELEASE"): fx("hand-release-push-up-with-overhead-reach", **{k: dict(hip=[446, -30])})
fx("kettlebell-calf-raise", HALF_BAD=dict(hip=[16, -489]))
for k, x, y, f in (("TIP", 30, -46, 36), ("A0", 48, -42, 32), ("A1", 30, -64, 44), ("A2", 14, -46, 40), ("A3", 32, -34, 28)): fx("standing-ankle-circles", **{k: dict(ankle=[x, y], ft=f)})
fx("standing-hip-circles", STAND=dict(hip=[-2, -469.4]), SIDE=dict(hip=[-8, -466]), SIDE_B=dict(hip=[-8, -464]))
fx("standing-calf-stretch", STAND=dict(rx=10), STRETCH=dict(hip=[-10, -414]), STRETCH2=dict(hip=[8, -404]))
for k, b in (("THREAD", 135), ("THREAD2", 136)): fx("thread-the-needle", **{k: dict(b=b, hd=94, ua=-83)})
fx("thread-the-needle", HIP_BAD=dict(b=122, hd=94, ua=-76))
for k in ("PRONE", "PUSH", "ROLL", "ROLL2"): fx("prone-shoulder-stretch", **{k: dict(al=.12)})
G0 = dict(g=0, hb=None, hx=None, hy=None, ed=None)
def corre(slug, dx, dy=0): P[slug][0].update(x=P[slug][0]["x"] + dx, y=P[slug][0]["y"] + dy)
corre("half-kneeling-plate-thoracic-rotation", -70); corre("cross-body-shoulder-stretch", -40); corre("plate-front-hold", -72); corre("reverse-lunge-with-plate-reach", -62); corre("prone-shoulder-stretch", 50, -10)
P["broad-jump"][0]["x"] -= 60   # que la caída no quede debajo de los chips
for k, dx in (("LAND", -110), ("END", -110), ("STIFF_BAD", -110), ("FLY", -80)):
    q = P["broad-jump"][2][k]
    for j in ("hip", "ankle"):
        if q.get(j): q[j] = [q[j][0] + dx, q[j][1]]
for sl in ("wrist-circles", "wrist-circles-with-neck-tilts"):
    for k, u, f in (("CLASP", 12, 104), ("W0", 21, 104), ("W1", 12, 118), ("W2", 3, 104), ("W3", 12, 90)): fx(sl, **{k: dict(ua=u, fa=f, **G0)})
    P[sl][3]["grip"] = 0
fx("wrist-circles", ELBOW_BAD=dict(ua=66, fa=36, **G0))
for k, u, f in (("FRONT", 12, 118), ("BACK", 12, 90), ("MIDF", 21, 104), ("MIDB", 3, 104), ("BACK_BAD", 12, 104)): fx("wrist-circles-with-neck-tilts", **{k: dict(ua=u, fa=f, **G0)})
fx("seated-single-leg-forward-fold", FOLD2=dict(b=72, hd=92, hx=362))
fx("seated-spinal-twist", CROSS=dict(g=0, ua=38, fa=50))
for k in ("TWIST", "TWIST2", "SLUMP_BAD"): fx("seated-spinal-twist", **{k: dict(g2=0, ua2=36, fa2=54, hx2=None, hy2=None, ed2=None)})

if __name__ == "__main__":
    filas = {r["clave"]: r for r in csv.DictReader(open(os.path.join(R, "ejercicios", "ejercicios.csv"), encoding="utf-8-sig"), delimiter=";")}
    for slug in sys.argv[1:] or P:
        rig, props, poses, mini, extra = P[slug]
        f = os.path.join(R, "ejercicios", slug + ".json")
        s = json.load(open(f, encoding="utf-8")) if os.path.exists(f) else {"frames": []}
        s.update({"slug": slug, "name": filas[slug]["nombre"], "category": s.get("category", "CROSSFIT"), "tags": s.get("tags", ["Movilidad"]),
                  "descripcion": filas[slug]["descripcion"], "revisado": False, "notas": s.get("notas", ""), "music": True, "musicVolume": 0.18,
                  "rig": rig, "initialPose": next(iter(poses)), "props": props, "poses": poses, "miniatura": mini, **extra})
        json.dump(s, open(f, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
        for k, p in poses.items():
            j = fk(p)
            bajo = max(j["K"][1], j["H"][1], j["W"][1], j["E"][1])
            if j["reach"] > 332: print(f"  {slug} {k}: mano no llega ({j['reach']:.0f})")
            if bajo > 40: print(f"  {slug} {k}: algo bajo el piso ({bajo:.0f})")
    print(len(sys.argv[1:] or P), "fichas")

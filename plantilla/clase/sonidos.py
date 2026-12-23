# Audio de fondo de las clases (todo generado acá, sin pistas de terceros):
#   python plantilla/clase/sonidos.py plan.json assets/audio/fondo.wav
# plan.json lo escribe build-clase.mjs: { total, sfx: [{tipo, t}], vo: [{id, t, dur}], pausas: [{t0, t1}] }.
# Mezcla en un solo wav estéreo 44,1 kHz:
#   · música ambiente tranquila (pad + bajo + campanitas, en loop de 96 s, sintetizada; se guarda en
#     plantilla/clase/sonidos/ambiente.wav y se reutiliza). Baja un poco en las pausas y debajo de la voz.
#   · tick   suave, uno por segundo durante la pausa (el «sonido del descanso»)
#   · pip    los 3 avisos, uno por segundo, cuando faltan 3 s para arrancar
#   · go     tono más largo y agudo en el segundo en que arranca el ejercicio
#   · ding   campana suave cuando termina un ejercicio y empieza la pausa
import io, json, os, sys, wave
import numpy as np

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", line_buffering=True)
SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.join(HERE, "sonidos", "ambiente.wav")
LOOP = 96.0  # s (12 acordes de 8 s)


def nota(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def ambiente(seed=7):
    rng = np.random.default_rng(seed)
    N = int(LOOP * SR)
    out = np.zeros((2, N), np.float32)
    t_all = np.arange(N) / SR

    def add(sig, start, pan=0.0):
        # suma circular (el loop empalma sin costura)
        idx = (np.arange(len(sig)) + int(start * SR)) % N
        l, r = np.sqrt(0.5 * (1 - pan)), np.sqrt(0.5 * (1 + pan))
        np.add.at(out[0], idx, sig * l)
        np.add.at(out[1], idx, sig * r)

    # Re mayor, tranquilo: Dmaj9 – Bm7(add11) – Gmaj9 – Asus2, tres vueltas con voicings que cambian un poco
    acordes = [
        [50, 57, 61, 64, 66], [47, 54, 57, 62, 64], [43, 50, 54, 57, 62], [45, 52, 57, 59, 64],
        [50, 54, 57, 61, 64], [47, 50, 54, 57, 62], [43, 47, 54, 59, 62], [45, 49, 52, 57, 59],
        [50, 57, 61, 66, 69], [47, 54, 59, 62, 66], [43, 50, 57, 59, 66], [45, 52, 56, 59, 64],
    ]
    dur, att, rel = 8.0, 2.8, 3.2
    L = int((dur + rel) * SR)
    tt = np.arange(L) / SR
    env = np.minimum(1, tt / att) * np.clip((dur + rel - tt) / rel, 0, 1)
    env = 0.5 - 0.5 * np.cos(np.pi * env)
    for i, ac in enumerate(acordes):
        t0 = i * dur
        for j, m in enumerate(ac):
            f = nota(m + 12)  # pad una octava arriba
            s = np.zeros(L, np.float32)
            for det in (-0.0018, 0.0, 0.0021):
                ph = rng.uniform(0, 2 * np.pi)
                s += np.sin(2 * np.pi * f * (1 + det) * tt + ph) + 0.18 * np.sin(4 * np.pi * f * (1 + det) * tt + ph)
            add((s * env * 0.05).astype(np.float32), t0, pan=(j / (len(ac) - 1) - 0.5) * 0.8)
        # bajo: la fundamental dos octavas abajo del pad
        fb = nota(ac[0])
        add((np.sin(2 * np.pi * fb * tt) * env * 0.09).astype(np.float32), t0)
    # campanitas pentatónicas (Re, Mi, Fa#, La, Si) esparcidas, con decaimiento largo
    penta = [74, 76, 78, 81, 83, 86, 88]
    t = 1.0
    while t < LOOP:
        f = nota(int(rng.choice(penta)))
        Lb = int(4.0 * SR)
        tb = np.arange(Lb) / SR
        e = np.exp(-tb / 1.1) * np.minimum(1, tb / 0.008)
        s = (np.sin(2 * np.pi * f * tb) + 0.25 * np.sin(2 * np.pi * f * 2.0 * tb) * np.exp(-tb / 0.4)) * e
        add((s * rng.uniform(0.025, 0.045)).astype(np.float32), t, pan=rng.uniform(-0.7, 0.7))
        t += rng.uniform(1.6, 4.2)
    # reverb: convolución circular (FFT) con una cola de ruido que decae ~2,6 s
    Lr = int(2.6 * SR)
    for c in range(2):
        ir = np.zeros(N, np.float32)
        tr = np.arange(Lr) / SR
        ir[:Lr] = rng.standard_normal(Lr) * np.exp(-tr / 0.75) * 0.012
        ir[0] = 1.0
        wet = np.fft.irfft(np.fft.rfft(out[c]) * np.fft.rfft(ir), n=N)
        out[c] = 0.55 * out[c] + 0.45 * wet / max(1e-9, np.max(np.abs(wet))) * np.max(np.abs(out[c]))
    # filtro pasabajos suave (one-pole, en frecuencia) para que no tenga brillo
    fr = np.fft.rfftfreq(N, 1 / SR)
    lp = 1 / np.sqrt(1 + (fr / 3500) ** 2)
    out = np.stack([np.fft.irfft(np.fft.rfft(out[c]) * lp, n=N) for c in range(2)]).astype(np.float32)
    out /= np.max(np.abs(out)) + 1e-9
    return out


def leer(path):
    with wave.open(path, "rb") as w:
        ch, sr, n = w.getnchannels(), w.getframerate(), w.getnframes()
        x = np.frombuffer(w.readframes(n), np.int16).astype(np.float32) / 32768
    x = x.reshape(-1, ch).T
    if sr != SR:
        m = int(x.shape[1] * SR / sr)
        x = np.stack([np.interp(np.linspace(0, x.shape[1] - 1, m), np.arange(x.shape[1]), c) for c in x])
    return x if ch == 2 else np.vstack([x, x])


def escribir(path, x):
    os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x.T, -1, 1) * 32767).astype(np.int16).tobytes())


def sfx(tipo):
    def tono(f, d, tau, amp, att=0.004):
        t = np.arange(int(d * SR)) / SR
        e = np.minimum(1, t / att) * np.exp(-t / tau)
        fade = np.clip((d - t) / 0.01, 0, 1)
        return np.sin(2 * np.pi * f * t) * e * fade * amp
    def mix(*xs):
        out = np.zeros(max(len(x) for x in xs))
        for x in xs:
            out[: len(x)] += x
        return out
    if tipo == "tick":   # tipo reloj de madera, suave
        return mix(tono(1900, 0.09, 0.012, 0.16), tono(950, 0.12, 0.03, 0.10))
    if tipo == "pip":
        return mix(tono(880, 0.18, 1.0, 0.36), tono(1760, 0.18, 0.05, 0.05))
    if tipo == "go":
        return mix(tono(1320, 0.55, 0.45, 0.40), tono(660, 0.55, 0.3, 0.12))
    if tipo == "ding":   # campana
        return mix(tono(784, 1.8, 0.7, 0.26), tono(784 * 2.76, 1.2, 0.25, 0.08), tono(784 * 5.4, 0.6, 0.1, 0.03))
    raise ValueError(tipo)


def main(plan_path, out_path):
    plan = json.load(open(plan_path, encoding="utf-8"))
    total = float(plan["total"])
    N = int(total * SR) + SR
    if not os.path.exists(CACHE):
        print("  · generando la música ambiente (una sola vez)…")
        escribir(CACHE, ambiente())
    loop = leer(CACHE)
    reps = int(np.ceil(N / loop.shape[1]))
    mus = np.tile(loop, reps)[:, :N]
    # volumen de la música: base, más baja en las pausas (los ticks) y debajo de la voz; fundido al principio y al final
    t = np.arange(N) / SR
    g = np.full(N, 0.30, np.float32)
    for p in plan["pausas"]:
        g[(t >= p["t0"]) & (t < p["t1"])] = 0.20
    for v in plan["vo"]:
        g[(t >= v["t"] - 0.2) & (t < v["t"] + v["dur"] + 0.3)] = 0.12
    k = int(0.35 * SR)  # suavizado de los cambios de volumen
    c = np.concatenate([[0.0], np.cumsum(np.pad(g, (k // 2, k - k // 2), mode="edge"), dtype=np.float64)])
    g = ((c[k:] - c[:-k]) / k)[:N].astype(np.float32)  # media móvil (rápida)
    g *= np.clip(t / 2.5, 0, 1) * np.clip((total - t) / 3.5, 0, 1)
    mix = mus * g
    cache = {}
    for s in plan["sfx"]:
        x = cache.setdefault(s["tipo"], sfx(s["tipo"]).astype(np.float32))
        i = int(s["t"] * SR)
        if i < 0 or i >= N:
            continue
        j = min(N, i + len(x))
        mix[:, i:j] += x[: j - i]
    escribir(out_path, mix)
    print(f"  ✓ {out_path}: {total:.1f} s, {len(plan['sfx'])} sonidos")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])

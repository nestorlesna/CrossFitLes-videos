# Voz en off con Chatterbox multilingüe (Resemble AI, MIT) clonando el timbre de Daniela. Local, GPU.
# Corre con el python del venv de plantilla/voz.json ("chatterbox.python"), no con el python del sistema.
#
#   <venv>/python plantilla/chatterbox-tts.py audio_request.json audio_engine_meta.json
#       Mismo pedido y mismo meta que piper-tts.py: { voice, speed, lines: [{id, text, en?}] } → assets/voice/<id>.wav
#       Línea con "en" (nombre en inglés de la portada): acá solo se genera el castellano, en assets/voice/<id>.es.wav;
#       `python plantilla/piper-tts.py --mezclar …` (python del sistema, que tiene Kokoro) arma después <id>.wav.
#   <venv>/python plantilla/chatterbox-tts.py --serve
#       Para los reintentos de plantilla/tomas-voz.py: deja el modelo cargado y lee por stdin una línea JSON por pedido
#       {"text": ..., "path": ...}; contesta "@@ok" (o "@@error <motivo>") en stdout.
#
# Los wav salen a 22050 Hz, mono, 16 bits (lo que esperan build-index, build-largo y Whisper) y sin silencio en los bordes.
# El texto ya llega preparado desde plantilla/voz.mjs (números en palabras, pronunciación). Más de ~220 caracteres se
# genera oración por oración y se une con una pausa corta (Chatterbox se pierde en textos largos).
# No tiene control de velocidad: "speed" (voiceSpeed / voSpeed) se ignora.
import io, json, os, random, re, sys, wave

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", line_buffering=True)
HERE = os.path.dirname(os.path.abspath(__file__))
CFG = json.load(open(os.path.join(HERE, "voz.json"), encoding="utf-8"))["chatterbox"]
abs_ = lambda p: p if os.path.isabs(p) else os.path.join(HERE, p)
RATE, LARGO, PAUSA = 22050, 220, 0.22

import torch, torchaudio  # noqa: E402  (después de configurar stdout: tarda en importar)
from chatterbox.mtl_tts import ChatterboxMultilingualTTS  # noqa: E402

_m = None


def modelo():
    global _m
    if _m is None:
        dev = "cuda" if torch.cuda.is_available() else "cpu"
        if dev == "cpu":
            print("  ⚠ chatterbox: sin GPU, va a ser muy lento", file=sys.stderr)
        _m = ChatterboxMultilingualTTS.from_pretrained(device=dev)
    return _m


def recortar(w, umbral=0.012, margen=0.06):
    # saca el silencio de los bordes (deja `margen` s): Chatterbox suele dejar aire o respiración al final
    a = w.abs()
    idx = (a > umbral).nonzero()
    if not len(idx):
        return w
    m = int(margen * RATE)
    return w[max(0, int(idx[0]) - m): min(len(w), int(idx[-1]) + m)]


def generar(texto):
    m = modelo()
    partes = [texto] if len(texto) <= LARGO else [p for p in re.split(r"(?<=[.!?…;:])\s+", texto) if p.strip()]
    trozos = []
    for i, p in enumerate(partes):
        wav = m.generate(p, language_id="es", audio_prompt_path=abs_(CFG["referencia"]), **CFG.get("opciones", {}))
        w = torchaudio.functional.resample(wav.squeeze(0).cpu(), m.sr, RATE)
        trozos.append(recortar(w))
        if i < len(partes) - 1:
            trozos.append(torch.zeros(int(PAUSA * RATE)))
    return torch.cat(trozos)


def guardar(w, path):
    pcm = (w.clamp(-1, 1) * 32767).round().to(torch.int16).numpy().tobytes()
    with wave.open(path, "wb") as f:
        f.setnchannels(1), f.setsampwidth(2), f.setframerate(RATE)
        f.writeframes(pcm)
    return round(len(w) / RATE, 3)


def lote(req_path, out_path):
    req = json.load(open(req_path, encoding="utf-8"))
    if (req.get("speed") or 1.0) != 1.0 or any(l.get("speed") for l in req["lines"]):
        print("  ⚠ chatterbox no tiene control de velocidad: se ignoran voiceSpeed / voSpeed")
    os.makedirs("assets/voice", exist_ok=True)
    voices, total = [], 0.0
    for line in req["lines"]:
        torch.manual_seed(CFG.get("semilla", 1))  # misma línea + mismo texto = mismo audio
        path = f"assets/voice/{line['id']}.wav"
        es = f"assets/voice/{line['id']}.es.wav" if line.get("en") else path
        dur = guardar(generar(line["text"]), es)
        voices.append({"id": line["id"], "path": path, "duration_s": dur, "words": []})
        total += dur
        print(f"  {line['id']}: {dur:.2f} s")
    meta = {"tts_provider": "chatterbox", "voice_id": req.get("voice", "chatterbox-daniela"), "enVoice": req.get("enVoice"), "bgm": None,
            "voices": voices, "sfx": [], "total_duration_s": round(total, 3)}
    with open(out_path, "w", encoding="utf-8", newline="\n") as f:
        json.dump(meta, f, indent=2, ensure_ascii=False)


def servir():
    modelo()
    torch.manual_seed(random.randrange(1, 2**31))  # los reintentos tienen que salir distintos a la primera toma
    print("@@listo")
    for raw in sys.stdin.buffer:
        try:
            p = json.loads(raw.decode("utf-8"))
            guardar(generar(p["text"]), p["path"])
            print("@@ok")
        except Exception as e:  # noqa: BLE001
            print(f"@@error {e!r}")


if __name__ == "__main__":
    if sys.argv[1:2] == ["--serve"]:
        servir()
    else:
        lote(sys.argv[1], sys.argv[2])

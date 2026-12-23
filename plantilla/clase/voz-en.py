# Nombres de los ejercicios en inglés con Kokoro "Heart" (af_heart, Apache 2.0) — la misma voz que dice el nombre en
# la portada de los shorts. Corre con el python del sistema (tiene kokoro-onnx), desde la carpeta del proyecto:
#   python plantilla/clase/voz-en.py en_request.json
# Pedido: { voice: "kokoro:af_heart", lines: [{id, text}] } → assets/voice/<id>.wav (22050 Hz mono, sin silencio en los bordes).
import importlib.util, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("piper_tts", os.path.join(HERE, "..", "piper-tts.py"))
pt = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pt)

req = json.load(open(sys.argv[1], encoding="utf-8"))
os.makedirs("assets/voice", exist_ok=True)
for line in req["lines"]:
    x = pt.trim(pt.say(req.get("voice") or "kokoro:af_heart", line["text"]))
    # mismo nivel que la voz de Daniela (~0,1 RMS en las partes con voz)
    x = x * (0.1 / pt.rms(x))
    d = pt.escribir_wav(f"assets/voice/{line['id']}.wav", x)
    print(f"  {line['id']}: «{line['text']}» {d:.2f} s")

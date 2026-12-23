#!/usr/bin/env python3
"""Servidor local para subir/programar videos en YouTube Studio (ver SUBIR-A-YOUTUBE-OPENCODE.md).

Uso (desde la raiz):  python plantilla/studio-server.py <slug> [<slug> ...]

Sirve SOLO en 127.0.0.1:8765, para el canal FitLesUY:
  /studio-helpers.js                       (funciones para inyectar en Studio)
  /<slug>.mp4, /<slug>.corto.mp4           (video largo / corto)
  /<slug>.youtube.txt, /<slug>.corto.youtube.txt
  /<slug>.miniatura.png
  /sleep/<ms>                              (espera sin setTimeout en la pagina)

Busca los archivos en salida/, salida/subidos/EnYoutube/, salida/subidos/EnTikTok/
y salida/subidos/EnTikTok/viejos/ (gana el primero que exista).
Cortarlo al terminar la tanda (Ctrl+C o cerrar la tarea en segundo plano).
"""
import os
import shutil
import sys
import time
import urllib.parse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORIGIN = "https://studio.youtube.com"
HELPER = os.path.join(ROOT, "plantilla", "studio-helpers.js")
TYPES = {
    ".mp4": "video/mp4",
    ".corto.mp4": "video/mp4",
    ".youtube.txt": "text/plain; charset=utf-8",
    ".corto.youtube.txt": "text/plain; charset=utf-8",
    ".miniatura.png": "image/png",
}
DIRS = [
    "salida",
    "salida/subidos/EnYoutube",
    "salida/subidos/EnTikTok",
    "salida/subidos/EnTikTok/viejos",
]

slugs = [a for a in sys.argv[1:] if not a.startswith("--")]
FILES = {}
for slug in slugs:
    for ext, mime in TYPES.items():
        for folder in DIRS:
            path = os.path.join(ROOT, folder, slug + ext)
            if os.path.exists(path):
                FILES["/" + slug + ext] = (path, mime)
                break

if not slugs:
    sys.exit("uso: python plantilla/studio-server.py <slug> [<slug> ...]")
if not FILES:
    sys.exit("no hay archivos: revisar los slugs")


class Handler(BaseHTTPRequestHandler):
    def cors(self):
        self.send_header("Access-Control-Allow-Origin", ORIGIN)
        self.send_header("Access-Control-Allow-Private-Network", "true")
        self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "*")

    def origin_ok(self):
        origin = self.headers.get("Origin")
        # page.request.get (Playwright) no manda Origin; fetch desde Studio si.
        return origin is None or origin == ORIGIN

    def do_OPTIONS(self):
        self.send_response(204)
        self.cors()
        self.end_headers()

    def send_file(self, path, mime):
        self.send_response(200)
        self.cors()
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(os.path.getsize(path)))
        self.end_headers()
        with open(path, "rb") as f:
            shutil.copyfileobj(f, self.wfile)

    def do_GET(self):
        if not self.origin_ok():
            self.send_error(403)
            return
        path = urllib.parse.urlparse(self.path).path
        try:
            if path == "/studio-helpers.js":
                self.send_file(HELPER, "text/javascript; charset=utf-8")
                return
            if path.startswith("/sleep/"):
                try:
                    ms = max(0, min(45000, int(path.rsplit("/", 1)[1])))
                except Exception:
                    ms = 0
                time.sleep(ms / 1000.0)
                body = b"ok"
                self.send_response(200)
                self.cors()
                self.send_header("Content-Type", "text/plain")
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)
                return
            item = FILES.get(path)
            if not item:
                self.send_error(404)
                return
            self.send_file(*item)
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            pass

    def log_message(self, *args):
        pass


print("sirviendo:", ", ".join(sorted(FILES)), flush=True)
print("helpers: /studio-helpers.js (y /sleep/<ms>) en http://127.0.0.1:8765", flush=True)
ThreadingHTTPServer(("127.0.0.1", 8765), Handler).serve_forever()

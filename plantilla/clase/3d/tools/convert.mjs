// Convierte los FBX de Mixamo (personaje + animaciones) en un solo GLB liviano.
// Desde plantilla/clase/3d: los FBX van en plantilla/clase/3d/assets/ (no va a git), p. ej.
//   node tools/convert.mjs personaje.glb "Idle.fbx:idle" "Plank.fbx:plank"   (con PUPPETEER_CORE y CHROME_BIN)
// node tools/convert.mjs <salida.glb> archivo1.fbx:nombre1 archivo2.fbx:nombre2 ...   (archivos en assets/)
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const PUP = process.env.PUPPETEER_CORE; const CHROME = process.env.CHROME_BIN;
const puppeteer = require(PUP);
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1")), "..");
const [out, ...pairs] = process.argv.slice(2);
const files = pairs.map((p) => p.split(":")[0]), names = pairs.map((p) => p.split(":")[1]);
const types = { ".html": "text/html", ".js": "text/javascript", ".fbx": "application/octet-stream" };
const srv = http.createServer((q, r) => {
  const f = path.join(root, decodeURIComponent(q.url.split("?")[0]));
  if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "Content-Type": types[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r);
}).listen(0);
const port = srv.address().port;
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 600000 });
const page = await browser.newPage();
page.on("console", (m) => console.log("  [page]", m.text()));
page.on("pageerror", (e) => console.log("  [error]", e.message));
await page.goto(`http://localhost:${port}/tools/convert.html?files=${files.join(",")}&names=${names.join(",")}`);
const res = await page.evaluate(() => window.__result);
fs.writeFileSync(path.join(root, out), Buffer.from(res.b64, "base64"));
console.log(res.info.join("\n")); console.log("✓", out, (fs.statSync(path.join(root, out)).size / 1e6).toFixed(1), "MB");
await browser.close(); srv.close();

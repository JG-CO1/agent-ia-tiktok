/** Images fixes du monde « le ciel est un plafond ». `npx tsx scripts/ciel/images.ts <dossier> <échelle> <a,b,c,d>`
 *  Se sert du moteur video/mer sans le modifier : la palette violette et or est posée au moment de compiler. */
import { build } from "esbuild"; import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module";
const rac = process.cwd(), [sortie, ech, liste] = process.argv.slice(2);
const TEINTES: [string, string][] = [
  ["float caus(vec2 q) { return", "float caus(vec2 q) { return 0.52; return"],
  ["mix(vec3(0.006, 0.050, 0.085), vec3(0.004, 0.030, 0.075), h)", "mix(vec3(0.075, 0.040, 0.120), vec3(0.020, 0.014, 0.070), h)"],
  ["vec3(0.010, 0.135, 0.190) * pow(l, 3.0) + vec3(0.050, 0.42, 0.50) * pow(l, 14.0) + vec3(0.45, 0.95, 1.0) * pow(l, 90.0) * 0.9", "vec3(0.10, 0.06, 0.12) * pow(l, 3.0)"],
  ["mix(vec3(0.016, 0.060, 0.088), vec3(0.010, 0.050, 0.085), clamp(d.y * 2.0, 0.0, 1.0)) + vec3(0.020, 0.085, 0.100) * pow(l, 4.0) + vec3(0.030, 0.014, 0.004)", "mix(vec3(0.085, 0.045, 0.125), vec3(0.040, 0.026, 0.100), clamp(d.y * 2.0, 0.0, 1.0)) + vec3(0.09, 0.04, 0.03) * pow(l, 4.0) + vec3(0.10, 0.035, 0.010)"],
  ["mix(vec3(0.34, 0.78, 0.95), vec3(1.35", "mix(vec3(0.95, 0.78, 0.98), vec3(1.35"],
  ["vec3(0.030, 0.034, 0.048), vec3(0.055, 0.170, 0.235)", "vec3(0.075, 0.050, 0.095), vec3(0.120, 0.105, 0.250)"],
  ["mix(vec3(0.20, 0.75, 0.95), vec3(1.0, 0.85, 0.6), uJour) * 0.9", "vec3(1.0, 0.66, 0.85) * 0.9"],
  ["if (iA.w < 0.0 && pt == 3.0) R = rx(-2.6);", "if (iA.w < 0.0 && (pt == 3.0 || pt == 2.0)) R = rx(-3.0);"]];
const main = async () => {
  const o = await build({ entryPoints: [path.join(rac, "video/ciel/page.ts")], bundle: true, write: false, format: "iife", target: "chrome120", plugins: [{ name: "palette", setup: (x) => { x.onLoad({ filter: /mer\/glsl\.ts$/ }, (a) => { let c = fs.readFileSync(a.path, "utf8"); for (const [u, v] of TEINTES) { if (!c.includes(u)) throw new Error("teinte introuvable : " + u.slice(0, 60)); c = c.replace(u, v); } return { contents: c, loader: "ts" }; }); } }] });
  let pw: typeof import("playwright"); try { pw = createRequire(path.join(rac, "package.json"))("playwright"); } catch { pw = createRequire("/opt/node-tools/x.js")("playwright"); }
  const nav = await pw.chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--disable-gpu-watchdog"] }), page = await nav.newPage();
  page.on("console", (m) => { if (m.type() === "error" || /ERROR|THREE/.test(m.text())) console.error(m.text().slice(0, 1500)); }); page.on("pageerror", (e) => console.error("PAGE", e.message, (e.stack ?? "").slice(0, 500)));
  await page.setContent("<body></body>"); await page.addScriptTag({ content: o.outputFiles[0].text }); await page.evaluate((e) => window.demarrer(e), Number(ech)); fs.mkdirSync(sortie, { recursive: true });
  for (const n of liste.split(",")) { const d = await page.evaluate((k) => window.scene(k), n); fs.writeFileSync(path.join(sortie, `${n}.jpg`), Buffer.from(d, "base64")); console.log(n); }
  await nav.close(); }; void main().catch((e) => { console.error(e); process.exit(1); });

/** Images d'essai de l'univers 2 : essai.ts <dossier> <échelle> <a,b,c,d> */
import { build } from "esbuild"; import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module";
const rac = process.cwd(), [sortie, ech, liste] = process.argv.slice(2);
const TEINTES: [string, string][] = [
  ["float caus(vec2 q) { return", "float caus(vec2 q) { return 0.52; return"],
  ["mix(vec3(0.006, 0.050, 0.085), vec3(0.004, 0.030, 0.075), h)", "mix(vec3(0.60, 0.26, 0.13), vec3(0.06, 0.16, 0.22), h)"],
  ["vec3(0.010, 0.135, 0.190) * pow(l, 3.0) + vec3(0.050, 0.42, 0.50) * pow(l, 14.0) + vec3(0.45, 0.95, 1.0) * pow(l, 90.0) * 0.9", "vec3(0.9, 0.45, 0.15) * pow(l, 6.0)"],
  ["mix(vec3(0.016, 0.060, 0.088), vec3(0.010, 0.050, 0.085), clamp(d.y * 2.0, 0.0, 1.0)) + vec3(0.020, 0.085, 0.100) * pow(l, 4.0) + vec3(0.030, 0.014, 0.004)", "mix(vec3(0.34, 0.20, 0.15), vec3(0.10, 0.17, 0.20), clamp(d.y * 2.0, 0.0, 1.0)) + vec3(0.40, 0.18, 0.06) * pow(l, 4.0) + vec3(0.16, 0.06, 0.02)"],
  ["mix(vec3(0.34, 0.78, 0.95), vec3(1.35", "mix(vec3(1.75, 1.08, 0.62), vec3(1.35"],
  ["vec3(0.030, 0.034, 0.048), vec3(0.055, 0.170, 0.235)", "vec3(0.20, 0.135, 0.11), vec3(0.20, 0.235, 0.30)"],
  ["mix(vec3(0.20, 0.75, 0.95), vec3(1.0, 0.85, 0.6), uJour) * 0.9", "vec3(1.0, 0.72, 0.45) * 0.7"],
  ["if (iA.w < 0.0 && pt == 3.0) R = rx(-2.6);", "if (iA.w < 0.0 && (pt == 3.0 || pt == 2.0)) R = rx(-3.0);"]];
const PLAFOND: [string, string][] = [["vec3(0.045, 0.035, 0.150), vec3(0.200, 0.095, 0.310)", "vec3(0.030, 0.170, 0.210), vec3(0.090, 0.380, 0.400)"], ["vec3(0.50, 0.26, 0.42), smoothstep(0.60, 0.80, n) * 0.5", "vec3(1.0, 0.70, 0.46), smoothstep(0.54, 0.66, n) * 0.95"], ["#a894cf", "#d9a48c"], ["a *= 1.0 - 0.8 * jo;", "a = mix(a, vec3(0.55, 0.34, 0.12), jo);"]];
const pose = (f: string, L: [string, string][]) => { let c = fs.readFileSync(f, "utf8"); for (const [u, v] of L) { if (!c.includes(u)) throw new Error("teinte introuvable : " + u.slice(0, 60)); c = c.replace(u, v); } return { contents: c, loader: "ts" as const }; };
const main = async () => { const o = await build({ entryPoints: [path.join(rac, "video/ciel/essai.ts")], bundle: true, write: false, format: "iife", target: "chrome120", plugins: [{ name: "palette", setup: (x) => { x.onLoad({ filter: /mer\/glsl\.ts$/ }, (a) => pose(a.path, TEINTES)); x.onLoad({ filter: /ciel\/monde\.ts$/ }, (a) => pose(a.path, PLAFOND)); } }] });
  let pw: typeof import("playwright"); try { pw = createRequire(path.join(rac, "package.json"))("playwright"); } catch { pw = createRequire("/opt/node-tools/x.js")("playwright"); }
  const nav = await pw.chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--disable-gpu-watchdog"] }), page = await nav.newPage(); page.on("console", (m) => { if (m.type() === "error" || /ERROR|THREE/.test(m.text())) console.error(m.text().slice(0, 1500)); }); page.on("pageerror", (e) => console.error("PAGE", e.message, (e.stack ?? "").slice(0, 500)));
  await page.setContent("<body></body>"); await page.addScriptTag({ content: o.outputFiles[0].text }); await page.evaluate((e) => window.demarrer2(e), Number(ech)); fs.mkdirSync(sortie, { recursive: true }); for (const n of liste.split(",")) fs.writeFileSync(path.join(sortie, n + ".jpg"), Buffer.from(await page.evaluate((k) => window.scene2(k), n), "base64")); await nav.close(); }; void main().catch((e) => { console.error(e); process.exit(1); });

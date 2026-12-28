/** Rend le film « le ciel est un plafond ».
 *  images <dossier> <échelle> <n,n,…> | plage <NNNN.mp4> <échelle> <de> <à (exclu)> | liste
 *  Se sert du moteur video/mer sans le modifier : la palette violette et or est posée au moment de compiler. */
import { build } from "esbuild"; import { spawn } from "node:child_process"; import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module";
const rac = process.cwd(), [mode, sortie, ech, a, b] = process.argv.slice(2);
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
  const f = (n: string) => fs.readFileSync(path.join(rac, "video/public/fonts", n)).toString("base64"); await page.setContent(`<style>@font-face{font-family:InterN;font-weight:900;src:url(data:font/otf;base64,${f("InterDisplay-Black.otf")})}</style><body></body>`); await page.addScriptTag({ content: o.outputFiles[0].text });
  const mi = JSON.parse(fs.readFileSync(path.join(rac, "histoires/monde-ciel/minutage.json"), "utf8")); await page.evaluate(([e, m]) => window.demarrer(e as number, m), [Number(ech ?? 0.1), mi] as const); const t0 = Date.now();
  if (mode === "liste") for (const l of (await page.evaluate(() => window.plans())) as unknown[][]) console.log(...l);
  else if (mode === "images") { fs.mkdirSync(sortie, { recursive: true }); for (const n of a.split(",").map(Number)) { const d = await page.evaluate((k) => window.image(k, 0.92), n); fs.writeFileSync(path.join(sortie, `${String(n).padStart(5, "0")}.jpg`), Buffer.from(d, "base64")); } console.log("images", ((Date.now() - t0) / 1000).toFixed(1), "s"); }
  else { const [x, y] = [Number(a), Number(b)], ff = spawn("ffmpeg", ["-y", "-v", "error", "-f", "image2pipe", "-framerate", "30", "-c:v", "mjpeg", "-i", "-", "-vf", "scale=out_range=tv:out_color_matrix=bt709,format=yuv420p", "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-threads", "1", "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-g", "30", sortie + ".tmp.mp4"], { stdio: ["pipe", "inherit", "inherit"] }); const fini = new Promise<number>((r) => ff.on("close", r)); for (let n = x; n < y; n++) { const d = Buffer.from(await page.evaluate((k) => window.image(k), n), "base64"); if (!ff.stdin.write(d)) await new Promise((r) => ff.stdin.once("drain", r)); } ff.stdin.end(); const c = await fini; if (c) throw new Error("ffmpeg " + c); fs.renameSync(sortie + ".tmp.mp4", sortie); console.log(`${x}-${y} fini, ${((Date.now() - t0) / 1000 / (y - x)).toFixed(2)} s par image`); }
  await nav.close(); }; void main().catch((e) => { console.error(e); process.exit(1); });
